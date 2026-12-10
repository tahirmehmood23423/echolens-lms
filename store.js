'use strict';

/**
 * EchoLens LMS - data store (v4)
 * File-backed JSON store, written atomically. Backwards compatible with v3
 * databases: on load, existing data is migrated in place (registration
 * numbers assigned, single instructor_id lifted into instructor_ids, streak
 * fields added, gem_events collection created). Nothing is lost.
 *
 * New in v4:
 *  - users.reg_no        unique 6-7 digit registration number (students)
 *  - role 'coordinator'  read-only oversight role
 *  - batches.instructor_ids  multiple teachers per running course
 *  - gem_events          gems from sources beyond grading (streaks, bonuses)
 *  - streaks             daily activity streaks with milestone bonus gems
 *  - stages              named progression stages derived from total gems
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('./db');
const mailer = require('./mailer');
const { COLLECTIONS } = require('./migrations/collections');
const { correctLegacyShipLensSeries } = require('./shiplens-content');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'echolens.json');
// (usernames are plain handles now - see uniqueUsername; no fake email domain)

/* ------------------------------ stages ------------------------------- */
// Named progression stages. Thresholds assume ~100-point assignments.
const STAGES = [
  { key: 'spark',  name: 'Spark',  min: 0 },
  { key: 'glow',   name: 'Glow',   min: 250 },
  { key: 'beam',   name: 'Beam',   min: 700 },
  { key: 'prism',  name: 'Prism',  min: 1400 },
  { key: 'aurora', name: 'Aurora', min: 2400 },
  { key: 'nova',   name: 'Nova',   min: 4000 },
];
const STREAK_MILESTONES = { 3: 15, 7: 40, 14: 90, 30: 200 }; // day -> bonus gems
const DEFAULT_ASSIGNMENT_POINTS = 100;
// Showcase Feed (v20): gems for publishing a post tied to a completed quest,
// capped once per quest per user (see Showcase.awardPublishGems below).
// Never read for likes/comments - there is deliberately no path from either
// into GemEvents.create. 0/unset disables the award entirely rather than
// silently defaulting to some made-up amount.
const SHOWCASE_PUBLISH_GEMS = Math.max(0, Number(process.env.SHOWCASE_PUBLISH_GEMS) || 0);
// Kept in sync by hand with r2-upload.js's own MAX_IMAGES_PER_POST - store.js
// deliberately has no dependency on the upload/R2 layer (see that file's
// header), so this is the data layer's own copy of the same invariant.
const SHOWCASE_MAX_IMAGES = 4;

const empty = () => ({
  seq: { users: 0, courses: 0, batches: 0, enrollments: 0, sessions: 0, lessons: 0, assignments: 0, submissions: 0, announcements: 0, gem_events: 0, challenges: 0, challenge_submissions: 0, hackathons: 0, hackathon_entries: 0, hackathon_submissions: 0, ai_reports: 0, quests: 0, quest_submissions: 0, course_messages: 0, attendance: 0, quizzes: 0, quiz_attempts: 0, certificates: 0, task_files: 0, events: 0, event_entries: 0, event_submissions: 0, event_comments: 0, leads: 0, open_submissions: 0, open_attempts: 0, registrations: 0, public_announcements: 0, chat_reads: 0, jobs: 0, job_comments: 0, discount_categories: 0, challans: 0, expenses: 0, coordinator_queries: 0, staff_groups: 0, staff_records: 0, ambassadors: 0, ambassador_gem_events: 0, ambassador_duties: 0, ambassador_duty_status: 0, ambassador_reports: 0, departments: 0, department_members: 0, department_tasks: 0, department_task_status: 0, department_announcements: 0, contracts: 0, companies: 0, audit_log: 0, showcase_posts: 0, showcase_images: 0, showcase_likes: 0, showcase_comments: 0, showcase_reports: 0, feedback: 0 },
  issued_usernames: [],
  issued_regnos: [],
  users: [], courses: [], batches: [], enrollments: [], sessions: [], lessons: [], assignments: [], submissions: [], announcements: [], gem_events: [], challenges: [], challenge_submissions: [], hackathons: [], hackathon_entries: [], hackathon_submissions: [], ai_reports: [], quests: [], quest_submissions: [], course_messages: [], chat_reads: [],
  attendance: [], quizzes: [], quiz_attempts: [], certificates: [], task_files: [],
  events: [], event_entries: [], event_submissions: [], event_comments: [], leads: [], email_suppressions: [], open_submissions: [], open_attempts: [], registrations: [], public_announcements: [],
  jobs: [], job_comments: [],
  discount_categories: [], challans: [], expenses: [], coordinator_queries: [], staff_groups: [], staff_records: [], ambassadors: [],
  ambassador_gem_events: [], ambassador_duties: [], ambassador_duty_status: [], ambassador_reports: [],
  departments: [], department_members: [], department_tasks: [], department_task_status: [], department_announcements: [],
  contracts: [],
  // Talent Marketplace (Phase 1+)
  companies: [], audit_log: [],
  // Showcase Feed (v20)
  showcase_posts: [], showcase_images: [], showcase_likes: [], showcase_comments: [], showcase_reports: [],
  // Public feedback wall on the open site (v21): anyone can submit; only
  // admin-approved entries are ever shown back publicly.
  feedback: [],
  settings: {
    // The CEO signature is always rendered as the typed name (see cert-image.js
    // and letterhead-flow.signatureName) - there is deliberately no signature
    // image field here, so no scanned/hand signature can ever be attached.
    cert: { org: 'EchoLens Digital', ceo_name: 'Tahir Mehmood', tagline: 'Innovate · Educate · Elevate', ntn: 'J372619', cuin: '0342802' },
    // v24: certificates issued "in collaboration with" a named partner
    // organisation - same typed-signature convention as EchoLens's own CEO
    // (no scanned/uploaded signature image, ever). Which certificates carry
    // this lives with the course/event itself (Batches' and Events' own
    // `partner` field) so it travels automatically through both manual and
    // fully-automatic issuance; free/open tracks are static code, not DB
    // records, so their opt-in list lives here instead (partner_tracks).
    partner: { name: 'WebEra Solutions PK', ceo_name: 'Hifza Saleem', logo_url: null },
    partner_tracks: [],
    bank: { bank_name: 'Meezan Bank', account_title: 'EchoLens (SMC-Private) Limited', account_number: '0123-4567890-123', iban: 'PK36 MEZN 0000 0123 4567 8901', branch: 'Gulberg Branch, Lahore' },
    // Gems awarded to an ambassador when a student they referred is actually
    // enrolled into a batch (not just at interest-registration), weighted by
    // how hard that course category is to sell.
    ambassador_gem_rates: { Bootcamp: 6, 'Short Course': 10, 'Specialist Track': 15, 'Micro Course': 3 },
    // 'YYYY-MM' of the calendar month in which monthly ambassador commission
    // reports were last auto-generated - guards against generating twice if
    // the server restarts more than once on the 5th.
    ambassador_report_last_run: null,
    // The two names/titles printed as digital signatures at the bottom of
    // every ambassador commission report - department head first, CEO
    // second. The CEO's own name comes from settings.cert.ceo_name (the
    // same single source of truth certificates already use).
    ambassador_report_signoff: { department_head_name: 'Department Head', department_head_title: 'HR Department, EchoLens Digital' },
  },
});

let data = empty();

function load() {
  if (fs.existsSync(DB_PATH)) {
    try { data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); } catch { data = empty(); }
  }
  fillDefaultsAndMigrate();
}
function fillDefaultsAndMigrate() {
  const base = empty();
  for (const k of Object.keys(base)) if (data[k] === undefined) data[k] = base[k];
  for (const k of Object.keys(base.seq)) if (data.seq[k] === undefined) data.seq[k] = 0;
  migrate();
}

/*
 * ------------------------- Postgres persistence -------------------------
 * `load()`/`save()` above are the original file-backed store, kept exactly
 * as they were - they still run unchanged (and are all `data` ever uses)
 * when DATABASE_URL is not set, which keeps zero-setup local development
 * working. When DATABASE_URL is set, server.js calls `initFromPostgres()`
 * once at boot (after `load()` has already run synchronously as a
 * harmless scaffold) to replace `data` with what's in Postgres, and every
 * `save()` call below persists there instead of to the JSON file.
 *
 * Every one of store.js's ~150 internal `save()` call sites, and the
 * handful of external `store.persist()` calls in server.js, are
 * unchanged - they still just mutate the in-memory `data` object
 * synchronously and then call save()/persist(). That is deliberate: it is
 * the only way to move persistence to Postgres (whose driver is
 * inherently async) without touching business logic in ~250 routes. See
 * the Phase 0 summary for the durability trade-off and how it's closed
 * (server.js awaits pendingPersist() before actually sending each
 * response, so a client never sees a 200 for a write that didn't durably
 * land in Postgres).
 */

// LEGACY (kept only for reference/rollback - superseded below): targeted
// the pre-Prisma `(id BIGINT, data JSONB)` per-collection blob schema.
// Never call this against the real normalized schema - it does
// `DELETE FROM <table>` on every changed collection, which would violate
// FK constraints or silently orphan rows the moment anything in the
// normalized tables references what it deletes.
let pgQueueTail = Promise.resolve();
let pendingPersistPromise = Promise.resolve();
let lastPersistedSnapshot = null; // { [collection]: Map<id, JSON string of that one row> } - what Postgres currently holds, so a flush only touches rows that actually changed
// Guards against a real, subtle race, found via local testing (not
// hypothetical): `load()` runs unconditionally at module-require time,
// synchronously, even when DATABASE_URL is set - it's supposed to be a
// harmless scaffold, immediately replaced by initFromPostgres(). But
// db.enabled() is already true at that point (DATABASE_URL is read from
// env before store.js ever loads), so if migrate() finds anything to
// backfill on that empty/JSON-derived `data` (near-certain on a first
// boot) and calls save(), save() would try to flush THAT scaffold data to
// Postgres using a still-null lastPersistedSnapshot - every row looks
// "new", so it attempts to CREATE rows that already exist for real,
// exactly the "duplicate key on courses" failure this flag closes.
// save() only takes the Postgres branch once loadFromPostgresNormalized()
// has actually populated `data` and lastPersistedSnapshot for real; until
// then (including during the harmless JSON scaffold load) it falls back
// to the JSON-file write, which is discarded the moment the real load
// replaces `data` anyway.
let postgresReady = false;

/*
 * ----------------------------- flush health (A1/A2) -----------------------------
 * A failed flush was previously silent: the error was logged with a bare
 * message and swallowed by queuePersistToPostgres()'s `.catch(() => {})`
 * (that catch exists only to keep the queue itself alive for the next
 * save() - see that function - it was never meant to hide the failure from
 * an operator). Per the step 5 architecture note: one constraint/FK
 * violation anywhere in the app poisons every subsequent flush for the
 * life of the process (lastPersistedSnapshot never advances past a failed
 * attempt, so the same bad row is retried and re-fails on every later
 * save()), unrelated requests start 500ing on the shared
 * pendingPersistPromise, and in-memory reads keep serving state Postgres
 * does not durably have - invisible until a restart, which is where the
 * unpersisted data actually disappears. These three variables plus
 * flushHealth() below exist so that can be observed (GET
 * /api/admin/flush-health, and folded into systemHealth()) before a
 * restart, not diagnosed after one from a support ticket.
 */
let lastSuccessfulFlushAt = null; // ISO string, or null if this process has never successfully flushed
let consecutiveFlushFailures = 0; // reset to 0 on the next successful flush
let lastFlushFailure = null; // { at, collection, op, code, constraint, message } - never includes row data (see flushHealth()); the fuller redacted row sample goes to console.error only

// Field names redacted out of any row logged on flush failure - emails and
// anything credential-shaped. Deliberately a fixed allowlist-of-what-to-hide
// rather than a pattern match: a pattern (e.g. /key/i) would also catch
// r2_key/thumb_key, which aren't sensitive and are exactly what's needed to
// debug a showcase_images flush failure.
const { redactRowForLog, failureDetails } = require('./flush-diagnostics');
/** Summarizes the row(s) involved in a failed operation for the console.error line only - capped at 5 rows so one bad createMany() batch of hundreds doesn't flood the log. */
function summarizeRowsForLog(rows) {
  if (!Array.isArray(rows) || !rows.length) return { count: 0, sample: '[]' };
  return { count: rows.length, sample: JSON.stringify(rows.slice(0, 5).map(redactRowForLog)).slice(0, 2000) };
}
/** Admin-facing flush status - GET /api/admin/flush-health and systemHealth() both read this. Never includes row data (that's console.error-only, see above) - just enough to tell persistence is wedged and where to start looking. */
let lastFlushTiming = null;
function flushHealth() {
  return {
    disabled: process.env.FLUSH_DISABLED === 'true',
    pendingRecordCount: require('./normalized-flush-plan').pendingCounts(data, lastPersistedSnapshot || {}),
    lastFlushDurationMs: lastFlushTiming?.totalMs ?? null,
    lastFlushTiming,
    lastSuccessfulFlushAt,
    secondsSinceLastSuccessfulFlush: lastSuccessfulFlushAt ? Math.round((Date.now() - new Date(lastSuccessfulFlushAt).getTime()) / 1000) : null,
    consecutiveFlushFailures,
    lastFailure: lastFlushFailure ? {
      at: lastFlushFailure.at, collection: lastFlushFailure.collection, op: lastFlushFailure.op,
      code: lastFlushFailure.code, constraint: lastFlushFailure.constraint, message: lastFlushFailure.message,
      meta: lastFlushFailure.meta,
    } : null,
  };
}

/*
 * ------------------------- bounded fail-fast (A1-A3) -------------------------
 * Implements the approved design: per Part A3's own analysis, per-collection
 * transactions would break the cross-table counter atomicity a dozen
 * existing functions rely on, and row quarantine is the right eventual fix
 * but a multi-day build. This is the bounded middle ground - restart once
 * per distinct failure episode (capped, not a crash-loop), dump what would
 * otherwise be silently lost, and alert a human on the first failure rather
 * than waiting for the eventual crash.
 */
const FAIL_FAST_THRESHOLD = 3; // consecutive failures before a restart is attempted - reaches this fast under concurrent traffic, since every save() while wedged re-fails the same way
const RESTART_MARKER_FRESH_MS = 10 * 60 * 1000; // generous margin over a real Render restart cycle; a marker older than this is presumed to be from a resolved, unrelated incident

function restartMarkerPath() { return path.join(path.dirname(DB_PATH), 'flush-restart-marker.json'); }
function readRestartMarker() {
  try { return JSON.parse(fs.readFileSync(restartMarkerPath(), 'utf8')); } catch { return null; }
}
function clearRestartMarker() { try { fs.unlinkSync(restartMarkerPath()); } catch { /* already gone */ } }
/** Written just before process.exit(1) - read back at the next failure to tell "the same problem reproduced right after a restart" (don't restart again) from "this is a fresh, different episode" (restart is worth trying). */
function writeRestartMarker(failureInfo) {
  try {
    fs.writeFileSync(restartMarkerPath(), JSON.stringify({ at: new Date().toISOString(), collection: failureInfo.collection, code: failureInfo.code }, null, 2));
  } catch (e) { console.error('[store] could not write the restart-episode marker (continuing to exit anyway):', e.message); }
}
/** True only if a recent restart was for THIS SAME failure (collection + Prisma error code) - a different, unrelated failure shortly after boot still gets its own one-shot restart attempt. */
function isSameEpisodeAsRecentRestart(failureInfo) {
  const marker = readRestartMarker();
  if (!marker) return false;
  if (Date.now() - new Date(marker.at).getTime() > RESTART_MARKER_FRESH_MS) return false;
  return marker.collection === failureInfo.collection && marker.code === failureInfo.code;
}

/**
 * A2: reconstructs the full diff a failed flush was attempting - every
 * collection with a created/updated/deleted row since the last successful
 * flush, not just the row that happened to throw (constraint: "the full
 * diff, not just the offending row" - the whole batch rolled back together,
 * so the whole batch is what's at risk). Derived straight from
 * snapshot/prevSnapshot (the same source of truth the real diff loop
 * above uses), independent of how far the failed transaction actually got -
 * it rolled back everything regardless of where it stopped.
 */
function buildFailedFlushDump(snapshot, prevSnapshot, failureInfo) {
  const schemaMap = require('./schema-map');
  const collections = {};
  for (const [key] of schemaMap.COLLECTIONS) {
    const records = snapshot[key] || [];
    const prevRows = prevSnapshot[key] || new Map();
    const created = [];
    const updated = [];
    const seenIds = new Set();
    for (const rec of records) {
      seenIds.add(rec.id);
      const json = JSON.stringify(rec);
      if (!prevRows.has(rec.id)) created.push(redactRowForLog(rec));
      else if (prevRows.get(rec.id) !== json) updated.push(redactRowForLog(rec));
    }
    const deletedIds = [];
    for (const id of prevRows.keys()) if (!seenIds.has(id)) deletedIds.push(id);
    if (created.length || updated.length || deletedIds.length) collections[key] = { created, updated, deleted_ids: deletedIds };
  }
  // Feedback/support tickets use the existing JSONB feedback table rather
  // than a flattened schema-map row, but must still be present in a fatal
  // flush dump so an unresolved user ticket can never disappear silently.
  {
    const key = 'feedback', records = snapshot[key] || [], prevRows = prevSnapshot[key] || new Map();
    const created = [], updated = [], seenIds = new Set();
    for (const rec of records) {
      seenIds.add(rec.id); const json = JSON.stringify(rec);
      if (!prevRows.has(rec.id)) created.push(redactRowForLog(rec));
      else if (prevRows.get(rec.id) !== json) updated.push(redactRowForLog(rec));
    }
    const deletedIds = [];
    for (const id of prevRows.keys()) if (!seenIds.has(id)) deletedIds.push(id);
    if (created.length || updated.length || deletedIds.length) collections[key] = { created, updated, deleted_ids: deletedIds };
  }
  const seqChanges = {};
  const prevSeq = prevSnapshot.seq || {};
  for (const [name, value] of Object.entries(snapshot.seq || {})) if (prevSeq[name] !== value) seqChanges[name] = value;
  return {
    dumped_at: new Date().toISOString(),
    note: 'Unpersisted diff at fatal flush failure. Sensitive fields are recursively redacted. Replay must validate the entire dump with assertReplayableDump before any writes and refuse [redacted] placeholders. Restore original values from a trusted source before replay; never write placeholders or silently discard fields. Do not restore directly into Postgres.',
    failure: redactRowForLog(failureInfo),
    collections,
    seq_changes: seqChanges,
  };
}
/** Guarded write - per A2, dumping must never itself prevent the exit. Returns the path on success, null on failure (already logged). */
function writeFailedFlushDump(snapshot, prevSnapshot, failureInfo) {
  try {
    const dump = buildFailedFlushDump(snapshot, prevSnapshot, failureInfo);
    // Colons aren't valid in a Windows filename; the full ISO timestamp
    // (with colons) is still inside the file as dumped_at.
    const filename = `failed-flush-${dump.dumped_at.replace(/:/g, '-')}.json`;
    const fullPath = path.join(path.dirname(DB_PATH), filename);
    fs.writeFileSync(fullPath, JSON.stringify(dump, null, 2));
    return fullPath;
  } catch (e) {
    console.error('[store] failed-flush dump itself failed (exiting anyway - see A2 guard):', e.message);
    return null;
  }
}

/**
 * A3: fire-and-forget, sent exactly once per episode - called only from the
 * `consecutiveFlushFailures === 1` branch below, i.e. before the fail-fast
 * threshold (3) and therefore before A2's dump file exists yet (most single
 * failures self-resolve on the next successful save() and never reach a
 * dump at all). The dump location below is deliberately worded as where it
 * WOULD land if this escalates, not a claim that the file already exists -
 * reuses mailer.notify() as-is: already never throws, already doesn't
 * block the caller.
 */
function sendFlushFailureAlert(failureInfo) {
  const likelyDumpDir = path.dirname(DB_PATH);
  const subject = `EchoLens: Postgres flush failure (${failureInfo.collection || 'unknown collection'})`;
  const text = `A Showcase/LMS database flush just failed for the first time this episode.\n\n`
    + `Collection: ${failureInfo.collection || 'unknown'}\n`
    + `Operation: ${failureInfo.op || 'unknown'}\n`
    + `Prisma error code: ${failureInfo.code || 'unknown'}\n`
    + `Prisma error metadata: ${JSON.stringify(failureInfo.meta)}\n`
    + `Constraint/field: ${JSON.stringify(failureInfo.constraint)}\n`
    + `Time: ${failureInfo.at}\n`
    + `Message: ${failureInfo.message}\n\n`
    + `This flush will keep re-failing on every subsequent write until fixed. If it reaches ${FAIL_FAST_THRESHOLD} consecutive failures the process will restart itself once (bounded fail-fast) and dump the unpersisted diff to a failed-flush-<timestamp>.json file in ${likelyDumpDir} before exiting - that file will not exist unless it gets that far.\n\n`
    + `Check GET /api/admin/flush-health for current status - this is the only email for this episode; it will not repeat on every retry.`;
  mailer.notify(process.env.MAIL_ALERT_TO || process.env.SMTP_USER || 'ceo@echolens.digital', subject, text);
}

function chunkRows(rows, size) {
  const out = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}

async function persistAllToPostgres(snapshot) {
  await db.withTransaction(async (client) => {
    const prevSnapshot = lastPersistedSnapshot || {};
    const nextSnapshot = {};
    for (const name of COLLECTIONS) {
      const records = snapshot[name] || [];
      const json = JSON.stringify(records);
      nextSnapshot[name] = json;
      if (prevSnapshot[name] === json) continue; // unchanged since the last successful persist - skip the round trip
      await client.query(`DELETE FROM ${name}`);
      for (const batch of chunkRows(records, 2000)) {
        if (!batch.length) continue;
        const values = [];
        const params = [];
        batch.forEach((rec, i) => {
          const p = i * 2;
          values.push(`($${p + 1}, $${p + 2})`);
          params.push(rec.id, JSON.stringify(rec));
        });
        await client.query(`INSERT INTO ${name} (id, data) VALUES ${values.join(', ')}`, params);
      }
    }
    await client.query(
      `INSERT INTO store_meta (id, seq, issued_usernames, issued_regnos, settings)
       VALUES (1, $1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET seq = EXCLUDED.seq, issued_usernames = EXCLUDED.issued_usernames,
         issued_regnos = EXCLUDED.issued_regnos, settings = EXCLUDED.settings, updated_at = now()`,
      [JSON.stringify(snapshot.seq), JSON.stringify(snapshot.issued_usernames), JSON.stringify(snapshot.issued_regnos), JSON.stringify(snapshot.settings)]
    );
    lastPersistedSnapshot = nextSnapshot;
  });
}

/**
 * NORMALIZED write path (Phase 3 batch 2, 2026-07-26) - flushes `data` to
 * the real Prisma-managed schema. Diffs PER ROW (by id), not per whole
 * collection like persistAllToPostgres() above: the normalized tables have
 * real FK constraints, so a blanket `DELETE FROM table` the moment
 * anything in a collection changes would either violate those constraints
 * or (for a table nothing references) silently blow away every unrelated
 * row that happened not to change in this particular save() call.
 *
 * Wrapped in exactly one prisma.$transaction - this is what makes every
 * one of store.js's multi-mutation write functions (touchActivity,
 * Challenges.review, Hackathons.finalize, Quizzes.attempt,
 * Ambassadors.addGems, DepartmentTasks.create, Certificates.issue,
 * Events.maybeCertify, OpenQuest.maybeCertify, Challans.generate/
 * markSent/markPaid, migrate()) atomic, INCLUDING the ones that call
 * save() more than once for one logical operation (Events.maybeCertify,
 * Challans.generate/markSent/markPaid all call save() twice via
 * Registrations._setStage()). This works because every one of those
 * functions is synchronous internally (verified: no `await` appears
 * anywhere in store.js outside this persistence/boot-load machinery) - all
 * of a function's `data` mutations complete before the JS event loop ever
 * gets around to running the async work a `save()` call queues, so by the
 * time this function actually executes, `data` already reflects the
 * FULL logical operation regardless of how many save() calls fired during
 * it. A second, redundant save() call just becomes a no-op diff (nothing
 * changed since the first flush already captured everything) rather than
 * a second, separately-committed write - the crash-mid-operation risk the
 * old 2-save()-calls pattern had under a naive per-call-site persist is
 * closed by construction, not by touching those 12 functions individually.
 */
async function persistAllToPostgresNormalized(snapshot, captureMs = 0) {
  if (process.env.FLUSH_DISABLED === 'true') {
    console.warn('[flush] disabled by env - skipping; pending writes are not durable');
    return { skipped: true };
  }
  const { prepareFlush, failedOperation } = require('./normalized-flush-plan');
  const { getPrismaClient, getQueryCount } = require('./prisma-client');
  const prisma = getPrismaClient();
  const prevSnapshot = lastPersistedSnapshot || {};
  const started = performance.now();
  const queryStart = getQueryCount();
  let plan, lastOp = null, preparationMs = 0, dbMs = 0;
  try {
    plan = prepareFlush(snapshot, prevSnapshot);
    preparationMs = performance.now() - started;
    const dbStarted = performance.now();
    try {
      if (plan.operations.length) {
        // Step 2 keeps the existing whole-flush atomic boundary. Step 3 will
        // group logical units before packing them into chunk transactions.
        await prisma.$transaction(async (tx) => {
          for (const operation of plan.operations) await operation.execute(tx);
        }, { maxWait: 10000, timeout: 60000 });
      }
    } finally { dbMs = performance.now() - dbStarted; }
  } catch (err) {
    // A1: loud, structured failure - logged and counted here, then
    // re-thrown unchanged. Rollback/propagation behavior is untouched
    // (queuePersistToPostgres's own .catch(() => {}) still only keeps the
    // *queue* alive for the next save() attempt, same as before); this
    // block only adds visibility on top of that, it does not swallow
    // anything new.
    lastOp = failedOperation(err);
    preparationMs = preparationMs || performance.now() - started;
    recordFlushTiming(false);
    consecutiveFlushFailures += 1;
    const rowInfo = lastOp ? summarizeRowsForLog(lastOp.rows) : { count: 0, sample: '[]' };
    lastFlushFailure = {
      at: new Date().toISOString(),
      collection: lastOp ? lastOp.collection : null,
      op: lastOp ? lastOp.op : null,
      ...failureDetails(err),
      constraint: (err.meta && (err.meta.target || err.meta.field_name || err.meta.constraint)) || null,
    };
    console.error(
      `[store] FLUSH FAILED - consecutive failures: ${consecutiveFlushFailures}, last success: ${lastSuccessfulFlushAt || 'never (this process)'}\n` +
      `  collection=${lastFlushFailure.collection} op=${lastFlushFailure.op} prisma_code=${lastFlushFailure.code} constraint=${JSON.stringify(lastFlushFailure.constraint)} meta=${JSON.stringify(lastFlushFailure.meta)}\n` +
      `  offending row(s) [${rowInfo.count} in this operation, redacted, first 5]: ${rowInfo.sample}\n` +
      `  ${lastFlushFailure.message}\n` +
      `  EVERY collection changed since the last successful flush was rolled back with this one (single-transaction flush) - not just this row.`
    );

    // A3: exactly once per episode - this branch is only ever true on the
    // single failure that takes the counter from 0 to 1.
    if (consecutiveFlushFailures === 1) {
      try { sendFlushFailureAlert(lastFlushFailure); }
      catch (mailErr) { console.error('[store] flush-failure alert email failed (non-fatal, falling back to the log line above):', mailErr.message); }
    }

    // A1/A2: bounded fail-fast, only once the threshold is actually crossed
    // (most single failures self-resolve on the next successful save() and
    // never reach here at all).
    if (consecutiveFlushFailures >= FAIL_FAST_THRESHOLD) {
      const dumpPath = writeFailedFlushDump(snapshot, prevSnapshot, lastFlushFailure);
      if (isSameEpisodeAsRecentRestart(lastFlushFailure)) {
        console.error(
          `[store] FATAL condition reproduced immediately after a fail-fast restart for the SAME failure (collection=${lastFlushFailure.collection}, code=${lastFlushFailure.code}) - ` +
          `NOT restarting again (crash-loop avoided). Persistence remains wedged; this needs a human. Dump: ${dumpPath || 'FAILED TO WRITE - see the error above'}. Flush health: GET /api/admin/flush-health.`
        );
      } else {
        clearRestartMarker(); // clears any stale marker from a different, already-resolved episode before recording this one
        writeRestartMarker(lastFlushFailure);
        console.error(`[store] FATAL: ${consecutiveFlushFailures} consecutive flush failures - exiting to let the platform restart (bounded fail-fast, one attempt for this episode). Dump: ${dumpPath || 'FAILED TO WRITE - see the error above'}.`);
        process.exit(1); // never returns - the throw below is unreached on this path, which is correct: nothing left to catch it
      }
    }

    throw err;
  }

  lastPersistedSnapshot = plan.nextSnapshot;
  lastSuccessfulFlushAt = new Date().toISOString();
  consecutiveFlushFailures = 0;
  recordFlushTiming(true);

  function recordFlushTiming(ok) {
    lastFlushTiming = {
      ok, captureMs, preparationMs, scanSerializeMs: captureMs + preparationMs, dbMs,
      totalMs: captureMs + performance.now() - started,
      queries: getQueryCount() - queryStart, operations: plan?.operations.length || 0,
      rowsWritten: ok ? plan.rowsWritten : {},
    };
    console.log('[flush] ' + JSON.stringify(lastFlushTiming));
  }
}

/** Capture only when this serialized queue entry starts, after the caller's
 * synchronous logical operation has completed. Later live mutations are
 * isolated from this frozen snapshot and remain pending for the next flush.
 */
function queuePersistToPostgres() {
  const thisOp = pgQueueTail.then(() => {
    if (process.env.FLUSH_DISABLED === 'true') return persistAllToPostgresNormalized(null);
    const started = performance.now();
    const snapshot = require('./normalized-flush-plan').captureSnapshot(data);
    return persistAllToPostgresNormalized(snapshot, performance.now() - started);
  });
  pgQueueTail = thisOp.catch(() => {});
  return thisOp;
}

/** Reads every collection and store_meta back out of Postgres into `data`, replacing whatever load() populated from the JSON file. Call once at boot, before the server accepts requests. */
async function loadFromPostgres() {
  const pool = db.getPool();
  const next = empty();
  for (const name of COLLECTIONS) {
    const { rows } = await pool.query(`SELECT data FROM ${name} ORDER BY id`);
    next[name] = rows.map((r) => r.data);
  }
  const metaRes = await pool.query('SELECT seq, issued_usernames, issued_regnos, settings FROM store_meta WHERE id = 1');
  if (metaRes.rows[0]) {
    const meta = metaRes.rows[0];
    next.seq = { ...next.seq, ...(meta.seq || {}) };
    next.issued_usernames = meta.issued_usernames || [];
    next.issued_regnos = meta.issued_regnos || [];
    next.settings = { ...next.settings, ...(meta.settings || {}) };
  }
  data = next;
  fillDefaultsAndMigrate();
  lastPersistedSnapshot = {};
  for (const name of COLLECTIONS) lastPersistedSnapshot[name] = JSON.stringify(data[name] || []);
}

/**
 * NORMALIZED read path (2026-07-26) - reads the real Prisma-managed schema
 * (schema.prisma / the 58 normalized tables migrations/import-prisma.js
 * populated), NOT the old `(id, data)` JSONB-blob shape loadFromPostgres()
 * above targets. Converts every row back into the exact snake_case,
 * string-dated shape store.js's `data.<collection>` entries have always had
 * (see schema-map.js's rowFromPrisma - the formal inverse of
 * migrations/import-prisma.js's buildRow), so every read-side function in
 * this file (gem sums, leaderboards, badge computation, N+1 joins, all of
 * it) keeps running completely unchanged against the result.
 *
 * WIRED IN (Phase 3 batch 2, 2026-07-26): called from initFromPostgres()
 * below together with the write engine (persistAllToPostgresNormalized) -
 * the two ship together, never independently, since a boot-time load with
 * no matching write path would silently discard any write made since the
 * last restart (see this function's batch 1 history in git log for why
 * that half-wired state was deliberately avoided for one whole batch).
 * Also populates lastPersistedSnapshot (per-row, by id) so the write
 * engine's first flush only sends rows that actually changed since boot,
 * not a full re-write of everything just loaded.
 */
async function loadFromPostgresNormalized() {
  const schemaMap = require('./schema-map');
  const { getPrismaClient, getQueryCount } = require('./prisma-client');
  const prisma = getPrismaClient();
  const perf = process.env.PERF_DEBUG ? { t0: Date.now(), q0: getQueryCount() } : null;

  const next = empty();
  const snapshot = {};
  for (const [key, table, model, columns] of schemaMap.COLLECTIONS) {
    const rows = await prisma[model].findMany({ orderBy: { id: 'asc' } });
    next[key] = rows.map((r) => schemaMap.rowFromPrisma(table, columns, r));
    // The highest id EVER issued, not just the highest currently present -
    // matches nextId()'s own invariant (a deleted row's id is never
    // reissued). Postgres's own serial sequence is the authoritative source
    // for this once the write path generates ids there instead of via
    // nextId() (a later batch's decision); for a pure read/boot load, the
    // max of what's actually present is the closest available proxy and is
    // never wrong in the only direction that matters (it never UNDERcounts
    // a live id, since nothing has been deleted between import and boot).
    next.seq[key] = next[key].reduce((max, r) => Math.max(max, r.id), 0);
    snapshot[key] = new Map(next[key].map((r) => [r.id, JSON.stringify(r)]));
  }

  const feedbackRows = await prisma.feedbackRecord.findMany({ orderBy: { id: 'asc' } });
  next.feedback = feedbackRows.map((row) => ({ ...(row.data && typeof row.data === 'object' ? row.data : {}), id: Number(row.id) }));
  next.seq.feedback = next.feedback.reduce((max, row) => Math.max(max, row.id), 0);
  snapshot.feedback = new Map(next.feedback.map((row) => [row.id, JSON.stringify(row)]));

  const seqRows = await prisma.seq.findMany();
  for (const r of seqRows) next.seq[r.name] = Math.max(next.seq[r.name] || 0, r.value);
  const issuedUsernameRows = await prisma.issuedUsername.findMany();
  next.issued_usernames = issuedUsernameRows.map((r) => r.value);
  const issuedRegnoRows = await prisma.issuedRegno.findMany();
  next.issued_regnos = issuedRegnoRows.map((r) => r.value);
  const settingRows = await prisma.setting.findMany();
  for (const r of settingRows) next.settings[r.key] = r.value;
  snapshot.issued_usernames = next.issued_usernames.slice();
  snapshot.issued_regnos = next.issued_regnos.slice();
  // Baseline for persistAllToPostgresNormalized's own seq/settings diffing
  // (see its "Registries" block) - without this, the first save() after
  // every boot would see prevSnapshot.seq/.settings as empty and treat all
  // 54 seq counters + 5 settings keys as "changed", upserting all of them
  // once per restart even when nothing actually changed. Mirrors exactly
  // what the per-collection `snapshot[key] = new Map(...)` above does for
  // row diffing - same pattern, applied to these two registries too.
  snapshot.seq = { ...next.seq };
  snapshot.settings = {};
  for (const [k, v] of Object.entries(next.settings)) snapshot.settings[k] = JSON.stringify(v);

  data = next;
  // Both set BEFORE fillDefaultsAndMigrate(), not after: migrate() can
  // itself call save() (e.g. the first-ever boot against a fresh
  // normalized DB triggers its one-time Department/Ambassador backfill).
  // If that fired while lastPersistedSnapshot/postgresReady weren't set
  // yet, the diff engine would see every already-loaded row as brand new
  // and try to re-CREATE rows Postgres already has - caught via a real
  // unique-constraint-violation failure during local testing, not a
  // hypothetical (see postgresReady's own declaration-site comment above
  // for the full race this closes).
  lastPersistedSnapshot = snapshot;
  postgresReady = true;
  fillDefaultsAndMigrate();
  if (perf) {
    console.log(`[perf] boot load: ${Date.now() - perf.t0}ms, ${getQueryCount() - perf.q0} sequential Postgres round trips (${schemaMap.COLLECTIONS.length} collections + seq/usernames/regnos/settings)`);
  }
}

/**
 * Boot entry point. No-op (JSON file store, unchanged) when DATABASE_URL
 * isn't set. Otherwise refuses to boot against an empty Postgres database
 * if the JSON file has existing records - that combination almost always
 * means the one-time import (migrations/import-prisma.js, run manually via
 * Render Shell) hasn't been run yet, and booting anyway would silently
 * serve an empty portal instead of failing loudly.
 */
async function initFromPostgres() {
  if (!db.enabled()) {
    console.log('[store] DATABASE_URL not set - using the JSON file store at', DB_PATH);
    return;
  }

  // The Prisma cutover stopped running the legacy migrations, but Talent's
  // standalone relational tables still need their own schema. Await only
  // those migrations before the server or grading worker can start.
  await require('./migrations/run').runTalentMigrations(db.getPool());

  // Feedback predates the normalized Prisma schema and uses one JSONB payload
  // per row. Ensure that table exists before Prisma loads reviews/tickets so
  // an environment cannot boot with an in-memory-only support queue.
  await db.query(`CREATE TABLE IF NOT EXISTS feedback (
    id BIGINT PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);
  const { rows } = await db.query('SELECT count(*)::int AS n FROM users');
  const pgUserCount = rows[0].n;
  let jsonHasData = false;
  if (fs.existsSync(DB_PATH)) {
    try { jsonHasData = (JSON.parse(fs.readFileSync(DB_PATH, 'utf8')).users || []).length > 0; } catch { /* unreadable/corrupt - treat as no data */ }
  }
  if (pgUserCount === 0 && jsonHasData) {
    throw new Error(
      `DATABASE_URL is set and the schema is ready, but Postgres has no users while ${DB_PATH} does. ` +
      `Run migrations/import-prisma.js before starting the server - refusing to boot against an empty database ` +
      `when a populated JSON store exists, to avoid silently serving an empty portal.`
    );
  }

  await loadFromPostgresNormalized();
  await Suppressions._hydrate();
  console.log(`[store] loaded from Postgres: ${data.users.length} users, ${data.courses.length} courses, ${data.certificates.length} certificates, ${data.email_suppressions.length} email suppressions`);
}

/** Awaited by server.js before sending each response, so a client only ever sees a successful response once that response's writes are durably in Postgres (or, in JSON-file mode, this resolves immediately since save() already wrote synchronously). */
function pendingPersist() { return pendingPersistPromise; }

function save() {
  if (require('./demo/context').locked) throw new Error('Read-only demo: sample records cannot be changed.');
  if (db.enabled() && postgresReady) {
    const attempt = queuePersistToPostgres().catch((err) => {
      console.error('[store] Postgres persist failed:', err.message);
      throw err;
    });
    pendingPersistPromise = attempt;
    // Clear the shared gate once THIS attempt settles, so a failure is reported
    // to the requests that were waiting on it and to nobody else. The rejected
    // promise used to stay parked here forever: server.js gates every response
    // on pendingPersist(), so after one failed flush every later request - reads
    // included - resolved against that same old rejection and 500ed
    // ("Something went wrong while saving"). The failure is still surfaced, in
    // the log above and in flushHealth(); what it no longer does is take the
    // whole site down until a restart. Later writes remain unacknowledged until
    // their own flush succeeds, which is the guarantee this gate is actually for.
    attempt.then(() => {}, () => {}).then(() => {
      if (pendingPersistPromise === attempt) pendingPersistPromise = Promise.resolve();
    });
    return;
  }
  require('./atomic-json').atomicJson(DB_PATH,data);
}
function nextId(t) { data.seq[t] += 1; return data.seq[t]; }
function now() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }
function today() { return new Date().toISOString().slice(0, 10); }

/* ---------------------------- v3 -> v4 migration ---------------------------- */
function migrate() {
  let changed = false;
  // Multiple teachers: lift single instructor_id into instructor_ids.
  for (const b of data.batches) {
    if (!Array.isArray(b.instructor_ids)) {
      b.instructor_ids = b.instructor_id ? [Number(b.instructor_id)] : [];
      changed = true;
    }
  }
  // Registration numbers + streak fields for every user.
  for (const u of data.users) {
    if (['student', 'free'].includes(u.role) && !u.reg_no) { u.reg_no = issueRegNo(); changed = true; }
    if (u.streak === undefined) { u.streak = 0; u.best_streak = 0; u.last_active = null; changed = true; }
  }
  // v11: settings block + weekly deadlines on already-installed quests.
  if (!data.settings) { data.settings = empty().settings; changed = true; }
  if (!data.settings.cert) { data.settings.cert = empty().settings.cert; changed = true; }
  if (!data.settings.bank) { data.settings.bank = empty().settings.bank; changed = true; }
  if (!data.settings.ambassador_gem_rates) { data.settings.ambassador_gem_rates = empty().settings.ambassador_gem_rates; changed = true; }
  if (data.settings.cert && data.settings.cert.ntn === undefined) { data.settings.cert.ntn = empty().settings.cert.ntn; changed = true; }
  if (data.settings.cert && data.settings.cert.cuin === undefined) { data.settings.cert.cuin = empty().settings.cert.cuin; changed = true; }
  // v19: single brand name. Databases seeded before this carry legacy org
  // names ("EchoLens Academy", "EchoLens AI Academy") that print on every
  // certificate, contract and offer letter - rewrite them once, in place.
  if (data.settings.cert) {
    const LEGACY_ORG = /^echolens\s*(ai\s*)?(academy|lms|learning)?$/i;
    const org = String(data.settings.cert.org || '').trim();
    if (!org || LEGACY_ORG.test(org)) { data.settings.cert.org = 'EchoLens Digital'; changed = true; }
    // v19: the CEO signature is the typed name only - drop any stored image.
    if (data.settings.cert.ceo_sig !== undefined) { delete data.settings.cert.ceo_sig; changed = true; }
  }
  if (!Array.isArray(data.contracts)) { data.contracts = []; changed = true; }
  if (data.seq.contracts === undefined) { data.seq.contracts = 0; changed = true; }
  // Ambassadors Portal: existing referral-only ambassador rows get a gems
  // total and the new collections are backfilled in.
  for (const t of ['ambassador_gem_events', 'ambassador_duties', 'ambassador_duty_status', 'ambassador_reports']) {
    if (!Array.isArray(data[t])) { data[t] = []; changed = true; }
    if (data.seq[t] === undefined) { data.seq[t] = 0; changed = true; }
  }
  if (data.settings && data.settings.ambassador_report_last_run === undefined) { data.settings.ambassador_report_last_run = null; changed = true; }
  if (data.settings && !data.settings.ambassador_report_signoff) { data.settings.ambassador_report_signoff = empty().settings.ambassador_report_signoff; changed = true; }
  for (const a of data.ambassadors) {
    if (a.gems === undefined) { a.gems = 0; changed = true; }
    if (a.university === undefined) { a.university = null; changed = true; }
    if (a.user_id === undefined) { a.user_id = null; changed = true; }
  }
  // Departments: generic org layer superseding the ambassador-only duty
  // system. Collections backfilled first, then (once, only if no department
  // exists yet - so HR's later edits are never overwritten on restart) four
  // defaults are seeded and auto-populated from existing data.
  for (const t of ['departments', 'department_members', 'department_tasks', 'department_task_status', 'department_announcements']) {
    if (!Array.isArray(data[t])) { data[t] = []; changed = true; }
    if (data.seq[t] === undefined) { data.seq[t] = 0; changed = true; }
  }
  // Accounts created before onboarding existed are grandfathered in; only
  // new instructor/staff/ambassador accounts are gated going forward.
  for (const u of data.users) {
    if (u.onboarding_complete === undefined) { u.onboarding_complete = true; changed = true; }
  }
  if (data.departments.length === 0) {
    const mkDept = (name) => {
      const d = { id: ++data.seq.departments, name, head_user_id: null, created_by: null, created_at: now() };
      data.departments.push(d);
      return d;
    };
    const addMember = (dept, userId) => {
      if (userId == null) return;
      if (data.department_members.some((m) => m.department_id === dept.id && m.user_id === Number(userId))) return;
      data.department_members.push({ id: ++data.seq.department_members, department_id: dept.id, user_id: Number(userId), added_by: null, added_at: now() });
    };
    const teachers = mkDept('Teachers');
    for (const u of data.users) if (u.role === 'instructor') addMember(teachers, u.id);
    const ambassadorsDept = mkDept('Ambassadors');
    for (const a of data.ambassadors) if (a.user_id) addMember(ambassadorsDept, a.user_id);
    const interns = mkDept('Interns');
    const staffDept = mkDept('Staff');
    for (const s of data.staff_records) addMember(s.employment_type === 'intern' ? interns : staffDept, s.user_id);
    changed = true;
  }
  // v17: registration/finance pipeline stage on pre-existing registrations.
  for (const r of data.registrations) {
    if (r.payment_stage === undefined) { r.payment_stage = r.status && r.status.added_to_course ? 'enrolled' : 'new'; changed = true; }
  }
  for (const q of data.quests) {
    if (q.deadline === undefined) { q.deadline = deadlineFromStart((data.batches.find((b) => b.id === q.batch_id) || {}).start_date, q.week); changed = true; }
  }
  // v12: unified events, leads, and their sequence counters.
  for (const t of ['events', 'event_entries', 'event_submissions', 'leads', 'open_submissions', 'registrations', 'public_announcements']) {
    if (!Array.isArray(data[t])) { data[t] = []; changed = true; }
    if (data.seq[t] === undefined) { data.seq[t] = 0; changed = true; }
  }
  if (correctLegacyShipLensSeries(data)) changed = true;
  // v12: every existing user with an email becomes a lead so the list is complete.
  for (const u of data.users) {
    if (u.email && ['student', 'free'].includes(u.role) && !data.leads.some((l) => l.email === u.email.toLowerCase())) {
      data.leads.push({ id: ++data.seq.leads, name: u.name, email: u.email.toLowerCase(), whatsapp: (u.profile || {}).phone || null, source: u.role === 'free' ? 'open' : 'portal', user_id: u.id, created_at: u.created_at || now(), updated_at: now() });
      changed = true;
    }
  }
  // v18: the Free Micro Courses (FC-01..FC-10) join existing databases on
  // boot - additive only, exactly like "Load official catalogue".
  for (const c of OFFICIAL_CATALOGUE) {
    if (c.code.startsWith('FC-') && !data.courses.some((x) => x.code === c.code)) { Courses.create(c); changed = true; }
  }
  // v18: certificates issued before this release carried grade/pass-mark/
  // AI-graded wording in `detail` - strip it from every already-issued
  // certificate so old ones match the new grade-free design too.
  for (const c of data.certificates) {
    if (c.detail && /score \d|pass mark|ai graded/i.test(c.detail)) { c.detail = null; changed = true; }
  }
  if (changed) save();
}

// Default deadline: end of the quest's week, counted from the cohort start date.
function deadlineFromStart(startDate, week) {
  if (!startDate) return null;
  const d = new Date(startDate + 'T00:00:00');
  if (isNaN(d)) return null;
  d.setDate(d.getDate() + (Number(week) || 1) * 7);
  return d.toISOString().slice(0, 10);
}
// Shifts a date or datetime-local string ('YYYY-MM-DD' or 'YYYY-MM-DDTHH:MM')
// by N days, keeping the same time of day. Used to derive the ShipLens task
// release / submission / results dates from the registration deadline alone.
function addDaysToDateTime(dt, days) {
  if (!dt) return null;
  const iso = String(dt).length === 10 ? `${dt}T00:00` : dt;
  const d = new Date(iso);
  if (isNaN(d)) return null;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 16);
}
const LATE_PENALTY = 0.20; // late submissions lose 20% of earned gems

// Tracks where the built-in compiler makes no sense: no-code automation,
// prompting, design, WordPress, and BI-tool courses. The task portal shows a
// clean written-answer workspace instead. Teachers can override per course.
const NO_IDE_TRACKS = new Set([
  'bc01-automation', 'bc02-prompting', 'bc03-everyday-ai',
  'sc05-ai-tools',
  'st01-wordpress', 'st02-graphic-design', 'st03-uiux', 'st06-ai-agents',
  // August 2026 additions without an in-browser coding component
  // (teachers can still switch the IDE on per batch; SQL+Power BI now
  // defaults ON because the compiler runs SQL natively):
  'bc06-git-freelance', 'bc07-excel-ai', 'bc08-canva-ai',
  'sc08-marketing-seo', 'sc09-freelancing', 'sc10-graphic-basics', 'sc11-content-ai',
  'st11-flutter', 'st12-video-editing', '3d01-modeling',
]);
function ideEnabled(bid) {
  const b = data.batches.find((x) => x.id === Number(bid));
  if (b && b.ide !== undefined && b.ide !== null) return !!b.ide; // teacher override wins
  const q = data.quests.find((x) => x.batch_id === Number(bid));
  return q ? !NO_IDE_TRACKS.has(q.track_key) : true;
}
function setIde(bid, enabled) {
  const b = data.batches.find((x) => x.id === Number(bid)); if (!b) return null;
  b.ide = !!enabled; save();
  return b.ide;
}

/* --------------------------- credential helpers --------------------------- */
function slugify(name) {
  return String(name).toLowerCase().trim().replace(/[^a-z0-9\s.]/g, '').replace(/\s+/g, '.').replace(/\.+/g, '.') || 'user';
}
function uniqueUsername(name) {
  // Plain handle (e.g. "bilal.ahmed"), deliberately NOT email-shaped: a
  // username is not an inbox. Used only for accounts created without an
  // email; everyone else gets a derived category username (below).
  const base = slugify(name);
  let candidate = base, i = 1;
  const taken = new Set([...data.issued_usernames, ...data.users.map((u) => u.username)]);
  while (taken.has(candidate)) { i += 1; candidate = `${base}${i}`; }
  data.issued_usernames.push(candidate);
  return candidate;
}
// v18: accounts registered with an email get a category username - the same
// local part, with the domain swapped for the department's own namespace:
// tahir@gmail.com as a student -> tahir@student.echolens. Sign-in continues
// to accept username, email, or reg no interchangeably.
const ROLE_USERNAME_DOMAIN = {
  student: 'student.echolens', free: 'open.echolens', admin: 'admin.echolens',
  instructor: 'teacher.echolens', coordinator: 'coordinator.echolens',
  hr: 'hr.echolens', finance: 'finance.echolens',
  student_coordinator: 'admissions.echolens', staff: 'staff.echolens',
  ambassador: 'ambassador.echolens', recruiter: 'recruiter.echolens',
};
// Recruiter accounts (Talent Marketplace) go through this instead of
// ONBOARDING_ROLES/CONTRACT_ROLES - their equivalent gate is admin
// verification (status: pending/needs_info/rejected/approved), checked by
// requireRecruiter in server.js, not a first-login profile form.
const RECRUITER_STATUSES = ['pending', 'approved', 'rejected', 'needs_info'];
// Roles that must complete a first-login profile form (contact/address/
// qualifications, plus documents for instructors) before using their portal
// - see requireOnboarding() in dashboard.js and POST /api/me/onboarding.
// Single source of truth, reused in Users.create, updateProfile and the
// server-side gate instead of four separately-typed copies of this list.
const ONBOARDING_ROLES = ['instructor', 'staff', 'ambassador', 'hr'];
// Of the onboarding roles, which ones go on to a contract + offer-letter
// pipeline after onboarding (see Contracts below and POST /api/me/onboarding
// in server.js). Staff/intern stop at onboarding; hr has no contract either.
const CONTRACT_ROLES = ['ambassador', 'instructor'];
function usernameFromEmail(email, role) {
  const local = String(email || '').split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'user';
  const domain = ROLE_USERNAME_DOMAIN[role] || 'echolens';
  const taken = new Set([...data.issued_usernames, ...data.users.map((u) => u.username).filter(Boolean)].map((s) => String(s).toLowerCase()));
  let candidate = `${local}@${domain}`, i = 1;
  while (taken.has(candidate)) { i += 1; candidate = `${local}${i}@${domain}`; }
  data.issued_usernames.push(candidate);
  return candidate;
}
function issueRegNo() {
  // Unique 6-7 digit number, never reused (persistent registry).
  const taken = new Set([...(data.issued_regnos || []), ...data.users.map((u) => u.reg_no).filter(Boolean)]);
  let reg;
  do {
    const digits = Math.random() < 0.5 ? 6 : 7;
    const min = 10 ** (digits - 1), max = 10 ** digits - 1;
    reg = String(crypto.randomInt(min, max + 1));
  } while (taken.has(reg));
  data.issued_regnos.push(reg);
  return reg;
}
function randomPassword() {
  const words = ['echo', 'lens', 'nova', 'beam', 'prism', 'delta', 'orbit', 'pixel', 'karachi', 'lahore', 'indus', 'quartz'];
  const w = () => words[crypto.randomInt(words.length)];
  return `${w()}-${w()}-${crypto.randomInt(10, 99)}`;
}

/* -------------------------------- users -------------------------------- */
const Users = {
  byId(id) { return data.users.find((u) => u.id === Number(id)) || null; },
  byLogin(login) {
    const s = String(login).trim().toLowerCase();
    return data.users.find((u) => (u.username && u.username.toLowerCase() === s) || (u.email && u.email.toLowerCase() === s) || (u.reg_no && u.reg_no === s)) || null;
  },
  // v18: one email can back accounts in several portals (each with its own
  // category username), so email lookups can match more than one account.
  allByLogin(login) {
    const s = String(login).trim().toLowerCase();
    return data.users.filter((u) => (u.username && u.username.toLowerCase() === s) || (u.email && u.email.toLowerCase() === s) || (u.reg_no && u.reg_no === s));
  },
  byReg(reg) { return data.users.find((u) => u.reg_no === String(reg).trim()) || null; },
  all() { return data.users.slice().sort((a, b) => a.name.localeCompare(b.name)); },
  countByRole(role) { return data.users.filter((u) => u.role === role).length; },
  create({ name, role, email = null, username = null }) {
    // v18: any account registered with an email gets a derived category
    // username (tahir@gmail.com + student -> tahir@student.echolens),
    // regardless of what the caller passed. Email-less flows keep the
    // name-based handle.
    if (email) username = usernameFromEmail(email, role);
    else username = username || uniqueUsername(name);
    const password = randomPassword();
    const u = {
      id: nextId('users'), name: String(name).trim(), role, username, email,
      reg_no: ['student', 'free'].includes(role) ? issueRegNo() : null,
      password_hash: bcrypt.hashSync(password, 10),
      profile: {}, streak: 0, best_streak: 0, last_active: null, created_at: now(),
      // Instructors, staff, ambassadors and HR must complete a first-login
      // profile (contact/address/qualifications) before using their portal -
      // see requireOnboarding() in dashboard.js and POST /api/me/onboarding.
      onboarding_complete: !ONBOARDING_ROLES.includes(role),
    };
    data.users.push(u); save();
    return { user: u, password };
  },
  byGoogleSub(sub) { return data.users.find((u) => u.google_sub === String(sub)) || null; },
  findOrCreateGoogle({ sub, name, email }) {
    let u = Users.byGoogleSub(sub);
    if (u) return u;
    // If the email matches an existing LEARNER account, link Google to it
    // instead of creating a duplicate. Staff/department accounts sharing the
    // email are left alone - the person gets a separate free account, in line
    // with one-email-many-portals.
    u = email ? data.users.find((x) => ['free', 'student'].includes(x.role) && x.email && x.email.toLowerCase() === email.toLowerCase()) : null;
    if (u) { u.google_sub = String(sub); save(); return u; }
    u = {
      id: nextId('users'), name: String(name || 'Learner').trim(), role: 'free',
      username: email ? usernameFromEmail(email, 'free') : null, email: email || null, google_sub: String(sub),
      reg_no: issueRegNo(), password_hash: null,
      profile: {}, streak: 0, best_streak: 0, last_active: null, created_at: now(),
    };
    data.users.push(u); save();
    return u;
  },
  createFixed({ name, role, username, email, password }) {
    const u = {
      id: nextId('users'), name, role, username, email,
      reg_no: role === 'student' ? issueRegNo() : null,
      password_hash: bcrypt.hashSync(password, 10),
      profile: {}, streak: 0, best_streak: 0, last_active: null, created_at: now(),
    };
    data.users.push(u); data.issued_usernames.push(username); save();
    return u;
  },
  // Re-derives the category username after a role change (e.g. a free open
  // account becoming a paying student moves from @open.echolens to
  // @student.echolens). No-op for accounts without an email.
  deriveUsername(id) {
    const u = Users.byId(id); if (!u || !u.email) return u;
    u.username = usernameFromEmail(u.email, u.role); save();
    return u;
  },
  setPassword(id, plain) {
    const u = Users.byId(id); if (!u) return null;
    u.password_hash = bcrypt.hashSync(plain, 10); save();
    return u;
  },
  resetPassword(id) {
    // Admin reset: keeps the account (and all gems, submissions, enrollments).
    const u = Users.byId(id); if (!u) return null;
    const password = randomPassword();
    u.password_hash = bcrypt.hashSync(password, 10); save();
    return { user: u, password };
  },
  // Institute-grade profile fields. Students and staff share the base set;
  // staff get professional fields on top. Unknown keys are dropped.
  PROFILE_FIELDS: {
    base: ['marketing_opt_in', 'phone', 'whatsapp', 'dob', 'gender', 'cnic', 'father_name', 'address', 'city', 'education', 'institute', 'university', 'degree', 'study_year', 'university_reg_no', 'emergency_contact', 'goal', 'links'],
    staff: ['designation', 'qualification', 'expertise', 'experience_years', 'joining_date', 'office_hours'],
  },
  // The signup age/permission declaration. Deliberately NOT in PROFILE_FIELDS,
  // so updateProfile() cannot overwrite it - a learner editing their profile
  // must not be able to rewrite what they declared, or when. updateProfile
  // spreads the existing profile, so this key survives every later edit.
  // is_minor is the field the public-visibility predicate reads. It is only
  // ever written here, never through updateProfile, so a learner cannot
  // re-declare themselves an adult by editing their profile.
  recordAgeDeclaration(id, { version, text, source, is_minor, recorded_by = null }) {
    const u = Users.byId(id); if (!u) return null;
    u.profile = {
      ...(u.profile || {}),
      age_declaration: { version, text, source, is_minor: is_minor === true, recorded_by, at: now() },
    };
    save();
    return u;
  },
  // FAIL CLOSED. A profile, listing or contact request is allowed only when the
  // account has explicitly declared it is NOT a minor. Missing, null, undefined,
  // a legacy account that never declared, a half-written record - every one of
  // those is treated as a minor and stays out of public view.
  isPubliclyVisible(u) {
    return !!u && u.profile && u.profile.age_declaration
      ? u.profile.age_declaration.is_minor === false
      : false;
  },
  lacksAgeDeclaration() {
    return data.users.filter((u) => !(u.profile && u.profile.age_declaration
      && typeof u.profile.age_declaration.is_minor === 'boolean'));
  },
  updateProfile(id, profile) {
    const u = Users.byId(id); if (!u) return null;
    const allowed = [...Users.PROFILE_FIELDS.base, ...(['instructor', 'admin', 'coordinator', 'staff', 'ambassador', 'hr'].includes(u.role) ? Users.PROFILE_FIELDS.staff : [])];
    const clean = {};
    for (const k of allowed) if (profile[k] !== undefined) clean[k] = String(profile[k]).slice(0, 300);
    u.profile = { ...(u.profile || {}), ...clean };
    for (const k of Object.keys(u.profile)) if (u.profile[k] === '') delete u.profile[k];
    save();
    return u;
  },
  learnerProfileComplete(user) {
    if (!user || !['student', 'free'].includes(user.role)) return true;
    const p = user.profile || {};
    return ['phone', 'city', 'university', 'degree', 'study_year'].every((key) => String(p[key] || '').trim().length > 0);
  },
  setOnboarded(id) { const u = Users.byId(id); if (!u) return null; u.onboarding_complete = true; save(); return u; },
  // HR-set short specialization highlight shown on the instructor's record
  // (e.g. "AI Automation Instructor", "Web Developer") - not self-editable,
  // and not part of the generic profile whitelist above.
  setInstructorTag(id, tag) {
    const u = Users.byId(id); if (!u) return null;
    u.profile = { ...(u.profile || {}) };
    const t = String(tag || '').trim().slice(0, 80);
    if (t) u.profile.instructor_tag = t; else delete u.profile.instructor_tag;
    save();
    return u;
  },
  // Instructor-only mandatory document uploads (degree/transcript/
  // certification), collected at onboarding - see POST /api/me/onboarding.
  // Stored as arrays of {filename, original_name}, separate from the
  // string-only profile whitelist in updateProfile.
  setInstructorDocs(id, { degree_files, transcript_files, certification_files }) {
    const u = Users.byId(id); if (!u) return null;
    u.profile = { ...(u.profile || {}) };
    if (degree_files) u.profile.degree_files = degree_files;
    if (transcript_files) u.profile.transcript_files = transcript_files;
    if (certification_files) u.profile.certification_files = certification_files;
    save();
    return u;
  },
  setAvatar(id, url) { const u = Users.byId(id); if (!u) return null; u.avatar = url; save(); return u; },
  setSignature(id, url) { const u = Users.byId(id); if (!u) return null; u.signature = url; save(); return u; },
  remove(id) {
    const uid = Number(id);
    data.users = data.users.filter((u) => u.id !== uid);
    data.enrollments = data.enrollments.filter((e) => e.user_id !== uid);
    for (const b of data.batches) b.instructor_ids = (b.instructor_ids || []).filter((i) => i !== uid);
    save();
  },
  publicView(u) {
    if (!u) return null;
    const gems = totalGemsForStudent(u.id);
    return {
      name: u.name, reg_no: u.reg_no, gems,
      stage: stageFor(gems), streak: u.streak || 0, best_streak: u.best_streak || 0,
      badges: badgesFor(u), courses: coursesForUser(u).map((c) => ({ title: c.title, name: c.name })),
      member_since: (u.created_at || '').slice(0, 10),
    };
  },
  // Talent Marketplace: a recruiter is a `users` row like any other role -
  // same auth, same login endpoint - with these extra fields layered on
  // top. New accounts always start `pending`; only an admin action (see
  // server.js's /api/admin/recruiters/:id/* routes) moves them on.
  createRecruiter({ name, email, company_id, designation, city, hiring_note, override_requested, override_reason }) {
    const { user, password } = Users.create({ name, role: 'recruiter', email, username: null });
    user.company_id = Number(company_id);
    user.designation = designation || null;
    user.city = city || null;
    user.hiring_note = hiring_note || null;
    user.status = 'pending';
    user.status_reason = null;
    user.override_requested = !!override_requested;
    user.override_reason = override_requested ? (override_reason || null) : null;
    user.approved_by = null;
    user.approved_at = null;
    save();
    return { user, password };
  },
  setRecruiterStatus(id, status, { reason = null, by = null } = {}) {
    const u = Users.byId(id);
    if (!u || u.role !== 'recruiter') return null;
    if (!RECRUITER_STATUSES.includes(status)) return null;
    u.status = status;
    u.status_reason = reason;
    if (status === 'approved') { u.approved_by = by; u.approved_at = now(); }
    else { u.approved_by = null; u.approved_at = null; }
    save();
    return u;
  },
  resubmitRecruiter(id, { company_id, designation, city, hiring_note } = {}) {
    const u = Users.byId(id);
    if (!u || u.role !== 'recruiter' || u.status !== 'needs_info') return null;
    if (company_id != null) u.company_id = Number(company_id);
    if (designation !== undefined) u.designation = designation || null;
    if (city !== undefined) u.city = city || null;
    if (hiring_note !== undefined) u.hiring_note = hiring_note || null;
    u.status = 'pending';
    u.status_reason = null;
    save();
    return u;
  },
};

/* ------------------------- Talent Marketplace: companies ------------------------- */
// Keyed by normalised work-email domain - every recruiter whose email
// shares a domain links to the same company row ("recruiter_seats").
function normalizeDomain(email) {
  return String(email || '').trim().toLowerCase().split('@')[1] || '';
}
const Companies = {
  all() { return data.companies.slice(); },
  byId(id) { return data.companies.find((c) => c.id === Number(id)) || null; },
  findByDomain(domain) { return data.companies.find((c) => c.domain === domain) || null; },
  create({ domain, name, website = null, size_band = null }) {
    const c = { id: nextId('companies'), domain, name: String(name).trim(), website: website || null, size_band: size_band || null, created_at: now() };
    data.companies.push(c); save();
    return c;
  },
  // Signup always finds-or-creates by domain, so seats never duplicate a
  // company row - only the FIRST recruiter from a domain sets its profile.
  findOrCreateByEmail(email, { name, website, size_band }) {
    const domain = normalizeDomain(email);
    return Companies.findByDomain(domain) || Companies.create({ domain, name, website, size_band });
  },
};

/* --------------------------- Talent Marketplace: audit log --------------------------- */
// Generic append-only trail - Phase 1 uses it for recruiter verification
// decisions; later phases add contact reveals, unpublish actions, and
// other admin overrides onto the same table.
const AuditLog = {
  all() { return data.audit_log.slice().sort((a, b) => b.id - a.id); },
  forTarget(target_type, target_id) { return AuditLog.all().filter((a) => a.target_type === target_type && a.target_id === Number(target_id)); },
  // target_type is a required, non-nullable column in Postgres (schema.prisma's
  // AuditLog.targetType) - a caller that forgets it doesn't fail loudly in the
  // JSON store (undefined just isn't written), but crashes the WHOLE Postgres
  // flush batch (and everything else queued with it) once that record reaches
  // Prisma. Defaulting here, rather than trusting every call site to remember
  // it, is the actual fix - same lesson as the final_project flush-crash fix.
  record({ actor_id = null, action, target_type, target_id = null, detail = null, deferSave }) {
    const e = { id: nextId('audit_log'), actor_id: actor_id != null ? Number(actor_id) : null, action, target_type: target_type || 'system', target_id: target_id != null ? Number(target_id) : null, detail, at: now() };
    data.audit_log.push(e); if (!deferSave) save();
    return e;
  },
};

/* ----------------------------- activity/streaks ----------------------------- */
function touchActivity(user) {
  // Called once per EVERY authenticated request (authRequired) - reads
  // included - so this gate is the only thing standing between "opening a
  // lesson" and a full snapshot diff + Postgres flush. It's calendar-day
  // granularity, not a rolling N-minute window, on purpose: streak below
  // is inherently a day-boundary calculation (yesterday vs not), and
  // nothing that reads last_active - the risk report's inactive-day count,
  // the profile's "last active <date>" display - needs anything finer.
  // A minute-level staleness check layered on top would risk silently
  // dropping the streak's own day-rollover if two requests landed a few
  // minutes apart but on opposite sides of midnight, for no benefit over
  // this already-coarser gate.
  //
  // v21 fix: this gate was correct in design but silently never matched in
  // Postgres mode - `last_active` round-tripped through schema-map.js's
  // general TIMESTAMP_COLUMNS path, which always appends a time-of-day
  // ("...00:00:00"), so `=== today()` was comparing a bare date to a
  // datetime and could never be true. Every request re-entered this branch,
  // which is what the Part A load test's flush-per-request numbers were
  // actually measuring. Fixed at the source in schema-map.js
  // (DATE_ONLY_COLUMNS_BY_TABLE) rather than here, so this function's own
  // logic - and streak's date-only semantics - didn't need to change.
  const u = Users.byId(user.id); if (!u || !['student', 'free'].includes(u.role)) return;
  const t = today();
  if (u.last_active === t) return;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  u.streak = u.last_active === yesterday ? (u.streak || 0) + 1 : 1;
  u.best_streak = Math.max(u.best_streak || 0, u.streak);
  u.last_active = t;
  const bonus = STREAK_MILESTONES[u.streak];
  if (bonus) GemEvents.create({ user_id: u.id, batch_id: null, amount: bonus, source: 'streak', note: `${u.streak}-day streak bonus` });
  save();
}

/* ------------------------------- gem events ------------------------------- */
const GemEvents = {
  // reference_type/reference_id: an optional real dedup key for "award this
  // exactly once" sources (e.g. Showcase.awardPublishGems below), backed by
  // gem_events' own @@unique([userId, referenceType, referenceId]) - both
  // null (the default) for every other source, exactly like every gem
  // event before this feature existed.
  create({ user_id, batch_id = null, amount, source, note = null, by = null, reference_type = null, reference_id = null }) {
    const ev = {
      id: nextId('gem_events'), user_id: Number(user_id), batch_id: batch_id ? Number(batch_id) : null,
      amount: Math.round(Number(amount) || 0), source, note, by, at: now(),
      reference_type, reference_id: reference_id != null ? String(reference_id) : null,
    };
    data.gem_events.push(ev); save();
    return ev;
  },
  forStudent(uid) { return data.gem_events.filter((e) => e.user_id === Number(uid)); },
};

/* ------------------------------ gamification ------------------------------ */
function stageFor(gems) {
  let current = STAGES[0], next = null;
  for (let i = 0; i < STAGES.length; i++) {
    if (gems >= STAGES[i].min) { current = STAGES[i]; next = STAGES[i + 1] || null; }
  }
  const span = next ? next.min - current.min : 1;
  const into = next ? gems - current.min : 1;
  return {
    key: current.key, name: current.name, min: current.min,
    next: next ? { key: next.key, name: next.name, min: next.min } : null,
    progress: next ? Math.min(100, Math.round((into / span) * 100)) : 100,
    to_next: next ? next.min - gems : 0,
  };
}
function gemLevel(gems) { return stageFor(gems).name; } // kept for v3 compatibility

function submissionGems(uid, aids = null) {
  return data.submissions
    .filter((s) => s.user_id === Number(uid) && (aids ? aids.includes(s.assignment_id) : true))
    .reduce((sum, s) => sum + (s.gems || 0), 0);
}
function totalGemsForStudent(uid) {
  return submissionGems(uid) + GemEvents.forStudent(uid).reduce((s, e) => s + e.amount, 0) + questGemsGlobal(uid) + openQuestGemsGlobal(uid);
}
/**
 * Every student's gem total in one pass over each source collection -
 * O(submissions + gem_events + quest_submissions + open_submissions) once,
 * instead of calling totalGemsForStudent() per student (which re-scans all
 * four collections for every single student: O(students × rows)). Same
 * four sources, same rule (plain sum, no per-source cap or weighting) as
 * totalGemsForStudent() - see gem-totals.test.js, which asserts the two
 * agree exactly across a synthetic multi-source dataset. That function
 * stays as the single-student entry point (used all over the app, e.g. a
 * student's own profile) - this is only for "every student's total at
 * once" call sites (leaderboard, admin overview total_gems).
 */
function gemTotalsByUser() {
  const totals = new Map();
  const add = (uid, amount) => { if (amount) totals.set(uid, (totals.get(uid) || 0) + amount); };
  for (const s of data.submissions) add(s.user_id, s.gems || 0);
  for (const e of data.gem_events) add(e.user_id, e.amount || 0);
  for (const s of data.quest_submissions) add(s.user_id, s.gems || 0);
  for (const s of data.open_submissions) add(s.user_id, s.gems || 0);
  return totals;
}
function gemsForStudentInBatch(uid, bid) {
  const aids = data.assignments.filter((a) => a.batch_id === Number(bid)).map((a) => a.id);
  const ev = data.gem_events.filter((e) => e.user_id === Number(uid) && e.batch_id === Number(bid)).reduce((s, e) => s + e.amount, 0);
  return submissionGems(uid, aids) + ev + Quests.trackGems(uid, bid);
}
function badgesFor(u) {
  const out = [];
  const gems = totalGemsForStudent(u.id);
  const st = stageFor(gems);
  out.push({ key: `stage-${st.key}`, label: `${st.name} stage`, kind: 'stage' });
  for (const d of Object.keys(STREAK_MILESTONES)) {
    if ((u.best_streak || 0) >= Number(d)) out.push({ key: `streak-${d}`, label: `${d}-day streak`, kind: 'streak' });
  }
  const wins = data.challenge_submissions.filter((cs) => cs.user_id === u.id && cs.status === 'approved').length;
  if (wins >= 1) out.push({ key: 'challenge-1', label: 'Challenge solved', kind: 'moment' });
  if (wins >= 5) out.push({ key: 'challenge-5', label: '5 challenges solved', kind: 'moment' });
  const subs = [...data.submissions.filter((s) => s.user_id === u.id), ...data.quest_submissions.filter((s) => s.user_id === u.id)];
  if (subs.length) out.push({ key: 'first-submit', label: 'First submission', kind: 'moment' });
  if (subs.some((s) => (s.grade || 0) >= 90)) out.push({ key: 'top-marks', label: '90%+ on a task', kind: 'moment' });
  // Course completion: the quest track fully passed (or, for legacy courses
  // without a track, every old assignment graded).
  for (const e of data.enrollments.filter((x) => x.user_id === u.id)) {
    const b = Batches.byId(e.batch_id); const c = b ? Courses.byId(b.course_id) : null;
    if (Quests.installed(e.batch_id)) {
      const prog = Quests.progress(u.id, e.batch_id);
      if (prog && prog.completed) out.push({ key: `complete-${e.batch_id}`, label: `Completed ${c ? c.title : 'a course'}`, kind: 'course' });
    } else {
      const aids = data.assignments.filter((a) => a.batch_id === e.batch_id).map((a) => a.id);
      if (aids.length && aids.every((aid) => data.submissions.some((s) => s.user_id === u.id && s.assignment_id === aid && s.grade != null))) {
        out.push({ key: `complete-${e.batch_id}`, label: `Completed ${c ? c.title : 'a course'}`, kind: 'course' });
      }
    }
  }
  return out;
}
// The gem ledger the student sees. Gems are earned from four places, but
// only manual awards and streak bonuses were ever written to gem_events - so
// a student could be graded 90% on a quest, watch their total jump, and see
// an empty activity feed. This merges all four sources into one time-ordered
// view.
//
// IMPORTANT: this is a read-only projection. It must never write gem_events
// for quest/assignment gems, because totalGemsForStudent() already counts
// those from their own tables - recording them again would double every
// student's balance.
function gemLedger(uid) {
  const id = Number(uid);
  const out = GemEvents.forStudent(id).map((e) => ({
    at: e.at, amount: e.amount, source: e.source, note: e.note, batch_id: e.batch_id || null,
  }));
  for (const s of data.quest_submissions) {
    if (s.user_id !== id || !s.gems || s.graded_at == null) continue;
    const q = data.quests.find((x) => x.id === s.quest_id);
    const p = q && q.problems ? q.problems.find((x) => x.pid === s.pid) : null;
    out.push({
      at: s.graded_at, amount: s.gems, source: 'quest',
      note: p && p.title ? `${p.title}${q ? ` (Level ${q.no})` : ''} - graded ${s.grade}%` : `Quest task graded ${s.grade}%`,
      batch_id: q ? q.batch_id : null,
    });
  }
  for (const s of data.open_submissions) {
    if (s.user_id !== id || !s.gems || s.graded_at == null) continue;
    out.push({ at: s.graded_at, amount: s.gems, source: 'open_quest', note: `Free course task graded ${s.grade}%`, batch_id: null });
  }
  for (const s of data.submissions) {
    if (s.user_id !== id || !s.gems || s.graded_at == null) continue;
    const a = data.assignments.find((x) => x.id === s.assignment_id);
    out.push({
      at: s.graded_at, amount: s.gems, source: 'assignment',
      note: a && a.title ? `${a.title} - graded ${s.grade}%` : `Assignment graded ${s.grade}%`,
      batch_id: a ? a.batch_id : null,
    });
  }
  return out.sort((x, y) => String(x.at).localeCompare(String(y.at)));
}
function gamifyFor(u) {
  const gems = totalGemsForStudent(u.id);
  return {
    gems, stage: stageFor(gems), streak: u.streak || 0, best_streak: u.best_streak || 0,
    badges: badgesFor(u), stages: STAGES,
    recent_events: gemLedger(u.id).slice(-6).reverse(),
  };
}

/* ------------------------------- courses ------------------------------- */
const Courses = {
  byId(id) { return data.courses.find((c) => c.id === Number(id)) || null; },
  byCode(code) { return data.courses.find((c) => c.code === String(code || '').toUpperCase()) || null; },
  all() { return data.courses.slice(); },
  create(c) { const id = nextId('courses'); data.courses.push({ id, ...c, created_at: now() }); save(); return id; },
  remove(id) { data.courses = data.courses.filter((c) => c.id !== Number(id)); save(); },
};

/* ------------------------- upcoming (admin-created) courses ------------------------- */
const upcoming = require('./upcoming-courses');
const freeLevels = require('./free-course-levels');
const UpcomingCourses = {
  rows() {
    if (!data.settings) data.settings = empty().settings;
    if (!Array.isArray(data.settings.upcoming_courses)) data.settings.upcoming_courses = [];
    return data.settings.upcoming_courses;
  },
  all() { return UpcomingCourses.rows().slice().sort((a, b) => b.id - a.id).map((c) => ({ ...c, phase: upcoming.phase(c) })); },
  byId(id) { return UpcomingCourses.rows().find((c) => c.id === Number(id)) || null; },
  byCode(code) { const k = String(code || '').trim().toUpperCase(); return k ? UpcomingCourses.rows().find((c) => c.code === k) || null : null; },
  /** Public list: published and registration not yet closed, soonest start first. */
  listed() {
    const today = upcoming.todayPk();
    return UpcomingCourses.rows().filter((c) => upcoming.isListed(c, today))
      .sort((a, b) => String(a.classes_start || a.reg_closes).localeCompare(String(b.classes_start || b.reg_closes)))
      .map((c) => upcoming.publicView(c, today));
  },
  // Admissions makes batches, challans and enrolments against data.courses,
  // so every upcoming course keeps a matching row there.
  syncCourse(c) {
    const fields = { code: c.code, title: c.title, tier: 'Upcoming Course', level: c.level, weeks: c.weeks || null, hours: c.hours || null, price_pkr: c.price_pkr, summary: c.tagline || String(c.description || '').slice(0, 300) || null, badges: [], free_mode: null };
    const row = Courses.byCode(c.code);
    if (row) Object.assign(row, fields); else data.courses.push({ id: nextId('courses'), ...fields, created_at: now() });
  },
  create(b, by) {
    const rec = upcoming.normalize(b);
    const err = upcoming.validate(rec); if (err) return { error: err };
    const rows = UpcomingCourses.rows();
    const id = rows.reduce((m, c) => Math.max(m, c.id), 0) + 1;
    let code = String(b.code || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20) || ('UC-' + (100 + id));
    if (UpcomingCourses.byCode(code) || OFFICIAL_CATALOGUE.some((o) => o.code === code) || (Courses.byCode(code) && !b.code)) code = 'UC-' + (100 + id) + '-' + crypto.randomInt(10, 99);
    else if (Courses.byCode(code)) return { error: 'That course code is already used by another course. Choose another or leave it empty.' };
    Object.assign(rec, { id, code, created_by: by || null, created_at: now(), updated_at: now() });
    rows.push(rec); UpcomingCourses.syncCourse(rec); save();
    return { course: { ...rec, phase: upcoming.phase(rec) } };
  },
  update(id, b) {
    const prev = UpcomingCourses.byId(id); if (!prev) return { error: 'Course not found.', status: 404 };
    const rec = upcoming.normalize(b, prev);
    const err = upcoming.validate(rec); if (err) return { error: err };
    rec.code = prev.code; rec.id = prev.id; rec.updated_at = now();
    Object.assign(prev, rec); UpcomingCourses.syncCourse(prev); save();
    return { course: { ...prev, phase: upcoming.phase(prev) } };
  },
  /** Paid catalogue courses an admin can schedule, each with its ready-made outline. */
  catalogue() {
    const rows = UpcomingCourses.rows();
    return OFFICIAL_CATALOGUE.filter((c) => Number(c.price_pkr) > 0).map((c) => {
      const t = Quests.tracks({ includeUnpublished: true }).find((x) => x.course_code === c.code);
      const tpl = upcoming.templateFrom(c, t ? Quests.trackDef(t.key) : null);
      const cohorts = rows.filter((r) => r.source_code === c.code);
      return { ...tpl, code: c.code, tier: c.tier, modules: tpl.syllabus.length,
        cohorts: cohorts.length, listed_cohorts: cohorts.filter((r) => upcoming.isListed(r)).length };
    });
  },
  /**
   * Schedule a cohort of an existing catalogue course: the details come from
   * the catalogue, the request only sets dates, schedule and (optionally) the
   * fee, seats, format and instructor.
   */
  schedule(b, by) {
    const src = UpcomingCourses.catalogue().find((c) => c.code === String(b.from_code || '').trim().toUpperCase());
    if (!src) return { error: 'Choose a course from the catalogue.' };
    const days = upcoming.weekdays(b.class_days).map((i) => upcoming.WEEKDAYS[i]).join(', ') || null;
    const start = b.classes_start || null;
    const label = upcoming.monthLabel(start || b.reg_closes);
    const generated = upcoming.scheduleDates(start, b.classes_end, days);
    const rec = {
      title: label ? `${src.title} - ${label} cohort` : src.title,
      tagline: src.tagline, description: src.description, duration: src.duration, weeks: src.weeks, hours: src.hours,
      outcomes: src.outcomes, syllabus: src.syllabus, prerequisites: src.prerequisites, source_code: src.code,
      price_pkr: Number(b.price_pkr) > 0 ? b.price_pkr : src.price_pkr,
      seats: b.seats, mode: b.mode || 'Online (live)', level: b.level || 'All levels', instructor: b.instructor,
      reg_opens: b.reg_opens, reg_closes: b.reg_closes, classes_start: start, classes_end: b.classes_end,
      class_days: days, class_time: b.class_time, class_dates: generated,
      published: b.published !== false && b.published !== 'false',
    };
    // Code: catalogue code + start month, e.g. ST-05-2701; a second cohort that month gets -B, -C ...
    const ym = String(start || b.reg_closes || '').replace(/^\d{2}(\d{2})-(\d{2}).*$/, '$1$2');
    let code = /^\d{4}$/.test(ym) ? `${src.code}-${ym}` : '';
    for (let i = 0; code && (UpcomingCourses.byCode(code) || Courses.byCode(code)); i++) code = `${src.code}-${ym}-${String.fromCharCode(66 + i)}`;
    return UpcomingCourses.create({ ...rec, code }, by);
  },
  // The data.courses row stays: registrations, challans and batches may
  // still point at it.
  remove(id) {
    const rows = UpcomingCourses.rows(), i = rows.findIndex((c) => c.id === Number(id));
    if (i < 0) return false;
    rows.splice(i, 1); save(); return true;
  },
};

/* ------------------------------- batches ------------------------------- */
function batchCode() {
  let code;
  do { code = 'EL-' + crypto.randomInt(1000, 9999); } while (data.batches.some((b) => b.code === code));
  return code;
}
const Batches = {
  byId(id) { return data.batches.find((b) => b.id === Number(id)) || null; },
  all() { return data.batches.map((b) => Batches.decorate(b)); },
  create({ course_id, name, start_date, status = 'running', instructor_ids = [] }) {
    const b = { id: nextId('batches'), course_id: Number(course_id), code: batchCode(), name, start_date, status, instructor_ids: instructor_ids.map(Number), partner: false, created_at: now() };
    data.batches.push(b); save();
    return b;
  },
  // v24: "this course is offered in collaboration with" the partner org in
  // settings.partner - every certificate issued for this batch, manual or
  // auto (issue-all), carries that flag from here.
  setPartner(id, on) {
    const b = Batches.byId(id); if (!b) return null;
    b.partner = !!on; save();
    return b.partner;
  },
  addTeacher(bid, uid) {
    const b = Batches.byId(bid); if (!b) return null;
    if (!b.instructor_ids.includes(Number(uid))) { b.instructor_ids.push(Number(uid)); save(); }
    return b;
  },
  removeTeacher(bid, uid) {
    const b = Batches.byId(bid); if (!b) return null;
    b.instructor_ids = b.instructor_ids.filter((i) => i !== Number(uid)); save();
    return b;
  },
  decorate(b) {
    if (!b) return null;
    const c = Courses.byId(b.course_id) || {};
    const teachers = (b.instructor_ids || []).map((id) => Users.byId(id)).filter(Boolean).map((t) => ({ id: t.id, name: t.name }));
    const questPoints = data.quests.filter((q) => q.batch_id === b.id)
      .reduce((s, q) => s + q.problems.reduce((s2, p) => s2 + (p.points || DEFAULT_ASSIGNMENT_POINTS), 0), 0);
    const legacyPoints = data.assignments.filter((a) => a.batch_id === b.id).reduce((s, a) => s + (a.points || DEFAULT_ASSIGNMENT_POINTS), 0);
    const points = questPoints + legacyPoints;
    return {
      ...b, title: c.title, tier: c.tier, level: c.level, weeks: c.weeks, hours: c.hours, summary: c.summary,
      teachers, teacher_names: teachers.map((t) => t.name).join(', ') || null,
      students: data.enrollments.filter((e) => e.batch_id === b.id).length,
      gems_possible: points,
    };
  },
  remove(id) {
    const bid = Number(id);
    const aids = data.assignments.filter((a) => a.batch_id === bid).map((a) => a.id);
    data.batches = data.batches.filter((b) => b.id !== bid);
    data.enrollments = data.enrollments.filter((e) => e.batch_id !== bid);
    data.sessions = data.sessions.filter((s) => s.batch_id !== bid);
    data.lessons = data.lessons.filter((l) => l.batch_id !== bid);
    data.assignments = data.assignments.filter((a) => a.batch_id !== bid);
    data.submissions = data.submissions.filter((s) => !aids.includes(s.assignment_id));
    data.announcements = data.announcements.filter((a) => a.batch_id !== bid);
    data.gem_events = data.gem_events.filter((e) => e.batch_id !== bid);
    save();
  },
};

/* ------------------------------ enrollments ------------------------------ */
const Enrollments = {
  create(uid, bid) {
    if (data.enrollments.some((e) => e.user_id === Number(uid) && e.batch_id === Number(bid))) return null; // already enrolled; multi-course is fine, duplicates are not
    const e = { id: nextId('enrollments'), user_id: Number(uid), batch_id: Number(bid), created_at: now() };
    data.enrollments.push(e); save();
    return e;
  },
  remove(uid, bid) { data.enrollments = data.enrollments.filter((e) => !(e.user_id === Number(uid) && e.batch_id === Number(bid))); save(); },
  studentsForBatch(bid) {
    return data.enrollments.filter((e) => e.batch_id === Number(bid)).map((e) => Users.byId(e.user_id)).filter(Boolean)
      .sort((a, b) => a.name.localeCompare(b.name));
  },
  batchesForStudent(uid) { return data.enrollments.filter((e) => e.user_id === Number(uid)).map((e) => Batches.byId(e.batch_id)).filter(Boolean); },
  all() { return data.enrollments.slice(); },
};

function coursesForUser(u) {
  if (!u) return [];
  if (u.role === 'free') return [];
  if (u.role === 'admin' || u.role === 'coordinator') return Batches.all();
  if (u.role === 'instructor') return data.batches.filter((b) => (b.instructor_ids || []).includes(u.id)).map((b) => Batches.decorate(b));
  return Enrollments.batchesForStudent(u.id).map((b) => Batches.decorate(b));
}
function canManageBatch(u, b) {
  if (!u || !b) return false;
  if (u.role === 'admin') return true;
  if (u.role === 'instructor') return (b.instructor_ids || []).includes(u.id);
  return false; // coordinators and students never manage
}
function canViewBatch(u, b) {
  if (!u || !b) return false;
  if (u.role === 'admin' || u.role === 'coordinator') return true;
  if (u.role === 'instructor') return (b.instructor_ids || []).includes(u.id);
  return data.enrollments.some((e) => e.user_id === u.id && e.batch_id === b.id);
}

/* ------------------------------- sessions ------------------------------- */
// A scheduled class. Each one carries its own built-in video room (embedded
// Jitsi, open source) - no external Zoom/Meet link needed. A teacher/admin
// "starts" the room when class begins, students "join" from that same
// session, and attendance is tracked per session automatically.
const Sessions = {
  create(s) {
    const rec = {
      id: nextId('sessions'), ...s, batch_id: Number(s.batch_id),
      room: `EchoLens-${s.batch_id}-${crypto.randomBytes(6).toString('hex')}`, // unguessable Jitsi room name
      started_at: null, ended_at: null, started_by: null,
      created_at: now(),
    };
    data.sessions.push(rec); save(); return rec;
  },
  byId(id) { return data.sessions.find((s) => s.id === Number(id)) || null; },
  remove(id) {
    const sid = Number(id);
    data.sessions = data.sessions.filter((s) => s.id !== sid);
    data.attendance = data.attendance.filter((a) => a.session_id !== sid);
    save();
  },
  forBatch(bid) { return data.sessions.filter((s) => s.batch_id === Number(bid)).sort((a, b) => String(a.session_date + a.start_time).localeCompare(b.session_date + b.start_time)); },
  // Classes that have actually been started at least once, most recent first.
  held(bid) { return data.sessions.filter((s) => s.batch_id === Number(bid) && s.started_at).sort((a, b) => String(b.started_at).localeCompare(a.started_at)); },
  upcomingForUser(u) {
    const bids = coursesForUser(u).map((b) => b.id);
    const t = today();
    return data.sessions.filter((s) => bids.includes(s.batch_id) && s.session_date >= t)
      .sort((a, b) => String(a.session_date + a.start_time).localeCompare(b.session_date + b.start_time))
      .map((s) => { const b = Batches.byId(s.batch_id); const c = b ? Courses.byId(b.course_id) : null; return { ...s, course_title: c ? c.title : '', batch_name: b ? b.name : '' }; });
  },
  active(bid) { return data.sessions.find((s) => s.batch_id === Number(bid) && s.started_at && !s.ended_at) || null; },
  start(id, userId) {
    const s = Sessions.byId(id); if (!s) return { error: 'Class not found.' };
    const already = Sessions.active(s.batch_id);
    if (already && already.id !== s.id) return { error: 'Another class is already live on this course. End it first.' };
    s.started_at = now(); s.started_by = userId; s.ended_at = null; save();
    return { ok: true, session: s };
  },
  end(id) { const s = Sessions.byId(id); if (!s) return null; s.ended_at = now(); save(); return s; },
};

/* -------------------------------- lessons -------------------------------- */
const Lessons = {
  create(l) { const rec = { id: nextId('lessons'), ...l, batch_id: Number(l.batch_id), created_at: now() }; data.lessons.push(rec); save(); return rec; },
  remove(id) { data.lessons = data.lessons.filter((l) => l.id !== Number(id)); save(); },
  forBatch(bid) { return data.lessons.filter((l) => l.batch_id === Number(bid)).sort((a, b) => (a.week_no - b.week_no) || (a.position || 0) - (b.position || 0)); },
};

/* ------------------------------ assignments ------------------------------ */
const Assignments = {
  byId(id) { return data.assignments.find((a) => a.id === Number(id)) || null; },
  create(a) { const rec = { id: nextId('assignments'), points: DEFAULT_ASSIGNMENT_POINTS, ...a, batch_id: Number(a.batch_id), created_at: now() }; data.assignments.push(rec); save(); return rec; },
  remove(id) {
    const aid = Number(id);
    data.assignments = data.assignments.filter((a) => a.id !== aid);
    data.submissions = data.submissions.filter((s) => s.assignment_id !== aid);
    save();
  },
  forBatch(bid) { return data.assignments.filter((a) => a.batch_id === Number(bid)).sort((a, b) => String(a.due_date).localeCompare(String(b.due_date))); },
};

/* ------------------------------ submissions ------------------------------ */
const Submissions = {
  byId(id) { return data.submissions.find((s) => s.id === Number(id)) || null; },
  upsert({ assignment_id, user_id, file_url, note }) {
    let s = data.submissions.find((x) => x.assignment_id === Number(assignment_id) && x.user_id === Number(user_id));
    if (s) { s.file_url = file_url || s.file_url; s.note = note ?? s.note; s.submitted_at = now(); }
    else { s = { id: nextId('submissions'), assignment_id: Number(assignment_id), user_id: Number(user_id), file_url, note: note || null, grade: null, gems: 0, remarks: null, submitted_at: now() }; data.submissions.push(s); }
    save();
    return s;
  },
  grade(id, pct, remarks, graderId) {
    const s = Submissions.byId(id); if (!s) return null;
    const a = Assignments.byId(s.assignment_id) || {};
    pct = Math.max(0, Math.min(100, Number(pct)));
    s.grade = pct; s.gems = Math.round((a.points || DEFAULT_ASSIGNMENT_POINTS) * pct / 100);
    s.remarks = remarks || null; s.graded_at = now(); s.graded_by = graderId || null;
    save();
    return s;
  },
  forAssignment(aid) {
    return data.submissions.filter((s) => s.assignment_id === Number(aid)).map((s) => {
      const u = Users.byId(s.user_id) || {}; return { ...s, student_name: u.name, student_username: u.username, student_reg: u.reg_no };
    }).sort((a, b) => String(a.student_name).localeCompare(String(b.student_name)));
  },
  forStudent(uid, assignmentIds) {
    const set = new Set(assignmentIds.map(Number)); const out = {};
    data.submissions.filter((s) => s.user_id === Number(uid) && set.has(s.assignment_id)).forEach((s) => { out[s.assignment_id] = s; });
    return out;
  },
  countForAssignment(aid) { return data.submissions.filter((s) => s.assignment_id === Number(aid)).length; },
};

/* ----------------------------- announcements ----------------------------- */
const Announcements = {
  create({ batch_id, title, body }, author_id) {
    const a = { id: nextId('announcements'), batch_id: batch_id ? Number(batch_id) : null, author_id, title, body, created_at: now() };
    data.announcements.push(a); save();
    return a;
  },
  remove(id) { data.announcements = data.announcements.filter((a) => a.id !== Number(id)); save(); },
  forUser(u) {
    const bids = coursesForUser(u).map((b) => b.id);
    return data.announcements.filter((a) => a.batch_id === null || bids.includes(a.batch_id))
      .sort((a, b) => String(b.created_at).localeCompare(a.created_at))
      .map((a) => {
        const author = a.author_id ? Users.byId(a.author_id) : null;
        const b = a.batch_id ? Batches.byId(a.batch_id) : null;
        const c = b ? Courses.byId(b.course_id) : null;
        return { ...a, author_name: author ? author.name : 'EchoLens', course_title: c ? c.title : null };
      });
  },
};
function announcementRecipients(batchId) {
  let users;
  if (batchId) {
    const b = Batches.byId(batchId);
    const ids = new Set(Enrollments.studentsForBatch(batchId).map((s) => s.id));
    (b?.instructor_ids || []).forEach((i) => ids.add(i));
    users = [...ids].map((id) => Users.byId(id)).filter(Boolean);
  } else users = data.users.slice();
  return users.filter((u) => u && u.email).map((u) => ({ name: u.name, email: u.email }));
}

/* ------------------------------- challenges ------------------------------- */
const Challenges = {
  byId(id) { return data.challenges.find((c) => c.id === Number(id)) || null; },
  all() { return data.challenges.slice().sort((a, b) => String(b.created_at).localeCompare(a.created_at)); },
  create({ title, description, difficulty, gems, due_date }, by) {
    const c = { id: nextId('challenges'), title, description: description || null, difficulty: difficulty || 'Beginner', gems: Math.max(5, Math.min(500, Number(gems) || 50)), due_date: due_date || null, open: true, created_by: by, created_at: now() };
    data.challenges.push(c); save();
    return c;
  },
  setOpen(id, open) { const c = Challenges.byId(id); if (c) { c.open = !!open; save(); } return c; },
  remove(id) {
    data.challenges = data.challenges.filter((c) => c.id !== Number(id));
    data.challenge_submissions = data.challenge_submissions.filter((s) => s.challenge_id !== Number(id));
    save();
  },
  submit({ challenge_id, user_id, link, note }) {
    let s = data.challenge_submissions.find((x) => x.challenge_id === Number(challenge_id) && x.user_id === Number(user_id));
    if (s && s.status === 'approved') return s; // solved already - keep the win
    if (s) { s.link = link; s.note = note || null; s.status = 'pending'; s.submitted_at = now(); }
    else { s = { id: nextId('challenge_submissions'), challenge_id: Number(challenge_id), user_id: Number(user_id), link, note: note || null, status: 'pending', remarks: null, submitted_at: now() }; data.challenge_submissions.push(s); }
    save();
    return s;
  },
  review(sid, { approve, remarks, gems }, by) {
    const s = data.challenge_submissions.find((x) => x.id === Number(sid)); if (!s) return null;
    const c = Challenges.byId(s.challenge_id) || {};
    const ledger=data.gem_events.filter(e=>e.user_id===s.user_id&&e.reference_type==='challenge_review'&&String(e.reference_id).startsWith(s.id+':'));
    const legacy=data.gem_events.filter(e=>e.user_id===s.user_id&&e.source==='challenge'&&!e.reference_type&&e.note===('Challenge: '+(c.title||'')).trim());
    if(legacy.length)return {error:'Historical rewards for this challenge need a ledger review before changing the decision.'};
    const target=approve?Math.round(Number(gems??c.gems??50)):0;
    if(!Number.isFinite(target)||target<0||target>500)return {error:'Challenge rewards must be between 0 and 500 gems.'};
    const delta=target-ledger.reduce((sum,e)=>sum+e.amount,0);
    if(delta)GemEvents.create({user_id:s.user_id,amount:delta,source:'challenge',note:(approve?'Approved':'Reversed')+' challenge #'+c.id+': '+(remarks||c.title||''),by,reference_type:'challenge_review',reference_id:s.id+':'+(ledger.length+1)});
    s.status=approve?'approved':'rejected';s.remarks=remarks||null;s.reviewed_at=now();s.reviewed_by=by;
    save();
    return s;
  },
  mine(uid) { const out = {}; data.challenge_submissions.filter((s) => s.user_id === Number(uid)).forEach((s) => { out[s.challenge_id] = s; }); return out; },
  submissionsFor(cid) {
    return data.challenge_submissions.filter((s) => s.challenge_id === Number(cid)).map((s) => {
      const u = Users.byId(s.user_id) || {}; return { ...s, user_name: u.name, user_reg: u.reg_no, user_tier: u.role };
    }).sort((a, b) => String(b.submitted_at).localeCompare(a.submitted_at));
  },
  pendingCount() { return data.challenge_submissions.filter((s) => s.status === 'pending').length; },
};

/* -------------------------------- hackathons -------------------------------- */
function hackStatus(h) {
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const st = String(h.starts_at || '').replace('T', ' ');
  const en = String(h.ends_at || '').replace('T', ' ');
  if (h.finalized) return 'finalized';
  if (now < st) return 'upcoming';
  if (now <= en) return 'live';
  return 'ended';
}
const Hackathons = {
  byId(id) { return data.hackathons.find((h) => h.id === Number(id)) || null; },
  all() { return data.hackathons.slice().sort((a, b) => String(b.starts_at).localeCompare(a.starts_at)).map((h) => ({ ...h, status: hackStatus(h), entries: data.hackathon_entries.filter((e) => e.hackathon_id === h.id).length })); },
  create(h, by) {
    const rec = {
      id: nextId('hackathons'), title: h.title, theme: h.theme || null,
      starts_at: h.starts_at, ends_at: h.ends_at,
      mode: h.mode === 'team' ? 'team' : 'solo', team_max: Math.max(1, Math.min(6, Number(h.team_max) || 4)),
      entry: h.entry === 'paid' ? 'paid' : 'free', fee_pkr: Number(h.fee_pkr) || 0,
      pay_instructions: h.pay_instructions || null,
      prizes: { first: Number(h.prize1) || 300, second: Number(h.prize2) || 150, third: Number(h.prize3) || 75 },
      finalized: false, created_by: by, created_at: now(),
    };
    data.hackathons.push(rec); save();
    return rec;
  },
  remove(id) {
    const hid = Number(id);
    const eids = data.hackathon_entries.filter((e) => e.hackathon_id === hid).map((e) => e.id);
    data.hackathons = data.hackathons.filter((h) => h.id !== hid);
    data.hackathon_entries = data.hackathon_entries.filter((e) => e.hackathon_id !== hid);
    data.hackathon_submissions = data.hackathon_submissions.filter((s) => !eids.includes(s.entry_id));
    save();
  },
  entryFor(hid, uid) {
    return data.hackathon_entries.find((e) => e.hackathon_id === Number(hid) && e.member_ids.includes(Number(uid))) || null;
  },
  register({ hackathon_id, user, team_name, member_regs, payment_ref }) {
    const h = Hackathons.byId(hackathon_id); if (!h) return { error: 'Hackathon not found.' };
    if (hackStatus(h) === 'ended' || h.finalized) return { error: 'Registration is closed.' };
    if (Hackathons.entryFor(h.id, user.id)) return { error: 'You are already registered (or on a team) for this event.' };
    const member_ids = [user.id];
    const resolved = [], missing = [];
    if (h.mode === 'team') {
      for (const raw of (member_regs || [])) {
        const m = Users.byLogin(String(raw).trim());
        if (m && member_ids.includes(m.id)) return {error:'Each team member can be listed only once, including the captain.'};
        if (m && ['student', 'free'].includes(m.role) && m.id !== user.id) {
          if (Hackathons.entryFor(h.id, m.id)) return { error: `${m.name} is already on another team for this event.` };
          member_ids.push(m.id); resolved.push(m.name);
        } else if (String(raw).trim()) missing.push(String(raw).trim());
      }
    }
    if (missing.length) return {error:'These learner accounts were not found: '+missing.join(', ')};
    if (member_ids.length > h.team_max) return {error:'This team exceeds the event team-size limit.'};
    if (h.entry === 'paid' && !String(payment_ref || '').trim()) return { error: 'A payment reference is required for this paid event.' };
    const e = {
      id: nextId('hackathon_entries'), hackathon_id: h.id,
      team_name: h.mode === 'team' ? (String(team_name || '').trim() || `${user.name.split(' ')[0]}'s team`) : user.name,
      member_ids, registered_by: user.id,
      payment_status: h.entry === 'paid' ? 'pending' : 'na',
      payment_ref: h.entry === 'paid' ? String(payment_ref).trim().slice(0, 120) : null,
      registered_at: now(),
    };
    data.hackathon_entries.push(e); save();
    return { entry: e, resolved, missing };
  },
  confirmPayment(entryId, ok, by) {
    const e = data.hackathon_entries.find((x) => x.id === Number(entryId)); if (!e) return null;
    e.payment_status = ok ? 'confirmed' : 'rejected'; e.payment_by = by; save();
    return e;
  },
  submit({ hackathon_id, user, link, note }) {
    const h = Hackathons.byId(hackathon_id); if (!h) return { error: 'Hackathon not found.' };
    if (hackStatus(h) !== 'live') return { error: 'Submissions are only open while the event is live.' };
    const e = Hackathons.entryFor(h.id, user.id);
    if (!e) return { error: 'Register for the event first.' };
    if (h.entry === 'paid' && e.payment_status !== 'confirmed') return { error: 'Your payment is not confirmed yet.' };
    let s = data.hackathon_submissions.find((x) => x.entry_id === e.id);
    if (s) { s.link = link; s.note = note || null; s.submitted_at = now(); }
    else { s = { id: nextId('hackathon_submissions'), hackathon_id: h.id, entry_id: e.id, link, note: note || null, score: null, remarks: null, submitted_at: now() }; data.hackathon_submissions.push(s); }
    save();
    return { submission: s };
  },
  score(sid, score, remarks, by) {
    const s = data.hackathon_submissions.find((x) => x.id === Number(sid)); if (!s) return null;
    s.score = Math.max(0, Math.min(100, Number(score))); s.remarks = remarks || null; s.judged_by = by; s.judged_at = now(); save();
    return s;
  },
  board(hid) {
    return data.hackathon_submissions.filter((s) => s.hackathon_id === Number(hid)).map((s) => {
      const e = data.hackathon_entries.find((x) => x.id === s.entry_id) || {};
      return { ...s, team_name: e.team_name, members: (e.member_ids || []).map((id) => (Users.byId(id) || {}).name).filter(Boolean), payment_status: e.payment_status, entry_id: e.id };
    }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || String(a.submitted_at).localeCompare(b.submitted_at));
  },
  entries(hid) {
    return data.hackathon_entries.filter((e) => e.hackathon_id === Number(hid)).map((e) => ({
      ...e, members: e.member_ids.map((id) => { const u = Users.byId(id) || {}; return { name: u.name, reg_no: u.reg_no }; }),
    }));
  },
  finalize(hid, by) {
    const h = Hackathons.byId(hid); if (!h) return { error: 'Hackathon not found.' };
    if (h.finalized) return { error: 'Already finalized.' };
    const board = Hackathons.board(hid).filter((s) => s.score != null);
    if (!board.length) return { error: 'Score at least one submission before finalizing.' };
    const prizes = [h.prizes.first, h.prizes.second, h.prizes.third];
    const winners = [], awarded = new Set();
    board.slice(0, 3).forEach((s, i) => {
      const e = data.hackathon_entries.find((x) => x.id === s.entry_id);
      for (const uid of new Set(e.member_ids)) {
        if(awarded.has(uid))continue;awarded.add(uid);
        if(data.gem_events.some(g=>g.user_id===uid&&g.reference_type==='hackathon_prize'&&g.reference_id===String(h.id)))continue;
        GemEvents.create({ user_id: uid, batch_id: null, amount: prizes[i], source: 'hackathon', note: `#${i + 1} in ${h.title}`, by, reference_type:'hackathon_prize',reference_id:String(h.id) });
      }
      winners.push({ rank: i + 1, team: e.team_name, gems_each: prizes[i] });
    });
    h.finalized = true; save();
    return { winners };
  },
};

/* -------------------------------- AI reports -------------------------------- */
const AiReports = {
  // scope 'course' (batch_id set) or 'overall' (batch_id null - covers every course).
  create({ user_id, batch_id, markdown, scope }, by) {
    const r = {
      id: nextId('ai_reports'), user_id: Number(user_id),
      batch_id: batch_id == null ? null : Number(batch_id),
      scope: scope || (batch_id == null ? 'overall' : 'course'),
      markdown, status: 'draft', created_at: now(), by,
    };
    data.ai_reports.push(r); save();
    return r;
  },
  byId(id) { return data.ai_reports.find((r) => r.id === Number(id)) || null; },
  publish(id) { const r = AiReports.byId(id); if (r) { r.status = 'published'; r.published_at = now(); save(); } return r; },
  remove(id) { data.ai_reports = data.ai_reports.filter((r) => r.id !== Number(id)); save(); },
  forBatch(bid) {
    // Course reports for this batch, plus overall reports for its students.
    const studentIds = new Set(data.enrollments.filter((e) => e.batch_id === Number(bid)).map((e) => e.user_id));
    return data.ai_reports
      .filter((r) => r.batch_id === Number(bid) || (r.batch_id == null && studentIds.has(r.user_id)))
      .map((r) => ({ ...r, student_name: (Users.byId(r.user_id) || {}).name, scope: r.scope || (r.batch_id == null ? 'overall' : 'course') }));
  },
  publishedFor(uid) {
    return data.ai_reports.filter((r) => r.user_id === Number(uid) && r.status === 'published').map((r) => {
      if (r.batch_id == null) return { ...r, course_title: 'Across all courses' };
      const b = Batches.byId(r.batch_id); const c = b ? Courses.byId(b.course_id) : null;
      return { ...r, course_title: c ? c.title : 'Course' };
    });
  },
};

/* --------------------------------- quests --------------------------------- */
// Prebuilt gamified assignment ladders. Levels unlock strictly in order: the
// instructor must grade every problem in a level, and the level average must
// reach the track's pass mark, before the next level opens for that student.
const TRACKS = {};
(function loadTracks() {
  // short-courses-full is loaded LAST so its complete builds override the
  // earlier thin stubs for the same keys (python-6w, sc02/sc03/sc06/sc07).
  const all = [require('./tracks/python'), ...require('./tracks/bootcamps'), ...require('./tracks/short-courses'), ...require('./tracks/specialist'), ...require('./tracks/august-2026'), ...require('./tracks/short-courses-full'), ...require('./tracks/free-micro'), ...require('./tracks/cs-fundamentals'), ...require('./tracks/design-3d'), ...require('./tracks/curriculum-advanced-combined'), ...require('./tracks/trending-tech')];
  for (const t of all) {
    // Existing tracks predate publication metadata and remain public. A
    // staged track must opt in explicitly after passing its content checks.
    t.published = t.published !== false;
    for(const l of t.levels)l.problems.forEach((p,i)=>{if(p.pid==null)p.pid=i+1;});
    // Normalize: compute title thresholds from total points if only names given.
    const total = t.levels.reduce((s1, l) => s1 + l.problems.reduce((s2, p) => s2 + (p.points || 100), 0), 0);
    if (!t.titles && Array.isArray(t.titleNames)) {
      const fr = [0, 0.18, 0.4, 0.65, 0.88];
      t.titles = t.titleNames.map((name, i) => ({ name, min: Math.round(total * (fr[i] ?? (i / t.titleNames.length)) / 10) * 10 }));
    }
    t.pass_mark = t.pass_mark || 60;
    require('./tracks/content-corrections')(t);
    t.total_points = total;
    TRACKS[t.key] = t;
  }
  const trending = require('./tracks/trending-tech');
  if (trending.some((track) => track.published)) {
    const checked = trending.validateTrendingTechCatalogue(trending);
    if (!checked.valid) throw new Error(`Cannot publish Trending Tech Tracks: ${checked.errors.join(' ')}`);
  }
})();

const Quests = {
  // submission_mode: a track can declare its own workspace ('doc', 'prompt',
  // 'code-ai', 'excel-ai', 'multi'); otherwise no-IDE tracks take files and
  // coding tracks use the built-in compiler.
  tracks({ includeUnpublished = false } = {}) { return Object.values(TRACKS).filter((t) => includeUnpublished || t.published !== false).map((t) => ({ key: t.key, title: t.title, description: t.description, levels: t.levels.length, course_code: t.course_code || null, total_points: t.total_points, free: !!t.free, published: t.published !== false, staged_catalogue: !!t.staged_catalogue, submission_mode: t.submission || (NO_IDE_TRACKS.has(t.key) ? 'file' : 'code') })); },
  trackDef(key) { return TRACKS[key] || null; },
  installed(bid) { return data.quests.some((q) => q.batch_id === Number(bid)); },
  install(bid, trackKey) {
    const t = TRACKS[trackKey]; if (!t) return { error: 'Unknown track.' };
    if (Quests.installed(bid)) return { error: 'A track is already installed on this course.' };
    const batch = data.batches.find((b) => b.id === Number(bid)) || {};
    for (const lvl of t.levels) {
      data.quests.push({
        id: nextId('quests'), batch_id: Number(bid), track_key: t.key,
        no: lvl.no, week: lvl.week, session: lvl.session, title: lvl.title, topic: lvl.topic,
        deadline: deadlineFromStart(batch.start_date, lvl.week), // end of that week; instructor can change it
        problems: lvl.problems.map((p, i) => ({ pid: i + 1, type: p.type || 'code', ...p })),
        created_at: now(),
      });
    }
    save();
    return { ok: true, levels: t.levels.length };
  },
  updateProblem(qid, pid, fields) {
    const q = Quests.byId(qid); if (!q) return null;
    const p = q.problems.find((x) => x.pid === Number(pid)); if (!p) return null;
    const allowed = ['title', 'description', 'points', 'difficulty', 'solution', 'hint'];
    for (const k of allowed) if (fields[k] !== undefined) p[k] = k === 'points' ? Math.max(10, Math.min(1000, Number(fields[k]) || p.points)) : String(fields[k]).slice(0, 4000);
    if (fields.type !== undefined && ['code', 'written'].includes(fields.type)) p.type = fields.type;
    if (Array.isArray(fields.refs)) p.refs = fields.refs.filter((r) => Array.isArray(r) && r[1]).slice(0, 6);
    // Grading criteria: a short checklist shown to students of what the task
    // is looking for - optional, teacher-authored, never the solution itself.
    if (Array.isArray(fields.criteria)) p.criteria = fields.criteria.map((c) => String(c).slice(0, 200)).filter(Boolean).slice(0, 8);
    save();
    return p;
  },
  // Teachers can add extra problems to a level - e.g. a written logic problem
  // next to the coding tasks.
  addProblem(qid, { title, description, points, difficulty, type, solution, hint, criteria }) {
    const q = Quests.byId(qid); if (!q) return null;
    const pid = q.problems.reduce((m, p) => Math.max(m, p.pid), 0) + 1;
    const p = {
      pid, title: String(title).slice(0, 200), description: String(description || '').slice(0, 4000),
      points: Math.max(10, Math.min(1000, Number(points) || 100)),
      difficulty: ['Basic', 'Core', 'Boss'].includes(difficulty) ? difficulty : 'Core',
      type: type === 'written' ? 'written' : 'code',
      solution: solution ? String(solution).slice(0, 4000) : undefined,
      hint: hint ? String(hint).slice(0, 4000) : undefined,
      criteria: Array.isArray(criteria) ? criteria.map((c) => String(c).slice(0, 200)).filter(Boolean).slice(0, 8) : undefined,
    };
    q.problems.push(p); save();
    return p;
  },
  removeProblem(qid, pid) {
    const q = Quests.byId(qid); if (!q) return false;
    const before = q.problems.length;
    q.problems = q.problems.filter((p) => p.pid !== Number(pid));
    data.quest_submissions = data.quest_submissions.filter((s) => !(s.quest_id === q.id && s.pid === Number(pid)));
    save();
    return q.problems.length < before;
  },
  updateLevel(qid, fields) {
    const q = Quests.byId(qid); if (!q) return null;
    for (const k of ['title', 'topic']) if (fields[k]) q[k] = String(fields[k]).slice(0, 300);
    if (fields.deadline !== undefined) q.deadline = /^\d{4}-\d{2}-\d{2}$/.test(String(fields.deadline)) ? String(fields.deadline) : null;
    save();
    return q;
  },
  uninstall(bid) {
    const qids = data.quests.filter((q) => q.batch_id === Number(bid)).map((q) => q.id);
    data.quests = data.quests.filter((q) => q.batch_id !== Number(bid));
    data.quest_submissions = data.quest_submissions.filter((s) => !qids.includes(s.quest_id));
    save();
  },
  forBatch(bid) { return data.quests.filter((q) => q.batch_id === Number(bid)).sort((a, b) => a.no - b.no); },
  byId(id) { return data.quests.find((q) => q.id === Number(id)) || null; },
  submit({ quest_id, pid, user_id, file_url, code, language, note, telemetry }) {
    const q = Quests.byId(quest_id);
    const isLate = !!(q && q.deadline && today() > q.deadline);
    let s = data.quest_submissions.find((x) => x.quest_id === Number(quest_id) && x.pid === Number(pid) && x.user_id === Number(user_id));
    if (s) {
      // Latest submission wins: switching mode replaces the previous one.
      if (code) { s.code = code; s.language = language || 'python'; s.file_url = null; }
      else if (file_url) { s.file_url = file_url; s.code = null; s.language = null; }
      s.note = note ?? s.note; s.submitted_at = now();
      s.late = s.late || isLate; // once late, always late - resubmitting doesn't reset it
      if (telemetry) s.telemetry = telemetry;
      // The old AI review + integrity report + activity report no longer match the new work.
      delete s.ai_review; delete s.review_shared; delete s.review_shared_at; delete s.integrity; delete s.activity_report;
    } else {
      s = {
        id: nextId('quest_submissions'), quest_id: Number(quest_id), pid: Number(pid), user_id: Number(user_id),
        file_url: file_url || null, code: code || null, language: code ? (language || 'python') : null,
        note: note || null, grade: null, gems: 0, remarks: null, submitted_at: now(), late: isLate,
        telemetry: telemetry || null,
      };
      data.quest_submissions.push(s);
    }
    save();
    return s;
  },
  subById(id) { return data.quest_submissions.find((s) => s.id === Number(id)) || null; },
  grade(sid, pct, remarks, by) {
    const s = Quests.subById(sid); if (!s) return null;
    const q = Quests.byId(s.quest_id); const p = q ? q.problems.find((x) => x.pid === s.pid) : null;
    pct = Math.max(0, Math.min(100, Number(pct)));
    s.grade = pct;
    const full = Math.round(((p && p.points) || 100) * pct / 100);
    s.gems = s.late ? Math.round(full * (1 - LATE_PENALTY)) : full; // late = -20% gems, grade % untouched
    s.late_deduction = s.late ? full - s.gems : 0;
    s.remarks = remarks || null; s.graded_at = now(); s.graded_by = by;
    save();
    return s;
  },
  mySubs(uid, bid) {
    const qids = Quests.forBatch(bid).map((q) => q.id);
    const out = {};
    data.quest_submissions.filter((s) => s.user_id === Number(uid) && qids.includes(s.quest_id))
      .forEach((s) => { out[`${s.quest_id}:${s.pid}`] = s; });
    return out;
  },
  levelPassed(uid, quest, passMark) {
    // Passed = every problem graded AND average grade >= pass mark.
    const subs = quest.problems.map((p) => data.quest_submissions.find((s) => s.quest_id === quest.id && s.pid === p.pid && s.user_id === Number(uid)));
    if (subs.some((s) => !s || s.grade == null)) return false;
    const avg = subs.reduce((sum, s) => sum + s.grade, 0) / subs.length;
    return avg >= passMark;
  },
  progress(uid, bid) {
    const quests = Quests.forBatch(bid);
    if (!quests.length) return null;
    const t = TRACKS[quests[0].track_key] || { pass_mark: 60, titles: [{ min: 0, name: 'Learner' }] };
    let unlockedUpTo = 1;
    const levels = quests.map((q) => {
      const passed = Quests.levelPassed(uid, q, t.pass_mark);
      if (passed && q.no === unlockedUpTo) unlockedUpTo = q.no + 1;
      return { quest: q, passed };
    });
    const gems = Quests.trackGems(uid, bid);
    let title = t.titles[0], nextTitle = null;
    for (let i = 0; i < t.titles.length; i++) if (gems >= t.titles[i].min) { title = t.titles[i]; nextTitle = t.titles[i + 1] || null; }
    return {
      track: { key: t.key, title: t.title, description: t.description, pass_mark: t.pass_mark, titles: t.titles, end_project: t.end_project || null, default_language: t.default_language || 'python' },
      levels: levels.map((l) => ({ ...l, unlocked: l.quest.no <= unlockedUpTo })),
      unlocked_up_to: Math.min(unlockedUpTo, quests.length),
      gems, title: title.name, next_title: nextTitle,
      completed: levels.every((l) => l.passed),
    };
  },
  trackGems(uid, bid) {
    const qids = Quests.forBatch(bid).map((q) => q.id);
    return data.quest_submissions.filter((s) => s.user_id === Number(uid) && qids.includes(s.quest_id)).reduce((sum, s) => sum + (s.gems || 0), 0);
  },
  scoreboard(bid) {
    const quests = Quests.forBatch(bid);
    if (!quests.length) return [];
    const t = TRACKS[quests[0].track_key] || { pass_mark: 60, titles: [{ min: 0, name: 'Learner' }] };
    return Enrollments.studentsForBatch(bid).map((u) => {
      let level = 0;
      for (const q of quests) { if (Quests.levelPassed(u.id, q, t.pass_mark)) level = q.no; else break; }
      const gems = Quests.trackGems(u.id, bid);
      let title = t.titles[0];
      for (const ti of t.titles) if (gems >= ti.min) title = ti;
      return { id: u.id, name: u.name, reg_no: u.reg_no, gems, level, of: quests.length, title: title.name, streak: u.streak || 0 };
    }).sort((a, b) => b.gems - a.gems || b.level - a.level);
  },
  submissionsFor(qid) {
    return data.quest_submissions.filter((s) => s.quest_id === Number(qid)).map((s) => {
      const u = Users.byId(s.user_id) || {};
      return { ...s, student_name: u.name, student_reg: u.reg_no };
    }).sort((a, b) => (a.pid - b.pid) || String(a.student_name).localeCompare(String(b.student_name)));
  },
  pendingCount(bid) {
    const qids = Quests.forBatch(bid).map((q) => q.id);
    return data.quest_submissions.filter((s) => qids.includes(s.quest_id) && s.grade == null).length;
  },
  // Ungraded submissions for a batch, with quest/problem/student details -
  // powers the teacher portal's "Grades" page and Overview "to review" list.
  pendingSubmissionsForBatch(bid) {
    const out = [];
    Quests.forBatch(bid).forEach((q) => {
      data.quest_submissions.filter((s) => s.quest_id === q.id && s.grade == null).forEach((s) => {
        const u = Users.byId(s.user_id) || {};
        const p = q.problems.find((x) => x.pid === s.pid) || {};
        out.push({
          submission_id: s.id, quest_id: q.id, pid: s.pid, level: q.no, quest_title: q.title,
          problem_title: p.title || '', student_id: u.id, student_name: u.name, student_reg: u.reg_no,
          submitted_at: s.submitted_at, late: !!s.late,
        });
      });
    });
    return out.sort((a, b) => String(a.submitted_at).localeCompare(b.submitted_at));
  },
};

// Quest gems count toward global stages and course totals.
function questGemsGlobal(uid) { return data.quest_submissions.filter((s) => s.user_id === Number(uid)).reduce((sum, s) => sum + (s.gems || 0), 0); }
// Free/open quest (OpenQuest) gems count toward the same global total - an
// open user's stage, badges and leaderboard rank should reflect their free
// course work, not just challenges/portal courses.
function openQuestGemsGlobal(uid) { return data.open_submissions.filter((s) => s.user_id === Number(uid)).reduce((sum, s) => sum + (s.gems || 0), 0); }

/* ------------------------------ course chat ------------------------------ */
// Anonymous-friendly Q&A inside each course. Students choose per message
// whether to show their real name or a stable gem alias (same alias every
// time in the same course, so conversations stay followable). The alias is
// anonymous to EVERYONE - the API never reveals who is behind it, not even
// to teachers, so shy students can ask freely. Staff always post named.
const ALIAS_GEMS = ['Amber', 'Opal', 'Jade', 'Ruby', 'Topaz', 'Pearl', 'Onyx', 'Coral', 'Quartz', 'Zircon', 'Garnet', 'Beryl'];
function chatAlias(uid, bid) {
  const h = ((Number(uid) * 2654435761) ^ (Number(bid) * 40503)) >>> 0;
  return `${ALIAS_GEMS[h % ALIAS_GEMS.length]}-${(h % 900) + 100}`;
}
const Chat = {
  post({ batch_id, user, body, anonymous, mentions }) {
    const staff = ['admin', 'instructor', 'coordinator'].includes(user.role);
    const m = {
      id: nextId('course_messages'), batch_id: Number(batch_id), user_id: user.id,
      body: String(body).slice(0, 2000),
      anonymous: staff ? false : !!anonymous, // staff always post with their name
      staff_role: staff ? user.role : null,
      mentions: Array.isArray(mentions) ? mentions.slice(0, 10) : [], // [{id,name}] resolved server-side
      created_at: now(),
    };
    data.course_messages.push(m); save();
    return Chat.render(m, user);
  },
  render(m, viewer) {
    const u = Users.byId(m.user_id) || {};
    return {
      id: m.id, batch_id: m.batch_id, body: m.body, created_at: m.created_at,
      display_name: m.anonymous ? chatAlias(m.user_id, m.batch_id) : (u.name || 'Learner'),
      avatar: m.anonymous ? null : (u.avatar || null),
      anonymous: !!m.anonymous,
      staff_role: m.staff_role || null,
      mentions: m.mentions || [],
      mentions_me: viewer ? (m.mentions || []).some((x) => x.id === viewer.id) : false,
      mine: viewer ? m.user_id === viewer.id : false,
    };
  },
  forBatch(bid, viewer) {
    return data.course_messages
      .filter((m) => m.batch_id === Number(bid))
      .slice(-200)
      .map((m) => Chat.render(m, viewer));
  },
  byId(id) { return data.course_messages.find((m) => m.id === Number(id)) || null; },
  remove(id) { data.course_messages = data.course_messages.filter((m) => m.id !== Number(id)); save(); },
  myAlias: chatAlias,
};

// Tracks when a user last read a course's chat, so a global "Messages" view
// can show a real per-course unread count instead of faking one.
const ChatReads = {
  mark(uid, bid) {
    let r = data.chat_reads.find((x) => x.user_id === Number(uid) && x.batch_id === Number(bid));
    if (r) r.last_read_at = now();
    else data.chat_reads.push({ id: nextId('chat_reads'), user_id: Number(uid), batch_id: Number(bid), last_read_at: now() });
    save();
  },
  lastRead(uid, bid) {
    const r = data.chat_reads.find((x) => x.user_id === Number(uid) && x.batch_id === Number(bid));
    return r ? r.last_read_at : null;
  },
};

/* ------------------------------ leaderboards ------------------------------ */
function studentLeaderboard() {
  const totals = gemTotalsByUser(); // one pass over every source, not one per student
  return data.users.filter((u) => ['student', 'free'].includes(u.role)).map((u) => {
    const gems = totals.get(u.id) || 0;
    return { id: u.id, name: u.name, reg_no: u.reg_no, gems, stage: stageFor(gems), streak: u.streak || 0, tier: u.role === 'free' ? 'free' : 'portal' };
  }).sort((a, b) => b.gems - a.gems);
}
function batchLeaderboard(bid) {
  // gemsForStudentInBatch() stays per-student (batch-scoped filters differ
  // from the global total below) - naturally bounded by this one batch's
  // enrollment, not total platform users. The `stage` field's total,
  // though, IS the global total - reuse the same one-pass map rather than
  // calling totalGemsForStudent() again per student here.
  const totals = gemTotalsByUser();
  return Enrollments.studentsForBatch(bid).map((u) => {
    const gems = gemsForStudentInBatch(u.id, bid);
    return { id: u.id, name: u.name, reg_no: u.reg_no, gems, stage: stageFor(totals.get(u.id) || 0), streak: u.streak || 0 };
  }).sort((a, b) => b.gems - a.gems);
}
function courseLeaderboard() {
  // One pass to group submissions/gem_events by batch_id, instead of
  // filtering both full arrays again for every batch - batch count is
  // small today, but both arrays are the *global* ones (all courses' worth
  // of rows), so the old version's cost still grew with total platform
  // submissions, not just batch count.
  const assignmentBatch = new Map(data.assignments.map((a) => [a.id, a.batch_id]));
  const gradedByBatch = new Map();
  for (const s of data.submissions) {
    const bid = assignmentBatch.get(s.assignment_id);
    if (bid == null || !s.gems) continue;
    gradedByBatch.set(bid, (gradedByBatch.get(bid) || 0) + s.gems);
  }
  const bonusByBatch = new Map();
  for (const e of data.gem_events) {
    if (e.batch_id == null || !e.amount) continue;
    bonusByBatch.set(e.batch_id, (bonusByBatch.get(e.batch_id) || 0) + e.amount);
  }
  return data.batches.map((b) => {
    const c = Courses.byId(b.course_id) || {};
    const gems = (gradedByBatch.get(b.id) || 0) + (bonusByBatch.get(b.id) || 0);
    return { id: b.id, code: b.code, title: c.title, name: b.name, gems, gems_possible: Batches.decorate(b).gems_possible };
  }).sort((a, b) => b.gems - a.gems);
}

/* ------------------------------ course report ------------------------------ */
// Quest-based: the quest track IS the assignment system. Every problem in
// the installed track is a task; "missing" counts unsubmitted problems in
// levels the student has already unlocked (i.e. work that is open to them).
function courseReport(bid) {
  const b = Batches.decorate(Batches.byId(bid));
  const quests = Quests.forBatch(bid);
  const problems = quests.flatMap((q) => q.problems.map((p) => ({
    quest_id: q.id, pid: p.pid, level: q.no, week: q.week,
    title: `L${q.no} · ${p.title}`, points: p.points || DEFAULT_ASSIGNMENT_POINTS, difficulty: p.difficulty,
  })));
  const qids = new Set(quests.map((q) => q.id));
  // Filter the global quest_submissions array once for this batch's quests,
  // then group by student - was filtering the full array again per
  // student (O(students × total platform submissions), even though this
  // report is for one batch).
  const batchSubs = data.quest_submissions.filter((x) => qids.has(x.quest_id));
  const subsByStudent = new Map();
  for (const x of batchSubs) {
    if (!subsByStudent.has(x.user_id)) subsByStudent.set(x.user_id, []);
    subsByStudent.get(x.user_id).push(x);
  }
  const gemTotals = gemTotalsByUser();
  const students = Enrollments.studentsForBatch(bid).map((s) => {
    const subs = subsByStudent.get(s.id) || [];
    const graded = subs.filter((x) => x.grade != null);
    const gems = gemsForStudentInBatch(s.id, bid);
    const lastRemark = graded.map((x) => x.remarks).filter(Boolean).slice(-1)[0] || null;
    const avg = graded.length ? Math.round(graded.reduce((sum, x) => sum + x.grade, 0) / graded.length) : null;
    const inactive_days = s.last_active ? Math.floor((Date.now() - new Date(s.last_active + 'T00:00:00').getTime()) / 86400000) : null;
    const prog = quests.length ? Quests.progress(s.id, bid) : null;
    const openLevel = prog ? prog.unlocked_up_to : 0;
    const missing = problems.filter((p) => p.level <= openLevel && !subs.some((x) => x.quest_id === p.quest_id && x.pid === p.pid)).length;
    return {
      id: s.id, name: s.name, username: s.username, reg_no: s.reg_no, email: s.email,
      submitted: subs.length, graded: graded.length, total_assignments: problems.length,
      level: openLevel, of_levels: quests.length,
      gems, avg, streak: s.streak || 0, stage: stageFor(gemTotals.get(s.id) || 0), last_remark: lastRemark,
      inactive_days, missing,
      at_risk: (inactive_days == null || inactive_days >= 7) || missing >= 2,
    };
  });
  return { batch: b, assignments: problems, students };
}

/* --------------------------------- admin --------------------------------- */
const Admin = {
  overview() {
    return {
      students: Users.countByRole('student'), teachers: Users.countByRole('instructor'),
      free_users: Users.countByRole('free'), challenges: data.challenges.length,
      pending_challenge_reviews: Challenges.pendingCount(),
      coordinators: Users.countByRole('coordinator'),
      courses: data.courses.length, running_courses: data.batches.length,
      enrollments: data.enrollments.length,
      assignments: data.quests.reduce((s, q) => s + q.problems.length, 0) + data.assignments.length,
      submissions: data.submissions.length + data.quest_submissions.length,
      graded: data.submissions.filter((s) => s.grade != null).length + data.quest_submissions.filter((s) => s.grade != null).length,
      total_gems: (() => {
        const totals = gemTotalsByUser();
        return data.users.filter((u) => u.role === 'student').reduce((s, u) => s + (totals.get(u.id) || 0), 0);
      })(),
      batches: Batches.all(),
    };
  },
  // v16: admin portal redesign - growth series, recent registrations, top
  // courses, estimated revenue and announcements for the new Overview page.
  dashboard() {
    const users = Users.all();
    const students = users.filter((u) => u.role === 'student');
    const teachers = users.filter((u) => u.role === 'instructor');
    const courses = Courses.all();
    const batches = Batches.all();
    const enrollments = Enrollments.all();

    const weekOverWeek = (items, field) => {
      const nowMs = Date.now(), week = 7 * 86400000;
      const at = (it) => new Date(String(it[field] || '').replace(' ', 'T')).getTime();
      const thisWeek = items.filter((it) => { const t = at(it); return t > nowMs - week && t <= nowMs; }).length;
      const prevWeek = items.filter((it) => { const t = at(it); return t > nowMs - 2 * week && t <= nowMs - week; }).length;
      return prevWeek ? Math.round(((thisWeek - prevWeek) / prevWeek) * 100) : (thisWeek ? 100 : 0);
    };

    const dailyUsers = seriesFrom(users, 'created_at', 'daily');
    const growth = { labels: dailyUsers.labels.slice(-7), counts: dailyUsers.counts.slice(-7) };

    const recent_registrations = users.slice()
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 5)
      .map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, avatar: u.avatar || null, created_at: u.created_at }));

    const byCourse = new Map();
    batches.forEach((b) => {
      if (!b.course_id) return;
      const row = byCourse.get(b.course_id) || { course_id: b.course_id, title: b.title, students: 0 };
      row.students += b.students || 0;
      byCourse.set(b.course_id, row);
    });
    const top_courses = [...byCourse.values()].sort((a, b) => b.students - a.students).slice(0, 5);

    const today = new Date();
    const monthPrefix = today.toISOString().slice(0, 7);
    let revenue_this_month = 0;
    enrollments.forEach((e) => {
      if (String(e.created_at).slice(0, 7) !== monthPrefix) return;
      const b = Batches.byId(e.batch_id); if (!b) return;
      const c = Courses.byId(b.course_id);
      if (c && c.price_pkr) revenue_this_month += c.price_pkr;
    });

    const recent_announcements = PublicAnnouncements.all().slice(0, 3).map((a) => {
      const author = a.created_by ? Users.byId(a.created_by) : null;
      return { id: a.id, title: a.title, body: a.body, kind: a.kind, created_at: a.created_at, author_name: author ? author.name : 'Super Admin' };
    });

    return {
      totals: {
        total_users: users.length, total_users_delta: weekOverWeek(users, 'created_at'),
        students: students.length, students_delta: weekOverWeek(students, 'created_at'),
        courses: courses.length, courses_delta: weekOverWeek(courses, 'created_at'),
        teachers: teachers.length,
        enrollments: enrollments.length, enrollments_delta: weekOverWeek(enrollments, 'created_at'),
        revenue_this_month, revenue_month_label: today.toLocaleDateString('en-US', { month: 'long' }),
      },
      growth, recent_registrations, top_courses, recent_announcements,
    };
  },
};

/* ---------------------------- official catalogue ---------------------------- */
const OFFICIAL_CATALOGUE = [
  // August 2026 cohort - 31 live, instructor-led programs.
  // badges: free | new | high_demand | flagship. free_mode: 'open' (no account
  // needed to watch) | 'signin' (free with sign-in) | undefined (paid; Level 1
  // of the quest is free for signed-in community members).
  { code: 'BC-01', title: 'AI Automation with n8n & Make.com', tier: 'Bootcamp', weeks: 2, hours: 8, price_pkr: 5000, badges: ['high_demand'], summary: 'Build real business automations that connect apps, data and AI - workflows agencies bill $30-70/hour for.' },
  { code: 'BC-02', title: 'Prompt Engineering & ChatGPT/Claude Mastery', tier: 'Bootcamp', weeks: 2, hours: 8, price_pkr: 4000, badges: ['high_demand'], summary: 'Structured prompting, tool use and reusable prompt systems that make AI dependable daily.' },
  { code: 'BC-05', title: 'AI-Assisted Coding with Cursor, Claude & Copilot', tier: 'Bootcamp', weeks: 2, hours: 8, price_pkr: 5000, badges: ['new', 'high_demand'], summary: 'Agentic IDEs, AI pair programming and review workflows that multiply what one developer can ship.' },
  { code: 'BC-07', title: 'Excel + AI for Office Professionals', tier: 'Bootcamp', weeks: 2, hours: 8, price_pkr: 5000, badges: ['new'], summary: 'Clean data, build reports and automate repetitive office work by pairing Excel with AI assistants.' },
  { code: 'BC-08', title: 'Canva & AI Content Creation', tier: 'Bootcamp', weeks: 2, hours: 8, price_pkr: 5000, badges: [], summary: 'Design social posts, brand kits and marketing visuals quickly with Canva + AI tools.' },
  { code: 'SC-01', title: 'Python for Data Science', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 12500, badges: ['high_demand'], summary: 'Pandas, NumPy and Matplotlib applied to real datasets, ending with a portfolio analysis project.' },
  { code: 'SC-02', title: 'Generative AI Essentials', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 14000, badges: ['high_demand'], summary: 'Hybrid, reranked, agentic RAG in LangChain - from tokens and embeddings to a production-served system.' },
  { code: 'SC-03', title: 'Data Analytics with SQL & Power BI', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 13500, badges: ['high_demand'], summary: 'Production-grade SQL queries turned into interactive Power BI dashboards decision-makers use.' },
  { code: 'SC-04', title: 'Introduction to Machine Learning', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 13000, badges: [], summary: 'Train, evaluate and honestly interpret your first models - the foundation for every advanced AI track.' },
  { code: 'SC-05', title: 'AI Automation Tools Track', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 14000, badges: [], summary: 'A deeper pass across n8n, Make, Zapier and AI agents wired into real business processes.' },
  { code: 'SC-06', title: 'Frontend Web Development with HTML, CSS & JavaScript', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 13000, badges: ['new', 'high_demand'], summary: 'From blank file to responsive, deployed website - practiced quest by quest in the EchoLens compiler.' },
  { code: 'SC-07', title: 'JavaScript Deep Dive: DOM, Async & APIs', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 13000, badges: ['new', 'high_demand'], summary: 'The bridge to React: master the DOM, asynchronous JavaScript and consuming real REST APIs.' },
  { code: 'SC-08', title: 'Digital Marketing & SEO Fundamentals', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 12000, badges: ['new'], summary: 'Run real campaigns: search optimisation, paid social basics and analytics.' },
  { code: 'SC-09', title: 'Freelancing & Client Acquisition Mastery', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 10000, badges: ['new'], summary: 'Positioning, proposals, pricing and client communication - turning skills into income.' },
  { code: 'SC-10', title: 'Graphic Design Basics', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 10000, badges: [], summary: 'Core design principles, typography and brand assets - a solid visual foundation.' },
  { code: 'SC-11', title: 'Content Writing with AI', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 9000, badges: [], summary: 'Professional writing workflows pairing human judgement with AI drafting, editing and research.' },
  { code: 'ST-01', title: 'WordPress Development', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 20000, badges: [], summary: 'Custom themes, WooCommerce stores and performance hardening - a large, reliable freelance market.' },
  { code: 'ST-02', title: 'Graphic Designing', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 12000, badges: [], summary: 'A full professional design track: brand identity, collateral and a portfolio built to client standards.' },
  { code: 'ST-03', title: 'UI/UX Designing', tier: 'Short Course', weeks: 6, hours: 24, price_pkr: 12000, badges: ['high_demand'], summary: 'Research, wireframing and high-fidelity product design in Figma, closing with a shipped-quality case study.' },
  { code: '3D-01', title: '3D Modeling, Rendering and Introductory Animation', tier: 'Short Course', weeks: 6, hours: 18, price_pkr: 13000, badges: ['new'], summary: 'Model, texture, light, render and animate in Blender, closing with a portfolio-ready rendered scene.' },
  { code: 'ST-04', title: 'Data Analytics Specialist Track', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 21500, badges: ['high_demand'], summary: 'Python, SQL, statistics and data storytelling - the complete analyst skill set employers hire for.' },
  { code: 'ST-05', title: 'Generative AI Engineering', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 22500, badges: ['high_demand'], summary: 'Production LLM systems: retrieval-augmented generation, evaluation and deployment.' },
  { code: 'ST-06', title: 'AI Agents & Automation Engineering', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 23000, badges: ['high_demand'], summary: 'Multi-step, tool-calling AI agents that plan, act and integrate with real business systems.' },
  { code: 'ST-07', title: 'Machine Learning Fundamentals', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 21500, badges: [], summary: 'Classical ML done rigorously: feature engineering, model selection and honest evaluation.' },
  { code: 'ST-08', title: 'Deep Learning with PyTorch', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 23000, badges: [], summary: 'Neural networks, computer vision and transfer learning, through to deploying a trained model.' },
  { code: 'ST-09', title: 'Full-Stack JavaScript: React, Node & PostgreSQL', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 25000, badges: ['new', 'flagship'], summary: 'Our premium flagship: build and deploy a complete production web application on the 2026 stack.' },
  { code: 'ST-10', title: 'React + Next.js Frontend Specialist', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 22000, badges: ['new', 'high_demand'], summary: 'Component architecture, state management and server-side rendering with Next.js.' },
  { code: 'ST-11', title: 'Mobile Apps with Flutter', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 22000, badges: ['new'], summary: 'One codebase, two app stores: build and publish real Android and iOS apps.' },
  { code: 'ST-12', title: 'Video Editing', tier: 'Specialist Track', weeks: 8, hours: 32, price_pkr: 20000, badges: [], summary: 'Professional editing workflows, pacing and delivery for client and commercial work.' },
  // Five free fundamentals tracks (EchoLens Curriculum Blueprint), each
  // exactly 4 modules from zero, building one real capstone project per
  // track (see tracks/free-micro.js for C/C++, tracks/cs-fundamentals.js
  // for Python/JavaScript/HTML & CSS). OOP is folded into the C++ track
  // (Module 3) rather than a standalone course, and HTML+CSS are one
  // combined track since CSS can't be taught without HTML underneath it -
  // codes FC-01/FC-02 unchanged so existing enrolment/progress doesn't
  // break, only the catalogue-facing framing here.
  // `family` groups a language's free sub-courses together for the open
  // catalogue's "5 languages, 3 sub-courses each" grouping (open.js) - it
  // is purely a display tag, not read anywhere else, so adding it here
  // cannot affect enrolment, pricing or progress for these already-live
  // course codes.
  { code: 'FC-01', title: 'CS-101: Fundamentals of C', tier: 'Short Course', weeks: 5, hours: 12, price_pkr: 0, badges: ['free'], free_mode: 'signin', family: 'c', family_order: 1, summary: 'The language everything else was built on - compilation, memory, operators, branching and loops through to modular functions, with a real-life analogy, a video, and a scenario-based Compiler Quest for every one of 16 topics across 5 modules.' },
  { code: 'FC-02', title: 'CS-102: Fundamentals of C++ (with OOP)', tier: 'Short Course', weeks: 4, hours: 12, price_pkr: 0, badges: ['free'], free_mode: 'signin', family: 'cpp', family_order: 1, summary: 'Streams and iostream, modern types (auto/const), std::string and std::vector, references and overloading, through to encapsulated classes with constructors, destructors and validated getters/setters.' },
  { code: 'CS-104', title: 'CS-104: Fundamentals of Python', tier: 'Short Course', weeks: 5, hours: 12, price_pkr: 0, badges: ['free'], free_mode: 'signin', family: 'python', family_order: 1, summary: 'The bytecode interpreter and dynamic typing through strings, control flow and core data structures to functions, classes and safe file I/O, with a real-life analogy, a video, and a scenario-based Compiler Quest for every one of 15 topics across 5 modules.' },
  { code: 'CS-105', title: 'CS-105: Fundamentals of JavaScript', tier: 'Short Course', weeks: 5, hours: 12, price_pkr: 0, badges: ['free', 'new'], free_mode: 'signin', family: 'javascript', family_order: 1, summary: 'The JavaScript engine and console.log() through scoping, type coercion, arrays and objects to closures, currying and asynchronous code with Promises and async/await, with a real-life analogy, a video, and a scenario-based Compiler Quest for every one of 15 topics across 5 modules.' },
  { code: 'CS-106', title: 'CS-106: Fundamentals of HTML & CSS', tier: 'Short Course', weeks: 5, hours: 12, price_pkr: 0, badges: ['free', 'new'], free_mode: 'signin', family: 'web', family_order: 1, summary: 'HTML document structure, semantic markup, tables and forms, then CSS selectors, the box model, positioning, Flexbox and Grid and mobile-first responsive design, with a real-life analogy, a video, and a scenario-based Compiler Quest for every one of 15 topics across 5 modules.' },
  // Course 2 (Advanced) per language, completing each language's free
  // 2-course ladder: Course 1 (Fundamentals, the entry above) then this
  // one combined Advanced course, internally organised into a Basic tier
  // (levels 1-4) and an Advanced tier (levels 5-8) - see
  // tracks/curriculum-advanced-combined.js. Deliberately 2 courses per
  // language, not 3: an earlier version of this catalogue had 3 (with
  // separate Intermediate/Advanced course codes CS1.2/CS1.3 etc.), and
  // was collapsed to this 2-course shape per an explicit product decision
  // - no content was removed, it was reorganised into tiers within one
  // course instead.
  { code: 'CS1-ADV', title: 'Advanced C Programming', tier: 'Short Course', weeks: 4, hours: 12, price_pkr: 0, badges: ['free'], free_mode: 'signin', family: 'c', family_order: 2, summary: 'Systems & Memory Control: pointers, pointer arithmetic and double pointers, the heap (malloc/realloc/free), structs and linked lists, bitwise hardware masks, and file I/O through to function-pointer dispatch - four modules, one Compiler Quest per topic.' },
  { code: 'CPP2-ADV', title: 'Advanced C++ Programming', tier: 'Short Course', weeks: 4, hours: 12, price_pkr: 0, badges: ['free'], free_mode: 'signin', family: 'cpp', family_order: 2, summary: 'OOP & Architecture: inheritance, virtual dispatch and abstract interfaces, operator overloading and copy control (Rule of Three/Five), templates and STL algorithms with lambdas, and smart pointers with move semantics.' },
  { code: 'PY3-ADV', title: 'Advanced Python Programming', tier: 'Short Course', weeks: 5, hours: 15, price_pkr: 0, badges: ['free'], free_mode: 'signin', family: 'python', family_order: 2, summary: 'Core Language Internals: the iterator protocol and lazy generators, closures and decorators, dunder methods, descriptors and metaclasses, context managers and the memory model, through to threading, multiprocessing and asyncio concurrency - five modules, one Compiler Quest per topic.' },
  { code: 'JS4-ADV', title: 'Advanced JavaScript Programming', tier: 'Short Course', weeks: 5, hours: 15, price_pkr: 0, badges: ['free'], free_mode: 'signin', family: 'javascript', family_order: 2, summary: 'Production Architecture: prototypal inheritance and true private fields, Proxies, Reflect and Symbols, the microtask event loop and weak-reference memory management, through to Promise combinators, async generators, custom event systems and Web Worker concurrency - five modules, one Compiler Quest per topic.' },
  { code: 'WEB5-ADV', title: 'Advanced CSS and Web Development', tier: 'Short Course', weeks: 5, hours: 15, price_pkr: 0, badges: ['free'], free_mode: 'signin', family: 'web', family_order: 2, summary: 'Production front-end: functional and combinator selectors and CSS architecture, Flexbox and Grid with subgrid, container queries and fluid design, motion and 3D, Sass and Tailwind, build tooling, then accessibility, performance and SEO through to Git-based deployment - five modules, one Compiler Quest per topic.' },
  // Top Trending Tech Track, Revision 3. Open for enrollment as free courses:
  // learners follow the normal module-by-module pacing, staff see every lesson.
  { code: 'TT-01', title: 'Modern Full Stack Development with Next.js and TypeScript', tier: 'Specialist Track', weeks: 8, hours: 40, price_pkr: 0, badges: ['free', 'new'], free_mode: 'signin', family: 'trending-tech', family_order: 1, summary: 'Ship a deployed, authenticated, database backed web application with typed end to end data flow and a passing smoke test suite.' },
  { code: 'TT-02', title: 'Applied Generative AI and Retrieval Augmented Generation', tier: 'Specialist Track', weeks: 8, hours: 40, price_pkr: 0, badges: ['free', 'new'], free_mode: 'signin', family: 'trending-tech', family_order: 2, summary: 'Ship a grounded question answering service over a private document set, with measured retrieval quality, guardrails and a cost budget you can defend.' },
  { code: 'TT-03', title: 'Data Structures and Algorithmic Problem Solving', tier: 'Career Track support course', weeks: 8, hours: 56, hours_label: '6 to 8 hours per week', price_pkr: 0, badges: ['free', 'new'], free_mode: 'signin', family: 'trending-tech', family_order: 3, summary: 'Solve unfamiliar interview problems under time pressure, state complexity before coding, and explain tradeoffs clearly while producing tested solutions.' },
  { code: 'TT-04', title: 'Cloud DevOps and Container Orchestration', tier: 'Specialist Track', weeks: 8, hours: 40, price_pkr: 0, badges: ['free', 'new'], free_mode: 'signin', family: 'trending-tech', family_order: 4, summary: 'Deliver a containerised application through Kubernetes and GitOps, provision its cloud infrastructure as code, and operate it with metrics, alerts and traces.' },
  { code: 'TT-05', title: 'High Performance Backend Engineering with Go', tier: 'Specialist Track', weeks: 8, hours: 40, price_pkr: 0, badges: ['free', 'new'], free_mode: 'signin', family: 'trending-tech', family_order: 5, summary: 'Build and measure a production Go service with safe concurrency, typed database access, REST and gRPC APIs, caching, observability and graceful shutdown.' },
  { code: 'TT-06', title: 'Database Systems and PostgreSQL Internals', tier: 'Specialist Track', weeks: 8, hours: 40, price_pkr: 0, badges: ['free', 'new'], free_mode: 'signin', family: 'trending-tech', family_order: 6, summary: 'Design, diagnose and tune PostgreSQL systems using advanced SQL, indexes, query plans, transaction control, MVCC and routine maintenance.' },
];
// Display metadata for the 5 free-course "language families" grouped by
// the `family` tag above - purely presentational (open.js), not read by
// any enrolment/progress/grading code.
const FREE_FAMILIES = [
  { key: 'c', name: 'C Systems Programming' },
  { key: 'cpp', name: 'C++ and Object Oriented Software Design' },
  { key: 'python', name: 'Python Programming and Algorithmic Design' },
  { key: 'javascript', name: 'JavaScript and Interactive Web Architecture' },
  { key: 'web', name: 'Modern Responsive Web Architecture (HTML & CSS)' },
  { key: 'trending-tech', name: 'Trending Tech Tracks' },
];

// Public discovery includes content-complete catalogue previews even when a
// track is not ready for enrollment. This keeps staged courses visible while
// preserving the stronger `published` gate used by enrollment, submissions,
// recommendations and certification.
//
// Paid courses: the fixed paid catalogue is no longer advertised. The only
// paid courses listed are the admin-created upcoming courses
// (upcoming-courses.js), and each only until its registration closes.
function publicCatalogue() {
  const trackByCode = {};
  for (const track of Quests.tracks({ includeUnpublished: true })) if (track.course_code) trackByCode[track.course_code] = track;
  const titleOf = (code) => OFFICIAL_CATALOGUE.find((x) => x.code === code)?.title || null;
  const free = OFFICIAL_CATALOGUE
    .filter((course) => !(Number(course.price_pkr) > 0))
    .filter((course) => course.published !== false || trackByCode[course.code]?.staged_catalogue)
    .map((course) => {
      const track = trackByCode[course.code];
      const available = course.published !== false && (!track || track.published !== false);
      // Beginner -> Intermediate -> Advanced placement (free-course-levels.js).
      return { ...course, ...freeLevels.courseLevel(course.code, titleOf), track_key: track?.key || null, available, coming_soon: !available };
    })
    .sort((a, b) => (a.level_no || 9) - (b.level_no || 9));
  return [...UpcomingCourses.listed(), ...free];
}
// The Web Developer Path bundle - the recommended beginner-to-job route.
const LEARNING_PATHS = [
  { key: 'web-dev-path', title: 'The Web Developer Path', codes: ['BC-04', 'SC-06', 'SC-07', 'ST-09'],
    summary: 'Complete beginner to job-ready full-stack developer on the highest-demand 2026 stack: JavaScript foundations, React and PostgreSQL.',
    bundle_pkr: 43500, full_pkr: 51000, save_pkr: 7500 },
];
// The gross fee a challan or registration should charge for a course:
// always prefers the officially published catalogue price (the one shown on
// the public /open page, "what everyone can see") over the persisted copy in
// data.courses. loadOfficialCatalogue() below re-syncs that persisted copy
// on every server start, but a price edited in code here reaches Admissions
// immediately, with no restart required, and can never drift from the
// public listing for an official course code.
function catalogueFee(code, fallbackCourse) {
  const up = UpcomingCourses.byCode(code);
  if (up) return Number(up.price_pkr) || 0;
  const c = OFFICIAL_CATALOGUE.find((x) => x.code === String(code || '').toUpperCase());
  if (c) return Number(c.price_pkr) || 0;
  return fallbackCourse ? Number(fallbackCourse.price_pkr) || 0 : 0;
}
// Staff-side resolution (Admissions adding a student, challans for existing
// registrations): every offering we have ever sold still resolves, so older
// registrations keep working after their course left the website.
function resolveOffering(code) {
  const up = UpcomingCourses.byCode(code);
  if (up) return { offer: { code: up.code, title: up.title, price_pkr: Number(up.price_pkr) || 0 } };
  return require('./offering-policy').resolveOffering(code, OFFICIAL_CATALOGUE, data.courses);
}
// Public website registration: only an admin-created course whose
// registration window is open today.
function resolvePublicOffering(code) {
  const up = UpcomingCourses.byCode(code);
  if (!up) return { error: 'Choose one of the upcoming courses currently open for registration.' };
  const p = upcoming.phase(up);
  if (p === 'upcoming') return { error: `Registration for ${up.title} opens on ${up.reg_opens}.` };
  if (p !== 'open') return { error: `Registration for ${up.title} has closed.` };
  return { offer: { code: up.code, title: up.title, price_pkr: Number(up.price_pkr) || 0 } };
}
function loadOfficialCatalogue() {
  let added = 0;
  for (const c of OFFICIAL_CATALOGUE) {
    const existing = data.courses.find((x) => x.code === c.code);
    if (!existing) { Courses.create(c); added += 1; }
    // Keep the stored copy's price in step with the official catalogue, so a
    // price change in code reaches databases that already hold the course.
    else if (existing.price_pkr !== c.price_pkr) { existing.price_pkr = c.price_pkr; save(); }
  }
  return { added, total: OFFICIAL_CATALOGUE.length };
}

/* ---------------------------------- seed ---------------------------------- */
function seed() {
  data = empty();
  const admin = Users.createFixed({ name: 'EchoLens Admin', role: 'admin', username: 'admin@echolens.digital', email: 'admin@echolens.digital', password: 'ChangeMe!2026' });
  const teacher = Users.createFixed({ name: 'Lead Teacher', role: 'instructor', username: 'teacher@echolens.digital', email: 'teacher@echolens.digital', password: 'ChangeMe!2026' });
  const coord = Users.createFixed({ name: 'Student Coordinator', role: 'coordinator', username: 'coordinator@echolens.digital', email: 'coordinator@echolens.digital', password: 'ChangeMe!2026' });
  const student = Users.createFixed({ name: 'Demo Student', role: 'student', username: 'student@echolens.digital', email: 'student@echolens.digital', password: 'ChangeMe!2026' });

  loadOfficialCatalogue();
  const sc01 = data.courses.find((c) => c.code === 'SC-01');

  const b1 = Batches.create({ course_id: sc01.id, name: 'August 2026 Cohort', start_date: '2026-08-01', status: 'running', instructor_ids: [teacher.id] });
  Enrollments.create(student.id, b1.id);
  [
    [1, 'Course kickoff and the RAG mental model', '2026-07-07', '20:00', '22:00'],
    [1, 'Variables, types and first programs', '2026-07-09', '20:00', '22:00'],
    [2, 'Control flow: conditionals and loops', '2026-07-14', '20:00', '22:00'],
  ].forEach(([wk, title, d, st, et]) => Sessions.create({ batch_id: b1.id, week_no: wk, title, session_date: d, start_time: st, end_time: et }));
  Lessons.create({ course_id: sc01.id, batch_id: b1.id, week_no: 1, title: 'Week 1 slides: Python foundations', type: 'slides', url: '#', position: 1 });
  Assignments.create({ batch_id: b1.id, title: 'Setup proof: your first script', description: 'Submit a PDF showing your Python setup and first program running.', due_date: '2026-08-10', points: 100, created_by: teacher.id });
  Announcements.create({ batch_id: null, title: 'Welcome to EchoLens', body: 'Sign in to reach your courses, schedule, content and assignments.' }, admin.id);
  save();
  console.log('Seed complete. Database file:', DB_PATH);
  console.log('Accounts (username / password) - change after first login:');
  console.log('  admin@echolens.digital       / ChangeMe!2026  (admin)');
  console.log('  teacher@echolens.digital     / ChangeMe!2026  (teacher)');
  console.log('  coordinator@echolens.digital / ChangeMe!2026  (coordinator)');
  console.log('  student@echolens.digital     / ChangeMe!2026  (student, reg no: ' + student.reg_no + ')');
}

/* ============================== v11 features ============================== */

/* ------------------------------ attendance ------------------------------ */
// Joining a scheduled class's built-in room marks attendance automatically;
// heartbeats accumulate minutes spent in the room.
const Attendance = {
  mark(sessionId, userId) {
    let a = data.attendance.find((x) => x.session_id === Number(sessionId) && x.user_id === Number(userId));
    if (!a) {
      a = { id: nextId('attendance'), session_id: Number(sessionId), user_id: Number(userId), joined_at: now(), minutes: 0 };
      data.attendance.push(a); save();
    }
    return a;
  },
  heartbeat(sessionId, userId) {
    const a = Attendance.mark(sessionId, userId);
    a.minutes = (a.minutes || 0) + 1; a.last_seen = now(); save();
    return a;
  },
  forSession(sessionId) { return data.attendance.filter((a) => a.session_id === Number(sessionId)); },
  // Attendance sheet for one class: every enrolled student, present or absent.
  sheet(session) {
    const present = new Map(Attendance.forSession(session.id).map((a) => [a.user_id, a]));
    return Enrollments.studentsForBatch(session.batch_id).map((u) => {
      const a = present.get(u.id);
      return { id: u.id, name: u.name, reg_no: u.reg_no, present: !!a, joined_at: a ? a.joined_at : null, minutes: a ? a.minutes : 0 };
    }).sort((x, y) => Number(y.present) - Number(x.present) || x.name.localeCompare(y.name));
  },
  // % of this course's held classes a student attended.
  rate(uid, bid) {
    const held = Sessions.held(bid);
    if (!held.length) return null;
    const attended = held.filter((s) => data.attendance.some((a) => a.session_id === s.id && a.user_id === Number(uid))).length;
    return { attended, total: held.length, pct: Math.round((attended / held.length) * 100) };
  },
};

/* ------------------------------ live quizzes ------------------------------ */
// Teachers pop a quiz any time (even mid-class). It stays open for a short
// window; outside the window nobody can take it until the teacher reopens.
const Quizzes = {
  create({ batch_id, title, questions, duration_min, points, created_by }) {
    const qs = (Array.isArray(questions) ? questions : []).slice(0, 30).map((q, i) => ({
      no: i + 1, q: String(q.q || '').slice(0, 500),
      options: (Array.isArray(q.options) ? q.options : []).slice(0, 6).map((o) => String(o).slice(0, 200)),
      answer: Number(q.answer) || 0, // index into options - never sent to students
    })).filter((q) => q.q && q.options.length >= 2);
    if (!qs.length) return { error: 'Add at least one question with two options.' };
    const quiz = {
      id: nextId('quizzes'), batch_id: Number(batch_id), title: String(title || 'Pop quiz').slice(0, 200),
      questions: qs, duration_min: Math.max(1, Math.min(180, Number(duration_min) || 10)),
      points: Math.max(5, Math.min(200, Number(points) || 20)),
      allow_ide: !!arguments[0].allow_ide, // teacher choice: show a practice IDE terminal during the quiz
      opened_at: null, closes_at: null, created_by, created_at: now(),
    };
    data.quizzes.push(quiz); save();
    return { ok: true, quiz };
  },
  byId(id) { return data.quizzes.find((q) => q.id === Number(id)) || null; },
  forBatch(bid) { return data.quizzes.filter((q) => q.batch_id === Number(bid)).sort((a, b) => b.id - a.id); },
  open(id, minutes) {
    const q = Quizzes.byId(id); if (!q) return null;
    if (minutes) q.duration_min = Math.max(1, Math.min(180, Number(minutes)));
    q.opened_at = now();
    q.closes_at = new Date(Date.now() + q.duration_min * 60000).toISOString();
    save();
    return q;
  },
  close(id) { const q = Quizzes.byId(id); if (!q) return null; q.closes_at = new Date().toISOString(); save(); return q; },
  isOpen(q) { return !!(q.opened_at && q.closes_at && new Date(q.closes_at) > new Date()); },
  remove(id) {
    data.quizzes = data.quizzes.filter((q) => q.id !== Number(id));
    data.quiz_attempts = data.quiz_attempts.filter((a) => a.quiz_id !== Number(id));
    save();
  },
  attempt(quizId, userId, answers) {
    const q = Quizzes.byId(quizId); if (!q) return { error: 'Quiz not found.' };
    if (!Quizzes.isOpen(q)) return { error: 'This quiz is closed. Your teacher has to reopen it.' };
    if (data.quiz_attempts.some((a) => a.quiz_id === q.id && a.user_id === Number(userId))) return { error: 'You already took this quiz.' };
    let correct = 0;
    q.questions.forEach((qq, i) => { if (Number((answers || [])[i]) === qq.answer) correct += 1; });
    const scorePct = Math.round((correct / q.questions.length) * 100);
    const gems = Math.round(q.points * scorePct / 100);
    const a = {
      id: nextId('quiz_attempts'), quiz_id: q.id, user_id: Number(userId),
      answers: (answers || []).slice(0, q.questions.length).map(Number),
      correct, total: q.questions.length, score_pct: scorePct, gems, taken_at: now(),
    };
    data.quiz_attempts.push(a);
    if (gems > 0) GemEvents.create({ user_id: Number(userId), batch_id: q.batch_id, amount: gems, source: 'quiz', note: `Quiz: ${q.title}` });
    save();
    return { ok: true, attempt: a };
  },
  myAttempt(quizId, userId) { return data.quiz_attempts.find((a) => a.quiz_id === Number(quizId) && a.user_id === Number(userId)) || null; },
  results(quizId) {
    return data.quiz_attempts.filter((a) => a.quiz_id === Number(quizId)).map((a) => {
      const u = Users.byId(a.user_id) || {};
      return { ...a, name: u.name, reg_no: u.reg_no };
    }).sort((a, b) => b.score_pct - a.score_pct);
  },
};

/* ------------------------- QR verified certificates ------------------------- */
// Key concepts covered = each installed quest level's title/topic, in order.
function courseConcepts(bid) {
  return Quests.forBatch(bid).map((q) => ({ no: q.no, title: q.title, topic: q.topic || null }));
}
// Final/capstone project = the highest-numbered quest level's problems and
// this student's submissions for them. Snapshotted onto the certificate at
// issue time (not looked up live later) so it stays accurate even if the
// course content or submissions change afterwards.
function finalProjectFor(bid, uid) {
  const quests = Quests.forBatch(bid); // sorted ascending by .no
  if (!quests.length) return null;
  const finalQuest = quests[quests.length - 1];
  const items = finalQuest.problems.map((p) => {
    const s = data.quest_submissions.find((x) => x.quest_id === finalQuest.id && x.pid === p.pid && x.user_id === Number(uid));
    if (!s) return null;
    return {
      problem_title: p.title, problem_description: p.description || null,
      file_url: s.file_url || null, code: s.code ? String(s.code).slice(0, 4000) : null, language: s.language || null,
      note: s.note || null, grade: s.grade,
    };
  }).filter(Boolean);
  if (!items.length) return null;
  return { level_no: finalQuest.no, level_title: finalQuest.title, level_topic: finalQuest.topic || null, items };
}
const Certificates = {
  serial() {
    let s;
    do { s = `EL-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`; }
    while (data.certificates.some((c) => c.serial === s));
    return s;
  },
  issue({ user_id, batch_id, kind, title, completion_date, detail, instructor_id, issued_by, concepts, final_project, source_kind, source_id, partner, deferSave }) {
    const u = Users.byId(user_id); if (!u) return { error: 'Student not found.' };
    const existing = data.certificates.find(c => c.user_id === u.id && (source_kind && source_id != null ? c.source_kind === source_kind && String(c.source_id) === String(source_id) : c.title === title && c.batch_id === (batch_id ? Number(batch_id) : null)));
    if (existing) return {ok:true,cert:existing,existing:true};
    const instructor = instructor_id ? Users.byId(instructor_id) : null;
    const cert = {
      id: nextId('certificates'), serial: Certificates.serial(),
      user_id: u.id, student_name: u.name, reg_no: u.reg_no,
      batch_id: batch_id ? Number(batch_id) : null,
      kind: ['course', 'hackathon', 'competition', 'quest', 'webinar'].includes(kind) ? kind : 'course',
      title: String(title).slice(0, 200),
      detail: String(detail || '').slice(0, 400),
      completion_date: /^\d{4}-\d{2}-\d{2}$/.test(String(completion_date)) ? completion_date : today(),
      instructor_name: instructor ? instructor.name : null,
      instructor_sig: instructor ? (instructor.signature || null) : null,
      concepts: Array.isArray(concepts) ? concepts.slice(0, 40) : [],
      final_project: final_project || null,
      source_kind: source_kind || null, source_id: source_id != null ? source_id : null,
      // v24: whether this certificate is co-branded with the partner org
      // (settings.partner) - resolved by the caller (batch/event's own
      // `partner` flag, or a free track's membership in partner_tracks), not
      // looked up again here, so callers can also explicitly override it.
      partner: !!partner,
      issued_by, issued_at: now(),
    };
    data.certificates.push(cert); if (!deferSave) save();
    return { ok: true, cert };
  },
  bySerial(s) { return data.certificates.find((c) => c.serial === String(s).trim().toUpperCase()) || null; },
  forUser(uid) { return data.certificates.filter((c) => c.user_id === Number(uid)).sort((a, b) => b.id - a.id); },
  forBatch(bid) { return data.certificates.filter((c) => c.batch_id === Number(bid)); },
  revoke(id) { data.certificates = data.certificates.filter((c) => c.id !== Number(id)); save(); },
  // Public view: what the QR verification page shows. No emails, no ids.
  publicView(c) {
    const s = Settings.cert();
    // v24: the partner org's current details (name/CEO/logo) are looked up
    // live from settings, same as EchoLens's own org/ceo_name above - if the
    // partner ever changes, already-issued collaboration certificates pick
    // up the update, exactly like EchoLens's own branding already does.
    const p = c.partner ? Settings.partner() : null;
    // The public page shows what the final project was about, never the
    // student's actual submitted solution - strip code/file_url so nobody
    // can lift a working answer straight off a verified certificate.
    const fp = c.final_project;
    const finalProject = (fp && fp.items && fp.items.length)
      ? { level_no: fp.level_no, level_title: fp.level_title, level_topic: fp.level_topic,
          items: fp.items.map((it) => ({ problem_title: it.problem_title, problem_description: it.problem_description })) }
      : null;
    return {
      serial: c.serial, student_name: c.student_name, reg_no: c.reg_no,
      kind: c.kind, title: c.title, detail: c.detail, completion_date: c.completion_date,
      instructor_name: c.instructor_name, instructor_sig: c.instructor_sig,
      org: s.org, tagline: s.tagline, ceo_name: s.ceo_name,
      partner: p ? { name: p.name, ceo_name: p.ceo_name, logo_url: p.logo_url } : null,
      concepts: c.concepts || [], final_project: finalProject,
      issued_at: (c.issued_at || '').slice(0, 10),
    };
  },
  // PUBLIC verification view. Verifying a certificate needs: who it was issued
  // to, what for, and when. It does not need the learner's registration number
  // (an identifier used across the portal) or the final-project descriptions.
  // Anyone with the serial is unauthenticated, so this is the narrowest record
  // that still answers "is this certificate genuine?".
  verifyView(c) {
    // concepts stay: they describe the COURSE syllabus, not the learner or
    // their work, and the verification page's "Key Concepts Covered" section
    // is a legitimate public part of the credential.
    const { reg_no, final_project, ...rest } = Certificates.publicView(c);
    return rest;
  },
};
const Settings = {
  cert() { return data.settings && data.settings.cert ? data.settings.cert : empty().settings.cert; },
  setCert(fields) {
    if (!data.settings) data.settings = empty().settings;
    const c = data.settings.cert;
    for (const k of ['org', 'ceo_name', 'tagline', 'ntn', 'cuin']) if (fields[k] !== undefined) c[k] = String(fields[k]).slice(0, 200);
    delete c.ceo_sig; // legacy signature-image field - never written again
    save();
    return c;
  },
  // v24: the named partner organisation ("in collaboration with") - same
  // typed-signature convention as the CEO above, so logo_url is the only
  // image field (set via setPartnerLogo, uploaded through the admin UI).
  partner() { return data.settings && data.settings.partner ? data.settings.partner : empty().settings.partner; },
  setPartner(fields) {
    if (!data.settings) data.settings = empty().settings;
    if (!data.settings.partner) data.settings.partner = empty().settings.partner;
    const p = data.settings.partner;
    for (const k of ['name', 'ceo_name']) if (fields[k] !== undefined) p[k] = String(fields[k]).slice(0, 200);
    save();
    return p;
  },
  setPartnerLogo(url) {
    if (!data.settings) data.settings = empty().settings;
    if (!data.settings.partner) data.settings.partner = empty().settings.partner;
    data.settings.partner.logo_url = url || null;
    save();
    return data.settings.partner;
  },
  // Free/open tracks (CS-101 etc.) are static code, not DB records, so
  // "is this course a WebEra collaboration" for them lives here instead of
  // on the course itself - see OpenQuest.maybeCertify().
  partnerTracks() { return (data.settings && data.settings.partner_tracks) || []; },
  isPartnerTrack(key) { return Settings.partnerTracks().includes(key); },
  setPartnerTrack(key, on) {
    if (!data.settings) data.settings = empty().settings;
    if (!Array.isArray(data.settings.partner_tracks)) data.settings.partner_tracks = [];
    const list = data.settings.partner_tracks;
    const i = list.indexOf(key);
    if (on && i === -1) list.push(key);
    else if (!on && i !== -1) list.splice(i, 1);
    save();
    return list;
  },
  // v18: bank details the Admissions Office sets once and every challan
  // snapshots. Databases saved before the dummy defaults existed hold all-empty
  // strings, so an effectively blank record also falls back to the defaults.
  bank() {
    const b = data.settings && data.settings.bank;
    if (!b || !Object.values(b).some((v) => String(v || '').trim())) return empty().settings.bank;
    return b;
  },
  setBank(fields) {
    if (!data.settings) data.settings = empty().settings;
    if (!data.settings.bank) data.settings.bank = empty().settings.bank;
    const b = data.settings.bank;
    for (const k of ['bank_name', 'account_title', 'account_number', 'iban', 'branch']) if (fields[k] !== undefined) b[k] = String(fields[k]).slice(0, 200);
    save();
    return b;
  },
  // Gems an ambassador earns per paid enrollment, by course tier - harder
  // categories (longer, pricier tracks) are worth more.
  ambassadorGemRates() {
    return data.settings && data.settings.ambassador_gem_rates ? data.settings.ambassador_gem_rates : empty().settings.ambassador_gem_rates;
  },
  setAmbassadorGemRates(fields) {
    if (!data.settings) data.settings = empty().settings;
    if (!data.settings.ambassador_gem_rates) data.settings.ambassador_gem_rates = empty().settings.ambassador_gem_rates;
    const r = data.settings.ambassador_gem_rates;
    for (const k of Object.keys(r)) if (fields[k] !== undefined) r[k] = Math.max(0, Number(fields[k]) || 0);
    save();
    return r;
  },
  ambassadorReportLastRun() { return (data.settings && data.settings.ambassador_report_last_run) || null; },
  setAmbassadorReportLastRun(ym) {
    if (!data.settings) data.settings = empty().settings;
    data.settings.ambassador_report_last_run = ym; save();
  },
  ambassadorReportSignoff() {
    return (data.settings && data.settings.ambassador_report_signoff) || empty().settings.ambassador_report_signoff;
  },
  setAmbassadorReportSignoff(fields) {
    if (!data.settings) data.settings = empty().settings;
    if (!data.settings.ambassador_report_signoff) data.settings.ambassador_report_signoff = empty().settings.ambassador_report_signoff;
    const s = data.settings.ambassador_report_signoff;
    for (const k of ['department_head_name', 'department_head_title']) if (fields[k] !== undefined) s[k] = String(fields[k]).slice(0, 150);
    save();
    return s;
  },
};

/* ------------------------- datasets attached to tasks ------------------------- */
// Teachers attach CSVs (or any data file) to a quest problem; the built-in
// compiler mounts them into Python's filesystem so pd.read_csv('name.csv')
// works exactly like on a laptop.
const TaskFiles = {
  add({ quest_id, pid, name, url, size, by }) {
    const f = { id: nextId('task_files'), quest_id: Number(quest_id), pid: Number(pid), name: String(name).slice(0, 200), url, size: Number(size) || 0, by, created_at: now() };
    data.task_files.push(f); save();
    return f;
  },
  byId(id) { return data.task_files.find((f) => f.id === Number(id)) || null; },
  forProblem(qid, pid) { return data.task_files.filter((f) => f.quest_id === Number(qid) && f.pid === Number(pid)); },
  forQuest(qid) { return data.task_files.filter((f) => f.quest_id === Number(qid)); },
  remove(id) { data.task_files = data.task_files.filter((f) => f.id !== Number(id)); save(); },
};

/* ------------------------------ at-risk report ------------------------------ */
// A student is flagged when attendance is low, assignments are missing, or
// grades are below the pass mark. Staff see WHY, not just a score.
function riskReport(bid) {
  const quests = Quests.forBatch(bid);
  const openQuests = quests; // staff view considers all published levels
  const totalProblems = openQuests.reduce((s, q) => s + q.problems.length, 0);
  // As in courseReport(): filter+group once instead of re-scanning the
  // global quest_submissions array (with a nested quest lookup) per student.
  const qids = new Set(openQuests.map((q) => q.id));
  const subsByStudent = new Map();
  for (const s of data.quest_submissions) {
    if (!qids.has(s.quest_id)) continue;
    if (!subsByStudent.has(s.user_id)) subsByStudent.set(s.user_id, []);
    subsByStudent.get(s.user_id).push(s);
  }
  return Enrollments.studentsForBatch(bid).map((u) => {
    const subs = subsByStudent.get(u.id) || [];
    const graded = subs.filter((s) => s.grade != null);
    const avg = graded.length ? Math.round(graded.reduce((s, x) => s + x.grade, 0) / graded.length) : null;
    const att = Attendance.rate(u.id, bid);
    const missing = Math.max(0, totalProblems - subs.length);
    const reasons = [];
    if (att && att.pct < 60) reasons.push(`Attended ${att.attended}/${att.total} classes (${att.pct}%)`);
    if (totalProblems > 0 && missing / totalProblems > 0.4) reasons.push(`${missing} of ${totalProblems} tasks not submitted`);
    if (avg != null && avg < 60) reasons.push(`Average grade ${avg}%`);
    const lastActive = u.last_active || null;
    if (lastActive && (Date.now() - new Date(lastActive + 'T00:00:00')) > 7 * 86400000) reasons.push(`Inactive since ${lastActive}`);
    const level = reasons.length >= 2 ? 'high' : reasons.length === 1 ? 'watch' : 'ok';
    return {
      id: u.id, name: u.name, reg_no: u.reg_no, email: u.email || null,
      attendance: att, submitted: subs.length, total_tasks: totalProblems, avg_grade: avg,
      last_active: lastActive, risk: level, reasons,
    };
  }).sort((a, b) => ({ high: 0, watch: 1, ok: 2 }[a.risk] - { high: 0, watch: 1, ok: 2 }[b.risk]) || a.name.localeCompare(b.name));
}

/* ------------------------- full student profile (staff) ------------------------- */
// Open-web activity: free quest tracks (OpenQuest), hackathons and events
// registered for (portal or open tier - membership is by user_id either
// way), and community challenges. Shared by the admin's student profile
// modal and the open user's own self-service profile page.
function openActivity(uid) {
  const trackKeys = [...new Set([...OpenQuest.enrollments(uid).map(e => e.track_key), ...data.open_submissions.filter((s) => s.user_id === Number(uid)).map((s) => s.track_key)])];
  const tracks = trackKeys.map((key) => {
    const t = TRACKS[key]; if (!t) return null;
    const prog = OpenQuest.progress(uid, key);
    return { key, title: t.title, description: t.description, free: !!t.free, ...prog };
  }).filter(Boolean);
  const hackathons = data.hackathon_entries.filter((e) => (e.member_ids || []).includes(Number(uid))).map((e) => {
    const h = Hackathons.byId(e.hackathon_id); if (!h) return null;
    const sub = data.hackathon_submissions.find((s) => s.entry_id === e.id);
    return { id: h.id, title: h.title, status: hackStatus(h), team_name: e.team_name, payment_status: e.payment_status, registered_at: e.registered_at, submitted: !!sub, score: sub ? sub.score : null };
  }).filter(Boolean);
  const events = data.event_entries.filter((e) => e.user_id === Number(uid)).map((e) => {
    const ev = Events.byId(e.event_id); if (!ev) return null;
    const sub = data.event_submissions.find((s) => s.event_id === ev.id && s.user_id === Number(uid));
    return { id: ev.id, title: ev.title, kind: ev.kind, status: Events.status(ev), payment_status: e.payment_status, registered_at: e.registered_at, submitted: !!sub, score: sub ? sub.score : null };
  }).filter(Boolean);
  const mine = Challenges.mine(uid);
  const challenges = Object.entries(mine).map(([cid, s]) => {
    const c = Challenges.byId(cid); if (!c) return null;
    return { id: c.id, title: c.title, status: s.status, gems: c.gems || 0 };
  }).filter(Boolean);
  return { tracks, hackathons, events, challenges };
}
function fullStudentProfile(uid) {
  const u = Users.byId(uid); if (!u) return null;
  const gems = totalGemsForStudent(u.id);
  const courses = coursesForUser(u).map((b) => {
    const bd = Batches.decorate(b);
    const prog = Quests.installed(b.id) ? Quests.progress(u.id, b.id) : null;
    const qids = Quests.forBatch(b.id).map((q) => q.id);
    const subs = data.quest_submissions.filter((s) => s.user_id === u.id && qids.includes(s.quest_id));
    return {
      batch_id: b.id, title: bd.title || bd.name, cohort: bd.name, code: bd.code,
      gems: gemsForStudentInBatch(u.id, b.id),
      level: prog ? prog.unlocked_up_to : null, levels_total: prog ? prog.levels.length : null,
      quest_title: prog ? prog.title : null, completed: prog ? prog.completed : null,
      submitted: subs.length, graded: subs.filter((s) => s.grade != null).length,
      avg_grade: subs.filter((s) => s.grade != null).length ? Math.round(subs.filter((s) => s.grade != null).reduce((x, s) => x + s.grade, 0) / subs.filter((s) => s.grade != null).length) : null,
      attendance: Attendance.rate(u.id, b.id),
    };
  });
  return {
    id: u.id, name: u.name, role: u.role, reg_no: u.reg_no, username: u.username, email: u.email,
    avatar: u.avatar || null, profile: u.profile || {}, created_at: (u.created_at || '').slice(0, 10),
    gems, stage: stageFor(gems), streak: u.streak || 0, best_streak: u.best_streak || 0, last_active: u.last_active,
    badges: badgesFor(u), courses, ...openActivity(u.id),
    certificates: Certificates.forUser(u.id).map((c) => ({ serial: c.serial, title: c.title, kind: c.kind, completion_date: c.completion_date })),
  };
}
// Self-service profile for an open (free) account - same shape of activity
// data as the admin view above, plus whether a password is set at all
// (Google-only accounts have none, so "change password" becomes "set one").
function openUserProfile(u) {
  const gems = totalGemsForStudent(u.id);
  return {
    id: u.id, name: u.name, reg_no: u.reg_no, email: u.email, avatar: u.avatar || null,
    member_since: (u.created_at || '').slice(0, 10), gems, stage: stageFor(gems),
    streak: u.streak || 0, best_streak: u.best_streak || 0, badges: badgesFor(u),
    has_password: !!u.password_hash, ...openActivity(u.id),
    certificates: Certificates.forUser(u.id).map((c) => ({ serial: c.serial, title: c.title, kind: c.kind, completion_date: c.completion_date })),
  };
}

/* ------------------------------- ambassadors -------------------------------
 * HR-created referral partners with their own portal login. Each carries a
 * unique 4-digit code; students who enter it (directly, or via a QR that
 * pre-fills it) on the open-web registration form get 10% off automatically,
 * and the ambassador earns gems once that student is actually enrolled. */
const Ambassadors = {
  all() { return data.ambassadors.slice().sort((a, b) => b.id - a.id); },
  byId(id) { return data.ambassadors.find((a) => a.id === Number(id)) || null; },
  byUserId(uid) { return data.ambassadors.find((a) => a.user_id === Number(uid)) || null; },
  byCode(code) {
    const c = String(code || '').trim();
    return c ? data.ambassadors.find((a) => a.active && a.code === c) || null : null;
  },
  create({ name, email, university, user_id }, by) {
    let code;
    do { code = String(Math.floor(1000 + Math.random() * 9000)); } while (data.ambassadors.some((a) => a.code === code));
    const a = {
      id: nextId('ambassadors'), name: String(name || '').trim().slice(0, 120),
      email: String(email || '').trim().toLowerCase().slice(0, 200),
      university: String(university || '').trim().slice(0, 150) || null,
      user_id: user_id || null, gems: 0,
      code, active: true, created_by: by || null, created_at: now(),
    };
    data.ambassadors.push(a); save();
    return a;
  },
  remove(id) { data.ambassadors = data.ambassadors.filter((a) => a.id !== Number(id)); save(); },
  // HR "removes" an ambassador by deactivating them, not deleting anything -
  // their user account, referral history, gem events and commission reports
  // all stay on record. An inactive code already can't be used at
  // registration (see byCode above); deactivation just also drops them off
  // the visible roster (departmentDetail in server.js) and blocks portal
  // login (authRequired/login in server.js).
  setActive(id, active) {
    const a = Ambassadors.byId(id); if (!a) return null;
    a.active = !!active; save();
    return a;
  },
  // HR changes an ambassador's 4-digit code. Codes stay unique across ALL
  // ambassadors (inactive ones too, so a retired code never silently collides
  // with history). Existing registrations carrying the old code move to the
  // new one, so referral counts and payouts stay with the same ambassador.
  // Returns { ambassador, old_code } or { error }.
  setCode(id, newCode) {
    const a = Ambassadors.byId(id); if (!a) return { error: 'Ambassador not found.' };
    const c = String(newCode || '').trim();
    if (!/^\d{4}$/.test(c)) return { error: 'A referral code must be exactly 4 digits.' };
    if (data.ambassadors.some((x) => x.id !== a.id && x.code === c)) return { error: 'That code already belongs to another ambassador.' };
    const old_code = a.code;
    if (old_code === c) return { ambassador: a, old_code };
    a.code = c;
    for (const r of data.registrations) if (r.ambassador_code === old_code) r.ambassador_code = c;
    save();
    return { ambassador: a, old_code };
  },
  usesFor(code) { return data.registrations.filter((r) => r.ambassador_code === code).length; },
  addGems(id, amount, meta = {}) {
    const a = Ambassadors.byId(id); if (!a || !amount) return a;
    a.gems = (a.gems || 0) + amount;
    data.ambassador_gem_events.push({
      id: nextId('ambassador_gem_events'), ambassador_id: a.id, amount,
      source: meta.source || 'enrollment', course_tier: meta.course_tier || null,
      registration_id: meta.registration_id || null, batch_id: meta.batch_id || null,
      note: meta.note || null, created_at: now(),
    });
    save();
    return a;
  },
  leaderboard() {
    return Ambassadors.all().filter((a) => a.active).sort((a, b) => (b.gems || 0) - (a.gems || 0))
      .map((a, i) => ({ id: a.id, name: a.name, university: a.university, code: a.code, gems: a.gems || 0, uses: Ambassadors.usesFor(a.code), rank: i + 1 }));
  },
  universityLeaderboard() {
    const byUni = {};
    for (const a of data.ambassadors) {
      if (!a.active || !a.university) continue;
      if (!byUni[a.university]) byUni[a.university] = { university: a.university, gems: 0, ambassadors: 0 };
      byUni[a.university].gems += a.gems || 0;
      byUni[a.university].ambassadors += 1;
    }
    return Object.values(byUni).sort((a, b) => b.gems - a.gems).map((u, i) => ({ ...u, rank: i + 1 }));
  },
  // Every paid challan for a student this ambassador referred, whose payment
  // was confirmed within the given 'YYYY-MM' period - the factual basis for
  // the monthly commission report. Rows carry what the student actually paid;
  // the commission rate (and the >threshold bonus) is applied afterwards by
  // computePayout() in ambassador-payout.js, which also needs NSCT rows.
  monthlyRows(code, period) {
    return data.challans
      .filter((c) => c.status === 'paid' && String(c.paid_confirmed_at || '').slice(0, 7) === period)
      .map((c) => ({ c, r: data.registrations.find((x) => x.id === c.registration_id) }))
      .filter(({ r }) => r && r.ambassador_code === code)
      .map(({ c, r }) => ({
        student_name: c.student_name, course_title: c.course_title,
        enrolled: r.payment_stage === 'enrolled', amount_paid: c.net_fee,
        source: 'Course', paid_at: c.paid_confirmed_at,
      }))
      .sort((a, b) => String(a.paid_at).localeCompare(String(b.paid_at)));
  },
};

/* --------------------------- ambassador monthly reports ---------------------------
 * Generated on the 5th of every month (see checkAmbassadorReportSchedule in
 * server.js), one PDF per active ambassador, covering the previous calendar
 * month's confirmed payments. Files live on disk; this is just the index. */
const AmbassadorReports = {
  create({ ambassador_id, period, filename, student_count, total_paid, total_commission }) {
    const r = {
      id: nextId('ambassador_reports'), ambassador_id, period, filename,
      student_count, total_paid, total_commission, generated_at: now(),
    };
    data.ambassador_reports.push(r); save();
    return r;
  },
  all() { return data.ambassador_reports.slice().sort((a, b) => b.id - a.id); },
  byId(id) { return data.ambassador_reports.find((r) => r.id === Number(id)) || null; },
  forAmbassador(id) { return data.ambassador_reports.filter((r) => r.ambassador_id === Number(id)).sort((a, b) => b.id - a.id); },
  existsFor(ambassador_id, period) { return data.ambassador_reports.some((r) => r.ambassador_id === ambassador_id && r.period === period); },
  removeExisting(ambassador_id, period) { data.ambassador_reports = data.ambassador_reports.filter((r) => !(r.ambassador_id === ambassador_id && r.period === period)); save(); },
};

const AmbassadorGemEvents = {
  forAmbassador(id) { return data.ambassador_gem_events.filter((e) => e.ambassador_id === Number(id)).sort((a, b) => b.id - a.id); },
};

/* --------------------------------- contracts ---------------------------------
 * Ambassador/Instructor-only pipeline: onboarding auto-generates and emails a
 * contract PDF (status 'sent') with a 2-day signing deadline; the hire signs
 * it by hand, zips it with any supporting documents, and uploads that single
 * zip through the portal (status -> 'submitted'), which immediately triggers
 * the offer letter. See CONTRACT_ROLES above and POST /api/me/onboarding +
 * POST /api/contract/submit in server.js. */
const Contracts = {
  create({ user_id, role, pdf_filename, deadline_at }) {
    const c = {
      id: nextId('contracts'), user_id: Number(user_id), role,
      status: 'sent', pdf_filename, sent_at: now(), deadline_at,
      submitted_at: null, submission_zip_filename: null,
      offer_letter_filename: null, offer_letter_sent_at: null,
    };
    data.contracts.push(c); save();
    return c;
  },
  all() { return data.contracts.slice().sort((a, b) => b.id - a.id); },
  byId(id) { return data.contracts.find((c) => c.id === Number(id)) || null; },
  byUserId(uid) { return data.contracts.filter((c) => c.user_id === Number(uid)).sort((a, b) => b.id - a.id)[0] || null; },
  markSubmitted(id, { submission_zip_filename }) {
    const c = Contracts.byId(id); if (!c) return null;
    c.status = 'submitted'; c.submitted_at = now(); c.submission_zip_filename = submission_zip_filename; save();
    return c;
  },
  markOfferLetterSent(id, { offer_letter_filename }) {
    const c = Contracts.byId(id); if (!c) return null;
    c.offer_letter_filename = offer_letter_filename; c.offer_letter_sent_at = now(); save();
    return c;
  },
  // HR "resend": resets the deadline (and re-attaches a freshly generated
  // contract file) without touching a submission already on file.
  resend(id, { pdf_filename, deadline_at }) {
    const c = Contracts.byId(id); if (!c) return null;
    c.status = 'sent'; c.pdf_filename = pdf_filename; c.sent_at = now(); c.deadline_at = deadline_at; save();
    return c;
  },
  // HR "extend deadline": pushes deadline_at out by a number of days HR
  // chooses, without regenerating the contract PDF or touching status - a
  // lighter-weight alternative to resend() for when the paperwork is fine
  // and only more time is needed.
  extendDeadline(id, { deadline_at }) {
    const c = Contracts.byId(id); if (!c) return null;
    c.deadline_at = deadline_at; save();
    return c;
  },
};

/* ============================== departments ==============================
 * Generic org-structure layer: HR/Admin create a department (Ambassadors,
 * Teachers, Interns, Staff, or any custom one), add/remove members (any
 * Users row, regardless of login role), and optionally name a head. Once
 * named, that head can manage their own department's roster, tasks and
 * announcements exactly like HR can - see departmentManage in server.js.
 * This supersedes the ambassador-only duty system: "Ambassadors" is just
 * one department among others, auto-seeded and auto-grown as HR creates
 * ambassadors (see POST /api/hr/ambassadors in server.js). */
const Departments = {
  create({ name }, by) {
    const d = {
      id: nextId('departments'), name: String(name || '').trim().slice(0, 100) || 'Department',
      head_user_id: null, created_by: by || null, created_at: now(),
    };
    data.departments.push(d); save();
    return d;
  },
  all() { return data.departments.slice().sort((a, b) => a.name.localeCompare(b.name)); },
  byId(id) { return data.departments.find((d) => d.id === Number(id)) || null; },
  byName(name) { return data.departments.find((d) => d.name.toLowerCase() === String(name || '').toLowerCase()) || null; },
  rename(id, name) {
    const d = Departments.byId(id); if (!d) return null;
    d.name = String(name || '').trim().slice(0, 100) || d.name; save();
    return d;
  },
  setHead(id, userId) {
    const d = Departments.byId(id); if (!d) return null;
    d.head_user_id = userId ? Number(userId) : null; save();
    return d;
  },
  remove(id) {
    const did = Number(id);
    const removedTaskIds = data.department_tasks.filter((t) => t.department_id === did).map((t) => t.id);
    data.departments = data.departments.filter((d) => d.id !== did);
    data.department_members = data.department_members.filter((m) => m.department_id !== did);
    data.department_tasks = data.department_tasks.filter((t) => t.department_id !== did);
    data.department_task_status = data.department_task_status.filter((s) => !removedTaskIds.includes(s.task_id));
    data.department_announcements = data.department_announcements.filter((a) => a.department_id !== did);
    save();
  },
  isHead(departmentId, userId) {
    const d = Departments.byId(departmentId);
    return !!d && d.head_user_id === Number(userId);
  },
};
const DepartmentMembers = {
  add(departmentId, userId, by) {
    if (DepartmentMembers.isMember(departmentId, userId)) return DepartmentMembers.forDepartment(departmentId).find((m) => m.user_id === Number(userId));
    const m = { id: nextId('department_members'), department_id: Number(departmentId), user_id: Number(userId), added_by: by || null, added_at: now() };
    data.department_members.push(m); save();
    return m;
  },
  remove(departmentId, userId) {
    data.department_members = data.department_members.filter((m) => !(m.department_id === Number(departmentId) && m.user_id === Number(userId)));
    save();
  },
  // Postgres has a real FK (department_members.user_id -> users.id, ON DELETE
  // RESTRICT), so deleting a user who's still a member of any department
  // (every ambassador/instructor is, auto-added on creation) would violate it.
  // Callers that delete a user outright must clear their memberships first.
  removeAllForUser(userId) { data.department_members = data.department_members.filter((m) => m.user_id !== Number(userId)); save(); },
  isMember(departmentId, userId) { return data.department_members.some((m) => m.department_id === Number(departmentId) && m.user_id === Number(userId)); },
  forDepartment(departmentId) {
    return data.department_members.filter((m) => m.department_id === Number(departmentId))
      .map((m) => ({ ...m, user: Users.byId(m.user_id) }))
      .filter((m) => m.user)
      .sort((a, b) => a.user.name.localeCompare(b.user.name));
  },
  forUser(userId) {
    return data.department_members.filter((m) => m.user_id === Number(userId))
      .map((m) => ({ ...m, department: Departments.byId(m.department_id) }))
      .filter((m) => m.department);
  },
};
/* Tasks: broadcast to every current member ('all') or targeted at one
 * ('member'). Completion is tracked per-member so a group task's progress
 * can be seen at a glance - same shape as the ambassador duty system this
 * replaces. */
const DepartmentTasks = {
  create({ department_id, title, description, scope, member_user_id, attachment }, by) {
    const t = {
      id: nextId('department_tasks'), department_id: Number(department_id),
      title: String(title || '').trim().slice(0, 150),
      description: String(description || '').trim().slice(0, 2000),
      scope: scope === 'member' ? 'member' : 'all',
      attachment: attachment || null, // { filename, original_name }
      created_by: by || null, created_at: now(),
    };
    data.department_tasks.push(t);
    const members = DepartmentMembers.forDepartment(t.department_id);
    const targets = t.scope === 'member' ? members.filter((m) => m.user_id === Number(member_user_id)) : members;
    for (const m of targets) {
      data.department_task_status.push({
        id: nextId('department_task_status'), task_id: t.id, user_id: m.user_id,
        status: 'pending', note: null, proof_attachment: null, completed_at: null,
      });
    }
    save();
    return { task: t, recipients: targets.map((m) => m.user) };
  },
  forDepartment(departmentId) {
    return data.department_tasks.filter((t) => t.department_id === Number(departmentId)).sort((a, b) => b.id - a.id).map((t) => {
      const rows = data.department_task_status.filter((s) => s.task_id === t.id);
      return { ...t, total: rows.length, done: rows.filter((s) => s.status === 'done').length };
    });
  },
  byId(id) { return data.department_tasks.find((t) => t.id === Number(id)) || null; },
  forUser(userId) {
    const rows = data.department_task_status.filter((s) => s.user_id === Number(userId));
    return rows.map((s) => ({ ...s, task: DepartmentTasks.byId(s.task_id) })).filter((r) => r.task).sort((a, b) => b.task.id - a.task.id);
  },
  markDone(taskId, userId, { note, proof_attachment } = {}) {
    const s = data.department_task_status.find((x) => x.task_id === Number(taskId) && x.user_id === Number(userId));
    if (!s) return null;
    s.status = 'done'; s.note = String(note || '').trim().slice(0, 600) || null;
    s.proof_attachment = proof_attachment || null; s.completed_at = now();
    save();
    return s;
  },
};
const DepartmentAnnouncements = {
  create({ department_id, title, body }, by) {
    const a = {
      id: nextId('department_announcements'), department_id: Number(department_id),
      title: String(title || '').trim().slice(0, 150), body: String(body || '').trim().slice(0, 2000),
      created_by: by || null, created_at: now(),
    };
    data.department_announcements.push(a); save();
    return a;
  },
  forDepartment(departmentId) { return data.department_announcements.filter((a) => a.department_id === Number(departmentId)).sort((a, b) => b.id - a.id); },
  forUser(userId) {
    const depIds = DepartmentMembers.forUser(userId).map((m) => m.department_id);
    return data.department_announcements.filter((a) => depIds.includes(a.department_id)).sort((a, b) => b.id - a.id);
  },
};

/**
 * JSON-file-mode backup only. In Postgres mode, `save()` (above) stops
 * writing to DB_PATH the moment the app cuts over - DB_PATH freezes at
 * whatever it was at cutover (see README's migrate:import note) and never
 * reflects a single write made since. Copying it into backups/ on a timer
 * would silently produce files that *look* like current backups (same
 * naming, fresh mtime) but are byte-identical copies of that one frozen
 * snapshot forever - worse than no backup, because it reads as "handled".
 * Real backups in Postgres mode are pg_dump-based (see
 * scripts/backup-pg-dump.js / RESTORE.md) and live off this disk entirely.
 * This function no-ops in that mode rather than producing a misleading file.
 */
function backupNow() {
  if (db.enabled() && postgresReady) return null;
  try {
    if (!fs.existsSync(DB_PATH)) return null;
    const dir = path.join(path.dirname(DB_PATH), 'backups');
    fs.mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    const dest = path.join(dir, `echolens-${stamp}.json`);
    fs.copyFileSync(DB_PATH, dest);
    const files = fs.readdirSync(dir).filter((f) => f.startsWith('echolens-')).sort();
    while (files.length > 20) fs.unlinkSync(path.join(dir, files.shift()));
    return dest;
  } catch (e) { console.error('Backup failed:', e.message); return null; }
}

/* ============================== v12: EVENTS ==============================
 * One unified system for admin-created quests, hackathons, competitions and
 * webinars. Every event carries: scope (inside the portal / on the open site
 * / both), entry (free or paid with a payment-screenshot flow), an optional
 * built-in compiler (Python, JavaScript, TypeScript, C/C++, Java, Go, SQL or web) with an optional dataset URL,
 * admin-attached documents, problems (for quests & competitions), a pass
 * mark, AI auto-grading, and automatic certificates.
 */
const EVENT_KINDS = ['quest', 'hackathon', 'competition', 'webinar'];
const EVENT_SCOPES = ['portal', 'open', 'both'];
const EVENT_LANGS = ['none', 'python', 'javascript', 'typescript', 'c', 'cpp', 'java', 'go', 'sql', 'web'];
const RESOURCE_VISIBILITY = ['task', 'teams', 'public'];

const Events = {
  byId(id) { return data.events.find((e) => e.id === Number(id)) || null; },
  status(ev) {
    // v18: an admin-set deadline (a plain date) wins over everything else -
    // once it has passed, the event is over for submissions no matter its
    // kind or open flag. Open quests use this as their specific cutoff.
    if (ev.deadline && today() > ev.deadline) return 'ended';
    if (ev.kind === 'quest' && !ev.starts_at) return ev.open ? 'live' : 'closed';
    const t = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const st = String(ev.starts_at || '').replace('T', ' ');
    const en = String(ev.ends_at || '').replace('T', ' ');
    if (!ev.open) return 'closed';
    if (st && t < st) return 'upcoming';
    // A ShipLens series stays "live" through registration, task release and
    // submission - it only ends once the results-announcement window closes,
    // otherwise the generic badge would say "Ended" the moment registration
    // closes, right when the task is about to open.
    if (ev.series_kind === 'shiplens') {
      const resultsDue = String(Events.shipLensSchedule(ev).results_due_at || '').replace('T', ' ');
      return !resultsDue || t <= resultsDue ? 'live' : 'ended';
    }
    if (!en || t <= en) return 'live';
    return 'ended';
  },
  // ShipLens competition window is set by hand. Closing registration
  // (ev.ends_at) no longer opens anything: the task stays hidden ("to be
  // announced") until an admin sets when it opens and when submissions
  // close. Results default to two weeks after submissions close unless the
  // admin sets them too. Without a task-open date the later dates are
  // withheld as well, so an old stored submission date never shows alone.
  shipLensSchedule(ev) {
    const taskOpensAt = ev.shiplens_task_opens_at || null;
    const submissionDeadline = taskOpensAt ? ev.shiplens_submission_deadline || null : null;
    const resultsDueAt = submissionDeadline ? ev.shiplens_results_due_at || addDaysToDateTime(submissionDeadline, 14) : null;
    return { reg_opens: ev.starts_at || null, reg_closes: ev.ends_at || null, task_opens_at: taskOpensAt,
      submission_deadline: submissionDeadline, results_due_at: resultsDueAt, window_set: !!(taskOpensAt && submissionDeadline) };
  },
  // Admin opens/closes the ShipLens competition window manually, in any
  // phase - including after registration has closed and after a window has
  // already run. Clearing task_opens_at puts the series back to "awaiting
  // admin" (brief hidden, submissions blocked). Existing submissions are
  // never touched; the window only gates new submissions and edits.
  setShipLensWindow(id, { task_opens_at, submission_deadline, results_due_at }) {
    const ev = Events.byId(id);
    if (!ev || ev.series_kind !== 'shiplens') return { error: 'ShipLens series not found.' };
    const norm = (v) => String(v || '').trim().slice(0, 16);
    const valid = (v) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) && !isNaN(new Date(v));
    const opens = norm(task_opens_at); const closes = norm(submission_deadline); const results = norm(results_due_at);
    const previous = Events.shipLensSchedule(ev);
    if (!opens) {
      ev.shiplens_task_opens_at = null; ev.shiplens_submission_deadline = null; ev.shiplens_results_due_at = null;
      save();
      return { event: ev, previous, schedule: Events.shipLensSchedule(ev), cleared: true };
    }
    if (!valid(opens)) return { error: 'Choose a valid date and time for when the task opens.' };
    if (!valid(closes)) return { error: 'Choose a valid date and time for when submissions close.' };
    if (results && !valid(results)) return { error: 'Choose a valid results date, or leave it blank.' };
    const regCloses = norm(ev.ends_at);
    if (regCloses && opens < regCloses) return { error: `The task cannot open before registration closes (${regCloses.replace('T', ' ')}).` };
    if (closes <= opens) return { error: 'Submissions must close after the task opens.' };
    if (results && results < closes) return { error: 'Results cannot be due before submissions close.' };
    ev.shiplens_task_opens_at = opens; ev.shiplens_submission_deadline = closes; ev.shiplens_results_due_at = results || null;
    save();
    return { event: ev, previous, schedule: Events.shipLensSchedule(ev) };
  },
  // Admin moves the ShipLens registration deadline to an exact date - later
  // or earlier, so a mistaken extension can be undone. Allowed until the
  // task window opens; it never moves the manually set competition dates, so
  // it is refused if it would run past an already scheduled task opening.
  // 'submission' is kept for older clients and only moves the close date of
  // an already scheduled window.
  extendShipLens(id, { target, until }) {
    const ev = Events.byId(id);
    if (!ev || ev.series_kind !== 'shiplens') return { error: 'ShipLens series not found.' };
    const at = String(until || '').trim().slice(0, 16);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(at) || isNaN(new Date(at))) return { error: 'Choose a valid new date and time.' };
    const s = Events.shipLensSchedule(ev);
    const phase = Events.shipLensPhase(ev);
    if (target === 'registration') {
      if (!['upcoming', 'registration', 'pending'].includes(phase)) return { error: 'The task has already been released - extend the submission deadline instead.' };
      if (ev.starts_at && at <= String(ev.starts_at).slice(0, 16)) return { error: 'Registration must close after it opens.' };
      if (s.task_opens_at && at > String(s.task_opens_at).slice(0, 16)) return { error: `The task is scheduled to open ${String(s.task_opens_at).replace('T', ' ')} - move the competition dates first.` };
      ev.ends_at = at;
      // Unpaid challans are payable until registration closes - keep their
      // pay-by date in step so fee reminders quote the extended date.
      const regIds = new Set(data.registrations.filter((r) => Number(r.status?.shiplens_event_id) === ev.id).map((r) => r.id));
      for (const ch of data.challans) if (regIds.has(Number(ch.registration_id)) && ch.status !== 'paid') ch.deadline = at.slice(0, 10);
    } else if (target === 'submission') {
      if (!s.task_opens_at) return { error: 'Set the competition dates (task opens and submissions close) first.' };
      if (at <= String(s.task_opens_at).slice(0, 16)) return { error: `The submission deadline must be after the task opens (${String(s.task_opens_at).replace('T', ' ')}).` };
      if (ev.shiplens_results_due_at && at > ev.shiplens_results_due_at) ev.shiplens_results_due_at = null;
      ev.shiplens_submission_deadline = at;
    } else return { error: 'Choose which deadline to extend.' };
    save();
    return { event: ev, target, previous: s, schedule: Events.shipLensSchedule(ev) };
  },
  shipLensPhase(ev) {
    const s = Events.shipLensSchedule(ev);
    const t = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const at = (v) => String(v || '').replace('T', ' ');
    if (s.reg_opens && t < at(s.reg_opens)) return 'upcoming';
    if (!s.reg_closes || t <= at(s.reg_closes)) return 'registration';
    // No admin-set window yet: registration is over but nothing opens.
    if (!s.window_set || t < at(s.task_opens_at)) return 'pending';
    if (t <= at(s.submission_deadline)) return 'submission';
    if (t <= at(s.results_due_at)) return 'grading';
    return 'closed';
  },
  // The exact task brief stays hidden until it "opens" - before that,
  // everyone (including the team that already picked it) only sees the
  // title and difficulty they registered under, not the full spec.
  shipLensProblems(ev, reveal) {
    return (ev.problems || []).map((p) => reveal ? p : { pid: p.pid, title: p.title, difficulty: p.difficulty, points: p.points, description: null, locked: true });
  },
  decorate(ev) {
    return {
      ...ev,
      status: Events.status(ev),
      entries_count: data.event_entries.filter((x) => x.event_id === ev.id).length,
      submissions_count: data.event_submissions.filter((x) => x.event_id === ev.id).length,
      comments_count: data.event_comments.filter((x) => x.event_id === ev.id).length,
      shiplens_schedule: ev.series_kind === 'shiplens' ? Events.shipLensSchedule(ev) : undefined,
      shiplens_phase: ev.series_kind === 'shiplens' ? Events.shipLensPhase(ev) : undefined,
    };
  },
  all() { return data.events.slice().sort((a, b) => b.id - a.id).map((e) => Events.decorate(e)); },
  forScope(scope) { // 'portal' or 'open' - 'both' events show everywhere
    return Events.all().filter((e) => e.scope === scope || e.scope === 'both');
  },
  create(b, by) {
    const problems = Array.isArray(b.problems) ? b.problems.slice(0, 40).map((p, i) => ({
      pid: i + 1,
      title: String(p.title || `Task ${i + 1}`).slice(0, 200),
      description: String(p.description || '').slice(0, 8000),
      objective: String(p.objective || '').slice(0, 2000) || null,
      deliverables: String(p.deliverables || '').slice(0, 4000) || null,
      acceptance_criteria: String(p.acceptance_criteria || '').slice(0, 4000) || null,
      visual_url: /^https:\/\/[^\s]+$/i.test(String(p.visual_url || '')) ? String(p.visual_url).slice(0, 500) : null,
      points: Math.max(5, Math.min(500, Number(p.points) || 100)),
      difficulty: ['Easy', 'Medium', 'Hard'].includes(p.difficulty) ? p.difficulty : 'Easy',
      input_spec: String(p.input_spec || '').slice(0, 1000) || null,
      output_spec: String(p.output_spec || '').slice(0, 1000) || null,
      example_input: String(p.example_input || '').slice(0, 1000) || null,
      example_output: String(p.example_output || '').slice(0, 1000) || null,
    })) : [];
    const ev = {
      id: nextId('events'),
      kind: EVENT_KINDS.includes(b.kind) ? b.kind : 'quest',
      series_kind: b.series_kind === 'shiplens' ? 'shiplens' : null,
      title: String(b.title || '').slice(0, 200),
      description: String(b.description || '').slice(0, 8000),
      scope: EVENT_SCOPES.includes(b.scope) ? b.scope : 'both',
      entry: b.entry === 'paid' ? 'paid' : 'free',
      fee_pkr: b.series_kind === 'shiplens' ? 500 : Number(b.fee_pkr) || 0,
      pay_instructions: String(b.pay_instructions || '').slice(0, 1000) || null,
      starts_at: b.starts_at || null, ends_at: b.ends_at || null,
      // Admin-set cutoff date for open quests (and any event): submissions
      // and certificate eligibility close after this date.
      deadline: /^\d{4}-\d{2}-\d{2}$/.test(String(b.deadline || '')) ? b.deadline : null,
      duration_minutes: Math.max(0, Math.min(600, Number(b.duration_minutes) || 0)) || null,
      pass_mark: Math.max(0, Math.min(100, Number(b.pass_mark) || 0)),
      auto_grade: !!b.auto_grade,
      auto_certificate: !!b.auto_certificate,
      // v24: "this event's certificates are issued in collaboration with"
      // the partner org in settings.partner - see Events.maybeCertify().
      partner: !!b.partner,
      compiler: EVENT_LANGS.includes(b.compiler) ? b.compiler : 'none',
      dataset_url: String(b.dataset_url || '').slice(0, 500) || null,
      files: [],
      problems,
      prizes: { first: Number(b.prize1) || 0, second: Number(b.prize2) || 0, third: Number(b.prize3) || 0 },
      meeting_link: String(b.meeting_link || '').slice(0, 400) || null,
      open: b.open !== false,
      created_by: by, created_at: now(),
    };
    data.events.push(ev); save();
    return ev;
  },
  update(id, b) {
    const ev = Events.byId(id); if (!ev) return null;
    for (const k of ['title', 'description', 'pay_instructions', 'dataset_url', 'meeting_link']) if (b[k] !== undefined) ev[k] = String(b[k]).slice(0, 8000) || null;
    if (ev.series_kind !== 'shiplens' && b.fee_pkr !== undefined) ev.fee_pkr = Number(b.fee_pkr) || 0;
    if (ev.series_kind === 'shiplens') ev.fee_pkr = 500;
    if (b.kind !== undefined && EVENT_KINDS.includes(b.kind)) ev.kind = b.kind;
    if (b.scope !== undefined && EVENT_SCOPES.includes(b.scope)) ev.scope = b.scope;
    if (b.entry !== undefined) ev.entry = b.entry === 'paid' ? 'paid' : 'free';
    if (ev.series_kind !== 'shiplens' && b.fee_pkr !== undefined) ev.fee_pkr = Number(b.fee_pkr) || 0;
    if (b.starts_at !== undefined) ev.starts_at = b.starts_at || null;
    if (b.ends_at !== undefined) ev.ends_at = b.ends_at || null;
    if (b.deadline !== undefined) ev.deadline = /^\d{4}-\d{2}-\d{2}$/.test(String(b.deadline || '')) ? b.deadline : null;
    if (b.duration_minutes !== undefined) ev.duration_minutes = Math.max(0, Math.min(600, Number(b.duration_minutes) || 0)) || null;
    if (b.pass_mark !== undefined) ev.pass_mark = Math.max(0, Math.min(100, Number(b.pass_mark) || 0));
    if (b.auto_grade !== undefined) ev.auto_grade = !!b.auto_grade;
    if (b.auto_certificate !== undefined) ev.auto_certificate = !!b.auto_certificate;
    if (b.partner !== undefined) ev.partner = !!b.partner;
    if (b.compiler !== undefined && EVENT_LANGS.includes(b.compiler)) ev.compiler = b.compiler;
    if (b.open !== undefined) ev.open = !!b.open;
    if (Array.isArray(b.problems)) {
      ev.problems = b.problems.slice(0, 40).map((p, i) => ({
        pid: i + 1, title: String(p.title || `Task ${i + 1}`).slice(0, 200),
        description: String(p.description || '').slice(0, 8000),
        objective: String(p.objective || '').slice(0, 2000) || null,
        deliverables: String(p.deliverables || '').slice(0, 4000) || null,
        acceptance_criteria: String(p.acceptance_criteria || '').slice(0, 4000) || null,
        visual_url: /^https:\/\/[^\s]+$/i.test(String(p.visual_url || '')) ? String(p.visual_url).slice(0, 500) : null,
        points: Math.max(5, Math.min(500, Number(p.points) || 100)),
        difficulty: ['Easy', 'Medium', 'Hard'].includes(p.difficulty) ? p.difficulty : 'Easy',
        input_spec: String(p.input_spec || '').slice(0, 1000) || null,
        output_spec: String(p.output_spec || '').slice(0, 1000) || null,
        example_input: String(p.example_input || '').slice(0, 1000) || null,
        example_output: String(p.example_output || '').slice(0, 1000) || null,
      }));
    }
    save();
    return ev;
  },
  // Event resources: uploaded documents and external links, both kept in
  // ev.files. Each carries an rid, a display name, an optional note and (for
  // ShipLens) a visibility: 'task' = paid teams once the task opens (the
  // default, like the brief), 'teams' = paid teams any time, 'public' =
  // anyone who can see the series.
  addFile(id, { name, url, note, visibility, kind = 'file' }) {
    const ev = Events.byId(id); if (!ev) return null;
    ev.files = ev.files || [];
    ev.files.push({ rid: crypto.randomUUID().slice(0, 12), kind, name: String(name || 'Resource').slice(0, 200), url,
      note: String(note || '').trim().slice(0, 500) || null,
      visibility: RESOURCE_VISIBILITY.includes(visibility) ? visibility : 'task', added_at: now() });
    save();
    return ev;
  },
  addLink(id, { name, url, note, visibility }) {
    const u = String(url || '').trim();
    if (!/^https?:\/\/[^\s]+$/i.test(u)) return { error: 'Links must start with http:// or https://' };
    if (!String(name || '').trim()) return { error: 'Give the link a title.' };
    const ev = Events.addFile(id, { name, url: u.slice(0, 1000), note, visibility, kind: 'link' });
    return ev ? { event: ev } : { error: 'Event not found.' };
  },
  // Removes by rid; resources attached before rids existed go by name.
  removeFile(id, key) {
    const ev = Events.byId(id); if (!ev) return null;
    const files = ev.files || [];
    ev.files = files.some((f) => f.rid === key) ? files.filter((f) => f.rid !== key) : files.filter((f) => f.name !== key);
    save();
    return ev;
  },
  // Whether this viewer may see / download one resource. Non-ShipLens events
  // keep their existing behaviour (upload-access.js decides downloads).
  resourceVisible(ev, f, user) {
    if (ev.series_kind !== 'shiplens') return true;
    if (user?.role === 'admin') return true;
    const vis = RESOURCE_VISIBILITY.includes(f.visibility) ? f.visibility : 'task';
    if (vis === 'public') return true;
    if (!user || !Events.canParticipate(ev, user.id).ok) return false;
    return vis === 'teams' || ['submission', 'grading', 'closed'].includes(Events.shipLensPhase(ev));
  },
  visibleFiles(ev, user) { return (ev.files || []).filter((f) => Events.resourceVisible(ev, f, user)); },
  remove(id) {
    const eid = Number(id);
    data.events = data.events.filter((e) => e.id !== eid);
    data.event_entries = data.event_entries.filter((e) => e.event_id !== eid);
    data.event_submissions = data.event_submissions.filter((s) => s.event_id !== eid);
    data.event_comments = data.event_comments.filter((c) => c.event_id !== eid);
    save();
  },
  entryFor(eid, uid) { return data.event_entries.find((e) => e.event_id === Number(eid) && e.user_id === Number(uid)) || null; },
  // ShipLens registers under the team lead's account, but a second member
  // never gets an entry of their own - they're just an email address in
  // team_details. This resolves "am I part of this event" for EITHER member,
  // by user id first (the lead, or anyone else) and by email second (a
  // teammate signing in under their own account, whenever they made it).
  entryForUser(ev, user) {
    const own = Events.entryFor(ev.id, user.id);
    if (own || ev.series_kind !== 'shiplens' || !user?.email) return own;
    const email = String(user.email).trim().toLowerCase();
    return data.event_entries.find((e) => e.event_id === ev.id && (e.team_details || []).some((m) => m.email === email)) || null;
  },
  register({ event_id, user, payment_shot, team_details, challenge_pid }) {
    const ev = Events.byId(event_id); if (!ev) return { error: 'Event not found.' };
    const st = Events.status(ev);
    if (st === 'ended' || st === 'closed') return { error: 'Registration is closed for this event.' };
    if (Events.entryForUser(ev, user)) return { error: 'You are already registered for this event.' };
    const isShipLens = ev.series_kind === 'shiplens';
    if (isShipLens && !['upcoming', 'registration'].includes(Events.shipLensPhase(ev))) return { error: 'Registration is closed for this ShipLens series.' };
    if (ev.entry === 'paid' && !isShipLens && !payment_shot) return { error: 'Upload a screenshot of your payment transaction to register.' };
    let team = null;
    if (isShipLens) {
      if (!(ev.problems || []).some((p) => p.pid === Number(challenge_pid))) return { error: 'Choose a ShipLens challenge.' };
      if (!Array.isArray(team_details) || ![1, 2].includes(team_details.length)) return { error: 'A ShipLens team must have one or two members.' };
      team = team_details.map((m) => ({
        name: String(m?.name || '').trim().slice(0, 120), email: String(m?.email || '').trim().toLowerCase().slice(0, 200),
        whatsapp: String(m?.whatsapp || '').trim().slice(0, 40), university: String(m?.university || '').trim().slice(0, 160),
        year: String(m?.year || '').trim().slice(0, 40),
      }));
      if (team.some((m) => !m.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email) || !m.whatsapp || !m.university || !m.year)) return { error: 'Complete the name, email, WhatsApp, university and year for every member.' };
      if (team.length === 2 && team[0].email === team[1].email) return { error: 'Team members must use different email addresses.' };
    }
    const e = {
      id: nextId('event_entries'), event_id: ev.id, user_id: user.id,
      name: team?.[0].name || user.name, reg_no: user.reg_no || null, tier: user.role === 'free' ? 'open' : 'portal',
      payment_status: ev.entry === 'paid' ? 'pending' : 'na',
      payment_shot: ev.entry === 'paid' && !isShipLens ? payment_shot : null,
      team_details: team, challenge_pid: isShipLens ? Number(challenge_pid) : null, registration_id: null,
      registered_at: now(),
    };
    data.event_entries.push(e); save();
    if (isShipLens) {
      const registrations = e.team_details.map((member, index) => {
        const r = Registrations.createShipLens(ev, { ...e, team_details: [member] });
        r.status.shiplens_member_index = index; r.status.shiplens_entry_id = e.id; save(); return r;
      });
      const generated = registrations.map(r => Challans.generate({ registration_id: r.id, deadline: String(ev.ends_at).slice(0, 10), generated_by: user.id }));
      if (generated.some(x => x.error)) return { error: 'Could not generate the team challans.' };
      const challans = generated.map(x => x.challan);
      e.registration_id = registrations[0].id; e.registration_ids = registrations.map(r => r.id); e.challan_serials = challans.map(c => c.serial); save();
      return { entry: e, registrations, challans, challan: challans[0], receipt_token: registrations[0].status.receipt_token };
    }
    return { entry: e };
  },
  confirmPayment(entryId, ok, by) {
    const e = data.event_entries.find((x) => x.id === Number(entryId)); if (!e) return null;
    e.payment_status = ok ? 'confirmed' : 'rejected'; e.payment_by = by; e.payment_at = now(); save();
    return e;
  },
  removeEntry(entryId) {
    const entry = data.event_entries.find((x) => x.id === Number(entryId));
    if (!entry) return null;
    const registration = entry.registration_id ? Registrations.byId(entry.registration_id) : null;
    if (registration) {
      const challanIds = new Set(data.challans.filter((c) => c.registration_id === registration.id).map((c) => c.id));
      data.challans = data.challans.filter((c) => c.registration_id !== registration.id);
      data.expenses = data.expenses.filter((x) => !challanIds.has(x.challan_id));
      data.registrations = data.registrations.filter((r) => r.id !== registration.id);
    }
    data.event_submissions = data.event_submissions.filter((s) => s.entry_id !== entry.id && !(s.event_id === entry.event_id && s.user_id === entry.user_id));
    data.event_entries = data.event_entries.filter((e) => e.id !== entry.id);
    save();
    return entry;
  },
  canParticipate(ev, uid) {
    const user = Users.byId(uid);
    const e = user ? Events.entryForUser(ev, user) : Events.entryFor(ev.id, uid);
    if (!e) return { ok: false, why: 'Register for this event first.' };
    const teamPaid = ev.series_kind === 'shiplens' && e.registration_ids?.length ? e.registration_ids.every(id => Registrations.byId(id)?.payment_stage === 'enrolled') : e.payment_status === 'confirmed';
    if (ev.entry === 'paid' && !teamPaid) {
      return { ok: false, why: e.payment_status === 'rejected' ? 'Your payment could not be verified - contact Finance.' : ev.series_kind === 'shiplens' ? 'Your challan is ready. Pay it and send proof to Finance; your challenge unlocks after Finance confirms.' : 'Your payment is being verified by the admin.' };
    }
    return { ok: true, entry: e };
  },
  // ShipLens submissions belong to the team's shared entry, not to whichever
  // member happened to click submit - either teammate must see and resubmit
  // the same one. Everything else keeps the plain per-user lookup.
  submissionFor(eid, uid, pid) {
    const ev = Events.byId(eid);
    if (ev?.series_kind === 'shiplens') {
      const user = Users.byId(uid);
      const entry = user ? Events.entryForUser(ev, user) : null;
      if (entry) return data.event_submissions.find((s) => s.event_id === Number(eid) && s.entry_id === entry.id && (s.pid || null) === (pid ? Number(pid) : null)) || null;
    }
    return data.event_submissions.find((s) => s.event_id === Number(eid) && s.user_id === Number(uid) && (s.pid || null) === (pid ? Number(pid) : null)) || null;
  },
  submit({ event_id, user, pid, code, language, output, file_url, file_name, link, github_link, render_link, vercel_link, note }) {
    const ev = Events.byId(event_id); if (!ev) return { error: 'Event not found.' };
    const st = Events.status(ev);
    if (st !== 'live') return { error: st === 'upcoming' ? 'This event has not started yet.' : 'This event is over - submissions are closed.' };
    const gate = Events.canParticipate(ev, user.id);
    if (!gate.ok) return { error: gate.why };
    if (ev.series_kind === 'shiplens') {
      const phase = Events.shipLensPhase(ev);
      if (phase === 'registration' || phase === 'upcoming') return { error: 'Submissions open once registration closes and the task is released.' };
      if (phase === 'pending') {
        const opens = Events.shipLensSchedule(ev).task_opens_at;
        return { error: opens ? `The task opens on ${String(opens).replace('T', ' ')}.` : 'The competition dates have not been announced yet.' };
      }
      if (phase === 'grading' || phase === 'closed') return { error: 'The submission window for this series has closed.' };
      if (Number(pid) !== gate.entry.challenge_pid) return { error: 'Submit to the challenge your team selected at registration.' };
      if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(?:[/?#].*)?$/i.test(String(github_link || ''))) return { error: 'Add a valid GitHub repository URL.' };
      if (!render_link && !vercel_link) return { error: 'Add at least one live deployment URL.' };
      if (render_link && !/^https:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(String(render_link))) return { error: 'The Render link must be a valid HTTPS URL.' };
      if (vercel_link && !/^https:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(String(vercel_link))) return { error: 'The Vercel link must be a valid HTTPS URL.' };
    }
    if (pid && !(ev.problems || []).some((p) => p.pid === Number(pid))) return { error: 'Task not found on this event.' };
    if (!code && !file_url && !link && !github_link) return { error: 'Submit code, a file, or a link to your work.' };
    let s = Events.submissionFor(ev.id, user.id, pid);
    const fields = {
      code: code ? String(code).slice(0, 60000) : null,
      language: language ? String(language).slice(0, 20) : null,
      // What the learner's program actually printed when they ran it. The
      // grader compares this against the brief's expected output.
      output: output ? String(output).slice(0, 4000) : null,
      file_url: file_url || (ev.series_kind === 'shiplens' ? s?.file_url : null) || null,
      file_name: file_name || (ev.series_kind === 'shiplens' ? s?.file_name : null) || null,
      link: link ? String(link).slice(0, 400) : null,
      github_link: github_link ? String(github_link).slice(0, 400) : null,
      render_link: render_link ? String(render_link).slice(0, 400) : null,
      vercel_link: vercel_link ? String(vercel_link).slice(0, 400) : null,
      note: note ? String(note).slice(0, 500) : null,
      submitted_at: now(),
    };
    if (s) { Object.assign(s, fields, { ai_score: null, score: null, ai_feedback: null, graded_by: null, graded_at: null, certified: s.certified || false }); }
    else {
      s = { id: nextId('event_submissions'), event_id: ev.id, entry_id: gate.entry.id, user_id: user.id, pid: pid ? Number(pid) : null, ...fields, ai_score: null, score: null, ai_feedback: null, graded_by: null, graded_at: null, certified: false };
      data.event_submissions.push(s);
    }
    save();
    return { submission: s, event: ev };
  },
  // AI auto-grade: the grader's score counts as-is (no deduction).
  applyAiGrade(sid, aiScore, feedback) {
    const s = data.event_submissions.find((x) => x.id === Number(sid)); if (!s) return null;
    const raw = Math.max(0, Math.min(100, Number(aiScore) || 0));
    s.ai_score = raw;
    s.score = Math.round(raw);
    s.ai_feedback = String(feedback || '').slice(0, 2000) || null;
    s.graded_by = 'ai'; s.graded_at = now(); save();
    return s;
  },
  score(sid, score, remarks, by) {
    const s = data.event_submissions.find((x) => x.id === Number(sid)); if (!s) return null;
    s.score = Math.max(0, Math.min(100, Number(score)));
    s.ai_feedback = remarks ? String(remarks).slice(0, 2000) : s.ai_feedback;
    s.graded_by = by; s.graded_at = now(); save();
    return s;
  },
  // A participant passes when every problem is graded (or the single
  // submission for problem-less events) and the average score reaches the
  // event's pass mark.
  progressFor(ev, uid) {
    let mine;
    if (ev.series_kind === 'shiplens') {
      const user = Users.byId(uid);
      const entry = user ? Events.entryForUser(ev, user) : null;
      mine = entry ? data.event_submissions.filter((s) => s.event_id === ev.id && s.entry_id === entry.id) : [];
    } else {
      mine = data.event_submissions.filter((s) => s.event_id === ev.id && s.user_id === Number(uid));
    }
    const total = ev.series_kind === 'shiplens' ? 1 : (ev.problems || []).length || 1;
    const graded = mine.filter((s) => s.score != null);
    const avg = graded.length ? Math.round(graded.reduce((a, s) => a + s.score, 0) / graded.length) : null;
    const complete = graded.length >= total;
    return { submitted: mine.length, graded: graded.length, total, avg, complete, passed: complete && avg != null && avg >= (ev.pass_mark || 0) };
  },
  /* ---- ShipLens results: manual grading (email submissions) + certificates ---- */
  // The learner account behind one team member, matched by email (finance
  // clearance records the lead's id for both members, so it cannot be used).
  // The lead (index 0) registered from their own account, so when the email
  // they typed for the team differs from their account email, that account
  // is still theirs.
  shipLensMemberUser(member, entry, index) {
    const email = String(member?.email || '').trim().toLowerCase();
    const all = email ? data.users.filter((u) => u.email && u.email.toLowerCase() === email) : [];
    const byEmail = all.find((u) => ['free', 'student'].includes(u.role)) || all[0] || null;
    if (byEmail) return byEmail;
    if (entry && Number(index) === 0 && entry.user_id) return Users.byId(entry.user_id) || null;
    return null;
  },
  shipLensResults(ev) {
    return data.event_entries.filter((e) => e.event_id === ev.id).map((e) => {
      const s = data.event_submissions.find((x) => x.event_id === ev.id && x.entry_id === e.id) || null;
      const members = (e.team_details || []).map((m, index) => {
        const u = Events.shipLensMemberUser(m, e, index);
        const cert = u ? data.certificates.find((c) => c.user_id === u.id && c.source_kind === 'event' && String(c.source_id) === String(ev.id)) : null;
        return { index, name: m.name, email: m.email, has_account: !!u, certificate: cert ? { id: cert.id, serial: cert.serial, issued_at: cert.issued_at } : null };
      });
      return {
        entry_id: e.id, members,
        submission: s ? { id: s.id, via: s.submitted_via || 'portal', score: s.score, remarks: s.ai_feedback, graded_by: s.graded_by,
          github_link: s.github_link, live_link: s.render_link || s.vercel_link || null, link: s.link, note: s.note, submitted_at: s.submitted_at } : null,
        passed: !!(s && s.score != null && s.score >= (ev.pass_mark || 0)),
      };
    });
  },
  // Admin grades a team. With no portal submission (the team emailed its
  // project) a submission is recorded on the team's behalf, marked
  // submitted_via 'email', so it counts everywhere a portal one does.
  gradeShipLensTeam(eid, entryId, { score, remarks, github_link, live_link, note }, by) {
    const ev = Events.byId(eid);
    if (!ev || ev.series_kind !== 'shiplens') return { error: 'ShipLens series not found.' };
    const entry = data.event_entries.find((e) => e.id === Number(entryId) && e.event_id === ev.id);
    if (!entry) return { error: 'Team not found in this series.' };
    if (score === '' || score == null || isNaN(Number(score)) || Number(score) < 0 || Number(score) > 100) return { error: 'Enter a score from 0 to 100.' };
    const url = (v) => { const t = String(v || '').trim(); return /^https?:\/\/[^\s]+$/i.test(t) ? t.slice(0, 400) : null; };
    if (github_link && !url(github_link)) return { error: 'The GitHub link must start with http:// or https://' };
    if (live_link && !url(live_link)) return { error: 'The live link must start with http:// or https://' };
    let s = data.event_submissions.find((x) => x.event_id === ev.id && x.entry_id === entry.id);
    if (!s) {
      s = { id: nextId('event_submissions'), event_id: ev.id, entry_id: entry.id, user_id: entry.user_id, pid: entry.challenge_pid || 1,
        code: null, language: null, output: null, file_url: null, file_name: null, link: null,
        github_link: url(github_link), render_link: url(live_link), vercel_link: null, deployment_link: null,
        note: String(note || 'Submitted by email').slice(0, 500), submitted_at: now(), submitted_via: 'email',
        ai_score: null, score: null, ai_feedback: null, graded_by: null, graded_at: null, certified: false };
      data.event_submissions.push(s);
    } else if (s.submitted_via === 'email') {
      if (github_link !== undefined) s.github_link = url(github_link);
      if (live_link !== undefined) s.render_link = url(live_link);
      if (note !== undefined) s.note = String(note || 'Submitted by email').slice(0, 500);
    }
    s.score = Math.round(Number(score));
    s.ai_feedback = String(remarks || '').trim().slice(0, 2000) || null;
    s.graded_by = by; s.graded_at = now();
    save();
    return { submission: s, passed: s.score >= (ev.pass_mark || 0) };
  },
  // Issue one member's certificate. An admin may issue it whatever the
  // score (the UI confirms first); a member needs a learner account.
  issueShipLensCertificate(eid, entryId, memberIndex, by) {
    const ev = Events.byId(eid);
    if (!ev || ev.series_kind !== 'shiplens') return { error: 'ShipLens series not found.' };
    const entry = data.event_entries.find((e) => e.id === Number(entryId) && e.event_id === ev.id);
    const member = entry?.team_details?.[Number(memberIndex)];
    if (!member) return { error: 'Team member not found.' };
    const user = Events.shipLensMemberUser(member, entry, memberIndex);
    if (!user) return { error: 'no_account', member };
    // Two members must never share one certificate: if the other member
    // already resolves to this same account, refuse rather than dedupe.
    const otherIdx = (entry.team_details || []).findIndex((m, i) => i !== Number(memberIndex) && Events.shipLensMemberUser(m, entry, i)?.id === user.id);
    if (otherIdx !== -1) return { error: `${member.name || 'This member'} resolves to the same account as their teammate (${user.email}). Fix the team emails first.` };
    const out = Certificates.issue({ user_id: user.id, batch_id: null, kind: 'competition', title: ev.title, completion_date: today(), detail: null,
      instructor_id: null, issued_by: by, source_kind: 'event', source_id: ev.id, partner: !!ev.partner });
    if (!out.ok) return { error: out.error || 'Could not issue the certificate.' };
    for (const s of data.event_submissions) if (s.event_id === ev.id && s.entry_id === entry.id) s.certified = true;
    save();
    return { cert: out.cert, existing: !!out.existing, user };
  },
  revokeShipLensCertificate(eid, certId) {
    const c = data.certificates.find((x) => x.id === Number(certId) && x.source_kind === 'event' && String(x.source_id) === String(Number(eid)));
    if (!c) return { error: 'Certificate not found for this series.' };
    Certificates.revoke(c.id);
    return { ok: true, serial: c.serial };
  },
  maybeCertify(ev, uid, issuedBy) {
    if (!ev.auto_certificate) return null;
    // ShipLens: a passing team certifies EVERY member with an account, not
    // only whoever's submission was scored.
    if (ev.series_kind === 'shiplens') {
      const u = Users.byId(uid); const entry = u ? Events.entryForUser(ev, u) : null;
      if (!entry || !Events.progressFor(ev, uid).passed) return null;
      const issued = (entry.team_details || []).map((m, i) => Events.issueShipLensCertificate(ev.id, entry.id, i, issuedBy || ev.created_by)).filter((r) => r.cert);
      const fresh = issued.filter((r) => !r.existing);
      return issued.length ? { cert: (fresh[0] || issued[0]).cert, existing: !fresh.length, issued: fresh } : null;
    }
    const prog = Events.progressFor(ev, uid);
    if (!prog.passed) return null;
    // v18: dedup by THIS event's id, not by title - two different events
    // that happen to share a title (e.g. two test runs) must each issue and
    // email their own certificate instead of the second one silently
    // colliding with the first and going quiet.
    const already = data.certificates.find((c) => c.user_id === Number(uid) && c.source_kind === 'event' && String(c.source_id) === String(ev.id));
    if (already) return { cert: already, existing: true };
    const kindMap = { quest: 'quest', hackathon: 'hackathon', competition: 'competition', webinar: 'webinar' };
    const out = Certificates.issue({
      // v18: certificates never carry grade, pass-mark or grading-method
      // info - just proof of completion.
      user_id: uid, batch_id: null, kind: kindMap[ev.kind] || 'course', title: ev.title,
      completion_date: today(), detail: null,
      instructor_id: null, issued_by: issuedBy || ev.created_by,
      source_kind: 'event', source_id: ev.id,
      partner: !!ev.partner,
    });
    if (out.ok) {
      const subs = data.event_submissions.filter((s) => s.event_id === ev.id && s.user_id === Number(uid));
      for (const s of subs) s.certified = true;
      save();
      return { cert: out.cert };
    }
    return null;
  },
  entries(eid) {
    return data.event_entries.filter((e) => e.event_id === Number(eid)).map((e) => {
      const u = Users.byId(e.user_id) || {};
      const ev = Events.byId(eid);
      return { ...e, email: u.email || null, whatsapp: (u.profile || {}).phone || null,
        challan_serial: e.registration_id ? Registrations.byId(e.registration_id)?.challan_serial || null : null,
        progress: ev ? Events.progressFor(ev, e.user_id) : null };
    }).sort((a, b) => String(b.registered_at).localeCompare(a.registered_at));
  },
  board(eid) {
    const ev = Events.byId(eid); if (!ev) return [];
    const byUser = {};
    for (const s of data.event_submissions.filter((x) => x.event_id === ev.id)) {
      byUser[s.user_id] = byUser[s.user_id] || [];
      byUser[s.user_id].push(s);
    }
    return Object.entries(byUser).map(([uid, subs]) => {
      const u = Users.byId(uid) || {};
      const graded = subs.filter((s) => s.score != null);
      const avg = graded.length ? Math.round(graded.reduce((a, s) => a + s.score, 0) / graded.length) : null;
      return { user_id: Number(uid), name: u.name || 'Learner', reg_no: u.reg_no || null, tier: u.role === 'free' ? 'open' : 'portal', submissions: subs.length, graded: graded.length, avg, passed: Events.progressFor(ev, uid).passed };
    }).sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1));
  },
  submissionsForAdmin(eid) {
    return data.event_submissions.filter((s) => s.event_id === Number(eid)).map((s) => {
      const u = Users.byId(s.user_id) || {};
      return { ...s, user_name: u.name, reg_no: u.reg_no || null, tier: u.role === 'free' ? 'open' : 'portal' };
    }).sort((a, b) => String(b.submitted_at).localeCompare(a.submitted_at));
  },
  // Discussion: a lightweight comment thread on each event. Learners and staff
  // can post; staff (or the author) can delete.
  comments(eid) {
    return data.event_comments
      .filter((c) => c.event_id === Number(eid))
      .sort((a, b) => String(a.created_at).localeCompare(b.created_at))
      .map((c) => {
        const u = Users.byId(c.user_id) || {};
        return { ...c, avatar: (u.profile || {}).avatar || u.avatar || null, staff: ['admin', 'instructor'].includes(u.role) };
      });
  },
  commentCount(eid) { return data.event_comments.filter((c) => c.event_id === Number(eid)).length; },
  addComment({ event_id, user, body }) {
    const ev = Events.byId(event_id); if (!ev) return { error: 'Event not found.' };
    const text = String(body || '').trim();
    if (!text) return { error: 'Write something before posting.' };
    const c = {
      id: nextId('event_comments'), event_id: ev.id, user_id: user.id,
      name: user.name || 'Learner', role: user.role || 'free',
      body: text.slice(0, 2000), created_at: now(),
    };
    data.event_comments.push(c); save();
    const u = Users.byId(user.id) || {};
    return { comment: { ...c, avatar: (u.profile || {}).avatar || u.avatar || null, staff: ['admin', 'instructor'].includes(u.role) } };
  },
  removeComment(cid, user) {
    const c = data.event_comments.find((x) => x.id === Number(cid)); if (!c) return { error: 'Comment not found.' };
    const isStaff = ['admin', 'instructor'].includes(user.role);
    if (c.user_id !== user.id && !isStaff) return { error: 'You can only delete your own comments.' };
    data.event_comments = data.event_comments.filter((x) => x.id !== c.id); save();
    return { ok: true };
  },
  publicView(ev) { // what the open site shows before registering
    const d = Events.decorate(ev);
    const isShipLens = d.series_kind === 'shiplens';
    return {
      id: d.id, kind: d.kind, title: d.title, description: d.description,
      series_kind: d.series_kind || null,
      problems: isShipLens ? Events.shipLensProblems(ev, ['submission', 'grading', 'closed'].includes(d.shiplens_phase)) : undefined,
      shiplens_schedule: d.shiplens_schedule, shiplens_phase: d.shiplens_phase,
      entry: d.entry, fee_pkr: d.fee_pkr, pay_instructions: d.pay_instructions,
      starts_at: d.starts_at, ends_at: d.ends_at, deadline: d.deadline, duration_minutes: d.duration_minutes,
      pass_mark: d.pass_mark, auto_grade: d.auto_grade, auto_certificate: d.auto_certificate,
      compiler: d.compiler, status: d.status,
      problems_count: (d.problems || []).length, prizes: d.prizes, meeting_link: null,
    };
  },
};

/* ============================== v17: JOBS BOARD ==============================
 * Admin posts jobs sourced from the market; every signed-in student, teacher
 * and coordinator can browse them, discuss in a comment thread, and apply
 * directly with the employer (a link and/or email on the posting) - EchoLens
 * itself never handles the application.
 */
const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'];
const Jobs = {
  create(j) {
    const rec = {
      id: nextId('jobs'),
      title: String(j.title || '').slice(0, 200),
      company: String(j.company || '').slice(0, 150),
      location: j.location ? String(j.location).slice(0, 150) : null,
      job_type: JOB_TYPES.includes(j.job_type) ? j.job_type : 'Full-time',
      experience_level: j.experience_level ? String(j.experience_level).slice(0, 100) : null,
      salary_range: j.salary_range ? String(j.salary_range).slice(0, 100) : null,
      description: String(j.description || '').slice(0, 4000),
      requirements: j.requirements ? String(j.requirements).slice(0, 2000) : null,
      apply_url: /^https?:\/\//i.test(String(j.apply_url || '')) ? String(j.apply_url).slice(0, 400) : null,
      apply_email: j.apply_email ? String(j.apply_email).slice(0, 200) : null,
      deadline: /^\d{4}-\d{2}-\d{2}$/.test(String(j.deadline)) ? j.deadline : null,
      status: 'open',
      posted_by: j.posted_by, created_at: now(),
    };
    data.jobs.push(rec); save();
    return rec;
  },
  byId(id) { return data.jobs.find((j) => j.id === Number(id)) || null; },
  all() { return data.jobs.slice().sort((a, b) => b.id - a.id); },
  update(id, fields) {
    const j = Jobs.byId(id); if (!j) return null;
    for (const k of ['title', 'company', 'location', 'experience_level', 'salary_range']) {
      if (fields[k] !== undefined) j[k] = fields[k] ? String(fields[k]).slice(0, 200) : null;
    }
    for (const k of ['description', 'requirements']) {
      if (fields[k] !== undefined) j[k] = fields[k] ? String(fields[k]).slice(0, 4000) : null;
    }
    if (fields.job_type !== undefined && JOB_TYPES.includes(fields.job_type)) j.job_type = fields.job_type;
    if (fields.apply_url !== undefined) j.apply_url = /^https?:\/\//i.test(String(fields.apply_url || '')) ? String(fields.apply_url).slice(0, 400) : null;
    if (fields.apply_email !== undefined) j.apply_email = fields.apply_email ? String(fields.apply_email).slice(0, 200) : null;
    if (fields.deadline !== undefined) j.deadline = /^\d{4}-\d{2}-\d{2}$/.test(String(fields.deadline)) ? fields.deadline : null;
    if (fields.status !== undefined && ['open', 'closed'].includes(fields.status)) j.status = fields.status;
    save();
    return j;
  },
  remove(id) {
    const jid = Number(id);
    data.jobs = data.jobs.filter((j) => j.id !== jid);
    data.job_comments = data.job_comments.filter((c) => c.job_id !== jid);
    save();
  },
  summary(j) {
    const poster = Users.byId(j.posted_by);
    return {
      id: j.id, title: j.title, company: j.company, location: j.location, job_type: j.job_type,
      experience_level: j.experience_level, salary_range: j.salary_range, deadline: j.deadline,
      status: j.status, created_at: j.created_at,
      comment_count: data.job_comments.filter((c) => c.job_id === j.id).length,
      posted_by_name: poster ? poster.name : 'EchoLens',
    };
  },
  detail(j) {
    const poster = Users.byId(j.posted_by);
    return { ...j, posted_by_name: poster ? poster.name : 'EchoLens' };
  },
};
const JobComments = {
  create({ job_id, user, body }) {
    const c = {
      id: nextId('job_comments'), job_id: Number(job_id),
      user_id: user.id, user_name: user.name, user_role: user.role, user_avatar: user.avatar || null,
      body: String(body).slice(0, 1000), created_at: now(),
    };
    data.job_comments.push(c); save();
    return c;
  },
  byId(id) { return data.job_comments.find((c) => c.id === Number(id)) || null; },
  forJob(jid) { return data.job_comments.filter((c) => c.job_id === Number(jid)).sort((a, b) => a.id - b.id); },
  remove(id) { data.job_comments = data.job_comments.filter((c) => c.id !== Number(id)); save(); },
};

/* ============================== v12: LEADS ==============================
 * Every open sign-in (Google or email) and every portal student becomes a
 * lead: name, email, WhatsApp, source, and when they arrived. The admin can
 * list, download (CSV), and email them.
 */
const Leads = {
  // deferSave lets a bulk caller (e.g. the comma-separated admin add-leads
  // route) upsert many rows in one loop without triggering a separate
  // Postgres transaction per row - it must call store.persist() itself once
  // after the loop. Single-row callers get the old immediate-save behavior.
  upsert({ name, email, whatsapp, source, user_id, deferSave }) {
    if (!email) return null;
    let l = data.leads.find((x) => x.email && x.email.toLowerCase() === String(email).toLowerCase());
    if (l) {
      if (name) l.name = String(name).slice(0, 120);
      if (whatsapp) l.whatsapp = String(whatsapp).slice(0, 40);
      if (user_id) l.user_id = Number(user_id);
      if (source && !l.source) l.source = source;
      l.updated_at = now(); if (!deferSave) save();
      return l;
    }
    l = {
      id: nextId('leads'), name: String(name || '').slice(0, 120), email: String(email).slice(0, 200).toLowerCase(),
      whatsapp: String(whatsapp || '').slice(0, 40) || null,
      source: String(source || 'open').slice(0, 30), user_id: user_id ? Number(user_id) : null,
      created_at: now(), updated_at: now(),
    };
    data.leads.push(l); if (!deferSave) save();
    return l;
  },
  all() {
    return data.leads.slice().sort((a, b) => String(b.created_at).localeCompare(a.created_at)).map((l) => {
      const u = l.user_id ? Users.byId(l.user_id) : null;
      return { ...l, tier: u ? (u.role === 'free' ? 'open' : u.role) : 'lead' };
    });
  },
  // Only removes from the leads/cold-mailing list - NEVER touches a real
  // user account, even if that account's email is the one that bounced.
  // A user's email bouncing is a support issue for their account, not a
  // reason to silently delete leads data tied to it.
  removeByEmail(email, deferSave) {
    const em = String(email || '').toLowerCase();
    const before = data.leads.length;
    data.leads = data.leads.filter((l) => (l.email || '').toLowerCase() !== em);
    const removed = data.leads.length !== before;
    if (removed && !deferSave) save();
    return removed;
  },
  csv() {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['Name', 'Email', 'WhatsApp', 'Source', 'Tier', 'Created'].join(',')];
    for (const l of Leads.all()) rows.push([esc(l.name), esc(l.email), esc(l.whatsapp), esc(l.source), esc(l.tier), esc(l.created_at)].join(','));
    return rows.join('\n');
  },
  emailsFor(audience) {
    // portal = enrolled/portal students; open = free-tier users;
    // leads = the raw leads database only (sign-ups, newsletter, manual
    // additions - the cold-mailing list); all = every one of the above.
    //
    // BLOCK: seed/demo accounts and company mailboxes must never receive a
    // marketing blast. The seeded "Demo Student" is student@echolens.digital
    // and it gets back-filled into data.leads, so a plain "all"/"leads" blast
    // would otherwise land in that inbox (and the info@/ceo@ inboxes) instead
    // of only reaching real people in the database. We also drop any current
    // staff/admin account - the blast audiences are learners and leads, not
    // the team.
    const BLOCK = new Set([
      'student@echolens.digital', 'admin@echolens.digital', 'teacher@echolens.digital', 'coordinator@echolens.digital',
      'info@echolens.digital', 'ceo@echolens.digital', 'admissions@echolens.digital', 'finance@echolens.digital',
      'noreply@echolens.digital', 'no-reply@echolens.digital', 'support@echolens.digital',
    ]);
    const STAFF_ROLES = new Set(['admin', 'instructor', 'teacher', 'coordinator', 'staff', 'hr', 'ambassador', 'recruiter', 'finance']);
    for (const u of data.users) if (u.email && (STAFF_ROLES.has(u.role) || u.profile?.marketing_opt_in==='no')) BLOCK.add(u.email.toLowerCase());
    const ok = (em) => em && !BLOCK.has(em);
    const emails = new Set();
    for (const u of data.users) {
      if (!u.email) continue;
      const em = u.email.toLowerCase();
      if (!ok(em)) continue;
      if (audience === 'portal' && u.role === 'student') emails.add(em);
      if (audience === 'open' && u.role === 'free') emails.add(em);
      if (audience === 'all' && ['student', 'free'].includes(u.role)) emails.add(em);
    }
    if (audience === 'all' || audience === 'leads') for (const l of data.leads) { const em = (l.email || '').toLowerCase(); if (ok(em)) emails.add(em); }
    // Never hand a suppressed address (hard bounce / ESP rejection on a past
    // run) to any audience. The blast route loads a fresh Set and filters
    // again at send time - this just keeps admin-facing counts honest.
    for (const s of data.email_suppressions) emails.delete((s.email || '').toLowerCase());
    return [...emails];
  },
};

/* ============================== EMAIL SUPPRESSION LIST ==============================
 * Every address that hard-bounced or was permanently rejected by the ESP on
 * a past send. Loaded before any blast and filtered out; skipped forever
 * after. The matching lead/user row is deliberately NOT deleted - a bounce
 * is a delivery fact, not a reason to lose the contact.
 *
 * All DB access lives here (the data layer). In Postgres mode this is its
 * own small table (migrations/0008_email_suppressions.sql; CREATE ... IF NOT
 * EXISTS is repeated in _hydrate() so a missing migration degrades to "not
 * suppressing" instead of crashing a blast). In JSON-file mode it is just
 * the data.email_suppressions array, persisted like every other collection.
 * data.email_suppressions is kept as an in-memory mirror in both modes so
 * has()/all() stay synchronous for callers that already hold the data.
 */
const SUPPRESSION_DDL = `CREATE TABLE IF NOT EXISTS email_suppressions (
  email      TEXT PRIMARY KEY,
  reason     TEXT,
  code       TEXT,
  source     TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;
const Suppressions = {
  _pg() { return db.enabled() && postgresReady; },
  _norm(email) { return String(email || '').trim().toLowerCase(); },

  /** Boot-time (Postgres) mirror load - called from initFromPostgres(). Safe to call when the table doesn't exist yet. */
  async _hydrate() {
    if (!this._pg()) return;
    try {
      await db.query(SUPPRESSION_DDL);
      const { rows } = await db.query('SELECT email, reason, code, source, created_at FROM email_suppressions');
      data.email_suppressions = rows.map((r) => ({
        email: r.email, reason: r.reason || null, code: r.code || null, source: r.source || null,
        created_at: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
      }));
    } catch (e) {
      console.error('[suppressions] hydrate failed (blasts will not skip past bounces until fixed):', e.message);
    }
  },

  /** Returns a fresh Set of every suppressed address. Call this before starting a blast. */
  async load() {
    if (this._pg()) await this._hydrate();
    return new Set(data.email_suppressions.map((s) => this._norm(s.email)));
  },

  has(email) {
    const em = this._norm(email);
    return data.email_suppressions.some((s) => this._norm(s.email) === em);
  },

  /** Idempotent. Adds/updates a suppression in Postgres (or the JSON store) and the in-memory mirror. */
  async add({ email, reason, code, source } = {}) {
    const em = this._norm(email);
    if (!em) return null;
    const row = {
      email: em,
      reason: reason ? String(reason).slice(0, 500) : null,
      code: code ? String(code).slice(0, 20) : null,
      source: source ? String(source).slice(0, 60) : null,
      created_at: now(),
    };
    const existing = data.email_suppressions.find((s) => this._norm(s.email) === em);
    if (existing) { Object.assign(existing, { reason: row.reason, code: row.code, source: row.source }); }
    else { data.email_suppressions.push(row); }

    if (this._pg()) {
      try {
        await db.query(SUPPRESSION_DDL);
        await db.query(
          `INSERT INTO email_suppressions (email, reason, code, source) VALUES ($1, $2, $3, $4)
           ON CONFLICT (email) DO UPDATE SET reason = EXCLUDED.reason, code = EXCLUDED.code, source = EXCLUDED.source`,
          [em, row.reason, row.code, row.source]
        );
      } catch (e) {
        console.error('[suppressions] persist failed for', em, '-', e.message);
      }
    } else if (!existing) {
      save();
    }
    return row;
  },

  async remove(email) {
    const em = this._norm(email);
    const before = data.email_suppressions.length;
    data.email_suppressions = data.email_suppressions.filter((s) => this._norm(s.email) !== em);
    const removed = data.email_suppressions.length !== before;
    if (this._pg()) {
      try { await db.query('DELETE FROM email_suppressions WHERE email = $1', [em]); }
      catch (e) { console.error('[suppressions] delete failed for', em, '-', e.message); }
    } else if (removed) {
      save();
    }
    return removed;
  },

  all() {
    return data.email_suppressions
      .slice()
      .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  },
};

/* ============================== v21: PUBLIC FEEDBACK WALL ==============================
 * Anyone visiting the open site (signed in or not) can leave feedback.
 * Submissions land as 'pending' and are never shown back publicly until an
 * admin approves them (see adminRequired routes in server.js) - the open
 * site has no login wall, so unmoderated free text is a spam/abuse risk.
 * Admin can also reply to any feedback (shown publicly alongside it once
 * approved) and delete any entry outright - the moderation queue is the
 * one place negative or abusive submissions get filtered before they ever
 * reach the public wall.
 */
const Feedback = {
  create({ name, email, message, rating, source }) {
    const f = {
      id: nextId('feedback'),
      type: 'feedback',
      name: String(name || '').trim().slice(0, 80) || 'Anonymous',
      email: email ? String(email).trim().slice(0, 200) : null,
      message: String(message || '').trim().slice(0, 1000),
      rating: rating ? Math.max(1, Math.min(5, Math.round(Number(rating)))) : null,
      source: String(source || 'open-site').slice(0, 40),
      status: 'pending', created_at: now(),
      moderated_at: null, moderated_by: null,
      reply: null, replied_at: null, replied_by: null,
    };
    data.feedback.push(f); save();
    return f;
  },
  all() { return data.feedback.filter((f) => f.type !== 'ticket').sort((a, b) => b.id - a.id); },
  approved() { return data.feedback.filter((f) => f.type !== 'ticket' && f.status === 'approved').sort((a, b) => b.id - a.id); },
  byId(id) { return data.feedback.find((f) => f.id === Number(id) && f.type !== 'ticket') || null; },
  setStatus(id, status, byName) {
    const f = Feedback.byId(id); if (!f) return null;
    f.status = status; f.moderated_at = now(); f.moderated_by = byName || null; save();
    return f;
  },
  // Admin reply, shown next to the feedback both in the moderation queue and
  // (once the feedback is approved) on the public wall - and emailed to the
  // submitter if they left an address. Passing an empty string clears it.
  reply(id, text, byName) {
    const f = Feedback.byId(id); if (!f) return null;
    const t = String(text || '').trim().slice(0, 1000);
    f.reply = t || null;
    f.replied_at = t ? now() : null;
    f.replied_by = t ? (byName || null) : null;
    save();
    return f;
  },
  remove(id) {
    const i = data.feedback.findIndex((f) => f.id === Number(id) && f.type !== 'ticket');
    if (i === -1) return false;
    data.feedback.splice(i, 1); save();
    return true;
  },
};

/* Private support tickets share the durable feedback collection so existing
 * JSON and Postgres installations need no data migration. They are explicitly
 * excluded from every public-feedback query above and only the open queue is
 * exposed to admins. Resolving a ticket preserves its audit record while
 * removing it from the active admin queue. */
const SupportTickets = {
  create({ user_id, name, email, category, subject, message, context, source }) {
    const id = nextId('feedback');
    const ticket = {
      id,
      type: 'ticket',
      ticket_no: `EL-${String(id).padStart(6, '0')}`,
      user_id: user_id ? Number(user_id) : null,
      name: String(name || '').trim().slice(0, 80),
      email: String(email || '').trim().toLowerCase().slice(0, 200),
      category: String(category || 'other').trim().slice(0, 40),
      subject: String(subject || '').trim().slice(0, 120),
      message: String(message || '').trim().slice(0, 2000),
      context: String(context || '').trim().slice(0, 300) || null,
      source: String(source || 'open-site').slice(0, 40),
      status: 'open',
      created_at: now(),
      expected_by: new Date(Date.now() + (48 * 60 * 60 * 1000)).toISOString(),
      acknowledgement_email_sent: false,
      acknowledgement_email_at: null,
      resolution: null,
      resolved_at: null,
      resolved_by: null,
      resolution_email_sent: false,
      resolution_email_at: null,
      messages: [],
      updated_at: now(),
    };
    data.feedback.push(ticket); save();
    return ticket;
  },
  open() { return data.feedback.filter((f) => f.type === 'ticket' && f.status !== 'resolved').sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at)); },
  forUser(user) {
    if (!user) return [];
    const email = String(user.email || '').trim().toLowerCase();
    return data.feedback.filter((f) => f.type === 'ticket' && (f.user_id === Number(user.id) || (!!email && f.email === email)))
      .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));
  },
  byId(id) { return data.feedback.find((f) => f.id === Number(id) && f.type === 'ticket') || null; },
  markAcknowledged(id, sent) {
    const ticket = SupportTickets.byId(id); if (!ticket) return null;
    ticket.acknowledgement_email_sent = !!sent;
    ticket.acknowledgement_email_at = sent ? now() : null;
    save(); return ticket;
  },
  addAdminMessage(id, message, byName, emailSent) {
    const ticket = SupportTickets.byId(id);
    if (!ticket || ticket.status === 'resolved') return null;
    ticket.messages = Array.isArray(ticket.messages) ? ticket.messages : [];
    ticket.messages.push({
      id: ticket.messages.length + 1,
      author: 'admin',
      name: String(byName || 'EchoLens Support').slice(0, 80),
      message: String(message || '').trim().slice(0, 2000),
      created_at: now(),
      email_sent: !!emailSent,
    });
    ticket.status = 'waiting_on_user';
    ticket.updated_at = now();
    save(); return ticket;
  },
  addUserMessage(id, message, user) {
    const ticket = SupportTickets.byId(id);
    if (!ticket || ticket.status === 'resolved') return null;
    ticket.messages = Array.isArray(ticket.messages) ? ticket.messages : [];
    ticket.messages.push({
      id: ticket.messages.length + 1,
      author: 'user',
      name: String(user?.name || ticket.name || 'User').slice(0, 80),
      message: String(message || '').trim().slice(0, 2000),
      created_at: now(),
    });
    ticket.status = 'open';
    ticket.updated_at = now();
    save(); return ticket;
  },
  resolve(id, resolution, byName, emailSent) {
    const ticket = SupportTickets.byId(id);
    if (!ticket || ticket.status === 'resolved') return null;
    ticket.status = 'resolved';
    ticket.resolution = String(resolution || '').trim().slice(0, 2000);
    ticket.resolved_at = now();
    ticket.resolved_by = byName || null;
    ticket.resolution_email_sent = !!emailSent;
    ticket.resolution_email_at = emailSent ? now() : null;
    ticket.updated_at = now();
    save(); return ticket;
  },
};

/* ============================== v12: ANALYTICS ==============================
 * Time series and totals for the admin dashboard: sign-ups (portal / open /
 * all), enrollments per batch, event registrations, submissions - bucketed
 * daily, weekly, monthly, or yearly.
 */
function bucketKey(iso, granularity) {
  const d = String(iso || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  if (granularity === 'yearly') return d.slice(0, 4);
  if (granularity === 'monthly') return d.slice(0, 7);
  if (granularity === 'weekly') {
    const dt = new Date(d + 'T00:00:00Z');
    const day = (dt.getUTCDay() + 6) % 7; // Monday start
    dt.setUTCDate(dt.getUTCDate() - day);
    return dt.toISOString().slice(0, 10);
  }
  return d; // daily
}
// `from`/`to` are 'YYYY-MM-DD' or null. With both given, dateStr's day must
// fall within [from, to] inclusive - used to scope a report to a custom
// range (e.g. "last 2 weeks") instead of the fixed default lookback window.
function inDateRange(dateStr, from, to) {
  if (!from && !to) return true;
  const d = String(dateStr || '').slice(0, 10);
  if (!d) return false;
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
}
function bucketRange(granularity, from, to) {
  if (from && to) {
    const out = [];
    const start = new Date(from + 'T00:00:00Z');
    const end = new Date(to + 'T00:00:00Z');
    if (end < start) return [from];
    if (granularity === 'yearly') {
      for (let y = start.getUTCFullYear(); y <= end.getUTCFullYear(); y++) out.push(String(y));
    } else if (granularity === 'monthly') {
      const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
      const endM = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1));
      while (d <= endM) { out.push(d.toISOString().slice(0, 7)); d.setUTCMonth(d.getUTCMonth() + 1); }
    } else if (granularity === 'weekly') {
      const d = new Date(start);
      const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); // back to that week's Monday
      while (d <= end) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 7); }
    } else {
      const d = new Date(start);
      while (d <= end) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
    }
    return out.length ? out : [from];
  }
  const out = [];
  const t = new Date();
  const n = granularity === 'yearly' ? 5 : granularity === 'monthly' ? 12 : granularity === 'weekly' ? 12 : 30;
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(t);
    if (granularity === 'yearly') { d.setFullYear(t.getFullYear() - i); out.push(String(d.getFullYear())); }
    else if (granularity === 'monthly') { d.setMonth(t.getMonth() - i); out.push(d.toISOString().slice(0, 7)); }
    else if (granularity === 'weekly') { d.setDate(t.getDate() - i * 7); out.push(bucketKey(d.toISOString(), 'weekly')); }
    else { d.setDate(t.getDate() - i); out.push(d.toISOString().slice(0, 10)); }
  }
  return out;
}
function seriesFrom(items, dateField, granularity, from, to) {
  const labels = bucketRange(granularity, from, to);
  const counts = Object.fromEntries(labels.map((l) => [l, 0]));
  for (const it of items) {
    if (!inDateRange(it[dateField], from, to)) continue;
    const k = bucketKey(it[dateField], granularity);
    if (k != null && counts[k] !== undefined) counts[k] += 1;
  }
  return { labels, counts: labels.map((l) => counts[l]) };
}
const Analytics = {
  // `from`/`to` ('YYYY-MM-DD', both or neither) scope every count to that
  // window by its own natural date field - omit both for all-time totals
  // (the Reports page cards' default).
  overview({ from, to } = {}) {
    const inR = (dt) => inDateRange(dt, from, to);
    const students = data.users.filter((u) => u.role === 'student' && inR(u.created_at));
    const openUsers = data.users.filter((u) => u.role === 'free' && inR(u.created_at));
    return {
      total_signups: students.length + openUsers.length,
      portal_students: students.length,
      open_users: openUsers.length,
      leads: data.leads.filter((l) => inR(l.created_at)).length,
      enrollments: data.enrollments.filter((e) => inR(e.created_at)).length,
      events: data.events.length,
      event_registrations: data.event_entries.filter((e) => inR(e.registered_at)).length,
      event_submissions: data.event_submissions.filter((s) => inR(s.submitted_at)).length,
      certificates_issued: data.certificates.filter((c) => inR(c.issued_at)).length,
      running_courses: data.batches.length,
    };
  },
  series({ metric = 'signups', segment = 'all', granularity = 'daily', batch_id = null, event_id = null, from = null, to = null }) {
    let items = [];
    let dateField = 'created_at';
    if (metric === 'signups') {
      items = data.users.filter((u) => (segment === 'portal' ? u.role === 'student' : segment === 'open' ? u.role === 'free' : ['student', 'free'].includes(u.role)));
    } else if (metric === 'enrollments') {
      items = data.enrollments.filter((e) => !batch_id || e.batch_id === Number(batch_id));
    } else if (metric === 'event_registrations') {
      items = data.event_entries.filter((e) => !event_id || e.event_id === Number(event_id));
      dateField = 'registered_at';
    } else if (metric === 'event_submissions') {
      items = data.event_submissions.filter((s) => !event_id || s.event_id === Number(event_id));
      dateField = 'submitted_at';
    } else if (metric === 'quest_submissions') {
      items = data.quest_submissions.filter((s) => {
        if (!batch_id) return true;
        const q = data.quests.find((x) => x.id === s.quest_id);
        return q && q.batch_id === Number(batch_id);
      });
      dateField = 'submitted_at';
    } else if (metric === 'leads') {
      items = data.leads;
    }
    return seriesFrom(items, dateField, granularity, from, to);
  },
};

/* ============================== v12.3: OPEN QUEST SUBMISSIONS ==============================
 * Real submissions for the open problem set: signed-in learners submit code
 * or files per problem, get AI-graded, earn gems, and - on
 * completing a fully free track above its pass mark - receive an automatic
 * verified certificate.
 */
const { completion: freeCompletion, createAttempts } = require('./learning-attempts');
const OpenAttempts = createAttempts({getData:()=>data,nextId,save,tracks:TRACKS,now});
const pacing = require('./course-pacing');
const { gradeQuiz } = require('./tracks/trending-tech-assessments');
const freePolicy = require('./free-course-policy');

const OpenQuest = {
  key(track_key, level, pid) { return `${track_key}:${level}:${pid}`; },
  pacing,
  // Free learning belongs to the existing learner account, independently of
  // paid cohort enrollment. Structured profile metadata persists in all store
  // modes and cannot be set through the editable-profile field whitelist.
  enrollment(uid, track_key) {
    const u = Users.byId(uid), t = TRACKS[track_key];
    if (!u || !['free', 'student'].includes(u.role) || !t?.free) return null;
    const savedEnrollments = Array.isArray(u.profile?.free_course_enrollments) ? u.profile.free_course_enrollments : [];
    const saved = savedEnrollments.find(e => e.track_key === track_key);
    if (saved) {
      if (saved.removed_at || freePolicy.expired(saved, OpenQuest.progress(uid, track_key)?.passed)) return null;
      // `active` is what every gate reads: content, submissions and the CTA.
      // An enrolment saved before the confirmation rule existed has no
      // activates_at and stays open - see isEnrollmentActive.
      const active = pacing.isEnrollmentActive(saved);
      return { ...saved, expires_at: freePolicy.deadline(saved), remaining_days: freePolicy.remaining(saved), track_key, enrolled_at: saved.enrolled_at, active, confirmation_note: pacing.confirmationNote(saved) };
    }
    // Keep learners with existing submissions enrolled without rewriting work.
    const previous = data.open_submissions.find(s => s.user_id === u.id && s.track_key === track_key);
    if (!previous) return null;
    const legacy = { track_key, enrolled_at: previous.submitted_at };
    if (freePolicy.expired(legacy, OpenQuest.progress(uid, track_key)?.passed)) return null;
    return { ...legacy, expires_at: freePolicy.deadline(legacy), remaining_days: freePolicy.remaining(legacy), active: true, confirmation_note: null };
  },
  enroll(uid, track_key, { restore = false } = {}) {
    const u = Users.byId(uid);
    if (!u || !['free', 'student'].includes(u.role)) return { error: 'Free-course enrollment is available to learner accounts only.', status: 403 };
    const t = TRACKS[track_key];
    if (!t?.free || t.published === false || !OFFICIAL_CATALOGUE.some(c => c.code === t.course_code && c.price_pkr === 0 && c.published !== false)) return { error: 'Choose a published free course.', status: 400 };
    const existing = OpenQuest.enrollment(uid, track_key);
    if (existing) return { enrollment: existing, existing: true };
    const prior = (u.profile?.free_course_enrollments || []).find(e => e.track_key === track_key);
    const oldWork = data.open_submissions.find(e => e.user_id === u.id && e.track_key === track_key);
    if ((prior || oldWork) && !restore) return { error: 'This enrollment was removed or its three-month window ended. Contact support or an administrator to re-enroll.', status: 409 };
    // Two courses at a time. Checked against the learner's OTHER enrolments so
    // re-enrolling in something they already hold can never be blocked.
    const gate = pacing.canEnroll(OpenQuest.enrollments(uid).filter((e) => e.track_key !== track_key));
    if (!gate.ok) return { error: gate.error, status: gate.status, active: gate.active, limit: gate.limit };
    // The seat is taken now; the course opens an hour later. confirmed_at is
    // stamped by the sweep that emails the learner, so a confirmation is sent
    // exactly once even across restarts.
    const at = now();
    const enrollment = { track_key, enrolled_at: at, expires_at: freePolicy.deadline({ enrolled_at: at }), last_opened_at: null, reminders: { deliveries: [] }, activates_at: pacing.activatesAt(at), confirmed_at: null };
    const savedEnrollments = Array.isArray(u.profile?.free_course_enrollments) ? u.profile.free_course_enrollments : [];
    u.profile = { ...(u.profile || {}), free_course_enrollments: [...savedEnrollments.filter(e => e.track_key !== track_key), { ...enrollment, history: prior ? [...(prior.history || []), Object.fromEntries(Object.entries(prior).filter(([key]) => key !== "history"))] : [] }] };
    save();
    // Read it back through enrollment() so a first enrolment and a repeat one
    // return the identical shape - callers must not have to care which it was.
    return { enrollment: OpenQuest.enrollment(uid, track_key), existing: false };
  },
  enrollments(uid) {
    const u = Users.byId(uid);
    if (!u || !['free', 'student'].includes(u.role)) return [];
    const savedEnrollments = Array.isArray(u.profile?.free_course_enrollments) ? u.profile.free_course_enrollments : [];
    const keys = new Set([...savedEnrollments.map(e => e.track_key), ...data.open_submissions.filter(s => s.user_id === u.id).map(s => s.track_key)]);
    return [...keys].flatMap(track_key => {
      const t = TRACKS[track_key];
      if (!t?.free) return [];
      const progress = OpenQuest.progress(uid, track_key);
      const seat = OpenQuest.enrollment(uid, track_key);
      if (!seat) return [];
      return [{ ...seat, track_key, title: t.title, course_code: t.course_code, attempted: progress.attempted, required_passed: progress.required_passed, required_total: progress.required_total, assignment_average: progress.assignment_average, capstone: progress.capstone ? { unlocked: progress.capstone.unlocked, submitted: progress.capstone.submitted, score: progress.capstone.score, passed: progress.capstone.passed } : null, weighted_score: progress.weighted_score, completed: progress.passed }];
    });
  },
  /**
   * Reverse of enrollments(uid): every learner currently holding a seat on
   * this free track. Admin-facing roster for the "manually add students"
   * page - lets staff see who is already in before adding more, and confirm
   * an add actually landed.
   */
  studentsFor(track_key) {
    const t = TRACKS[track_key];
    if (!t?.free) return [];
    const out = [];
    for (const u of data.users) {
      if (!['free', 'student'].includes(u.role)) continue;
      const enr = OpenQuest.enrollment(u.id, track_key);
      if (!enr) continue;
      const progress = OpenQuest.progress(u.id, track_key);
      out.push({
        id: u.id, name: u.name, email: u.email || null, reg_no: u.reg_no, username: u.username,
        enrolled_at: enr.enrolled_at, expires_at: enr.expires_at, last_opened_at: enr.last_opened_at || null, remaining_days: enr.remaining_days, active: enr.active, confirmation_note: enr.confirmation_note || null,
        required_passed: progress?.required_passed ?? null, required_total: progress?.required_total ?? null,
        completed: !!progress?.passed,
      });
    }
    return out.sort((a, b) => Date.parse(b.enrolled_at) - Date.parse(a.enrolled_at));
  },
  /**
   * Admin-driven enrollment: same rules as self-service (enroll()) - role,
   * published-free-course, and the two-course cap all still apply - so an
   * admin cannot place a learner anywhere they could not have reached
   * themselves. The only difference from self-service is who clicked the
   * button; pacing, the confirmation window and its email are identical
   * (the existing confirmation sweep picks this up exactly like a normal
   * enrolment, so no separate notification path is needed here).
   */
  adminEnroll(uid, track_key) {
    return OpenQuest.enroll(uid, track_key, { restore: true });
  },
  removeEnrollment(uid, track_key, reason = 'admin', actor_id = null, at = new Date().toISOString()) {
    const u = Users.byId(uid);
    if (!u || !['free', 'student'].includes(u.role)) return { error: 'Learner not found.', status: 404 };
    const saved = u.profile?.free_course_enrollments || [];
    let row = saved.find(e => e.track_key === track_key);
    if (!row) { const old = data.open_submissions.find(e => e.user_id === u.id && e.track_key === track_key); if (old) row = { track_key, enrolled_at: old.submitted_at }; }
    if (!row) return { error: 'This learner is not enrolled in the course.', status: 404 };
    if (row.removed_at) return { ok: true, existing: true };
    const removed = { ...row, expires_at: freePolicy.deadline(row), removed_at: at, removal_reason: reason, removed_by: actor_id };
    u.profile = { ...(u.profile || {}), free_course_enrollments: [...saved.filter(e => e.track_key !== track_key), removed] };
    save();
    return { ok: true, enrollment: removed };
  },
  recordOpen(uid, track_key, { deferSave = false, level = null, pid = null } = {}) {
    const u = Users.byId(uid), seat = OpenQuest.enrollment(uid, track_key);
    if (!seat?.active) return { error: 'An active free-course enrollment is required.', status: 403 };
    const saved = u.profile?.free_course_enrollments || [];
    const row = saved.find(e => e.track_key === track_key) || { ...seat };
    const t = TRACKS[track_key], lesson = level == null ? null : t?.levels.find(l => l.no === Number(level));
    if (level != null && (!lesson || (pid != null && !lesson.problems.some(p => p.pid === Number(pid))))) return { error: 'Lesson not found.', status: 404 };
    if (lesson) row.last_lesson = { level: lesson.no, pid: pid == null ? null : Number(pid) };
    row.last_opened_at = new Date().toISOString();
    u.profile = { ...(u.profile || {}), free_course_enrollments: [...saved.filter(e => e.track_key !== track_key), row] };
    if (!deferSave) save(); return { ok: true };
  },
  /* ---------------------- launch waitlist (staged courses) ----------------------
   * The trending-tech tracks are content-complete but most lecture videos
   * are still missing, so they are catalogue previews rather than enrollable courses. A
   * learner can still reserve a seat: they are emailed the moment the course
   * opens. A reservation is NOT an enrollment - it grants no content and does
   * not consume one of the learner's two active-course slots, because there is
   * nothing there to study yet.
   */
  isStaged(track_key) {
    const t = TRACKS[track_key];
    return !!(t && t.published === false && t.staged_catalogue);
  },
  waitlist(uid) {
    const u = Users.byId(uid);
    if (!u) return [];
    const saved = Array.isArray(u.profile?.free_course_waitlist) ? u.profile.free_course_waitlist : [];
    return saved.flatMap((w) => {
      const t = TRACKS[w.track_key];
      if (!t) return [];
      return [{ ...w, waitlisted: true, completed: false, title: t.title, course_code: t.course_code || null, launched: t.published !== false }];
    });
  },
  reserve(uid, track_key) {
    const u = Users.byId(uid);
    if (!u || !['free', 'student'].includes(u.role)) return { error: 'Reserving a seat is available to learner accounts only.', status: 403 };
    if (!OpenQuest.isStaged(track_key)) return { error: 'This course is open now - enroll instead of reserving a seat.', status: 400 };
    const saved = Array.isArray(u.profile?.free_course_waitlist) ? u.profile.free_course_waitlist : [];
    const existing = saved.find((w) => w.track_key === track_key);
    if (existing) return { reservation: existing, existing: true };
    const reservation = { track_key, reserved_at: now(), notified_at: null };
    u.profile = { ...(u.profile || {}), free_course_waitlist: [...saved, reservation] };
    save();
    return { reservation, existing: false };
  },
  unreserve(uid, track_key) {
    const u = Users.byId(uid);
    if (!u) return { error: 'Account not found.', status: 404 };
    const saved = Array.isArray(u.profile?.free_course_waitlist) ? u.profile.free_course_waitlist : [];
    u.profile = { ...(u.profile || {}), free_course_waitlist: saved.filter((w) => w.track_key !== track_key) };
    save();
    return { ok: true };
  },
  /**
   * Enrolments whose confirmation hour has elapsed but which have not been
   * confirmed yet. The sweep in server.js turns these into the learner's
   * confirmation email; confirmed_at makes that exactly-once across restarts.
   */
  dueForConfirmation(limit = 20) {
    const out = [];
    for (const u of data.users) {
      const saved = Array.isArray(u.profile?.free_course_enrollments) ? u.profile.free_course_enrollments : [];
      for (const e of saved) {
        if (e.removed_at || !OpenQuest.enrollment(u.id, e.track_key) || e.confirmed_at || !e.activates_at) continue;
        if (!pacing.isEnrollmentActive(e)) continue;
        const lastAttempt = pacing.parseTimestamp(e.confirmation_email_attempted_at);
        if (Number.isFinite(lastAttempt) && Date.now() - lastAttempt < 15 * 60 * 1000) continue;
        const t = TRACKS[e.track_key];
        if (!t) continue;
        out.push({ user: u, track_key: e.track_key, title: t.title, course_code: t.course_code || null });
        if (out.length >= limit) return out;
      }
    }
    return out;
  },
  /* ------------------------- module-unlock notification -------------------------
   * Called after every grade lands. If that grade completed a module and the
   * next one is now open, this returns it ONCE - the module number is recorded
   * on the enrolment, so a learner is emailed a given unlock a single time no
   * matter how many attempts, regrades or restarts follow.
   */
  moduleUnlockToAnnounce(uid, track_key) {
    const u = Users.byId(uid), t = TRACKS[track_key];
    if (!u || !t?.free || !u.email) return null;
    const mine = data.open_submissions.filter((s) => s.user_id === Number(uid) && s.track_key === track_key);
    const states = pacing.moduleStates(t, mine);
    // The first module a learner has not started yet, now that grading is done.
    const opened = states.find((m) => m.status === 'available');
    if (!opened || opened.no === 1) return null; // module 1 needs no announcement
    const previous = states.find((m) => m.no === opened.no - 1);
    if (!previous || previous.status !== 'complete') return null;

    const saved = Array.isArray(u.profile?.free_course_enrollments) ? u.profile.free_course_enrollments : [];
    const row = saved.find((e) => e.track_key === track_key);
    if (!row) return null;
    const announced = Array.isArray(row.modules_announced) ? row.modules_announced : [];
    if (announced.includes(opened.no)) return null;

    u.profile = { ...(u.profile || {}), free_course_enrollments: saved.map((e) =>
      e.track_key === track_key ? { ...e, modules_announced: [...announced, opened.no] } : e) };
    save();
    return { user: u, track_key, course: t.title, module: opened, previous };
  },
  markConfirmed(uid, track_key) {
    const u = Users.byId(uid);
    if (!u) return;
    const saved = Array.isArray(u.profile?.free_course_enrollments) ? u.profile.free_course_enrollments : [];
    u.profile = { ...(u.profile || {}), free_course_enrollments: saved.map((e) => (e.track_key === track_key && !e.confirmed_at ? { ...e, confirmed_at: now() } : e)) };
    save();
  },
  markConfirmationAttempt(uid, track_key, { sent, error = null } = {}) {
    const u = Users.byId(uid);
    if (!u) return null;
    const saved = Array.isArray(u.profile?.free_course_enrollments) ? u.profile.free_course_enrollments : [];
    const attemptedAt = now();
    u.profile = { ...(u.profile || {}), free_course_enrollments: saved.map((e) => {
      if (e.track_key !== track_key || e.confirmed_at) return e;
      return {
        ...e,
        confirmation_email_attempted_at: attemptedAt,
        confirmation_email_error: sent ? null : String(error || 'Email was not accepted').slice(0, 300),
        ...(sent ? { confirmed_at: attemptedAt, confirmation_email_sent_at: attemptedAt } : {}),
      };
    }) };
    save();
    return OpenQuest.enrollment(uid, track_key);
  },
  /** Learners still owed a launch email for this track. */
  waitlistFor(track_key) {
    return data.users.filter((u) => {
      const saved = Array.isArray(u.profile?.free_course_waitlist) ? u.profile.free_course_waitlist : [];
      return saved.some((w) => w.track_key === track_key && !w.notified_at);
    });
  },
  markNotified(uid, track_key) {
    const u = Users.byId(uid);
    if (!u) return;
    const saved = Array.isArray(u.profile?.free_course_waitlist) ? u.profile.free_course_waitlist : [];
    u.profile = { ...(u.profile || {}), free_course_waitlist: saved.map((w) => (w.track_key === track_key ? { ...w, notified_at: now() } : w)) };
    save();
  },
  find(uid, track_key, level, pid) {
    return data.open_submissions.find((s) => s.user_id === Number(uid) && s.track_key === track_key && s.level === Number(level) && s.pid === Number(pid)) || null;
  },
  submit({ user, track_key, level, pid, code, language, output, file_url, file_name, files, evidence, quiz_answers, assessment_kind = 'assignment', request_key, fingerprint }) {
    if (!['free', 'student'].includes(Users.byId(user.id)?.role)) return { error: 'Practice submissions are for learner accounts only.', status: 403 };
    const t = TRACKS[track_key];
    if (!t || t.published === false) return { error: 'Course not found.' };
    // A free course takes work only from a CONFIRMED seat. Without this the
    // enrolment hold would be cosmetic: the submit endpoint is reachable
    // directly, so the gate has to live here, not only in the UI.
    if (t.free) {
      const seat = OpenQuest.enrollment(user.id, track_key);
      if (!seat) return { error: 'Enroll in this course before submitting work.', status: 403 };
      if (!seat.active) return { error: seat.confirmation_note + ' You can submit once it is confirmed.', status: 409, activates_at: seat.activates_at };
    }
    const kind = assessment_kind === 'capstone' ? 'capstone' : 'assignment';
    let lvl, pr;
    if (kind === 'capstone') {
      if (!t.capstone) return { error: 'This course does not have a capstone.', status: 400 };
      const policy = freeCompletion(t, data.open_submissions.filter((s) => s.user_id === Number(user.id) && s.track_key === track_key));
      if (!policy.assignments_passed) return { error: 'Pass all required lecture quizzes and assignments before submitting the capstone.', status: 409 };
      level = 0; pid = 0;
      pr = { ...t.capstone, title: t.capstone.title, description: t.capstone.description, grading_mode: 'staff' };
    } else {
      lvl = t.levels.find((l) => l.no === Number(level));
      if (!lvl) return { error: 'Level not found.' };
      // One module at a time, one module per day. Only the first entry into a
      // module is gated - resubmitting inside an open module stays free.
      if (t.free) {
        const paced = pacing.canSubmit(t, data.open_submissions.filter((s) => s.user_id === Number(user.id) && s.track_key === track_key), level);
        if (!paced.ok) return { error: paced.error, status: paced.status, unlocks_at: paced.unlocks_at };
      }
      // Paid programs open only the first quest (one level); free programs open all.
      const openN = t.free ? t.levels.length : Number(process.env.OPEN_LEVELS || 1);
      if (Number(level) > openN) return { error: 'This level is locked - register for the course to unlock it.' };
      pr = lvl.problems.find((p) => p.pid === Number(pid));
      if (!pr) return { error: 'Task not found.' };
    }
    // A quiz is marked here, on the server, against the answer key that never
    // leaves it - the result is final the moment it is submitted.
    const quizResult = pr.grading_mode === 'quiz' ? gradeQuiz(pr.quiz, quiz_answers) : null;
    if (quizResult?.error) return { error: quizResult.error, status: 400 };
    const hasEvidence = !!(evidence && ((evidence.links || []).length || (evidence.files || []).length || String(evidence.notes || '').trim()));
    if (!quizResult && !code && !file_url && !hasEvidence) return { error: 'Submit code, a link, a note, or at least one evidence file.' };
    let s = OpenQuest.find(user.id, track_key, level, pid);
    const fields = {
      assessment_kind: kind,
      code: code ? String(code).slice(0, 60000) : null,
      language: language ? String(language).slice(0, 20) : null,
      // What the learner's program actually printed when they ran it. The
      // grader compares this against the brief's expected output.
      output: output ? String(output).slice(0, 4000) : null,
      file_url: file_url || null, file_name: file_name || null,
      files: Array.isArray(files) && files.length ? files : null, // extra files beyond the first (multi-file courses)
      evidence: evidence || null,
      quiz: quizResult ? { answers: quiz_answers.slice(), correct: quizResult.correct, total: quizResult.total } : null,
      submitted_at: now(),
    };
    if (!s) {
      s = { id: nextId('open_submissions'), user_id: user.id, track_key, level: Number(level), pid: Number(pid),
            assessment_kind: kind, problem_title: pr.title, points: pr.points || 100, ...fields, score: null, gems: 0, feedback: null, graded_at: null, attempts: 1 };
      data.open_submissions.push(s);
    }
    const result = OpenAttempts.create(s,fields,pr,request_key,fingerprint);
    if (result.error) return result;
    if (quizResult && !result.existing) {
      OpenAttempts.complete(result.attempt.id, quizResult.score, `${quizResult.correct} of ${quizResult.total} correct.`, 'quiz');
      if (s.score != null && s.score === quizResult.score) s.quiz = fields.quiz;
    }
    if (t.free) OpenQuest.recordOpen(user.id, track_key, { deferSave: true });
    save();
    return { submission:s,problem:pr,track:t,...result,quiz_result:quizResult&&!result.existing?quizResult:null };
  },
  progress(uid, track_key) {
    const t = TRACKS[track_key]; if (!t) return null;
    const nowMs = Date.now();
    const raw = data.open_submissions.filter((s) => s.user_id === Number(uid) && s.track_key === track_key);
    // Nothing is withheld any more: an awarded grade passes straight through.
    // publicSubmission only annotates a PENDING submission with the deadline
    // it is promised by, so gems, averages and pass state are unaffected.
    const mine = t.free ? raw.map((s) => pacing.publicSubmission(s, nowMs)) : raw;
    const assignmentMine = mine.filter((s) => (s.assessment_kind || 'assignment') === 'assignment' && !(s.level === 0 && s.pid === 0));
    const capstoneSubmission = mine.find((s) => s.assessment_kind === 'capstone' || (s.level === 0 && s.pid === 0));
    const byKey = {};
    const policy = freeCompletion(t,mine);
    for (const s of assignmentMine) byKey[`${s.level}:${s.pid}`] = { score: s.score, gems: s.gems, feedback: s.feedback, submitted_at: s.submitted_at, grade_pending: !!s.grade_pending, grade_due_by: s.grade_due_by || null, file_name: s.file_name, evidence:s.evidence||null, quiz:s.quiz||null, code:s.code, language:s.language, has_code: !!s.code, attempts: s.attempts || 1, history:OpenAttempts.list(uid,track_key,s.level,s.pid).map(OpenAttempts.public) };
    const totalProblems = t.levels.reduce((a, l) => a + l.problems.length, 0);
    const graded = assignmentMine.filter((s) => s.score != null);
    const avg = graded.length ? Math.round(graded.reduce((a, s) => a + s.score, 0) / graded.length) : null;
    const capstone = t.capstone ? { ...policy.capstone, title:t.capstone.title, weight:t.capstone.weight, submission:capstoneSubmission ? { score:capstoneSubmission.score, gems:capstoneSubmission.gems, feedback:capstoneSubmission.feedback, submitted_at:capstoneSubmission.submitted_at, evidence:capstoneSubmission.evidence||null, attempts:capstoneSubmission.attempts||1, history:OpenAttempts.list(uid,track_key,0,0).map(OpenAttempts.public) } : null } : null;
    return {
      submissions: byKey,
      gems: mine.reduce((a, s) => a + (s.gems || 0), 0),
      attempted: assignmentMine.length, graded: graded.length, total: totalProblems, avg,
      ...policy,
      capstone,
      complete: policy.passed,
      modules: t.free ? pacing.moduleStates(t, raw, nowMs) : null,
      awaiting_grades: t.free ? raw.filter((s) => s.score == null).length : 0,
      grading_window_hours: pacing.GRADING_WINDOW_HOURS,
      // The certificate itself, so the course page can congratulate the learner
      // the moment their final grade lands instead of only linking them away.
      certificate: (() => {
        const c = data.certificates.find((x) => x.user_id === Number(uid) && x.source_kind === 'track' && x.source_id === track_key);
        return c ? { serial: c.serial, title: c.title, completion_date: c.completion_date, url: `/cert?s=${c.serial}` } : null;
      })(),
    };
  },
  // Fully free tracks issue an automatic verified certificate on completion.
  maybeCertify(uid, track_key, issuedBy) {
    const t = TRACKS[track_key];
    if (!t || !t.free) return null;
    const prog = OpenQuest.progress(uid, track_key);
    if (!prog || !prog.passed) return null;
    // v18: dedup by THIS track's key, not by title.
    const already = data.certificates.find((c) => c.user_id === Number(uid) && c.source_kind === 'track' && c.source_id === track_key);
    if (already) return { cert: already, existing: true };
    const out = Certificates.issue({
      // v18: certificates never carry grade, pass-mark or grading-method
      // info - just proof of completion.
      user_id: uid, batch_id: null, kind: 'course', title: t.title,
      completion_date: today(), detail: null,
      instructor_id: null, issued_by: issuedBy || 1,
      source_kind: 'track', source_id: track_key,
      concepts: (t.modules || []).map((module) => ({ no:module.no, title:module.title, topic:null })),
      final_project: t.capstone ? { level_no: 0, level_title: t.capstone.title, level_topic: t.capstone.description, items: [{ problem_title:t.capstone.title, problem_description:t.capstone.description }] } : null,
      partner: Settings.isPartnerTrack(track_key),
    });
    return out.ok ? { cert: out.cert } : null;
  },
};

/* ============================== v12.3: STUDENT REGISTRATIONS ==============================
 * The in-site registration form for paid courses. Every submission lands in
 * the admin portal with follow-up tracking: contacted, challan sent, added
 * to a course - plus notes, purely for the academy's records.
 */
const Registrations = {
  find(email, code) { return data.registrations.find(r => String(r.email).trim().toLowerCase() === String(email).trim().toLowerCase() && String(r.course_code).toUpperCase() === String(code).trim().toUpperCase()) || null; },
  receiptToken(r) {
    if (!r.status.receipt_token) { r.status.receipt_token = crypto.randomBytes(32).toString('hex'); save(); }
    return r.status.receipt_token;
  },
  byReceipt(token) { return typeof token === 'string' && /^[a-f0-9]{64}$/.test(token) ? data.registrations.find(r => r.status?.receipt_token === token) || null : null; },
  delivery(id, state, details = {}, kind = 'challan') {
    const r = Registrations.byId(id); if (!r) return null;
    const key = kind === 'challan' ? 'delivery' : 'confirmation_delivery';
    r.status[key] = { state, at: now(), ...details }; r.updated_at = now(); save(); return r.status[key];
  },
  create(b) {
    const resolved = resolveOffering(b.course_code);
    if (resolved.error) throw new Error(resolved.error);
    const previous = Registrations.find(b.email, resolved.offer.code);
    if (previous) return previous;
    const r = {
      id: nextId('registrations'),
      name: String(b.name || '').slice(0, 120),
      email: String(b.email || '').trim().slice(0, 200).toLowerCase(),
      whatsapp: String(b.whatsapp || '').slice(0, 40),
      city: String(b.city || '').slice(0, 80) || null,
      course_code: resolved.offer.code,
      course_title: resolved.offer.title,
      note: String(b.note || '').slice(0, 600) || null,
      // Ambassador referral: a valid 4-digit code (validated by the server)
      // records who referred the student and pre-attaches the 10% discount.
      ambassador_code: String(b.ambassador_code || '').slice(0, 4) || null,
      ambassador_name: b.ambassador_name ? String(b.ambassador_name).slice(0, 120) : null,
      status: { contacted: false, challan_sent: false, added_to_course: false, dedup_guard: 'v1', receipt_token: crypto.randomBytes(32).toString('hex'), request_key: /^[a-zA-Z0-9-]{16,80}$/.test(String(b.request_key || '')) ? b.request_key : null },
      admin_note: null,
      // v17: registration -> challan -> payment -> enrollment pipeline.
      discount_category_id: b.discount_category_id || null, challan_serial: null, payment_stage: 'new',
      enrolled_user_id: null, enrolled_batch_id: null, cleared_by: null, cleared_at: null,
      created_at: now(), updated_at: now(),
    };
    data.registrations.push(r); save();
    return r;
  },
  createShipLens(ev, entry) {
    const lead = entry.team_details[0];
    const r = {
      id: nextId('registrations'), name: lead.name, email: lead.email, whatsapp: lead.whatsapp,
      city: null, course_code: `SL-${ev.id}`, course_title: ev.title, note: null,
      ambassador_code: null, ambassador_name: null,
      status: { contacted: false, challan_sent: false, added_to_course: false, dedup_guard: 'v1',
        receipt_token: crypto.randomBytes(32).toString('hex'), shiplens_event_id: ev.id, shiplens_entry_id: entry.id },
      admin_note: null, discount_category_id: null, challan_serial: null, payment_stage: 'new',
      enrolled_user_id: null, enrolled_batch_id: null, cleared_by: null, cleared_at: null,
      created_at: now(), updated_at: now(),
    };
    data.registrations.push(r); save();
    return r;
  },
  all() { return data.registrations.slice().sort((a, b) => b.id - a.id); },
  byId(id) { return data.registrations.find((x) => x.id === Number(id)) || null; },
  update(id, b) {
    const r = data.registrations.find((x) => x.id === Number(id)); if (!r) return null;
    if (b.status && typeof b.status === 'object') {
      for (const k of ['contacted', 'challan_sent', 'added_to_course']) if (b.status[k] !== undefined) r.status[k] = !!b.status[k];
    }
    if (b.admin_note !== undefined) r.admin_note = String(b.admin_note || '').slice(0, 600) || null;
    r.updated_at = now(); save();
    return r;
  },
  remove(id) { data.registrations = data.registrations.filter((x) => x.id !== Number(id)); save(); },
  pendingCount() { return data.registrations.filter((r) => !r.status.contacted).length; },
  // Internal - advances the pipeline stage; keeps the legacy status booleans
  // (used by the existing admin widget) in sync as a courtesy.
  _setStage(id, stage, fields = {}) {
    const r = data.registrations.find((x) => x.id === Number(id)); if (!r) return null;
    r.payment_stage = stage;
    Object.assign(r, fields);
    if (stage === 'challan_sent') r.status.challan_sent = true;
    if (stage === 'enrolled') r.status.added_to_course = true;
    r.updated_at = now(); save();
    return r;
  },
};

/* ============================== v17: DISCOUNT CATEGORIES ==============================
 * Finance-managed fee discounts applied when a challan is generated. Snapshot
 * onto the challan at generation time, so editing/deactivating a category
 * later never rewrites history.
 */
const DiscountCategories = {
  create({ name, type, value }, by) {
    const d = {
      id: nextId('discount_categories'),
      name: String(name || '').slice(0, 100),
      type: type === 'flat' ? 'flat' : 'percent',
      value: Math.max(0, Number(value) || 0),
      active: true, created_by: by, created_at: now(),
    };
    data.discount_categories.push(d); save();
    return d;
  },
  all() { return data.discount_categories.slice().sort((a, b) => a.name.localeCompare(b.name)); },
  byId(id) { return data.discount_categories.find((x) => x.id === Number(id)) || null; },
  update(id, b) {
    const d = DiscountCategories.byId(id); if (!d) return null;
    if (b.name !== undefined) d.name = String(b.name).slice(0, 100);
    if (b.type !== undefined) d.type = b.type === 'flat' ? 'flat' : 'percent';
    if (b.value !== undefined) d.value = Math.max(0, Number(b.value) || 0);
    if (b.active !== undefined) d.active = !!b.active;
    save();
    return d;
  },
  remove(id) { data.discount_categories = data.discount_categories.filter((x) => x.id !== Number(id)); save(); },
  // Computed net fee for a gross amount, using this category if given.
  apply(grossFee, categoryId) {
    const gross = Number(grossFee) || 0;
    if (!categoryId) return { label: null, amount: 0, net: gross };
    const d = DiscountCategories.byId(categoryId);
    if (!d) return { label: null, amount: 0, net: gross };
    const amount = d.type === 'flat' ? Math.min(gross, d.value) : Math.round(gross * (d.value / 100));
    return { label: `${d.name} (${d.type === 'flat' ? 'Rs ' + d.value.toLocaleString('en-US') : d.value + '%'})`, amount, net: Math.max(0, gross - amount) };
  },
};

/* ============================== v17: CHALLANS ==============================
 * QR-verified fee challans - mirrors the Certificates pattern exactly (same
 * random-serial + collision-check + publicView whitelist shape).
 */
const Challans = {
  serial() {
    let s;
    do { s = `EL-CH-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`; }
    while (data.challans.some((c) => c.serial === s));
    return s;
  },
  // The catalogue fee is presented on the challan split into three heads;
  // the last head absorbs rounding so the parts always sum to the gross fee.
  splitFee(gross) {
    const tuition = Math.round(gross * 0.7), portal = Math.round(gross * 0.2);
    return [
      { label: 'Tuition fee', amount: tuition },
      { label: 'Portal & LMS fee', amount: portal },
      { label: 'Examination & certification fee', amount: Math.max(0, gross - tuition - portal) },
    ];
  },
  generate({ registration_id, discount_category_id, deadline, generated_by }) {
    const r = Registrations.byId(registration_id); if (!r) return { error: 'Registration not found.' };
    const shipLensEvent = r.status?.shiplens_event_id ? Events.byId(r.status.shiplens_event_id) : null;
    const resolved = shipLensEvent ? { offer: { price_pkr: shipLensEvent.fee_pkr } } : resolveOffering(r.course_code);
    if (resolved.error || (r.status?.shiplens_event_id && !shipLensEvent)) return { error: resolved.error || 'ShipLens series not found.' };
    const existing = r.challan_serial && Challans.bySerial(r.challan_serial);
    if (existing) return { ok: true, challan: existing, existing: true };
    const course = Courses.byCode(r.course_code);
    const gross = resolved.offer.price_pkr;
    // An ambassador referral attached at registration always applies on its
    // own; any other discount the Admissions Office picks stacks on top.
    // Both are computed on the gross fee and snapshotted onto the challan.
    const discounts = [];
    const addDiscount = (catId) => {
      if (!catId || discounts.some((d) => d.category_id === Number(catId))) return;
      const applied = DiscountCategories.apply(gross, catId);
      if (applied.label) discounts.push({ category_id: Number(catId), label: applied.label, amount: applied.amount });
    };
    if (r.ambassador_code) addDiscount(r.discount_category_id);
    addDiscount(discount_category_id);
    if (!r.ambassador_code) addDiscount(r.discount_category_id);
    const discount_amount = Math.min(gross, discounts.reduce((s, d) => s + d.amount, 0));
    const shipLensEntry = shipLensEvent ? data.event_entries.find((e) => e.id === Number(r.status.shiplens_entry_id)) : null;
    const student = shipLensEvent ? Users.byId(shipLensEntry?.user_id) : Users.byLogin(r.email);
    const bank = Settings.bank();
    const ch = {
      id: nextId('challans'), serial: Challans.serial(), registration_id: r.id,
      course_code: r.course_code, course_title: r.course_title || (course ? course.title : ''),
      student_name: r.name, student_email: r.email,
      student_id: student && student.reg_no ? String(student.reg_no) : 'REG-' + String(r.id).padStart(5, '0'),
      gross_fee: gross, fee_parts: shipLensEvent ? [{ label: 'ShipLens competition entry fee', amount: gross }] : Challans.splitFee(gross),
      discount_category_id: discounts.length ? discounts[0].category_id : null,
      discounts,
      discount_label: discounts.map((d) => d.label).join(' + ') || null,
      discount_amount, net_fee: Math.max(0, gross - discount_amount),
      deadline: /^\d{4}-\d{2}-\d{2}$/.test(String(deadline)) ? deadline : null,
      bank_snapshot: { ...bank },
      status: 'issued',
      generated_by, generated_at: now(), sent_at: null, paid_confirmed_by: null, paid_confirmed_at: null,
    };
    data.challans.push(ch); save();
    // Keep the ambassador linkage on the registration intact for re-issues;
    // only remember an explicitly chosen extra discount otherwise.
    if (!r.ambassador_code && discount_category_id) r.discount_category_id = Number(discount_category_id);
    Registrations._setStage(r.id, 'challan_issued', { challan_serial: ch.serial });
    return { ok: true, challan: ch };
  },
  all() { return data.challans.slice().sort((a, b) => b.id - a.id); },
  bySerial(s) { return data.challans.find((c) => c.serial === String(s).trim().toUpperCase()) || null; },
  forRegistration(rid) { return data.challans.filter((c) => c.registration_id === Number(rid)).sort((a, b) => b.id - a.id); },
  markSent(serial) {
    const c = Challans.bySerial(serial); if (!c) return null;
    c.sent_at = now(); save();
    Registrations._setStage(c.registration_id, 'challan_sent');
    return c;
  },
  markPaid(serial, by) {
    const c = Challans.bySerial(serial); if (!c) return null;
    if(c.status==='paid')return c;
    c.status = 'paid'; c.paid_confirmed_by = by; c.paid_confirmed_at = now(); save();
    const registration = Registrations.byId(c.registration_id);
    if (registration?.status?.shiplens_entry_id) {
      Events.confirmPayment(registration.status.shiplens_entry_id, true, by);
      Registrations._setStage(c.registration_id, 'enrolled', { cleared_by: by, cleared_at: now(), enrolled_user_id: data.event_entries.find((e) => e.id === registration.status.shiplens_entry_id)?.user_id || null });
    } else Registrations._setStage(c.registration_id, 'paid_cleared', { cleared_by: by, cleared_at: now() });
    return c;
  },
  // Public view for the QR verification page - no internal ids.
  publicView(c) {
    return {
      serial: c.serial, course_title: c.course_title, student_name: c.student_name,
      student_id: c.student_id || null,
      gross_fee: c.gross_fee, fee_parts: c.fee_parts || Challans.splitFee(c.gross_fee),
      discounts: c.discounts || (c.discount_label ? [{ label: c.discount_label, amount: c.discount_amount }] : []),
      discount_label: c.discount_label, discount_amount: c.discount_amount, net_fee: c.net_fee,
      deadline: c.deadline, bank: c.bank_snapshot, status: c.status,
      generated_at: (c.generated_at || '').slice(0, 10),
    };
  },
};

/* ============================== v17: EXPENSES ==============================
 * Finance's operating-expense ledger, paired with cleared-challan income to
 * form the balance sheet. Categories/format are a working default for now -
 * to be refined once Finance shares their reference bookkeeping sheet.
 */
const Expenses = {
  create({ date, category, description, amount }, by) {
    const e = {
      id: nextId('expenses'),
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? date : today(),
      category: String(category || 'General').slice(0, 80),
      description: String(description || '').slice(0, 300),
      amount: Math.max(0, Number(amount) || 0),
      added_by: by, created_at: now(),
    };
    data.expenses.push(e); save();
    return e;
  },
  all() { return data.expenses.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id); },
  remove(id) { data.expenses = data.expenses.filter((x) => x.id !== Number(id)); save(); },
  // Income = net fee of every cleared/paid challan (the money actually collected).
  balanceSheet() {
    const income = data.challans.filter((c) => c.status === 'paid').reduce((s, c) => s + c.net_fee, 0);
    const expenseTotal = data.expenses.reduce((s, e) => s + e.amount, 0);
    const byCategory = {};
    for (const e of data.expenses) byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    return {
      income, expenses: expenseTotal, balance: income - expenseTotal,
      paid_challans: data.challans.filter((c) => c.status === 'paid').length,
      expense_by_category: Object.entries(byCategory).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
    };
  },
};

/* ============================== v17: STUDENT COORDINATOR QUERIES ==============================
 * A lightweight, course-agnostic query/ticket thread between a student and
 * the Student Coordinator team (shared inbox - any coordinator can reply).
 */
const CoordinatorQueries = {
  create({ student_id, student_name, subject, body }) {
    const q = {
      id: nextId('coordinator_queries'), student_id: Number(student_id), student_name,
      subject: String(subject || 'Query').slice(0, 150),
      messages: [{ from_role: 'student', from_name: student_name, body: String(body || '').slice(0, 2000), at: now() }],
      status: 'open', created_at: now(), updated_at: now(),
    };
    data.coordinator_queries.push(q); save();
    return q;
  },
  all() { return data.coordinator_queries.slice().sort((a, b) => b.id - a.id); },
  byId(id) { return data.coordinator_queries.find((x) => x.id === Number(id)) || null; },
  forStudent(uid) { return data.coordinator_queries.filter((q) => q.student_id === Number(uid)).sort((a, b) => b.id - a.id); },
  reply(id, { from_role, from_name, body }) {
    const q = CoordinatorQueries.byId(id); if (!q) return null;
    q.messages.push({ from_role, from_name, body: String(body || '').slice(0, 2000), at: now() });
    if (from_role === 'coordinator' && q.status === 'open') q.status = 'open'; // stays open until explicitly resolved
    q.updated_at = now(); save();
    return q;
  },
  setStatus(id, status) {
    const q = CoordinatorQueries.byId(id); if (!q) return null;
    q.status = status === 'resolved' ? 'resolved' : 'open';
    q.updated_at = now(); save();
    return q;
  },
};

/* ============================== v17: HR - GROUPS & STAFF ==============================
 * Paid staff and interns get their own isolated login (role 'staff'). HR
 * organizes them into groups, posts one-way instructions, and runs a
 * two-way follow-up log per person.
 */
const StaffGroups = {
  create({ name, description }) {
    const g = { id: nextId('staff_groups'), name: String(name || '').slice(0, 100), description: String(description || '').slice(0, 400), created_at: now() };
    data.staff_groups.push(g); save();
    return g;
  },
  all() { return data.staff_groups.slice().sort((a, b) => a.name.localeCompare(b.name)); },
  byId(id) { return data.staff_groups.find((x) => x.id === Number(id)) || null; },
  update(id, b) {
    const g = StaffGroups.byId(id); if (!g) return null;
    if (b.name !== undefined) g.name = String(b.name).slice(0, 100);
    if (b.description !== undefined) g.description = String(b.description).slice(0, 400);
    save();
    return g;
  },
  remove(id) {
    data.staff_groups = data.staff_groups.filter((x) => x.id !== Number(id));
    for (const s of data.staff_records) if (s.group_id === Number(id)) s.group_id = null;
    save();
  },
};
const StaffRecords = {
  create({ user_id, name, email, phone, position, employment_type, group_id }) {
    const s = {
      id: nextId('staff_records'), user_id: Number(user_id),
      name: String(name || '').slice(0, 120), email: String(email || '').slice(0, 200).toLowerCase(),
      phone: String(phone || '').slice(0, 40) || null, position: String(position || '').slice(0, 100) || null,
      employment_type: employment_type === 'intern' ? 'intern' : 'paid_staff',
      group_id: group_id ? Number(group_id) : null, status: 'active', joined_at: today(),
      instructions: [], follow_ups: [], created_at: now(),
    };
    data.staff_records.push(s); save();
    return s;
  },
  all() { return data.staff_records.slice().sort((a, b) => a.name.localeCompare(b.name)); },
  byId(id) { return data.staff_records.find((x) => x.id === Number(id)) || null; },
  byUserId(uid) { return data.staff_records.find((x) => x.user_id === Number(uid)) || null; },
  update(id, b) {
    const s = StaffRecords.byId(id); if (!s) return null;
    if (b.phone !== undefined) s.phone = String(b.phone).slice(0, 40) || null;
    if (b.position !== undefined) s.position = String(b.position).slice(0, 100) || null;
    if (b.employment_type !== undefined) s.employment_type = b.employment_type === 'intern' ? 'intern' : 'paid_staff';
    if (b.group_id !== undefined) s.group_id = b.group_id ? Number(b.group_id) : null;
    if (b.status !== undefined) s.status = b.status === 'inactive' ? 'inactive' : 'active';
    save();
    return s;
  },
  remove(id) { data.staff_records = data.staff_records.filter((x) => x.id !== Number(id)); save(); },
  addInstruction(id, { body, by }) {
    const s = StaffRecords.byId(id); if (!s) return null;
    s.instructions.push({ body: String(body || '').slice(0, 2000), by, at: now() });
    save();
    return s;
  },
  addFollowUp(id, { body, by }) {
    const s = StaffRecords.byId(id); if (!s) return null;
    s.follow_ups.push({ body: String(body || '').slice(0, 2000), by, at: now(), response: null, responded_at: null });
    save();
    return s;
  },
  respondFollowUp(id, followUpIndex, response) {
    const s = StaffRecords.byId(id); if (!s) return null;
    const f = s.follow_ups[Number(followUpIndex)]; if (!f) return null;
    f.response = String(response || '').slice(0, 2000); f.responded_at = now();
    save();
    return s;
  },
};

/* ============================== v12.3: PUBLIC ANNOUNCEMENTS ==============================
 * Announcements the admin publishes to the open website: new cohorts,
 * hackathons, webinars, discounts - with an optional action link.
 */
const PublicAnnouncements = {
  create(b, by) {
    const a = {
      id: nextId('public_announcements'),
      kind: ['cohort', 'hackathon', 'webinar', 'discount', 'info'].includes(b.kind) ? b.kind : 'info',
      title: String(b.title || '').slice(0, 200),
      body: String(b.body || '').slice(0, 4000),
      link: /^https?:\/\//i.test(String(b.link || '')) ? String(b.link).slice(0, 400) : null,
      link_label: String(b.link_label || '').slice(0, 60) || null,
      pinned: !!b.pinned,
      created_by: by, created_at: now(),
    };
    data.public_announcements.push(a); save();
    return a;
  },
  all() {
    return data.public_announcements.slice().sort((a, b) => (b.pinned - a.pinned) || (b.id - a.id));
  },
  remove(id) { data.public_announcements = data.public_announcements.filter((x) => x.id !== Number(id)); save(); },
  update(id, b) {
    const a = data.public_announcements.find((x) => x.id === Number(id)); if (!a) return null;
    for (const k of ['title', 'body', 'link_label']) if (b[k] !== undefined) a[k] = String(b[k]).slice(0, 4000) || null;
    if (b.link !== undefined) a.link = /^https?:\/\//i.test(String(b.link || '')) ? String(b.link).slice(0, 400) : null;
    if (b.pinned !== undefined) a.pinned = !!b.pinned;
    if (b.kind !== undefined && ['cohort', 'hackathon', 'webinar', 'discount', 'info'].includes(b.kind)) a.kind = b.kind;
    save();
    return a;
  },
};

/* ============================== v20: Showcase Feed ============================== */
// Route-layer/image-processing concerns (multer, sharp, R2) live entirely in
// showcase.js and r2-upload.js - everything below only ever sees plain JS
// values (already-uploaded image metadata in, snake_case rows out), matching
// how every other collection in this file works.
const Showcase = {
  PAGE_SIZE: 20,

  postById(id) { return data.showcase_posts.find((p) => p.id === Number(id)) || null; },
  commentById(id) { return data.showcase_comments.find((c) => c.id === Number(id)) || null; },

  /** True if `viewer` is this post's own batch instructor or an admin - mirrors canManageBatch's admin/instructor split, scoped to the post's own batch (same authority Chat.remove uses). */
  isStaffFor(viewer, post) {
    if (!viewer) return false;
    if (viewer.role === 'admin') return true;
    if (viewer.role === 'instructor' && post.batch_id != null) return canManageBatch(viewer, Batches.byId(post.batch_id));
    return false;
  },

  /**
   * Constraint #8: posts tied to a level-gated quest are invisible (not just
   * UI-hidden) to anyone who hasn't passed that level - checked against the
   * viewer's OWN progress on that exact quest row (same-batch case) or, for
   * a PUBLIC/cross-batch viewer, any other batch's quest row for the same
   * track_key + level no (cross-batch equivalence - there is no existing
   * cross-batch "same level" concept in this codebase, so this is the
   * natural generalization of Quests.levelPassed's own per-batch check).
   * Staff always pass, same as every other gate in this feature.
   */
  passesLevelGate(viewer, post) {
    if (!post.quest_submission_id) return true;
    const sub = Quests.subById(post.quest_submission_id);
    if (!sub) return true; // submission gone - nothing left to gate
    const quest = Quests.byId(sub.quest_id);
    if (!quest) return true;
    if (viewer && (viewer.role === 'admin' || viewer.role === 'instructor')) return true;
    if (!viewer) return false;
    const t = Quests.trackDef(quest.track_key);
    const passMark = (t && t.pass_mark) || 60;
    if (Quests.levelPassed(viewer.id, quest, passMark)) return true;
    return data.quests.some((q2) => q2.id !== quest.id && q2.track_key === quest.track_key && q2.no === quest.no && Quests.levelPassed(viewer.id, q2, passMark));
  },

  /** Constraint #5: BATCH is the viewer's own cohort (enrolled in post.batch_id) or staff for that batch; PUBLIC is everyone; the author always sees their own. */
  passesVisibility(viewer, post) {
    if (post.visibility === 'PUBLIC') return true;
    if (!viewer) return false;
    if (viewer.id === post.author_user_id) return true;
    if (Showcase.isStaffFor(viewer, post)) return true;
    if (post.batch_id == null) return false; // BATCH with no batch attached - visible only to its author/staff, handled above
    return data.enrollments.some((e) => e.user_id === viewer.id && e.batch_id === post.batch_id);
  },

  /** What the feed ever returns: PUBLISHED only, both gates passed. Pending/removed posts never appear here regardless of visibility. */
  visibleInFeed(viewer, post) {
    return post.status === 'PUBLISHED' && Showcase.passesLevelGate(viewer, post) && Showcase.passesVisibility(viewer, post);
  },

  /** What GET /posts/:id allows: the feed rule, plus the author/staff can always see their own post regardless of status (pending review, or removed - so they know it was taken down). */
  canViewPost(viewer, post) {
    if (!viewer) return false;
    if (viewer.id === post.author_user_id || Showcase.isStaffFor(viewer, post)) return true;
    return Showcase.visibleInFeed(viewer, post);
  },

  hydratePost(post) {
    const author = Users.byId(post.author_user_id);
    const images = data.showcase_images.filter((i) => i.post_id === post.id).sort((a, b) => a.sort_order - b.sort_order)
      .map((i) => ({ id: i.id, r2_key: i.r2_key, thumb_key: i.thumb_key, width: i.width, height: i.height, sort_order: i.sort_order }));
    return {
      id: post.id, caption: post.caption, visibility: post.visibility, status: post.status,
      like_count: post.like_count, comment_count: post.comment_count,
      course_id: post.course_id, batch_id: post.batch_id, quest_submission_id: post.quest_submission_id,
      created_at: post.created_at, updated_at: post.updated_at,
      author: author ? { id: author.id, name: author.name, reg_no: author.reg_no, avatar: author.avatar, stage: stageFor(totalGemsForStudent(author.id)).key } : null,
      images,
    };
  },

  encodeCursor(post) { return Buffer.from(JSON.stringify([post.created_at, post.id])).toString('base64url'); },
  decodeCursor(s) {
    try {
      const [created_at, id] = JSON.parse(Buffer.from(String(s), 'base64url').toString('utf8'));
      return typeof created_at === 'string' && typeof id === 'number' ? { created_at, id } : null;
    } catch { return null; }
  },

  /**
   * Constraint #2: keyset pagination on (created_at, id), page size 20,
   * opaque cursor - never OFFSET. There is no live per-request SQL query
   * anywhere in this codebase (every read, everywhere, runs against the
   * in-memory `data` snapshot - see store.js's header on Postgres
   * persistence), so this is a sort+slice over that snapshot rather than a
   * WHERE/LIMIT query; the pagination contract (stable, no dupes/skips as
   * new posts land) is the same either way since it's still keyed on
   * (created_at, id), not a row count.
   */
  feed(viewer, cursorStr) {
    const cursor = cursorStr ? Showcase.decodeCursor(cursorStr) : null;
    const eligible = data.showcase_posts.filter((p) => Showcase.visibleInFeed(viewer, p))
      .sort((a, b) => (a.created_at !== b.created_at ? (a.created_at < b.created_at ? 1 : -1) : b.id - a.id));
    let start = 0;
    if (cursor) {
      start = eligible.findIndex((p) => p.created_at < cursor.created_at || (p.created_at === cursor.created_at && p.id < cursor.id));
      if (start === -1) start = eligible.length;
    }
    const page = eligible.slice(start, start + Showcase.PAGE_SIZE);
    const last = page[page.length - 1];
    const next_cursor = page.length === Showcase.PAGE_SIZE && last ? Showcase.encodeCursor(last) : null;
    return {
      posts: page.map((p) => ({
        ...Showcase.hydratePost(p),
        viewer_has_liked: !!(viewer && data.showcase_likes.some((l) => l.post_id === p.id && l.user_id === viewer.id)),
      })),
      next_cursor,
    };
  },

  /** Full post + published comments, for a viewer already cleared by canViewPost. */
  getPost(viewer, id) {
    const post = Showcase.postById(id);
    if (!post || !Showcase.canViewPost(viewer, post)) return null;
    const comments = data.showcase_comments.filter((c) => c.post_id === post.id && c.status === 'PUBLISHED')
      .sort((a, b) => (a.created_at !== b.created_at ? (a.created_at < b.created_at ? -1 : 1) : a.id - b.id))
      .map((c) => {
        const u = Users.byId(c.author_user_id);
        return { id: c.id, body: c.body, created_at: c.created_at, author: u ? { id: u.id, name: u.name, avatar: u.avatar } : null };
      });
    return {
      ...Showcase.hydratePost(post),
      comments,
      viewer_has_liked: !!(viewer && data.showcase_likes.some((l) => l.post_id === post.id && l.user_id === viewer.id)),
    };
  },

  /**
   * Constraint #7: gems for publishing, never for likes/comments - awarded
   * once (at creation for a trusted author, or at moderation approval for
   * a first-time one), capped once per quest per user. No GemEvents.create
   * call exists anywhere else in this feature.
   *
   * Dedup key is GemEvent.referenceType/referenceId ('showcase_publish' /
   * the quest id), not a note-text match - a real column pair, so a reworded
   * note can never break the cap. The in-memory .some() check below is what
   * actually protects the request path: gem_events' own
   * @@unique([userId, referenceType, referenceId]) is enforced at flush
   * time only (batched into the same Postgres transaction as everything
   * else changed since the last save() - see store.js's header and the
   * step 4 architecture note), not at the moment this function runs, so it
   * cannot by itself stop two concurrent requests from both getting past
   * this check before either one flushes. It's a backstop against bad data
   * at rest (a bug, a future direct-Postgres write path, a hand-run
   * script), not the concurrency guard - same division of responsibility as
   * showcase_likes/showcase_reports' unique constraints, and the same
   * reason it's safe here: Node's single-threaded, no-await-in-between
   * synchronous write is what actually prevents the double-award, exactly
   * like like()/unlike() above.
   */
  awardPublishGems(post) {
    if (!post.quest_submission_id || !SHOWCASE_PUBLISH_GEMS) return;
    const sub = Quests.subById(post.quest_submission_id);
    const quest = sub && Quests.byId(sub.quest_id);
    if (!quest) return;
    const referenceType = 'showcase_publish';
    const referenceId = String(quest.id);
    const already = data.gem_events.some((e) => e.user_id === post.author_user_id && e.reference_type === referenceType && e.reference_id === referenceId);
    if (already) return;
    GemEvents.create({
      user_id: post.author_user_id, batch_id: quest.batch_id, amount: SHOWCASE_PUBLISH_GEMS,
      source: referenceType, note: `Showcase publish: quest #${quest.id}`, reference_type: referenceType, reference_id: referenceId,
    });
  },

  /**
   * Synchronously reserves a showcase_posts id before any upload work
   * starts, so the caller can namespace R2 keys as showcase/{postId}/...
   * (constraint #6) before the post row exists. Must be called - and its
   * result passed back in as `reservedId` - before any `await`: nextId()
   * is only collision-free because it's a synchronous bump of an in-memory
   * counter with nothing else able to run in between on Node's single
   * thread. Reading data.seq.showcase_posts + 1 and calling nextId() later
   * (after an await for the image upload) would let a second concurrent
   * request's createPost() consume that same id first - this is that
   * fix, not a hypothetical. save() runs immediately so the reservation
   * survives a crash/restart between this call and the post actually being
   * created (an id that ends up unused is fine to skip forever, same as
   * a deleted row's id - it just must never be handed out twice).
   */
  reservePostId() { const id = nextId('showcase_posts'); save(); return id; },

  /**
   * `images` is already-uploaded metadata from r2-upload.js
   * ({r2Key, thumbKey, width, height, byteSize}), not files - see this
   * section's header comment. `reservedId` must come from reservePostId()
   * called before the images were uploaded (see that method's comment).
   * Returns {error} on any validation failure (matching this file's
   * convention everywhere else), or the created post.
   */
  createPost({ author, caption, visibility, batchId, questSubmissionId, images, reservedId }) {
    const cap = String(caption || '').slice(0, 2000).trim();
    if (!cap) return { error: 'Caption is required.' };
    if (!Array.isArray(images) || !images.length) return { error: 'At least one image is required.' };
    if (images.length > SHOWCASE_MAX_IMAGES) return { error: `A post can have at most ${SHOWCASE_MAX_IMAGES} images.` };
    if (!reservedId) return { error: 'Internal error: no reserved post id.' };

    let quest = null;
    if (questSubmissionId) {
      const sub = Quests.subById(questSubmissionId);
      if (!sub || sub.user_id !== author.id) return { error: 'That quest submission does not belong to you.' };
      quest = Quests.byId(sub.quest_id);
    }

    // A quest-linked post always uses the quest's own batch/course - never
    // trust the client for this once a quest submission is involved.
    let bid = null;
    if (quest) bid = quest.batch_id;
    else if (batchId && data.enrollments.some((e) => e.user_id === author.id && e.batch_id === Number(batchId))) bid = Number(batchId);
    const batch = bid ? Batches.byId(bid) : null;
    const cid = batch ? batch.course_id : null;

    const vis = visibility === 'PUBLIC' ? 'PUBLIC' : 'BATCH';
    // Constraint #9: trust is a live check over the author's CURRENT post
    // history, not a cached flag - "do they currently have at least one
    // still-published post" - deliberately NOT "have they ever had one
    // published." A takedown flips that post's status to REMOVED, which no
    // longer satisfies this check, so it revokes trust by construction: the
    // very next post this author creates re-evaluates from scratch and,
    // if that was their only clean post, goes back to PENDING_REVIEW. Fixed
    // 2026-07-27: originally also counted REMOVED as trust-establishing,
    // which inverted this - an account whose first post was taken down for
    // being inappropriate would have kept posting straight to PUBLISHED.
    const trusted = data.showcase_posts.some((p) => p.author_user_id === author.id && p.status === 'PUBLISHED');
    const status = trusted ? 'PUBLISHED' : 'PENDING_REVIEW';

    const nowStr = now();
    const post = {
      id: reservedId, author_user_id: author.id, caption: cap,
      quest_submission_id: quest ? Number(questSubmissionId) : null, course_id: cid, batch_id: bid,
      visibility: vis, status, like_count: 0, comment_count: 0,
      created_at: nowStr, updated_at: nowStr, removed_at: null, removed_by_user_id: null, removal_reason: null,
    };
    data.showcase_posts.push(post);
    images.forEach((img, i) => {
      data.showcase_images.push({
        id: nextId('showcase_images'), post_id: post.id, r2_key: img.r2Key, thumb_key: img.thumbKey,
        width: img.width, height: img.height, byte_size: img.byteSize, sort_order: i,
      });
    });
    save();
    if (status === 'PUBLISHED') Showcase.awardPublishGems(post);
    return post;
  },

  /** Constraint #1 (no unique-constraint-violation to catch): idempotent by construction, not by racing a DB constraint - store.js's writes are synchronous JS against one in-memory `data` object with no `await` in between the check and the push, so two requests can never interleave mid-function the way two pooled DB connections could. See this section's header and the report to the user for the full explanation. */
  like(postId, userId) {
    const post = Showcase.postById(postId);
    if (!post) return { error: 'Post not found.' };
    const uid = Number(userId);
    const exists = data.showcase_likes.some((l) => l.post_id === post.id && l.user_id === uid);
    if (!exists) {
      data.showcase_likes.push({ id: nextId('showcase_likes'), post_id: post.id, user_id: uid, created_at: now() });
      post.like_count = (post.like_count || 0) + 1; // same synchronous function, same save() - one flush, one transaction (constraint #3)
      save();
    }
    return post;
  },
  unlike(postId, userId) {
    const post = Showcase.postById(postId);
    if (!post) return { error: 'Post not found.' };
    const uid = Number(userId);
    const before = data.showcase_likes.length;
    data.showcase_likes = data.showcase_likes.filter((l) => !(l.post_id === post.id && l.user_id === uid));
    if (data.showcase_likes.length < before) {
      post.like_count = Math.max(0, (post.like_count || 0) - 1);
      save();
    }
    return post;
  },

  addComment(postId, author, body) {
    const post = Showcase.postById(postId);
    if (!post) return { error: 'Post not found.' };
    const text = String(body || '').slice(0, 1000).trim();
    if (!text) return { error: 'Comment cannot be empty.' };
    const c = {
      id: nextId('showcase_comments'), post_id: post.id, author_user_id: author.id, body: text,
      status: 'PUBLISHED', created_at: now(), removed_at: null, removed_by_user_id: null,
    };
    data.showcase_comments.push(c);
    post.comment_count = (post.comment_count || 0) + 1;
    save();
    return c;
  },
  /** Soft delete only (constraint #8) - no hard deletes on posts or comments anywhere in this feature. */
  removeComment(comment, actor) {
    comment.status = 'REMOVED';
    comment.removed_at = now();
    comment.removed_by_user_id = actor.id;
    const post = Showcase.postById(comment.post_id);
    if (post) post.comment_count = Math.max(0, (post.comment_count || 0) - 1);
    save();
    return comment;
  },

  /** Soft delete only - sets status/removed_at/removed_by_user_id/removal_reason, same shape Chat.remove's callers already reason about, just soft instead of hard (see showcase.js's DELETE /posts/:id and the moderation "remove" action, both of which call this). */
  removePost(post, actor, reason) {
    post.status = 'REMOVED';
    post.removed_at = now();
    post.removed_by_user_id = actor.id;
    post.removal_reason = reason ? String(reason).slice(0, 500) : null;
    save();
    return post;
  },

  report({ reporter, targetType, targetId, reason }) {
    const tt = targetType === 'COMMENT' ? 'COMMENT' : 'POST';
    const tid = Number(targetId);
    if (tt === 'POST' && !Showcase.postById(tid)) return { error: 'Post not found.' };
    if (tt === 'COMMENT' && !Showcase.commentById(tid)) return { error: 'Comment not found.' };
    // Idempotent, not an error - the unique constraint (target_type, target_id, reporter_user_id) means
    // one person reporting the same thing twice is a no-op (same "don't read-then-write races" note as
    // like()/unlike() applies here too, for the same single-threaded-synchronous reason).
    const already = data.showcase_reports.find((r) => r.target_type === tt && r.target_id === tid && r.reporter_user_id === reporter.id);
    if (already) return already;
    const r = {
      id: nextId('showcase_reports'), target_type: tt, target_id: tid, reporter_user_id: reporter.id,
      reason: String(reason || '').slice(0, 500).trim() || 'No reason given',
      status: 'OPEN', resolved_by_user_id: null, resolved_at: null, created_at: now(),
    };
    data.showcase_reports.push(r); save();
    return r;
  },

  hydrateReport(r) {
    const reporter = Users.byId(r.reporter_user_id);
    let target = null;
    if (r.target_type === 'POST') {
      const p = Showcase.postById(r.target_id);
      target = p ? Showcase.hydratePost(p) : null;
    } else {
      const c = Showcase.commentById(r.target_id);
      target = c ? { id: c.id, body: c.body, status: c.status, post_id: c.post_id, author: (Users.byId(c.author_user_id) || {}).name || null } : null;
    }
    return {
      id: r.id, target_type: r.target_type, target_id: r.target_id, reason: r.reason, status: r.status, created_at: r.created_at,
      reporter: reporter ? { id: reporter.id, name: reporter.name } : null,
      target,
    };
  },

  /**
   * Step 6 Part C: instructors see only their own batches' items, admins
   * see everything - enforced HERE, not in the route or the UI. Reuses
   * isStaffFor (already: admin always true; instructor true only if
   * canManageBatch() for that post's own batch) rather than a second
   * scoping rule, so this can never drift from the same authority DELETE
   * /posts/:id and DELETE /comments/:id already use.
   */
  moderationQueue(viewer) {
    const isAdmin = viewer && viewer.role === 'admin';
    const postVisibleToViewer = (post) => isAdmin || Showcase.isStaffFor(viewer, post);

    const pendingPosts = data.showcase_posts
      .filter((p) => p.status === 'PENDING_REVIEW' && postVisibleToViewer(p))
      .sort((a, b) => a.id - b.id).map(Showcase.hydratePost);

    const openReports = data.showcase_reports
      .filter((r) => {
        if (r.status !== 'OPEN') return false;
        if (isAdmin) return true;
        const post = r.target_type === 'POST'
          ? Showcase.postById(r.target_id)
          : (() => { const c = Showcase.commentById(r.target_id); return c ? Showcase.postById(c.post_id) : null; })();
        // A report whose post can no longer be resolved is not shown to a
        // non-admin - same "batch-less content falls back to admin-only"
        // convention isStaffFor itself uses.
        return post ? Showcase.isStaffFor(viewer, post) : false;
      })
      .sort((a, b) => a.id - b.id).map(Showcase.hydrateReport);

    return { pending_posts: pendingPosts, open_reports: openReports };
  },

  /**
   * `targetType` disambiguates what `:id` refers to - the brief's route
   * table gives one URL (`POST /moderation/:id/action`) for both pending
   * posts and open reports, which are two different collections, so the
   * caller (showcase.js) must say which one `id` is. Guessed shape, flagged
   * for review: body `{ target_type: 'post'|'report', action, reason? }`.
   */
  moderationAction({ actor, targetType, id, action, reason }) {
    if (targetType === 'post') {
      const post = Showcase.postById(id);
      if (!post) return { error: 'Post not found.' };
      if (action === 'approve') {
        if (post.status !== 'PENDING_REVIEW') return { error: 'Only a pending post can be approved.' };
        post.status = 'PUBLISHED'; post.updated_at = now(); save();
        Showcase.awardPublishGems(post);
        AuditLog.record({ actor_id: actor.id, action: 'showcase_post_approve', target_type: 'showcase_post', target_id: post.id });
        return post;
      }
      if (action === 'remove') {
        Showcase.removePost(post, actor, reason);
        AuditLog.record({ actor_id: actor.id, action: 'showcase_post_remove', target_type: 'showcase_post', target_id: post.id, detail: reason ? { reason } : null });
        return post;
      }
      return { error: 'Unsupported action for a post.' };
    }
    if (targetType === 'report') {
      const r = data.showcase_reports.find((x) => x.id === Number(id));
      if (!r) return { error: 'Report not found.' };
      if (action === 'dismiss') {
        r.status = 'DISMISSED'; r.resolved_by_user_id = actor.id; r.resolved_at = now(); save();
        AuditLog.record({ actor_id: actor.id, action: 'showcase_report_dismiss', target_type: 'showcase_report', target_id: r.id });
        return r;
      }
      if (action === 'remove') {
        if (r.target_type === 'POST') {
          const post = Showcase.postById(r.target_id);
          if (post) Showcase.removePost(post, actor, reason || 'Reported content removed.');
        } else {
          const c = Showcase.commentById(r.target_id);
          if (c) Showcase.removeComment(c, actor);
        }
        r.status = 'ACTIONED'; r.resolved_by_user_id = actor.id; r.resolved_at = now(); save();
        AuditLog.record({ actor_id: actor.id, action: 'showcase_report_action', target_type: 'showcase_report', target_id: r.id, detail: reason ? { reason } : null });
        return r;
      }
      return { error: 'Unsupported action for a report.' };
    }
    return { error: 'Unknown target type.' };
  },
};

load();

module.exports = {
  Users, Courses, Batches, Enrollments, Sessions, Lessons, Assignments, Submissions, Announcements, Admin, GemEvents, Challenges, Hackathons, AiReports, Quests, Chat, ChatReads, backupNow, loadOfficialCatalogue, officialCatalogue: ({ includeUnpublished = false } = {}) => OFFICIAL_CATALOGUE.filter((course) => includeUnpublished || course.published !== false), publicCatalogue, catalogueFee, learningPaths: () => LEARNING_PATHS, freeFamilies: () => FREE_FAMILIES, persist: save,
  coursesForUser, canManageBatch, canViewBatch, announcementRecipients, courseReport,
  gemsForStudentInBatch, totalGemsForStudent, gemTotalsByUser, studentLeaderboard, batchLeaderboard, courseLeaderboard,
  stageFor, gemLevel, gamifyFor, gemLedger, touchActivity, STAGES,
  Attendance, Quizzes, Certificates, Settings, TaskFiles, riskReport, fullStudentProfile, openUserProfile, ideEnabled, setIde,
  courseConcepts, finalProjectFor,
  Events, Leads, Suppressions, Analytics, OpenQuest, OpenAttempts, Registrations, PublicAnnouncements, Jobs, JobComments, Showcase, Feedback, SupportTickets,
  DiscountCategories, Challans, Expenses, CoordinatorQueries, StaffGroups, StaffRecords, Ambassadors,
  AmbassadorGemEvents, AmbassadorReports, Contracts, ONBOARDING_ROLES, CONTRACT_ROLES,
  Departments, DepartmentMembers, DepartmentTasks, DepartmentAnnouncements,
  Companies, AuditLog,
  seed, DB_PATH, allData: () => data, resolveOffering, resolvePublicOffering, UpcomingCourses,
  initFromPostgres, pendingPersist, flushHealth,
  isUsingPostgres: () => db.enabled(),
  // Exported for direct testing (see the Batch 2 test harness); not
  // normally called from outside this file - initFromPostgres() above
  // calls it at boot.
  loadFromPostgresNormalized,
  // Exported for direct testing, same reasoning - bounded fail-fast (v20
  // step 6 Part A) has no other way to exercise without a live Postgres
  // failure to trigger it organically.
  _flushFailFastInternals: {
    FAIL_FAST_THRESHOLD, RESTART_MARKER_FRESH_MS,
    restartMarkerPath, readRestartMarker, writeRestartMarker, clearRestartMarker, isSameEpisodeAsRecentRestart,
    buildFailedFlushDump, writeFailedFlushDump, sendFlushFailureAlert,
  },
};

if (require.main === module && process.argv.includes('--seed')) seed();
