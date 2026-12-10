'use strict';

/* EchoLens Open (v12.3)
 * The public face of the academy:
 *  - Home, Courses (full catalogue) and Announcements are open to everyone.
 *  - Quests are organised inside their course, exactly like the LMS portal:
 *    every level and task is listed; the first week is open on paid courses,
 *    everything is open on free courses, the rest shows locked.
 *  - Solving and submitting needs a free account (Google or email, with the
 *    email checked for a real domain and, when SMTP is on, a mailed code).
 *  - Submissions are graded instantly, pay out gems, and free courses issue
 *    an automatic verified certificate on completion.
 *  - Registration for paid courses is an in-site form that lands in the
 *    admin portal for follow-up.
 */

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function api(path, opts = {}) {
  const isForm = opts.body instanceof FormData;
  const res = await fetch(path, { credentials: 'same-origin', headers: isForm ? {} : { 'Content-Type': 'application/json' }, ...opts });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && ME && path !== '/api/auth/me') {
    // The session expired or was signed out in another tab: recover cleanly
    // instead of leaving the person stuck behind a locked modal.
    EL.drafts.flushAll();
    ME = null;
    window.MODAL_LOCK = false;
    const closeBtn = $('modalBox') && $('modalBox').querySelector('.close');
    if (closeBtn) closeBtn.style.display = '';
    closeModal();
    drawUserBox();
    gate('Your session expired - sign in again to continue where you left off.');
    const e = new Error(data.error || 'Please sign in to continue.'); e.status = 401; e.handled = true; throw e;
  }
  if (!res.ok) { const e = new Error(data.error || 'Something went wrong.'); e.status = res.status; throw e; }
  return data;
}
function toast(text, isErr) {
  const t = $('toast');
  t.textContent = text; t.className = 'toast show' + (isErr ? ' err' : '');
  clearTimeout(t._h); t._h = setTimeout(() => (t.className = 'toast'), 3200);
}
function openModal(title, bodyHTML) {
  window.MODAL_LOCK=false;$('modalBox').querySelector('.close').style.display='';
  $('modalTitle').textContent = title;
  $('modalBody').innerHTML = bodyHTML;
  modalMsg('');
  $('modal').classList.add('open'); EL.dialog.open($('modal'));
}
function closeModal(restoring = false) {
  if (window.MODAL_LOCK) return;
  $('modal').classList.remove('open'); EL.dialog.close();
  if (!restoring && history.state?.dialog) {
    if (history.state.dialogParent) history.back(); else clearDialogRoute();
  }
}
function modalMsg(text, ok) {
  const el = $('modalMsg'); el.setAttribute('role', 'alert');
  if (!text) { el.className = 'form-msg'; el.textContent = ''; return; }
  el.className = 'form-msg ' + (ok ? 'ok' : 'err'); el.textContent = text;
}
// Clicking outside a popup does NOT close it - forms stay open until the
// user closes them deliberately (the X button or Escape).
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

/* Difficulty names are unified on the open site: courses authored with
 * Basic / Core / Boss ladders display as Easy / Medium / Hard. */
const DIFF = (d) => ({ Basic: 'Easy', Core: 'Medium', Boss: 'Hard', Easy: 'Easy', Medium: 'Medium', Hard: 'Hard' }[d] || 'Easy');

/* ------------------------- card icons + stage data ------------------------- */
const ICONS = {
  chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="3" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="9" cy="13.5" r="1.3" fill="currentColor"/><circle cx="15" cy="13.5" r="1.3" fill="currentColor"/><path d="M12 8V4m-3 0h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  spark: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5 19 19M19 5l-2.5 2.5M7.5 16.5 5 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  gear: '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 3v2.4M12 18.6V21M21 12h-2.4M5.4 12H3M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7M18.4 18.4l-1.7-1.7M7.3 7.3 5.6 5.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9l4-6z" fill="currentColor" opacity=".92"/>',
  check: '<path d="m5 13 4 4L19 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  target: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.45.9 1.1.9 1.8v.3h5.2v-.3c0-.7.3-1.35.9-1.8A6 6 0 0 0 12 3z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/>',
  chev: '<path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  database: '<ellipse cx="12" cy="5.5" rx="7" ry="2.5" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M5 5.5V18c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5.5" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" stroke="currentColor" stroke-width="1.7" fill="none"/>',
  refresh: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M18 3v4h-4M6 21v-4h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  play: '<path d="M7 4.5v15l13-7.5-13-7.5z" fill="currentColor"/>',
  sparkle: '<path d="M12 3v3M12 18v3M4.5 12h3M16.5 12h3M6.5 6.5l2 2M15.5 15.5l2 2M17.5 6.5l-2 2M8.5 15.5l-2 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.7" fill="none"/>',
  clock: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 7v5l3.5 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
};
function pickIcon(title) {
  const t = (title || '').toLowerCase();
  if (/automation|n8n|make\.com|workflow/.test(t)) return 'gear';
  if (/prompt|chatgpt|generative|llm/.test(t)) return 'spark';
  if (/agent/.test(t)) return 'bot';
  if (/python|data|sql|analytics|power ?bi/.test(t)) return 'chart';
  if (/javascript|web|react|node|html|css|full-?stack/.test(t)) return 'code';
  return 'gem';
}
function tierBg(tier, isFree) {
  if (isFree) return 'linear-gradient(135deg,#0FBFA8,#0A9384)';       // free - teal
  if (tier === 'Specialist Track') return 'linear-gradient(135deg,#F59E0B,#EA580C)'; // specialist - amber/orange
  if (tier === 'Short Course') return 'linear-gradient(135deg,#2563EB,#0EA5E9)';     // short course - blue/sky
  return 'linear-gradient(135deg,#9333EA,#6D28D9)';                   // bootcamp - violet
}
const STAGE_FALLBACK = [{ key: 'spark', name: 'Spark', min: 0 }, { key: 'glow', name: 'Glow', min: 250 }, { key: 'beam', name: 'Beam', min: 700 }, { key: 'prism', name: 'Prism', min: 1400 }, { key: 'aurora', name: 'Aurora', min: 2400 }, { key: 'nova', name: 'Nova', min: 4000 }];

let ME = null;
let CATALOGUE = [];
let CAT_LINKS = null;
let FREE_FAMILIES = [];
let CUR = null;          // { track, levels, progress } for the open course
let CUR_PROBLEM = null;  // { level, pid, problem }
let CUR_VIDEO_LEVEL = null; // level.no when the dedicated Video subpoint (openSolveVideo) is open, else null
// Scroll offset within the course's quest list at the moment Solve was
// clicked, restored by backToCourse() so "Back" (after submitting) lands
// exactly where you were - not back at the top of the course.
let COURSE_SCROLL_Y = 0;
let SV_TERM = null;
// The exact code + language the terminal's current output came from. The
// output is sent to the grader as the program's REAL output, so it may only
// go with the submission when it was produced by the very code being
// submitted - otherwise a learner who fixed a bug and submitted without
// re-running had their correct code graded against the old run's errors.
let SV_LAST_RUN = null;
let EV_LAST_RUN = null;
function lastRunMatches(run, code, lang) { return !!run && run.code === code && run.lang === lang; }
let SV_FILES = [];
let CUR_EVENT = null;
// "Live Tech Courses" and "Free Certified Courses" are the same underlying
// tab (both call openTab('courses')) with different starting filters, so
// openTab() can't tell them apart from the tab name alone - this tracks
// which nav entry should read as active while showing that tab, kept in
// sync by navCourses(), the #free deep link, and openCourse() (landing on
// a free course, however you got there, should highlight the free nav item).
let COURSE_NAV_MODE = 'live';
function navCourses(mode, skipPush) {
  if (!skipPush) pushNav({ v: 'courses', mode });
  COURSE_NAV_MODE = mode;
  $('cSearch').value = ''; $('cTier').value = '';
  $('cFree').value = mode === 'free' ? 'free' : mode === 'paid' ? 'paid' : '';
  FREE_SELECTED_FAMILY = null;
  openTab('courses'); drawCourses();
}

/* Routes keep filters in shareable URLs and scroll/return context in history. */
let RESTORING_NAV = false;
let OPEN_COURSE_REQUEST = 0;
let NAV_REVISION = 0;
let OPEN_READY = false;
function openRoute(state) {
  if (state.v === 'ticket') return '#ticket=' + encodeURIComponent(state.ticket) + '&token=' + encodeURIComponent(state.token || '');
  if (state.v === 'events' && state.shiplens) {
    const params = new URLSearchParams();
    if (state.dialog) { params.set('dialog', state.dialog); if (state.code) params.set('code', state.code); }
    return '#shiplens' + (params.size ? '?' + params : '');
  }
  let route = state.v === 'courses' ? (['free','paid'].includes(state.mode) ? state.mode : 'courses') : state.v;
  if (['course','video','solve'].includes(state.v)) route = 'course/' + encodeURIComponent(state.key) + (state.v !== 'course' ? '/lesson/' + state.level : '') + (state.v === 'solve' ? '/practice/' + state.pid : '');
  const params = new URLSearchParams();
  if (state.v === 'courses' && state.filters) {
    for (const [key,value] of Object.entries(state.filters)) if (value || key === 'free') params.set(key, value || '');
  }
  if (state.dialog) { params.set('dialog', state.dialog); if (state.code) params.set('code', state.code); }
  return '#' + route + (params.size ? '?' + params : '');
}
function openState(hash = location.hash) {
  if (hash.startsWith('#ticket=')) {
    const params = new URLSearchParams(hash.slice(1));
    const ticket = params.get('ticket'), token = params.get('token');
    if (ticket && token) return { v: 'ticket', ticket, token };
  }
  const [route, query = ''] = hash.slice(1).split('?');
  const parts = route.split('/'), params = new URLSearchParams(query);
  let state;
  if (parts[0] === 'course' && parts[1]) {
    let key; try { key = decodeURIComponent(parts[1]); } catch { return null; }
    state = {v: parts[4] === 'practice' ? 'solve' : parts[2] === 'lesson' ? 'video' : 'course', key, level:Number(parts[3]), pid:Number(parts[5])};
  } else if (['courses','free','paid','quests'].includes(parts[0])) {
    state = {v:'courses', mode:['free','paid'].includes(parts[0]) ? parts[0] : 'live'};
    if (['search','tier','free','family'].some(k => params.has(k))) state.filters = {search:params.get('search') || '',tier:params.get('tier') || '',free:params.has('free') ? params.get('free') : (state.mode === 'live' ? '' : state.mode),family:params.get('family') || null};
  } else if (parts[0] === 'shiplens') state = {v:'events',shiplens:true};
  else if (['home','compare','events','profile','announcements','feedback'].includes(parts[0])) state = {v:parts[0] === 'compare' ? 'home' : parts[0]};
  else if (parts[0] === 'register' || parts[0].startsWith('register-')) state = {v:'courses',mode:'paid',dialog:'register',code:parts[0].slice(9)};
  else if (parts[0] === 'signup') state = {v:'courses',mode:'free',dialog:'signup'};
  else if (!route) state = {v:'home'};
  if (state && ['register','signup'].includes(params.get('dialog'))) { state.dialog = params.get('dialog'); state.code = params.get('code') || ''; }
  return state || null;
}
function saveOpenScroll() {
  if (history.state?.v && !RESTORING_NAV) history.replaceState({...history.state, scrollY:window.scrollY}, '', location.href);
}
function pushNav(state) {
  if (RESTORING_NAV || (history.state?.v && openRoute(history.state) === openRoute(state))) return;
  saveOpenScroll(); NAV_REVISION++;
  history.pushState({...state, from:history.state?.v ? openRoute(history.state) : null}, '', openRoute(state));
  updateOpenLoginLink();
}
function openLoginURL() {
  const state = {...(history.state?.v ? history.state : openState())}; delete state.dialog; delete state.code;
  return '/login?returnTo=' + encodeURIComponent(location.pathname + location.search + openRoute(state));
}
function updateOpenLoginLink() { document.querySelectorAll('[data-open-login]').forEach(a => { a.href = openLoginURL(); }); }
function pushDialog(dialog, code) {
  const state = {...(history.state?.v ? history.state : openState())};
  pushNav({...state, dialog, code:code || '', dialogParent:true});
}
function clearDialogRoute() {
  if (!history.state?.dialog) return;
  const state = {...history.state}; delete state.dialog; delete state.code; delete state.dialogParent;
  history.replaceState(state, '', openRoute(state)); updateOpenLoginLink();
}
async function ensureCourseLoaded(key) {
  if (CUR?.track?.key === key) { recordFreeCourseOpen(); return; }
  await openCourse(key, true);
}
const FREE_COURSE_OPEN_RECORDED = new Map();
function recordFreeCourseOpen(level = null, pid = null) {
  if (!CUR?.track?.free || !CUR.enrollment?.active || location.pathname.startsWith('/demo/')) return;
  const key = CUR.track.key, activityKey = key + ':' + level + ':' + pid, last = FREE_COURSE_OPEN_RECORDED.get(key);
  if (last?.activityKey === activityKey && Date.now() - last.at < 30 * 60 * 1000) return;
  FREE_COURSE_OPEN_RECORDED.set(key, { activityKey, at: Date.now() });
  api('/api/open/activity', { method: 'POST', body: JSON.stringify({ track_key: key, level, pid }) }).catch(() => { if (FREE_COURSE_OPEN_RECORDED.get(key)?.activityKey === activityKey) FREE_COURSE_OPEN_RECORDED.delete(key); });
}
async function restoreNav(state, revision = NAV_REVISION) {
  if (!state?.v) return;
  if (!window.MODAL_LOCK) closeModal(true);
  if (state.v === 'ticket') { openTab('feedback'); await openSupportTicket(state.ticket, state.token); return; }
  if (state.v === 'events') EV_TAB = state.shiplens ? 'hackathons' : 'all';
  if (['home','events','announcements','feedback'].includes(state.v)) openTab(state.v);
  if (state.v === 'events') { renderEvTabs(); drawEventList(); }
  else if (state.v === 'profile') openProfileTab();
  else if (state.v === 'courses') {
    navCourses(state.mode || 'live', true);
    if (state.filters) { $('cSearch').value=state.filters.search||''; $('cTier').value=state.filters.tier||''; $('cFree').value=state.filters.free||''; FREE_SELECTED_FAMILY=state.filters.family||null; }
    COURSE_LIMIT = state.limit || 12; drawCourses();
  } else if (['course','video','solve'].includes(state.v)) {
    await ensureCourseLoaded(state.key);
    if (revision !== NAV_REVISION || CUR?.track?.key !== state.key) return;
    if (state.v === 'course') { COURSE_NAV_MODE = CUR.track.free ? 'free' : 'paid'; openTab('course'); drawCourse(); }
    if (state.v === 'video') openSolveVideo(state.level, true);
    if (state.v === 'solve') openSolve(state.level, state.pid, true);
  }
  if (revision !== NAV_REVISION) return;
  window.scrollTo({top:state.scrollY || 0, behavior:'instant'});
  if (state.dialog === 'register') openRegister(state.code);
  if (state.dialog === 'signup') { if (!ME) gate(); else clearDialogRoute(); }
  if (!state.dialog && !window.MODAL_LOCK) {
    const heading = document.querySelector('#tab-' + (['video','solve'].includes(state.v) ? 'solve' : state.v) + ' h1');
    if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
  }
  updateOpenLoginLink();
}
async function restoreOpenHistory(state) {
  const revision = ++NAV_REVISION; OPEN_COURSE_REQUEST++; RESTORING_NAV = true;
  EL.drafts.flushAll();
  try { await restoreNav(state, revision); }
  catch (error) { if (revision === NAV_REVISION) { toast(EL.errorMessage(error), true); EL.error($('courseHead'),error,()=>restoreOpenHistory(state)); } }
  finally { if (revision === NAV_REVISION) RESTORING_NAV = false; }
}
function navigateOpen(state) { RESTORING_NAV = false; pushNav(state); return restoreOpenHistory(history.state || state); }
window.addEventListener('popstate', e => { if (OPEN_READY) restoreOpenHistory(e.state?.v ? e.state : openState()); });
window.addEventListener('pagehide', saveOpenScroll);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// Native hrefs also work when copied, opened in a new tab, or used without JS.
document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (!OPEN_READY || !link || link.hasAttribute('onclick') || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
  const state = openState(url.hash); if (!state) return;
  e.preventDefault(); navigateOpen(state);
});
function backToCatalogue() {
  const state = history.state?.catalogue || {v:'courses',mode:CUR?.track?.free ? 'free' : 'paid'};
  if (history.state?.from === openRoute(state)) history.back();
  else navigateOpen(state);
}

/* -------------------------------- boot -------------------------------- */
(async () => {
  if (!location.pathname.startsWith('/demo/') && ['', '#home', '#compare'].includes(location.hash)) {
    location.replace('/' + location.search); return;
  }
  try { ME = await api('/api/auth/me'); } catch { ME = null; }
  EL.drafts.setAccount(ME?.id || null);
  drawUserBox();
  // The age question comes first: until it is answered the account stays
  // hidden from every public surface, so it gates the profile prompt too.
  if (ME && !requireAgeDeclaration()) requireLearnerProfile();
  // Slots and reservations must be known before the catalogue draws, or a
  // coming-soon card offers a seat the learner already holds.
  await loadMyEnrollments();
  const catReady = loadCatalogue();
  loadAnnouncements();
  loadHomeStats();
  loadFeedbackTeaser();
  // v18: browsing is public. Events and hackathons are always LISTED (the
  // public endpoint when signed out); joining them is what needs an account.
  loadEvents();
  if (ME) loadCerts();
  await catReady;
  const initialState = history.state?.v && openRoute(history.state) === (location.hash || '#home') ? history.state : (openState() || {v:'home'});
  history.replaceState(initialState, '', openRoute(initialState));
  OPEN_READY = true;
  await restoreOpenHistory(initialState);
})();

function drawUserBox() {
  const profLink = $('profileNavLink'); if (profLink) profLink.style.display = ME ? '' : 'none'; // one login: portal accounts get their open-web profile too
  const box = $('userBox');
  const mk = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    kids.forEach(k => n.append(k)); return n; };
  const btn = (cls, label, onclick, extra = {}) => { const n = mk('button', { class: cls, type: 'button', ...extra }, label); n.addEventListener('click', onclick); return n; };
  if (ME) {
    const av = mk('span', { class: 'av-sm', style: 'width:30px;height:30px;margin-right:9px;cursor:pointer' });
    if (ME.avatar) av.append(mk('img', { src: ME.avatar, alt: '' })); else av.append((ME.name || '?').charAt(0).toUpperCase());
    av.addEventListener('click', () => openProfileTab());
    const nameEl = mk('span', { class: 's', style: 'color:var(--muted);margin-right:10px' }, ME.name || '');
    if (ME.reg_no) nameEl.append(' · ', mk('span', { class: 'mono' }, ME.reg_no));
    box.replaceChildren(av, nameEl, mk('a', { class: 'btn btn-teal btn-sm', href: '/home', style: 'margin-right:8px' }, 'My Account'), btn('btn btn-ghost btn-sm', 'Sign out', () => logout()));
  } else {
    box.replaceChildren(
      mk('a', { class: 'btn btn-ghost btn-sm', 'data-open-login': '', href: openLoginURL(), style: 'margin-right:8px', title: 'For enrolled students and staff' }, 'LMS Portal'),
      btn('btn btn-ghost btn-sm', 'Sign in free', () => gate(), { style: 'margin-right:8px', title: 'Free account - for the compiler, free courses, events and hackathons' }),
      btn('btn btn-primary btn-sm', 'Register for a course', () => openRegister(), { title: 'Join a paid course - no account needed to register' }));
  }
}
async function logout() { EL.drafts.flushAll(); EL.drafts.setAccount(null); try { await api('/api/auth/logout', { method: 'POST' }); } catch {} location.reload(); }

/* ------------------------------ sign-in gate ------------------------------
 * Browsing is public; solving, events and certificates need an account.
 * The gate is a modal, not a wall - Google (if configured), email signup
 * with domain + code verification, or the classic login page.
 */
function gateCardHtml(msg) {
  return `<div class="auth-gate-card" style="margin:30px auto">
    <h3 style="font-family:var(--font-display);margin-bottom:6px">Sign in to continue</h3>
    <p class="s" style="color:var(--muted);margin-bottom:16px">${esc(msg)}</p>
    <button class="btn btn-primary btn-block" onclick="gate()">Sign in or create a free account</button>
  </div>`;
}
function gate(afterMsg) {
  pushDialog('signup');
  // Three different doors, spelled out so nobody knocks on the wrong one:
  // free account (this modal), LMS Portal login (enrolled/staff), and
  // course registration (no account needed at all).
  openModal('Sign in to EchoLens - free', `
    <p class="s" style="color:var(--muted);margin-bottom:14px">${esc(afterMsg || 'A free account is only needed to USE things: the compiler, the free courses, and joining events or hackathons. Browsing courses, outlines and projects needs no account at all.')}</p>
    <button class="btn btn-primary btn-block" style="margin-bottom:10px" onclick="showSignup()">Create a free account with email</button>
    <a class="btn btn-ghost btn-block" href="${esc(openLoginURL())}">Already have an account? Sign in</a>
    <div style="border-top:1px solid var(--line);margin-top:14px;padding-top:12px;font-size:12.5px;color:var(--muted);text-align:left">
      <div style="margin-bottom:6px"><strong>Enrolled in a paid course, or staff?</strong> Use the same <a href="${esc(openLoginURL())}">sign-in page</a> with your LMS Portal account.</div>
      <div><strong>Just want to join a paid course?</strong> <a href="#" onclick="openRegister();return false">Register here</a> - no account needed; our Admissions Office emails you the fee challan.</div>
    </div>
    <div id="signupArea" style="margin-top:14px"></div>`);
}
function showSignup() {
  $('signupArea').innerHTML = `
    <form id="suForm" style="text-align:left;border-top:1px solid var(--line);padding-top:14px">
      <label class="field"><span>Full name</span><input name="name" required></label>
      <label class="field"><span>Email</span><input name="email" type="email" required placeholder="you@example.com"></label>
      <div id="codeRow" style="display:none">
        <label class="field"><span>Verification code (check your inbox)</span><input name="code" inputmode="numeric" maxlength="6" placeholder="6-digit code"></label>
      </div>
      <label class="field"><span>WhatsApp number (required)</span><input name="whatsapp" required placeholder="03XX-XXXXXXX" inputmode="tel"></label>
      <div class="form-grid">
        <label class="field"><span>City</span><input name="city" required maxlength="100" placeholder="Your city"></label>
        <label class="field"><span>University / institute</span><input name="university" required maxlength="150" placeholder="University, college or school"></label>
        <label class="field"><span>Degree / program</span><input name="degree" required maxlength="150" placeholder="e.g. BS Computer Science"></label>
        <label class="field"><span>Current study year</span><select name="study_year" required><option value="">Choose year</option><option value="1">1st year</option><option value="2">2nd year</option><option value="3">3rd year</option><option value="4">4th year</option><option value="5+">5th year or above</option><option value="graduated">Graduated</option><option value="other">Other</option></select></label>
      </div>
      <label class="field"><span>Learning or career goal (optional)</span><input name="goal" maxlength="300" placeholder="What would you like to achieve?"></label>
      <fieldset style="border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 4px">
        <legend class="s" style="padding:0 6px;color:var(--ink);font-weight:600">Your age <span style="color:var(--danger)">*</span></legend>
        <label class="field" style="margin-bottom:6px"><span><input name="age_declaration" type="radio" value="adult" style="width:auto" required> I am 18 or older</span></label>
        <label class="field" style="margin-bottom:0"><span><input name="age_declaration" type="radio" value="minor" style="width:auto" required> I am under 18 and have my parent or guardian&rsquo;s permission to enroll</span></label>
      </fieldset>
      <p class="hint">EchoLens is open to school and university learners. We record your answer with your account; we do not contact your parent or guardian to check it. Accounts declared under 18 are kept out of public profiles, the Talent Marketplace and recruiter contact.</p>
      <label class="field"><span><input name="marketing_opt_in" type="checkbox" style="width:auto"> Send optional course offers and webinar invitations</span></label><p class="hint">No password to choose - once your email is verified, we generate one and email it to you.</p>
      <button class="btn btn-primary btn-block" id="suBtn">Create account</button>
    </form>`;
  const f = $('suForm');
  f.querySelector('input[name="name"]').focus();
  let codeRequested = false;
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('suBtn'); btn.disabled = true; modalMsg('');
    try {
      // Step 1: verify the email really exists (MX check + mailed code when
      // the academy's SMTP is configured).
      if (!codeRequested) {
        const out = await api('/api/auth/email-code', { method: 'POST', body: JSON.stringify({ email: f.email.value.trim() }) });
        if (out.verification) {
          codeRequested = true;
          $('codeRow').style.display = '';
          f.code.required = true; f.code.focus();
          btn.textContent = 'Verify code and create account';
          modalMsg('We emailed a 6-digit code to ' + f.email.value.trim() + ' - enter it above.', true);
          btn.disabled = false;
          return;
        }
      }
      // Step 2: code (if any) checked server-side, account created with a
      // system-generated password mailed to the now-verified address.
      const out = await api('/api/auth/register-open', {
        method: 'POST',
        body: JSON.stringify({ name: f.name.value, email: f.email.value.trim(), whatsapp: f.whatsapp.value, city: f.city.value.trim(), university: f.university.value.trim(), degree: f.degree.value.trim(), study_year: f.study_year.value, goal: f.goal.value.trim(), marketing_opt_in: f.marketing_opt_in.checked, age_declaration: (f.querySelector('input[name="age_declaration"]:checked') || {}).value, code: f.code ? f.code.value.trim() : undefined }),
      });
      if (out.password) {
        // Two reasons the server hands back the password directly instead of
        // emailing it: no SMTP configured at all (dev), or mail is temporarily
        // down (out.mail_paused - see signupMailDown() in server.js). Same UI,
        // different wording so a real outage doesn't read like a bug.
        const note = out.mail_paused
          ? 'Account created. Email delivery is paused right now, so here is your password once - save it: '
          : 'Account created. SMTP is not configured, so here is your password once: ';
        modalMsg(note + out.password, true);
        setTimeout(() => location.assign('/career'), 6000);
      } else {
        modalMsg('Account created - we emailed your password to ' + f.email.value.trim() + '.', true);
        setTimeout(() => location.assign('/career'), 1800);
      }
    } catch (err) { modalMsg(err.message); btn.disabled = false; }
  });
}
function requireAgeDeclaration() {
  if (!ME || !ME.needs_age_declaration) return false;
  openModal('One question before you continue', `
    <form id="ageDeclForm">
      <p class="s" style="color:var(--muted);margin-bottom:12px">EchoLens is open to school and university learners. Tell us which applies to you. We record your answer with your account; we do not contact your parent or guardian to check it.</p>
      <fieldset style="border:1px solid var(--line);border-radius:12px;padding:6px 8px 8px;margin:0 0 12px">
        <legend class="s" style="padding:0 6px;color:var(--ink);font-weight:600">Your age</legend>
        <label class="choice-row"><input type="radio" name="age_declaration" value="adult" required><span>I am 18 or older</span></label>
        <label class="choice-row"><input type="radio" name="age_declaration" value="minor" required><span>I am under 18 and have my parent or guardian&rsquo;s permission to enroll</span></label>
      </fieldset>
      <p class="hint" style="margin-bottom:12px">Accounts declared under 18 are kept out of public profiles, the Talent Marketplace and recruiter contact.</p>
      <button class="btn btn-primary btn-block" id="ageDeclBtn">Save and continue</button>
    </form>`);
  window.MODAL_LOCK = true;
  $('modalBox').querySelector('.close').style.display = 'none';
  $('ageDeclForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('ageDeclBtn'); btn.disabled = true;
    const picked = e.target.querySelector('input[name="age_declaration"]:checked');
    try {
      await api('/api/me/age-declaration', { method: 'POST', body: JSON.stringify({ age_declaration: picked ? picked.value : '' }) });
      ME.needs_age_declaration = false;
      window.MODAL_LOCK = false;
      $('modalBox').querySelector('.close').style.display = '';
      closeModal();
    } catch (err) { modalMsg(err.message); btn.disabled = false; }
  });
  return true;
}
function requireLearnerProfile() {
  if (!['free', 'student'].includes(ME.role)) return; // learners only - staff never see this
  if (ME.learner_profile_complete) return;
  const p = ME.profile || {};
  openModal('Complete your learner profile', `
    <form id="learnerProfileForm">
      <p class="s" style="color:var(--muted);margin-bottom:12px">Complete these details once so course support, enrollment records and future learning opportunities match your profile.</p>
      <div class="form-grid"><label class="field"><span>Full name</span><input value="${esc(ME.name)}" readonly></label><label class="field"><span>Email</span><input value="${esc(ME.email || '')}" readonly></label></div>
      <div class="form-grid">
        <label class="field"><span>Contact / WhatsApp</span><input name="whatsapp" required value="${esc(p.phone || p.whatsapp || '')}" placeholder="03XX-XXXXXXX" inputmode="tel"></label>
        <label class="field"><span>City</span><input name="city" required maxlength="100" value="${esc(p.city || '')}"></label>
        <label class="field"><span>University / institute</span><input name="university" required maxlength="150" value="${esc(p.university || p.institute || '')}"></label>
        <label class="field"><span>Degree / program</span><input name="degree" required maxlength="150" value="${esc(p.degree || p.education || '')}"></label>
        <label class="field"><span>Current study year</span><select name="study_year" required><option value="">Choose year</option>${[['1','1st year'],['2','2nd year'],['3','3rd year'],['4','4th year'],['5+','5th year or above'],['graduated','Graduated'],['other','Other']].map(([v,l])=>`<option value="${v}"${p.study_year===v?' selected':''}>${l}</option>`).join('')}</select></label>
        <label class="field"><span>Learning or career goal (optional)</span><input name="goal" maxlength="300" value="${esc(p.goal || '')}"></label>
      </div>
      <label class="field"><span><input type="checkbox" name="marketing_opt_in" style="width:auto"${p.marketing_opt_in==='yes'?' checked':''}> Send me optional course offers and webinar invitations</span></label>
      <button class="btn btn-primary btn-block">Save and continue</button></form>`);
  window.MODAL_LOCK = true;
  $('modalBox').querySelector('.close').style.display = 'none';
  EL.deferForm($('learnerProfileForm'),ME.id,'Learner profile');
  $('learnerProfileForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const btn = f.querySelector('button'); btn.disabled = true;
    try {
      const out = await api('/api/me/learner-profile', { method: 'POST', body: JSON.stringify({ whatsapp:f.whatsapp.value.trim(), city:f.city.value.trim(), university:f.university.value.trim(), degree:f.degree.value.trim(), study_year:f.study_year.value, goal:f.goal.value.trim(), marketing_opt_in:f.marketing_opt_in.checked }) });
      ME.profile = out.profile; ME.learner_profile_complete = true;
      window.MODAL_LOCK = false;
      $('modalBox').querySelector('.close').style.display = '';
      closeModal(); toast('Profile complete - happy learning.');
    } catch (err) { modalMsg(err.message); btn.disabled = false; }
  });
}

/* -------------------------------- tabs -------------------------------- */
function openTab(tab) {
  if (tab === 'compare') tab = 'home';
  EL.drafts.flushAll();
  if (['home','courses','events','profile','announcements','feedback'].includes(tab)) OPEN_COURSE_REQUEST++;
  if (['home','events','profile','announcements','feedback'].includes(tab)) pushNav({v:tab});
  ['home', 'courses', 'course', 'solve', 'events', 'eventDetail', 'announcements', 'profile', 'feedback'].forEach((t) => {
    const el = $('tab-' + t); if (el) el.style.display = t === tab ? '' : 'none';
  });
  if (tab === 'feedback') loadFeedback();

  // 'courses'/'course'/'solve' all map to the same two nav links (Live Tech
  // Courses vs Free Certified Courses) - which of those two is "active"
  // depends on COURSE_NAV_MODE, not on the tab name, since both links open
  // the identical tab.
  const inCoursesFamily = ['courses', 'course', 'solve'].includes(tab);
  document.querySelectorAll('.open-nav .nlink[data-tab]').forEach((n) => {
    const active = inCoursesFamily
      // Paid courses are the same nav entry as the live/instructor-led list.
      ? n.dataset.tab === 'courses' && (n.dataset.catnav || 'paid') === (COURSE_NAV_MODE === 'live' ? 'paid' : COURSE_NAV_MODE)
      : n.dataset.tab === tab && (tab !== 'events' || Boolean(n.dataset.shiplensNav) === (EV_TAB === 'hackathons')) || (tab === 'eventDetail' && n.dataset.tab === 'events' && Boolean(n.dataset.shiplensNav) === (CUR_EVENT?.event?.series_kind === 'shiplens'));
    n.classList.toggle('active', active);
    if (active) n.setAttribute('aria-current','page'); else n.removeAttribute('aria-current');
  });
  if (tab !== 'eventDetail') stopEventCountdown();
  window.scrollTo({ top: 0 });
}
function backToCourse() {
  if (CUR) { pushNav({ v: 'course', key: CUR.track.key, catalogue:history.state?.catalogue }); openTab('course'); drawCourse(); }
  else { pushNav({ v: 'courses', mode: COURSE_NAV_MODE }); openTab('courses'); }
  window.scrollTo({ top: COURSE_SCROLL_Y || 0 });
}

/* ---------------------------- free vs paid ---------------------------- */
/* -------------------------------- home -------------------------------- */
async function loadHomeStats() {
  renderHomePreview();
  renderJourney();
  let courses = CATALOGUE.length || null;
  try {
    const d = await api('/api/public/info');
    courses = d.stats.courses || courses;
  } catch {}
  const items = [
    ['#7C3AED', 'chart', courses==null?'?':String(courses), 'Courses'],
    ['#10B981', 'code', '150+', 'Coding Quests'],
    ['#3B82F6', 'gear', 'Built-in', 'Browser Compiler'],
    ['#F59E0B', 'spark', 'Weekly', 'Hackathons'],
    ['#EC4899', 'bot', 'Certificates', 'With QR Verify'],
  ];
  const statsEl = $('homeStats'); if (!statsEl) return;
  statsEl.innerHTML = items.map(([bg, ic, n, l]) =>
    `<div class="si"><div class="si-ic" style="background:${bg}"><svg viewBox="0 0 24 24" fill="none">${ICONS[ic]}</svg></div><div><b>${n}</b><span>${esc(l)}</span></div></div>`
  ).join(''); // learner counts are deliberately not shown
}
function renderHomePreview() {
  // Real progress for signed-in members only - guests get the marketing
  // version of this card on the landing page, not a fake one here.
  const box = $('homePreview'); if (!box) return;
  const g = ME && ME.gamify;
  if (!g) { box.innerHTML = ''; return; }
  const stages = (g && g.stages) || STAGE_FALLBACK;
  const stageName = g.stage.name;
  const level = stages.findIndex((s) => s.name === stageName) + 1 || 1;
  const gems = g.gems;
  const pct = g.stage.progress;
  const nextLine = g.stage.next ? `${g.stage.to_next} gems to <strong style="color:var(--ink)">${esc(g.stage.next.name)}</strong>` : 'Highest stage reached';
  const streak = g.streak;
  box.innerHTML = `
    <div class="home2-preview">
      <div class="home2-gems-pill"><svg width="17" height="17" viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 12L2 9l4-6z" fill="#7C3AED"/></svg><b>${gems.toLocaleString()}</b><span class="s" style="color:var(--muted);font-size:11px">gems earned</span></div>
      <div class="home2-row">
        <div class="home2-pcard" style="flex:1.4">
          <div class="home2-label">Your progress</div>
          <div class="home2-big">Level ${level} &middot; ${esc(stageName)}</div>
          <div class="home2-sub">${nextLine}</div>
          <div class="home2-bar"><div style="width:${pct}%"></div></div>
        </div>
      </div>
      <div class="home2-row" style="margin-bottom:0">
        <div class="home2-pcard home2-streak">
          <div class="home2-flame"><svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M12 2c1 3-3 4-3 8a3 3 0 0 0 6 0c0-1-.5-2-.5-2 1.5 1 2.5 3 2.5 5a5 5 0 0 1-10 0c0-4 3-6 3-9 0-1-.3-1.7-.3-1.7S11 2 12 2z" fill="#fff"/></svg></div>
          <div><div class="home2-label" style="margin-bottom:1px">Weekly streak</div><div class="home2-big" style="font-size:17px">${streak} Days</div></div>
        </div>
        <div class="home2-pcard home2-quest">
          <div class="home2-label">Keep learning</div>
          <div class="s" style="font-size:12.5px;color:var(--muted);margin-bottom:8px">Pick up your next course</div>
          <button class="btn btn-primary btn-sm" style="width:100%;justify-content:center" onclick="openTab('courses')">Continue</button>
        </div>
      </div>
    </div>`;
}
function renderJourney() {
  const g = ME && ME.gamify;
  const stages = (g && g.stages) || STAGE_FALLBACK;
  const curKey = g ? g.stage.key : null;
  const idx = curKey ? stages.findIndex((s) => s.key === curKey) : -1;
  const jEl = $('homeJourney'); if (!jEl) return;
  jEl.innerHTML = stages.map((s, i) => {
    const cls = idx < 0 ? '' : i < idx ? ' done' : i === idx ? ' now' : '';
    return `<div class="step${cls}"><div class="dot"></div><div class="nm">${esc(s.name)}</div><div class="th">${s.min}+</div></div>`;
  }).join('');
}

/* ---------------------------- announcements ---------------------------- */
const ANN_KIND = { cohort: ['New cohort', 'quest'], hackathon: ['Hackathon', 'hackathon'], webinar: ['Webinar', 'webinar'], discount: ['Discount', 'competition'], info: ['Information', 'quest'] };
let ANNS = [];
async function loadAnnouncements() {
  try {
    const d = await api('/api/public/announcements');
    ANNS = d.announcements;
    const item = (a) => `
      <div class="card" style="margin-bottom:12px"><div class="card-body">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px">
          ${a.pinned ? '<span class="role-pill">Pinned</span>' : ''}
          <span class="kbadge ${(ANN_KIND[a.kind] || ANN_KIND.info)[1]}">${(ANN_KIND[a.kind] || ANN_KIND.info)[0]}</span>
          <span class="s" style="color:var(--muted-2)">${esc((a.created_at || '').slice(0, 10))}</span>
        </div>
        <div style="font-weight:700;color:var(--navy);font-size:15px">${esc(a.title)}</div>
        <p class="s" style="color:var(--muted);white-space:pre-line;margin-top:4px">${esc(a.body)}</p>
        ${a.link ? `<a class="btn btn-teal btn-sm" style="margin-top:10px" href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.link_label || 'More details')}</a>` : ''}
      </div></div>`;
    $('annList').innerHTML = ANNS.length ? ANNS.map(item).join('') : '<div class="empty">No announcements yet - check back soon.</div>';
    const upd = (a) => {
      const [label, kind] = ANN_KIND[a.kind] || ANN_KIND.info;
      return `<div class="upd-card" onclick="openTab('announcements')">
        <span class="upd-kind kbadge ${kind}">${esc(label)}</span>
        <div class="upd-title">${esc(a.title)}</div>
        <div class="upd-meta">${esc((a.created_at || '').slice(0, 10))}</div>
        <span class="upd-link">Read more &rarr;</span>
      </div>`;
    };
    const hu = $('homeUpdates'); if (hu) hu.innerHTML = ANNS.length ? ANNS.slice(0, 4).map(upd).join('') : '<div class="empty">No updates yet - check back soon.</div>';
  } catch {
    $('annList').innerHTML = '<div class="empty">Announcements are unavailable right now.</div>';
    const hu = $('homeUpdates'); if (hu) hu.innerHTML = '<div class="empty">Updates are unavailable right now.</div>';
  }
}

/* -------------------------------- feedback wall --------------------------------
 * Public, no sign-in needed either way: anyone can leave feedback, and the
 * wall itself (admin-approved entries only) is visible to anyone with the
 * link - including a plain /open#feedback link shared on LinkedIn. */
function starsHtml(n) {
  const r = Math.max(0, Math.min(5, Number(n) || 0));
  if (!r) return '';
  return `<div class="s" style="color:#F0A82A;letter-spacing:1px" aria-label="${r} out of 5">${'&#9733;'.repeat(r)}${'&#9734;'.repeat(5 - r)}</div>`;
}
// Small trust-building teaser on the Courses homepage: a rating summary
// linking through to the full feedback wall. Hidden until at least one
// approved review exists - never shows an empty state on the homepage.
async function loadFeedbackTeaser() {
  let list;
  try { list = (await api('/api/public/feedback')).feedback; } catch { return; }
  if (!list || !list.length) return;
  const rated = list.filter((f) => f.rating);
  const avg = rated.length ? (rated.reduce((s, f) => s + f.rating, 0) / rated.length) : null;
  const box = $('feedbackTeaser');
  box.innerHTML = `<a href="#feedback" onclick="openTab('feedback');return false" style="display:inline-flex;gap:10px;align-items:center;text-decoration:none;color:inherit">
    ${avg ? `<span style="color:#F0A82A;letter-spacing:1px">${'&#9733;'.repeat(Math.round(avg))}${'&#9734;'.repeat(5 - Math.round(avg))}</span><span class="s" style="font-weight:700;color:var(--ink)">${avg.toFixed(1)}</span>` : ''}
    <span class="s" style="color:var(--muted)">${list.length} review${list.length === 1 ? '' : 's'} from learners &middot; read what they say &rarr;</span>
  </a>`;
  box.style.display = '';
}
async function loadFeedback() {
  const box = $('feedbackList');
  loadMySupportTickets();
  try {
    const d = await api('/api/public/feedback');
    box.innerHTML = d.feedback.length ? d.feedback.map((f) => `
      <div class="card" style="margin-bottom:12px"><div class="card-body">
        ${starsHtml(f.rating)}
        <p class="s" style="color:var(--ink);white-space:pre-line;margin:6px 0">${esc(f.message)}</p>
        <div class="s" style="color:var(--muted-2)">${esc(f.name)} &middot; ${esc((f.created_at || '').slice(0, 10))}</div>
        ${f.reply ? `<div class="s" style="margin-top:10px;padding:9px 12px;background:var(--violet-soft);border-radius:9px;color:var(--ink)"><strong>EchoLens replied:</strong> ${esc(f.reply)}</div>` : ''}
      </div></div>`).join('') : '<div class="empty">No feedback yet - be the first to share yours.</div>';
  } catch {
    box.innerHTML = '<div class="empty">Feedback is unavailable right now.</div>';
  }
}
function openFeedbackForm() {
  openModal('Leave feedback', `
    <form id="fbForm">
      <label class="field"><span>Your name (optional)</span><input name="name" maxlength="80" placeholder="How should we credit you?"></label>
      <label class="field"><span>Email (optional, not shown publicly)</span><input name="email" type="email" placeholder="you@example.com"></label>
      <label class="field"><span>Rating (optional)</span>
        <select name="rating"><option value="">No rating</option><option value="5">&#9733;&#9733;&#9733;&#9733;&#9733; Excellent</option><option value="4">&#9733;&#9733;&#9733;&#9733; Good</option><option value="3">&#9733;&#9733;&#9733; Okay</option><option value="2">&#9733;&#9733; Poor</option><option value="1">&#9733; Very poor</option></select>
      </label>
      <label class="field"><span>Your feedback</span><textarea name="message" rows="4" required maxlength="1000" placeholder="What did you like, or what should we improve?"></textarea></label>
      <input type="text" name="company" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <p class="hint">Reviewed by our team before it appears publicly - usually within a day.</p>
      <button class="btn btn-primary btn-block" id="fbBtn">Submit feedback</button>
    </form>`);
  $('fbForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const btn = $('fbBtn'); btn.disabled = true;
    try {
      await api('/api/public/feedback', { method: 'POST', body: JSON.stringify({ name: f.name.value.trim(), email: f.email.value.trim(), rating: f.rating.value, message: f.message.value.trim(), company: f.company.value }) });
      modalMsg('Thanks - your feedback was submitted for review.', true);
      setTimeout(closeModal, 1600);
    } catch (err) { modalMsg(err.message); btn.disabled = false; }
  });
}

const supportStatusLabel = (status) => ({ open: 'Support reviewing', waiting_on_user: 'Waiting for your reply', resolved: 'Resolved' }[status] || status);
async function loadMySupportTickets() {
  const box = $('mySupportTickets');
  if (!box) return;
  if (!ME) { box.innerHTML = ''; return; }
  try {
    const data = await api('/api/support-tickets');
    const tickets = data.tickets || [];
    box.innerHTML = tickets.length ? `<div class="card" style="margin-bottom:18px"><div class="card-head"><h3>My support tickets</h3><span class="s" style="color:var(--muted)">Open a ticket to read updates or reply.</span></div><div class="card-body tight">${tickets.map((ticket) => `
      <button class="list-row" style="width:100%;text-align:left;background:transparent;border:0;border-bottom:1px solid var(--line);cursor:pointer" onclick="openSupportTicket('${esc(ticket.ticket_no)}')">
        <div class="grow"><div class="t">${esc(ticket.ticket_no)} &middot; ${esc(ticket.subject)}</div><div class="s" style="color:var(--muted)">${esc(supportStatusLabel(ticket.status))} &middot; Updated ${esc((ticket.updated_at || '').slice(0, 16).replace('T', ' '))}</div></div><span aria-hidden="true">&rarr;</span>
      </button>`).join('')}</div></div>` : '';
  } catch { box.innerHTML = ''; }
}
function supportThreadHtml(ticket) {
  const messages = (ticket.messages || []).map((item) => `<div style="margin:9px 0;padding:10px 12px;border-radius:10px;background:${item.author === 'admin' ? 'var(--violet-soft)' : 'var(--surface-2)'}">
    <div class="s" style="font-weight:700;color:var(--ink)">${item.author === 'admin' ? 'EchoLens Support' : 'You'}</div>
    <div class="s" style="white-space:pre-line;color:var(--muted);margin-top:3px">${esc(item.message)}</div>
    <div class="s" style="color:var(--muted-2);margin-top:4px">${esc((item.created_at || '').slice(0, 16).replace('T', ' '))}</div>
  </div>`).join('');
  return `<div class="s" style="color:var(--muted-2);margin-bottom:5px">${esc(ticket.ticket_no)} &middot; ${esc(supportStatusLabel(ticket.status))}</div>
    <h3 style="margin-bottom:8px">${esc(ticket.subject)}</h3>
    <div style="padding:10px 12px;border:1px solid var(--line);border-radius:10px"><div class="s" style="font-weight:700">Your original issue</div><div class="s" style="white-space:pre-line;color:var(--muted);margin-top:3px">${esc(ticket.message)}</div></div>
    ${messages || '<p class="s" style="color:var(--muted);margin:12px 0">Support has not added an update yet.</p>'}
    ${ticket.resolution ? `<div style="padding:11px 13px;border-radius:10px;background:var(--teal-soft);margin-top:10px"><strong>Resolution</strong><div class="s" style="white-space:pre-line;margin-top:4px">${esc(ticket.resolution)}</div></div>` : ''}`;
}
async function openSupportTicket(ticketNo, token = '') {
  try {
    const suffix = token ? `?token=${encodeURIComponent(token)}` : '';
    const data = await api(`/api/public/support-tickets/${encodeURIComponent(ticketNo)}${suffix}`);
    const ticket = data.ticket;
    openModal(`Support ticket ${ticket.ticket_no}`, `${supportThreadHtml(ticket)}
      ${ticket.status !== 'resolved' ? `<form id="supportReplyForm" style="margin-top:14px"><label class="field"><span>Your reply</span><textarea name="message" rows="4" minlength="5" maxlength="2000" required placeholder="Add the information our support team needs"></textarea></label><button class="btn btn-primary btn-block">Send reply</button></form>` : '<button class="btn btn-primary btn-block" style="margin-top:14px" onclick="closeModal()">Done</button>'}`);
    const form = $('supportReplyForm');
    if (form) form.addEventListener('submit', async (event) => {
      event.preventDefault(); const button = form.querySelector('button'); button.disabled = true; button.textContent = 'Sending...';
      try {
        const updated = await api(`/api/public/support-tickets/${encodeURIComponent(ticket.ticket_no)}/replies${suffix}`, { method: 'POST', body: JSON.stringify({ message: form.message.value.trim(), token }) });
        $('modalBody').innerHTML = `${supportThreadHtml(updated.ticket)}<div class="form-msg ok" role="status" style="display:block">Your reply was sent to EchoLens Support.</div><button class="btn btn-primary btn-block" style="margin-top:14px" onclick="closeModal();loadMySupportTickets()">Done</button>`;
      } catch (error) { modalMsg(error.message); button.disabled = false; button.textContent = 'Send reply'; }
    });
  } catch (error) { openModal('Support ticket', `<div class="form-msg err" style="display:block">${esc(error.message)}</div><button class="btn btn-ghost btn-block" style="margin-top:12px" onclick="closeModal()">Close</button>`); }
}

function openSupportTicketForm() {
  const knownName = ME?.name || '';
  const knownEmail = ME?.email || '';
  openModal('Submit a support ticket', `
    <p class="s" style="color:var(--muted);margin-bottom:14px">Describe the problem clearly. Your ticket is private and our team aims to resolve it within 24 to 48 hours.</p>
    <form id="supportTicketForm">
      <div class="form-grid">
        <label class="field"><span>Your name</span><input name="name" maxlength="80" value="${esc(knownName)}" required${knownName ? ' readonly' : ''}></label>
        <label class="field"><span>Email for updates</span><input name="email" type="email" maxlength="200" value="${esc(knownEmail)}" placeholder="you@example.com" required${knownEmail ? ' readonly' : ''}></label>
      </div>
      <label class="field"><span>Issue category</span><select name="category" required>
        <option value="compiler">Compiler or code editor</option><option value="course">Course or assignment</option><option value="account">Account or sign-in</option><option value="payment">Payment or enrollment</option><option value="certificate">Certificate</option><option value="event">Event or hackathon</option><option value="other">Other</option>
      </select></label>
      <label class="field"><span>Issue summary</span><input name="subject" minlength="5" maxlength="120" required placeholder="Briefly describe what went wrong"></label>
      <label class="field"><span>What happened?</span><textarea name="message" rows="6" minlength="10" maxlength="2000" required placeholder="Tell us what you expected, what happened instead, and any error message you saw."></textarea></label>
      <label class="field"><span>Page or feature (optional)</span><input name="context" maxlength="300" placeholder="For example: Compiler dark mode, Python editor"></label>
      <input type="text" name="company" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <button class="btn btn-primary btn-block" id="supportTicketBtn">Submit ticket</button>
    </form>`);
  $('supportTicketForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target, button = $('supportTicketBtn');
    button.disabled = true; button.textContent = 'Submitting...';
    try {
      const data = await api('/api/public/support-tickets', { method: 'POST', body: JSON.stringify({
        name: form.name.value.trim(), email: form.email.value.trim(), category: form.category.value,
        subject: form.subject.value.trim(), message: form.message.value.trim(), context: form.context.value.trim(), company: form.company.value,
      }) });
      if (!data.ticket) { modalMsg('Your request was received.', true); return; }
      modalMsg(data.message, true);
      $('modalBody').innerHTML = `<div class="card"><div class="card-body">
        <div class="s" style="color:var(--muted-2);font-weight:700;text-transform:uppercase;letter-spacing:.05em">Ticket number</div>
        <div style="font:700 24px var(--font-mono);color:var(--primary);margin:5px 0 10px">${esc(data.ticket.ticket_no)}</div>
        <p class="s" style="color:var(--muted)">${data.email_sent ? 'A confirmation email was sent to your inbox.' : 'Your ticket is saved. Email delivery is temporarily unavailable, so keep this ticket number for reference.'}</p>
        <p class="s" style="color:var(--muted);margin-top:6px">Expected response: within 24 to 48 hours.</p>
        <a class="btn btn-primary btn-block" style="margin-top:14px" href="${esc(data.ticket.reply_url)}">View ticket &amp; reply</a>
        <button class="btn btn-ghost btn-block" style="margin-top:7px" onclick="closeModal();loadMySupportTickets()">Done</button>
      </div></div>`;
    } catch (error) {
      modalMsg(error.message); button.disabled = false; button.textContent = 'Submit ticket';
    }
  });
}

/* --------------------- my enrolments, slots and reservations ---------------------
 * One fetch backs three things: the 2-course cap shown on the catalogue, the
 * "Seat reserved" state on a coming-soon course, and the My courses tab.
 */
let MY_COURSES = [], MY_WAITLIST = [], MY_SLOTS = { active: 0, limit: 2, can_enroll: true };
async function loadMyEnrollments() {
  if (!ME || !['free', 'student'].includes(ME.role)) { MY_COURSES = []; MY_WAITLIST = []; return; }
  try {
    const d = await api('/api/open/enrollments');
    MY_COURSES = d.courses || [];
    MY_WAITLIST = d.waitlist || [];
    MY_SLOTS = { active: d.active || 0, limit: d.limit || 2, can_enroll: d.can_enroll !== false };
  } catch { /* a stale slot count must never block the catalogue from drawing */ }
}
const isReserved = (key) => MY_WAITLIST.some((w) => w.track_key === key);
async function reserveSeat(key, btn) {
  if (!ME) { openTab('signin'); return; }
  if (btn) btn.disabled = true;
  try {
    await api('/api/open/waitlist', { method: 'POST', body: JSON.stringify({ track_key: key }) });
    await loadMyEnrollments();
    toast('Seat reserved. We will email you the day this course opens.', true);
    if (CUR && CUR.track) openCourse(CUR.track.key); else drawCourses();
  } catch (e) { toast(e.message); if (btn) btn.disabled = false; }
}
window.reserveSeat = reserveSeat;

/* ------------------------------- catalogue ------------------------------- */
async function loadCatalogue() {
  try {
    const d = await api('/api/public/catalogue');
    CATALOGUE = d.catalogue;
    CAT_LINKS = d.links;
    FREE_FAMILIES = d.free_families || [];
    const available = CATALOGUE.filter((course) => course.available !== false);
    const comingSoon = CATALOGUE.filter((course) => course.coming_soon);
    
    const upcomingOpen = CATALOGUE.filter((c) => c.upcoming && c.registration_open);
    const upcomingAll = CATALOGUE.filter((c) => c.upcoming);
    $('cohortLine').textContent = (upcomingAll.length ? upcomingAll.length + ' upcoming live course' + (upcomingAll.length === 1 ? '' : 's') + ' (' + upcomingOpen.length + ' open for registration) | ' : '') + available.filter(c=>c.price_pkr===0).length + ' free self-paced courses.' + (comingSoon.filter(c=>!c.upcoming).length ? ' ' + comingSoon.filter(c=>!c.upcoming).length + ' new certified courses are open for syllabus preview and coming soon.' : '');
    $('actionStrip').innerHTML = upcomingOpen.length ? `
      <button class="btn btn-primary" onclick="openRegister()">Register for an upcoming course</button>` : '';
    const p = (d.paths || [])[0];
    $('pathBox').innerHTML = p ? `
      <div class="card" style="margin-bottom:16px"><div class="card-body" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
        <div class="grow">
          <div class="t" style="font-weight:700;color:var(--navy)">${esc(p.title)}</div>
          <div class="s" style="color:var(--muted)">${esc(p.summary)}</div>
          <div class="s" style="margin-top:4px">${p.codes.map((c) => `<span class="prob-chip" style="cursor:default">${esc(c)}</span>`).join(' &rarr; ')}</div>
        </div>
        <div style="text-align:right">
          <div style="font-family:var(--font-display);font-size:22px;color:var(--teal-deep)">PKR ${p.bundle_pkr.toLocaleString()}</div>
          <div class="s" style="color:var(--muted)"><s>PKR ${p.full_pkr.toLocaleString()}</s> · Save PKR ${p.save_pkr.toLocaleString()} (${Math.round((p.save_pkr / p.full_pkr) * 100)}%)</div>
          <p class="s" style="margin-top:6px">${esc(p.availability_reason || "Bundle enrollment is not available yet. Choose an individual course.")}</p>
        </div>
      </div></div>` : '';
    drawCourses();
  } catch (e) { $('courseTable').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
const BADGE_LABEL = { free: 'FREE', new: 'NEW', coming_soon: 'COMING SOON', high_demand: 'HIGH DEMAND', flagship: 'FLAGSHIP' };
const BADGE_CLASS = { free: 'quest', new: 'webinar', coming_soon: 'webinar', high_demand: 'competition', flagship: 'hackathon' };
const COURSE_PILLS = [['all', 'All'], ['Upcoming Course', 'Upcoming live courses'], ['free', 'Free courses']];
function setCoursePill(kind) {
  if (kind === 'free') { $('cFree').value = 'free'; $('cTier').value = ''; }
  else if (kind === 'all') { $('cFree').value = ''; $('cTier').value = ''; }
  else { $('cTier').value = kind; $('cFree').value = ''; }
  FREE_SELECTED_FAMILY = null; // switching pills always starts the free-course language picker fresh
  drawCourses();
}
function syncCourseFilters() { renderCoursePills(); }
function renderCoursePills() {
  const tier = $('cTier').value, free = $('cFree').value;
  $('cPills').innerHTML = COURSE_PILLS.map(([k, label]) => {
    const active = k === 'all' ? (!tier && !free) : k === 'free' ? free === 'free' : tier === k;
    return `<button type="button" class="filt-pill${active ? ' active' : ''}" onclick="setCoursePill('${k}')">${esc(label)}</button>`;
  }).join('');
}
// Admin-created upcoming course: dates instead of week/hour totals, and a
// details view with the full syllabus rather than a quest track.
function fmtDayPk(d) { if (!d) return ''; const t = new Date(d + 'T00:00:00Z'); return isNaN(t) ? d : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }
function upcomingCardHtml(c) {
  const open = c.registration_open;
  return `
    <div class="oc-card" onclick="courseAction('${esc(c.code)}')">
      <div class="oc-top">
        <div class="oc-icon" style="background:${tierBg('Specialist Track', false)}"><svg viewBox="0 0 24 24" fill="none">${ICONS[pickIcon(c.title)]}</svg></div>
        <span class="oc-demand">${open ? 'REGISTRATION OPEN' : 'OPENS ' + esc(fmtDayPk(c.reg_opens)).toUpperCase()}</span>
      </div>
      <div>
        <div class="oc-tier">${esc(c.mode)} &middot; ${esc(c.level)}</div>
        <h4 class="oc-title">${esc(c.title)}</h4>
      </div>
      <div class="oc-meta"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>${esc(c.duration || '')}${c.duration && c.classes_start ? ' &middot; ' : ''}${c.classes_start ? 'Starts ' + esc(fmtDayPk(c.classes_start)) : ''}</div>
      ${open ? `<div class="oc-meta">Registration closes ${esc(fmtDayPk(c.reg_closes))}</div>` : ''}
      <div class="oc-foot">
        <div class="oc-price">PKR ${Number(c.price_pkr).toLocaleString()}</div>
        <button type="button" class="btn ${open ? 'btn-primary' : 'btn-ghost'} oc-btn" onclick="event.stopPropagation();courseAction('${esc(c.code)}')">View details</button>
      </div>
    </div>`;
}
function openUpcomingCourse(c) {
  const list = (items) => `<ul style="margin:4px 0 12px;padding-left:18px">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
  const fact = (k, v) => v ? `<div><div class="s" style="color:var(--muted)">${esc(k)}</div><b>${esc(v)}</b></div>` : '';
  const schedule = [c.class_days, c.class_time].filter(Boolean).join(', ');
  openModal(c.title, `
    ${c.summary ? `<p class="s" style="color:var(--muted);margin-bottom:12px">${esc(c.summary)}</p>` : ''}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px">
      ${fact('Fee', 'PKR ' + Number(c.price_pkr).toLocaleString())}${fact('Duration', c.duration)}${fact('Total hours', c.hours ? c.hours + ' hours' : '')}
      ${fact('Format', c.mode)}${fact('Level', c.level)}${fact('Instructor', c.instructor)}
      ${fact('Classes start', fmtDayPk(c.classes_start))}${fact('Classes end', fmtDayPk(c.classes_end))}${fact('Schedule', schedule)}
      ${fact('Registration opens', fmtDayPk(c.reg_opens))}${fact('Registration closes', fmtDayPk(c.reg_closes))}${fact('Seats', c.seats ? String(c.seats) : '')}
    </div>
    ${c.description ? `<h4>About this course</h4><p class="s" style="white-space:pre-line;margin-bottom:12px">${esc(c.description)}</p>` : ''}
    ${c.outcomes.length ? `<h4>What you will be able to do</h4>${list(c.outcomes)}` : ''}
    <h4>Prerequisites</h4>${c.prerequisites.length ? list(c.prerequisites) : '<p class="s" style="margin-bottom:12px">None - the course starts from the beginning.</p>'}
    ${c.syllabus.length ? `<h4>Syllabus</h4><ol style="margin:4px 0 12px;padding-left:20px">${c.syllabus.map((m) => `<li style="margin-bottom:6px"><b>${esc(m.title)}</b>${m.topics.length ? `<ul style="padding-left:18px;color:var(--muted)">${m.topics.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ol>` : ''}
    ${c.class_dates.length ? `<h4>Class dates</h4><ul style="margin:4px 0 12px;padding-left:18px">${c.class_dates.map((d, i) => `<li><b>${esc(fmtDayPk(d.date))}</b> - ${esc(d.title || 'Class ' + (i + 1))}</li>`).join('')}</ul>` : ''}
    ${c.registration_open
      ? `<button class="btn btn-primary btn-block" onclick="openRegister('${esc(c.code)}')">Register now</button>`
      : `<p class="s" style="color:var(--muted)">Registration opens on ${esc(fmtDayPk(c.reg_opens))}.</p>`}`);
}
window.openUpcomingCourse = openUpcomingCourse;
function courseCardHtml(c) {
  if (c.upcoming) return upcomingCardHtml(c);
  const isFree = c.price_pkr === 0;
  const comingSoon = c.available === false || c.coming_soon;
  const icon = pickIcon(c.title);
  const demand = comingSoon ? 'coming_soon' : (c.badges || []).find((b) => ['high_demand', 'flagship', 'new'].includes(b));
  return `
    <div class="oc-card${isFree ? ' teal' : ''}" onclick="courseAction('${esc(c.code)}')">
      <div class="oc-top">
        <div class="oc-icon" style="background:${tierBg(c.tier, isFree)}"><svg viewBox="0 0 24 24" fill="none">${ICONS[icon]}</svg></div>
        ${demand ? `<span class="oc-demand">${BADGE_LABEL[demand]}</span>` : ''}
      </div>
      <div>
        <div class="oc-tier">${c.level_no ? 'Level ' + c.level_no + ' &middot; ' + esc(c.level) : esc(c.tier)}</div>
        <h4 class="oc-title">${esc(c.title)}</h4>
      </div>
      ${c.level_no ? `<div class="oc-meta oc-first">${(c.recommended_first || []).length ? 'Take after: ' + c.recommended_first.map((r) => esc(r.title.replace(/^CS-\d+:\s*/, ''))).join(' + ') : 'No experience needed'}</div>` : ''}
      <div class="oc-meta"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>${c.weeks} Weeks &middot; ${c.hours} Hours</div>
      <div class="oc-foot">
        <div class="oc-price${isFree ? ' free' : ''}">${comingSoon ? 'Free certified course' : isFree ? 'Free course' : 'PKR ' + c.price_pkr.toLocaleString()}</div>
        <button type="button" class="btn ${comingSoon ? 'btn-ghost' : isFree ? 'btn-teal' : 'btn-primary'} oc-btn" onclick="event.stopPropagation();courseAction('${esc(c.code)}')">${comingSoon ? (c.track_key && isReserved(c.track_key) ? 'Seat reserved' : 'View &amp; reserve') : isFree ? 'Start now' : 'View course'}</button>
      </div>
    </div>`;
}
// Free courses are 5 languages, one square button each; picking a language
// reveals its exactly-2 courses (Fundamentals, then the combined Advanced
// course covering both a Basic and an Advanced tier - see
// tracks/curriculum-advanced-combined.js for how that merge works).
let FREE_SELECTED_FAMILY = null;
let COURSE_LIMIT=12, COURSE_FILTER_KEY='';
function selectFreeFamily(key) {
  const state = history.state?.v === 'courses' ? history.state : {v:'courses', mode:'free'};
  pushNav({...state, scrollY:0, filters:{...state.filters, free:'free', family:key}});
  FREE_SELECTED_FAMILY = key; drawCourses();
}
window.selectFreeFamily = selectFreeFamily;
const TECH_FAMILY = 'trending-tech';
// The free catalogue reads beginner to advanced (free-course-levels.js on the
// server sets each course's level and what to take first). A row of language
// chips narrows it to one language; every level section stays in order.
const FREE_LEVELS = [
  { no: 1, name: 'Beginner', blurb: 'Start here. No experience needed - learn a first language from the ground up.' },
  { no: 2, name: 'Intermediate', blurb: 'Go deeper in a language you know: memory, objects, async and professional patterns.' },
  { no: 3, name: 'Advanced', blurb: 'Professional tracks: full-stack, AI, cloud, backend and database engineering.' },
];
function freeFamilyChipsHtml(list) {
  const present = FREE_FAMILIES.filter((f) => list.some((c) => c.family === f.key));
  if (present.length < 2) return '';
  const chip = (key, label) => `<button type="button" class="filt-pill${(FREE_SELECTED_FAMILY || null) === key ? ' active' : ''}" onclick="selectFreeFamily(${key ? `'${key}'` : 'null'})">${esc(label)}</button>`;
  return `<div class="free-level-chips">${chip(null, 'All languages')}${present.map((f) => chip(f.key, f.key === TECH_FAMILY ? 'Professional tracks' : f.name)).join('')}</div>`;
}
function drawFreeFamilies(list) {
  const shown = FREE_SELECTED_FAMILY ? list.filter((c) => c.family === FREE_SELECTED_FAMILY) : list;
  const order = (a, b) => (FREE_FAMILIES.findIndex((f) => f.key === a.family) - FREE_FAMILIES.findIndex((f) => f.key === b.family)) || ((a.family_order || 0) - (b.family_order || 0));
  const sections = FREE_LEVELS.map((lv) => {
    const items = shown.filter((c) => c.level_no === lv.no).sort(order);
    if (!items.length) return '';
    return `
    <section class="free-level">
      <div class="free-level-head">
        <span class="free-level-no">Level ${lv.no}</span>
        <div><h4>${esc(lv.name)}</h4><p class="s" style="color:var(--muted)">${esc(lv.blurb)}</p></div>
      </div>
      <div class="oc-grid">${items.map(courseCardHtml).join('')}</div>
    </section>`;
  }).join('');
  const unlevelled = shown.filter((c) => !c.level_no);
  return freeFamilyChipsHtml(list) + sections
    + (unlevelled.length ? `<div class="oc-grid" style="margin-top:20px">${unlevelled.map(courseCardHtml).join('')}</div>` : '');
}
function drawCourses() {
  if (!CATALOGUE.length) return;
  renderCoursePills();
  const tier = $('cTier').value, mode = $('cFree').value, q = $('cSearch').value.trim().toLowerCase();
  const filterKey=[tier,mode,q].join(':');
  if (filterKey !== COURSE_FILTER_KEY) { if (!RESTORING_NAV) COURSE_LIMIT=12; COURSE_FILTER_KEY=filterKey; }
  if (OPEN_READY && !RESTORING_NAV && history.state?.v === 'courses' && !history.state.dialog) {
    const state = {...history.state, mode:COURSE_NAV_MODE, filters:{search:q,tier,free:mode,family:FREE_SELECTED_FAMILY}, limit:COURSE_LIMIT};
    history.replaceState(state, '', openRoute(state)); updateOpenLoginLink();
  }
  const list = CATALOGUE.filter((c) =>
    (!tier || c.tier === tier) &&
    (!mode || (mode === 'free' ? c.price_pkr === 0 : c.price_pkr > 0)) &&
    (!q || c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || (c.summary || '').toLowerCase().includes(q)));
  if (!list.length) { $('courseTable').innerHTML = `<div class="empty">${mode === 'paid' || tier === 'Upcoming Course' ? 'No live courses are open for registration right now. New courses are announced here - check back soon, or explore the free courses.' : 'No courses match those filters.'}</div>`; return; }
  // Free courses read as 5 language ladders (Beginner/Intermediate/Advanced
  // sub-courses per language) rather than a flat grid, whenever every
  // filtered result is free - i.e. the "Free courses" pill, or a search
  // that happens to only match free courses.
  const allFree = list.every((c) => c.price_pkr === 0);
  $('courseTable').innerHTML = allFree
    ? drawFreeFamilies(list)
    : `<div class="oc-grid">${list.slice(0,COURSE_LIMIT).map(courseCardHtml).join('')}</div><p class="hint">Showing ${Math.min(COURSE_LIMIT,list.length)} of ${list.length} courses</p>${list.length>COURSE_LIMIT?'<button class="btn btn-ghost" onclick="COURSE_LIMIT+=12;drawCourses()">Show more courses</button>':''}
       <p class="hint" style="margin-top:14px">Pay via bank transfer per your fee challan, then share the receipt to confirm your seat.</p>`;
}
function openCourseByCode(code) { const c = CATALOGUE.find((x) => x.code === code); if (c && c.track_key) openCourse(c.track_key); }
window.openCourseByCode = openCourseByCode;
function courseAction(code) {
  const c = CATALOGUE.find((x) => x.code === code);
  if (!c) return;
  if (c.upcoming) { openUpcomingCourse(c); return; }
  // Every course opens its full detail page (price, outline, key concepts,
  // final project, and its quests - first week open, the rest locked). Paid
  // courses carry a "Register to unlock" call to action inside that page.
  if (c.track_key) { openCourse(c.track_key); return; }
  if (c.price_pkr > 0) openRegister(c.code, c.title); // fallback: course without a quest track
}

/* ------------------- in-site registration form (item 6) ------------------- */
// Scanning an ambassador's QR code lands here with ?amb=<4-digit code>; carry
// it into the registration form pre-filled (and locked, since it came from a
// trusted link rather than being typed).
const AMBASSADOR_REF_CODE = (() => {
  const v = new URLSearchParams(location.search).get('amb');
  return v && /^\d{4}$/.test(v) ? v : null;
})();
function openRegister(code, title) {
  if (code === 'PATH') { toast('Bundle enrollment is not available yet. Choose an individual course.', true); return; }
  const openCourses = CATALOGUE.filter((c) => c.upcoming && c.registration_open);
  if (!openCourses.length) { toast('No course is open for registration right now. Check back soon.', true); return; }
  pushDialog('register', code);
  const options = openCourses.map((c) =>
    `<option value="${esc(c.code)}|${esc(c.title)}"${c.code === code ? ' selected' : ''}>${esc(c.code)} - ${esc(c.title)} (PKR ${c.price_pkr.toLocaleString()})</option>`).join('');
  openModal('Register for a course', `
    <p class="s" style="color:var(--muted);margin-bottom:12px">Share your details and our Admissions Office will email you the fee challan with payment details and next steps. Admissions will confirm the next available cohort and your payment deadline.</p>
    <form id="regInterest">
      <input name="company" style="display:none" tabindex="-1" autocomplete="off">
      <label class="field"><span>Full name</span><input name="name" required value="${ME ? esc(ME.name) : ''}"></label>
      <div class="form-grid">
        <label class="field" style="grid-column:span 2"><span>Email</span><input name="email" type="email" required value="${ME && ME.email ? esc(ME.email) : ''}"></label>
        <label class="field"><span>WhatsApp</span><input name="whatsapp" required placeholder="03XX-XXXXXXX" inputmode="tel" value="${ME && ME.profile && ME.profile.phone ? esc(ME.profile.phone) : ''}"></label>
      </div>
      <label class="field"><span>Course you want to enrol in</span><select name="course">${code === 'PATH' ? `<option value="PATH|${esc(title)}" selected>${esc(title)} (bundle - PKR 43,500)</option>` : ''}${options}</select></label>
      <label class="field"><span>Ambassador code (optional) - a valid 4-digit code gets you a discount</span><input name="ambassador_code" maxlength="4" inputmode="numeric" pattern="[0-9]{4}" placeholder="e.g. 4821" value="${esc(AMBASSADOR_REF_CODE || '')}"${AMBASSADOR_REF_CODE ? ' readonly' : ''}></label>
      <button class="btn btn-primary btn-block">Submit registration</button>
    </form>`);
  const registrationForm = $('regInterest');
  EL.deferForm(registrationForm, ME?.id || 'visitor', 'Register for a course');
  if (window.attachAmbassadorCheck) attachAmbassadorCheck(registrationForm.ambassador_code);
  if (code) { const selected = Array.from(registrationForm.course.options).find(o=>o.value.split('|')[0]===code); if (selected) registrationForm.course.value=selected.value; }
  $('regInterest').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const btn = f.querySelector('button'); btn.disabled = true; modalMsg('');
    const [course_code, course_title] = f.course.value.split('|');
    try {
      const out = await api('/api/public/register-interest', {
        method: 'POST',
        body: JSON.stringify({ name: f.name.value, email: f.email.value.trim(), whatsapp: f.whatsapp.value, course_code, course_title, ambassador_code: f.ambassador_code.value.trim(), company: f.company.value, request_key: f.dataset.requestKey || (f.dataset.requestKey = crypto.randomUUID()) }),
      });
      try { sessionStorage.removeItem('el:onboarding:' + (ME?.id || 'visitor') + ':regInterest'); } catch {}
      clearDialogRoute();
      openModal(out.existing ? 'Registration already saved' : 'Registration received', `
        <p>Your registration for <strong>${esc(course_title)}</strong> is saved. Reference: <strong>${esc(out.reference || '')}</strong>.</p>
        <p>Check your receipt for the challan, email status and next step. A saved registration does not mean an email has reached your inbox.</p>
        <a class="btn btn-primary btn-block" href="${esc(out.receipt_url || '/registration-status')}">${out.receipt_url ? 'Open my private receipt' : 'Recover my receipt'}</a>
        <button class="btn btn-ghost btn-block" style="margin-top:14px" onclick="closeModal()">Done</button>`);
    } catch (err) { modalMsg(err.message); btn.disabled = false; }
  });
}

/* -------------------- course detail with quest locks -------------------- */
async function openCourse(key, skipPush) {
  EL.drafts.flushAll();
  if (!skipPush) {
    RESTORING_NAV = false;
    const catalogue = history.state?.v === 'courses' ? {...history.state, scrollY:window.scrollY} : history.state?.catalogue;
    pushNav({v:'course', key, catalogue});
  }
  const request = ++OPEN_COURSE_REQUEST;
  openTab('course');
  $('courseHead').innerHTML = '<div class="empty">Loading course&hellip;</div>';
  $('courseLevels').innerHTML = '';
  let d;
  try { d = await api('/api/public/tracks/' + encodeURIComponent(key)); }
  catch (error) { if (request === OPEN_COURSE_REQUEST) EL.error($('courseHead'),error,()=>openCourse(key,true)); return; }
  let progress = null;
  if (d.track.available !== false && ME && ['free', 'student'].includes(ME.role)) { try { progress = (await api('/api/open/progress?track=' + encodeURIComponent(key))).progress; } catch {} }
  if (request !== OPEN_COURSE_REQUEST) return;
  CUR = { ...d, progress };
  recordFreeCourseOpen();
  // Whichever nav link you actually arrived through, a free course should
  // read as "Free Certified Courses" and a paid one as "Live Tech Courses" -
  // re-sync now that we know d.track.free (openTab('course') above ran
  // before this was known).
  COURSE_NAV_MODE = d.track.free ? 'free' : 'paid';
  openTab('course');
  drawCourse();
  // A learner who finished while away from the page is congratulated the next
  // time they open the course, not silently left to spot a changed badge.
  maybeCelebrate();
}
// How each course takes work: shown on the course page and drives the solve workspace.
const MODE_LABEL = {
  code: 'Code submissions in the built-in compiler',
  'code-ai': 'Built-in compiler with an AI copilot beside it - code, get help, submit',
  file: 'File submissions (PDF, Word, PNG, JPEG)',
  doc: 'Report submissions - Word or PDF only',
  prompt: 'AI Prompt Lab - write and run prompts like a compiler, submit the workbook directly',
  'excel-ai': 'Workbook submissions (.xlsx / .csv) with an AI copilot linked to your sheet',
  multi: 'PDF or image submissions - multiple files per quest',
  evidence: 'Project evidence - links, notes and supporting files reviewed by staff',
  mixed: 'Lecture quizzes checked instantly, compiler coding tasks and a staff-reviewed capstone',
};
// A track can mix assessment types; the problem's own mode wins.
function problemMode(p) { return (p && p.submission && p.submission.mode) || CUR.track.submission_mode; }
function courseOutlineHtml(t) {
  const isBootcamp = (t.course_code || '').startsWith('BC');
  const unit = isBootcamp ? 'Class' : 'Lecture';
  const rows = CUR.levels.map((l) => `
    <li class="outline-row">
      <span class="outline-num">${unit[0]}${l.no}</span>
      <span><strong style="color:var(--ink)">${esc(l.title)}</strong>${l.topic && l.topic.length < 90 ? ` <span style="color:var(--muted)">- ${esc(l.topic)}</span>` : ''}</span>
    </li>`).join('');
  const concepts = (t.key_concepts || []).map((k) => `<span style="display:inline-block;font-size:12px;font-weight:600;color:var(--primary);border:1px solid var(--line);border-radius:999px;padding:4px 11px;margin:3px 4px 0 0">${esc(k)}</span>`).join('');
  const clos = (t.clos || []).map((c, i) => `
    <li style="display:flex;gap:10px;padding:6px 0;font-size:13.5px;line-height:1.5">
      <span class="mono" style="color:var(--primary);font-weight:700;white-space:nowrap">CLO ${i + 1}</span>
      <span>${esc(c.replace(/^CLO\s*\d+:\s*/i, ''))}</span>
    </li>`).join('');
  // The end project itself now lives in the Project Milestone sidebar card
  // (see drawCourse()) next to the Learning Path ring, not down here.
  return `
    ${concepts ? `<div class="card" style="margin-bottom:16px"><div class="card-body">
      <h3 style="margin-bottom:6px">What you will learn</h3>${concepts}
    </div></div>` : ''}
    ${clos ? `<div class="card" style="margin-bottom:16px"><div class="card-body">
      <h3 style="margin-bottom:4px">Course learning outcomes</h3>
      <p class="s" style="color:var(--muted);margin-bottom:4px">By the end of this course, you will be able to:</p>
      <ul style="list-style:none;padding:0;margin:0">${clos}</ul>
    </div></div>` : ''}
    <div class="card" style="margin-bottom:16px"><div class="card-body">
      <h3 style="margin-bottom:4px">Course outline</h3>
      <p class="s" style="color:var(--muted);margin-bottom:8px">One line per ${unit.toLowerCase()} - every ${unit.toLowerCase()} ends in hands-on quests you clear below.</p>
      <ul class="outline-list">${rows}</ul>
    </div></div>`;
}
// The 5 free fundamentals tracks' `topic` field packs a short explanation paragraph and an
// example code snippet into one string (explanation, blank line, then code
// starting with #include/import/etc.) - too long for the one-line "Week X
// · topic" summary above, so it gets its own block here instead, split on
// the first blank line. Older tracks' short one-line topics stay in that
// summary (see the length check above) and this block renders nothing for
// them.
// Pulls the 11-char YouTube video id out of a watch/share/embed url. Returns
// null for anything else (e.g. the search-query links some `videos[]`
// entries use below) so those safely fall back to an external link instead
// of an embed pointed at nothing.
function youtubeEmbedId(url) {
  const m = String(url || '').match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}
// Real videos play INLINE on the page itself (youtube-nocookie.com embed,
// lazy-loaded) instead of sending the learner off to YouTube - this is the
// primary viewing path whenever we have a real video id. A small "Open on
// YouTube" link stays underneath for anyone who wants fullscreen/theater
// mode or to watch on another device.
// maxWidth defaults to a compact 640px for the description column it's
// normally embedded in; the dedicated full-width video view (openSolveVideo)
// passes a much larger cap since that page has nothing else competing for
// space.
function videoEmbedHtml(url, label, maxWidth, inlineOnly) {
  const id = youtubeEmbedId(url);
  if (!id) return '';
  const w = maxWidth || 640;
  let start=0;try{const u=new URL(url);start=Math.max(0,parseInt(u.searchParams.get('start')||u.searchParams.get('t')||'0',10)||0);}catch{}
  const startParam=start?'?start='+start:'';
  return `<div class="video-embed" style="position:relative;width:100%;max-width:${w}px;aspect-ratio:16/9;height:auto;margin-top:10px;border-radius:12px;overflow:hidden;background:#000">
      <iframe src="https://www.youtube-nocookie.com/embed/${id}${startParam}" title="${esc(label || 'Topic video')}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
    </div>${inlineOnly ? '' : `
    <a href="${esc(url)}" target="_blank" rel="noopener" class="s" style="display:inline-block;margin-top:6px;color:var(--muted)">Open on YouTube &rarr;</a>`}`;
}
// A level can carry either the older single `video_url`, or the newer
// `videos[]` array (multiple real YouTube links, one button each) - see
// tracks/curriculum-advanced-combined.js. Each url there is a YouTube
// search-query link built from the exact channel + exact title (never a
// guessed video id, which could silently point at the wrong video) - those
// aren't embeddable (no video id in a search-query url), so they keep the
// external-link fallback below; a real watch-url embeds inline instead.
// `large` (used by the dedicated Video subpoint page) renders at a much
// bigger max-width than the compact default used inline in the quest view.
function videoLinksHtml(l, large) {
  if(l.resource_url)return `<p class="hint">${esc(l.resource_note||'Read the lesson guide.')}</p><a class="btn btn-primary" href="${esc(l.resource_url)}" target="_blank" rel="noopener">Read lesson guide</a>`;
  const maxWidth = large ? 960 : 640;
  if (Array.isArray(l.videos) && l.videos.length) {
    return l.videos.map((v) => {
      const embed = videoEmbedHtml(v.url, v.title, maxWidth, CUR?.track?.inline_video_only && !CUR?.staff_preview);
      if (embed) return `<p class="s" style="margin-top:16px"><strong>${v.optional ? 'Optional companion: ' : ''}${esc(v.title || l.title)}</strong>${v.channel ? ' &mdash; ' + esc(v.channel) : ''}${v.length ? ' (' + esc(v.length) + ')' : ''}</p>` + embed;
      return `<a href="${esc(v.url)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm" style="margin-top:10px;margin-right:8px;display:inline-flex;gap:6px;align-items:center">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>${esc(v.channel)} - ${esc(v.title)}${v.length ? ` (${esc(v.length)})` : ''}</a>`;
    }).join('');
  }
  const embed = videoEmbedHtml(l.video_url, l.video_title || l.title, maxWidth, CUR?.track?.inline_video_only && !CUR?.staff_preview);
  if (embed) return embed;
  return l.video_url ? `<a href="${esc(l.video_url)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm" style="margin-top:10px;display:inline-flex;gap:6px;align-items:center">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>Watch topic video</a>` : '';
}
function lessonStudyGuideHtml(l) {
  if (!l.video_title && !l.video_outline && !l.analogy && !l.covered) return '';
  return `<div class="slv-block" style="margin-top:16px">
    <div class="slv-block-head">Lesson guide${l.video_runtime ? ` &middot; ${esc(l.video_runtime)} target` : ''}</div>
    ${l.video_title ? `<p class="s"><strong>Video:</strong> ${esc(l.video_title)}</p>` : ''}
    ${l.analogy ? `<p class="s" style="margin-top:8px"><strong>Analogy:</strong> ${esc(l.analogy)}</p>` : ''}
    ${l.covered ? `<p class="s" style="margin-top:8px"><strong>Covered:</strong> ${esc(l.covered)}</p>` : ''}
    ${l.video_outline ? `<p class="s" style="margin-top:8px"><strong>Outline:</strong> ${esc(l.video_outline)}</p>` : ''}
  </div>`;
}
function levelHasVideo(l) { return !!(l && (l.resource_url || l.video_url || (Array.isArray(l.videos) && l.videos.length))); }
function topicDetailHtml(l) {
  const hasVideo = l.video_url || (Array.isArray(l.videos) && l.videos.length);
  if ((!l.topic || l.topic.length < 90) && !hasVideo) return '';
  const parts = (l.topic || '').split('\n\n');
  const explanation = parts[0] || '';
  const code = parts.slice(1).join('\n\n');
  return `
    <div class="card-body tight" style="border-top:1px solid var(--line)">
      ${explanation ? `<p class="s" style="line-height:1.6;margin-bottom:${code ? '10px' : '0'}">${esc(explanation)}</p>` : ''}
      ${code ? `<pre style="background:#0B1530;color:#E7ECF3;border-radius:10px;padding:12px 14px;overflow-x:auto;font:12.5px/1.55 var(--font-mono);white-space:pre"><code>${esc(code)}</code></pre>` : ''}
      ${videoLinksHtml(l)}
    </div>`;
}
// Per-module accordion of classes/levels (topic notes, video link, Solve/
// compiler buttons, grading state) - used by drawCourse()'s classesHtmlFor
// closure for both the free curriculum overview and the paid quest-grid, so
// what happens *inside* a module is always identical between the two.
function renderModuleLessons(mod, t, curLevel, unitLabel) {
  return mod.levels.map((l, li) => {
    const isCurrent = curLevel && l.no === curLevel.no;
    const rowsHtml = (l.problems || []).map((p) => {
      const sub = CUR.progress && CUR.progress.submissions[`${l.no}:${p.pid}`];
      const graded = sub && sub.score != null;
      return `<div class="problem-row${l.locked ? ' locked' : ''}">
        ${graded ? '<span class="check">&#10003;</span>' : ''}
        <div class="grow">
          <div class="t" style="font-size:13.5px">${esc(p.title)}
            <span class="lc-diff ${DIFF(p.difficulty)}">${DIFF(p.difficulty)}</span>
            <span class="s" style="color:var(--muted);font-weight:500">${p.grading_mode === 'staff' ? p.points + ' marks' : p.points + ' gems'}</span></div>
          ${sub ? `<div class="s" style="margin-top:3px">
            ${graded
              ? `<span class="grade-chip ok">Graded ${sub.score}% &middot; ${Math.round((sub.score / 100) * p.points)} gems</span>`
              : '<span class="grade-chip wait">Submitted - being graded</span>'}</div>` : ''}
        </div>
        ${l.locked
          ? `<button class="btn btn-ghost btn-sm" onclick="openRegister('${esc(t.course_code || '')}', '${esc(t.title)}')">Unlock</button>`
          : `<button class="lc-btn-solve" onclick="openSolve(${l.no}, ${p.pid})">${sub ? 'Reopen' : 'Solve'}</button>`}
      </div>`;
    }).join('');
    return `<details class="class-block"${isCurrent ? ' open' : ''}>
      <summary>
        <svg class="chev" width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span class="class-title">${unitLabel} ${li + 1} &middot; ${esc(l.title)}</span>
        ${l.locked ? '<span class="pay-badge na">Locked</span>' : '<span class="pay-badge confirmed">Open</span>'}
      </summary>
      <div class="class-body">${topicDetailHtml(l)}${rowsHtml}</div>
    </details>`;
  }).join('');
}
// v26: clicking a module on the curriculum overview no longer opens an
// intermediate "lessons in this module" page - it jumps straight into that
// module's first lesson (its Video subpoint if it has one, else straight to
// the quest), the same solve workspace shown in the screenshot the request
// was made from. That workspace's own "Course Content" sidebar already
// lists every module and lesson, so a separate flat module-only page was
// redundant - removed rather than kept as a second, competing nav surface.
function openModuleEntry(mi) {
  if (!CUR || !CUR.modules || !CUR.modules[mi]) return;
  const first = CUR.modules[mi].levels[0];
  if (!first || first.locked) return;
  if (levelHasVideo(first)) openSolveVideo(first.no);
  else if ((first.problems || [])[0]) openSolve(first.no, first.problems[0].pid);
}
// "Continue learning" CTA: resumes at the learner's actual current level
// (curLevel - first not-yet-passed, unlocked level), not just module 1.
function continueLearning() {
  const l = CUR && CUR.curLevel;
  if (!l) return;
  if (levelHasVideo(l)) openSolveVideo(l.no);
  else if ((l.problems || [])[0]) openSolve(l.no, l.problems[0].pid);
}
const ENROLLING_TRACKS = new Set();
async function enrollFreeCourse(button) {
  if (!CUR?.track.free) return;
  if (CUR.track.available === false) {
    toast('This course is open for syllabus preview. Enrollment starts when its lecture videos are ready.', true);
    return;
  }
  if (!ME) { gate('Sign in with your existing learner account to enroll. Portal students and free-account learners can both join.'); return; }
  if (!['free', 'student'].includes(ME.role)) { toast('Enrollment is available to learner accounts only.', true); return; }
  const key = CUR.track.key;
  if (ENROLLING_TRACKS.has(key)) return;
  ENROLLING_TRACKS.add(key);
  if (button) { button.disabled = true; button.textContent = 'Enrolling…'; }
  try {
    await api('/api/open/enrollments', { method: 'POST', body: JSON.stringify({ track_key: key }) });
    if (CUR?.track.key !== key) return;
    await loadMyEnrollments();
    // Re-fetch instead of patching CUR in place: the seat is unconfirmed for an
    // hour, so the track now comes back with every level locked and a pending
    // banner. Dropping the learner into continueLearning() here - as this used
    // to - would open a course that is shut.
    await openCourse(key, true);
    toast('Seat held. Your enrollment is confirmed in about an hour, and we will email you when the course opens.', true);
  } catch (e) { if (!e.handled) toast(EL.errorMessage(e), true); }
  finally { ENROLLING_TRACKS.delete(key); if (button?.isConnected) { button.disabled = false; button.textContent = 'Enroll for free'; } }
}
function drawCourse() {
  const t = CUR.track, prog = CUR.progress;
  const comingSoon = t.available === false;
  const cat = CATALOGUE.find((c) => c.code === t.course_code);
  const heroIcon = pickIcon(t.title);
  const heroBg = tierBg(cat ? cat.tier : 'Bootcamp', !!t.free);
  // Split out from hero-main so the free-course split view (freeCurriculumHtml)
  // can place it up in the curriculum header instead, where there's spare
  // width, rather than stacking it into the left card and forcing that
  // card to scroll internally.
  const heroStatsHtml = `
    <div class="hero-stat">
      <span class="hs-label">${t.free ? 'Price' : 'Course fee'}</span>
      <span class="hs-val${t.free ? ' teal' : ''}">${t.free || !(cat && cat.price_pkr) ? 'Free' : 'PKR ' + cat.price_pkr.toLocaleString()}</span>
    </div>
    ${cat ? `<div class="hero-stat"><span class="hs-label">Duration</span><span class="hs-val">${cat.weeks}w &middot; ${cat.hours}h</span></div>` : ''}
    <div class="hero-stat"><span class="hs-label">Access</span><span class="hs-val">${comingSoon ? 'Syllabus preview' : t.free ? 'All levels' : 'First quest free'}</span></div>
    <div class="hero-stat"><span class="hs-label">Certificate</span><span class="hs-val">${comingSoon ? 'Available at launch' : t.free ? 'Automatic' : 'Included'}</span></div>
    ${!t.free && cat ? `<button class="btn btn-primary hero-cta" onclick="openRegister('${esc(cat.code)}', '${esc(cat.title)}')">Register &amp; unlock - PKR ${cat.price_pkr.toLocaleString()}</button>` : ''}`;
  const heroCardHtml = `
    <div class="hero-card"><div class="course-hero${t.free ? ' no-visual' : ''}">
      <div class="hero-main">
        <div class="hero-badges">
          ${t.free ? '<span class="kbadge quest">FREE COURSE</span>' : ''}
          ${comingSoon ? '<span class="kbadge webinar">COMING SOON</span>' : ''}
          <span class="mono s hero-code">${esc(t.course_code || '')}</span>
          <span class="s hero-sub">Pass mark ${t.pass_mark || 60}% &middot; ${MODE_LABEL[t.submission_mode] || MODE_LABEL.file} &middot; Track each attempt and its feedback</span>
        </div>
        <h1 class="hero-title">${esc(t.title)}</h1>
        <p class="hero-desc">${esc(t.description || '')}</p>
        ${t.outcome ? `<p class="hero-outcome"><strong>Outcome:</strong> ${esc(t.outcome)}</p>` : ''}
        ${t.free ? '' : `<div class="hero-stats">${heroStatsHtml}</div>`}
        ${prog ? `
          <div class="oq-prog hero-prog"><div style="width:${Math.round((prog.graded / Math.max(1, prog.total)) * 100)}%"></div></div>
          <div class="s hero-prog-note" style="color:${prog.passed ? 'var(--ok)' : 'var(--muted)'}">
            ${prog.graded}/${prog.total} assignments graded &middot; ${prog.gems} gems earned${prog.assignment_average != null ? ' &middot; Assignment average ' + prog.assignment_average + '%' : prog.avg != null ? ' &middot; Average ' + prog.avg + '%' : ''}${prog.weighted_score != null ? ' &middot; Final score ' + prog.weighted_score + '%' : ''}
            ${prog.passed ? ' &middot; <strong>Course passed - your certificate is issued.</strong>' : (t.free ? ' &middot; Pass every required assessment at ' + (t.pass_mark || 60) + '% or its stated threshold for the automatic certificate.' : '')}
          </div>` : (comingSoon ? '<div class="s hero-signin-note">Enrollment and submissions will open when the course launches.</div>' : ME ? '' : `<div class="s hero-signin-note">Sign in free to submit, earn gems${t.free ? ' and the certificate' : ''}.</div>`)}
      </div>
      ${t.free ? '' : `<div class="hero-visual" style="background:${heroBg}">
        <div class="hero-visual-glow"></div>
        <svg class="hero-visual-icon" viewBox="0 0 24 24" fill="none">${ICONS[heroIcon]}</svg>
      </div>`}
    </div></div>`;
  $('courseHead').innerHTML = `
    <nav class="crumb">
      <a href="${esc(openRoute(history.state?.catalogue || {v:'courses',mode:COURSE_NAV_MODE}))}" onclick="backToCatalogue();return false">${COURSE_NAV_MODE === 'free' ? 'Free Certified Courses' : 'Live Tech Courses'}</a>
      <svg class="crumb-sep" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span class="crumb-cur">${esc(t.title)}</span>
    </nav>
    ${t.free ? '' : heroCardHtml}`;
  // Levels group into "Modules" by week - same structure as the LMS
  // Portal's Quest tab (dashboard.js renderQuestTab), so a paid enrolled
  // student and a free/open learner see one consistent product.
  const modules = [];
  const modByWeek = new Map();
  CUR.levels.forEach((l) => {
    const moduleKey = l.module_no != null ? `module:${l.module_no}` : `week:${l.week != null ? l.week : l.no}`;
    if (!modByWeek.has(moduleKey)) { const m = { no:l.module_no||modules.length+1, week: l.week != null ? l.week : l.no, title:l.module_title||null, levels: [] }; modByWeek.set(moduleKey, m); modules.push(m); }
    modByWeek.get(moduleKey).levels.push(l);
  });
  const levelDone = (l) => !!(CUR.progress && (l.problems || []).every((p) => {
    const s = CUR.progress.submissions[`${l.no}:${p.pid}`];
    return s && s.score != null && s.score >= (p.pass_mark ?? t.pass_mark ?? 60);
  }));
  const curLevel = CUR.levels.find((l) => !l.locked && !levelDone(l)) || CUR.levels[CUR.levels.length - 1];
  const totalWeeks = Math.max(...CUR.levels.map((l) => l.week || 1), 1);
  const curWeek = curLevel ? (curLevel.week || 1) : totalWeeks;
  const trackPct = prog ? (t.capstone ? Math.round((prog.required_passed + (prog.capstone?.passed ? 1 : 0)) / Math.max(1, prog.required_total + 1) * 100) : (t.total_points ? Math.min(100, Math.round((prog.gems / t.total_points) * 100)) : 0)) : 0;
  const RING_C = 326.7; // 2*pi*52

  const pathCard = prog ? `
    <div class="path-card">
      <div class="path-eyebrow">My Learning Path</div>
      <div class="path-title">${esc(t.title)}</div>
      <div class="ring-wrap">
        <svg viewBox="0 0 120 120">
          <defs><linearGradient id="pathGemGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0FBFA8"/><stop offset="55%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#7C6CF5"/>
          </linearGradient></defs>
          <circle class="ring-track" cx="60" cy="60" r="52"></circle>
          <circle class="ring-fill" cx="60" cy="60" r="52" stroke-dasharray="${RING_C}" stroke-dashoffset="${(RING_C * (1 - trackPct / 100)).toFixed(1)}"></circle>
        </svg>
        <div class="ring-label"><strong>${trackPct}%</strong><span>track progress</span></div>
      </div>
      <div class="path-stats">
        <div><strong>${prog.graded}/${prog.total}</strong><span>Tasks graded</span></div>
        <div><strong>Wk ${curWeek}</strong><span>of ${totalWeeks}</span></div>
        <div><strong>${prog.gems}</strong><span>Gems earned</span></div>
      </div>
    </div>` : '';

  const outline = `
    <nav class="module-outline">
      <div class="outline-eyebrow">Course outline</div>
      ${modules.map((mod, i) => {
        const allDone = mod.levels.every((l) => !l.locked && levelDone(l));
        const isCurMod = curLevel && mod.levels.some((l) => l.no === curLevel.no);
        return `<button type="button" class="outline-item${isCurMod ? ' active' : ''}" onclick="document.getElementById('qmod${i}').scrollIntoView({behavior:'smooth',block:'start'})">
          <span class="dot${allDone ? ' done' : ''}${isCurMod ? ' active' : ''}"></span>Module ${i + 1}${mod.title ? ' &middot; ' + esc(mod.title) : ' &middot; Week ' + mod.week}</button>`;
      }).join('')}
    </nav>`;

  const unitLabel = 'Lesson';
  // Per-module accordion of classes/levels - shared by the free-course
  // curriculum list and the paid quest-grid below, so what happens *inside*
  // a module (topic notes, Solve/compiler buttons, grading state) is always
  // identical between the two page layouts.
  const classesHtmlFor = (mod) => renderModuleLessons(mod, t, curLevel, unitLabel);
  // v25: the free-course overview no longer expands a module's lessons
  // inline (that squeezed a 5-module course into one cramped, internally-
  // scrolling card) - openModule() needs the same modules/curLevel/unitLabel
  // to render that module's own full page later, so they're stashed on CUR
  // here rather than only living in this function's local closure.
  CUR.modules = modules; CUR.curLevel = curLevel; CUR.unitLabel = unitLabel;

  if (t.free) {
    $('courseLevels').innerHTML = freeCurriculumHtml(t, heroCardHtml, heroStatsHtml, modules, prog, curLevel, levelDone);
    return;
  }

  const modulesHtml = modules.map((mod, mi) => `<section class="module-panel" id="qmod${mi}">
      <div class="module-panel-head"><span class="module-eyebrow">${mod.title ? `Weeks ${Math.min(...mod.levels.map(l=>l.week))}-${Math.max(...mod.levels.map(l=>l.week))}` : `Week ${mod.week}`}</span><h3>Module ${mi + 1}${mod.title ? `: ${esc(mod.title)}` : ''}</h3></div>
      ${classesHtmlFor(mod)}
    </section>`).join('');

  const ep = t.end_project;
  const projectCard = ep ? `
    <div class="project-card">
      <div class="project-eyebrow">End Project</div>
      <h3>${esc(ep.title)}</h3>
      ${ep.tagline ? `<p class="project-tagline">${esc(ep.tagline)}</p>` : ''}
      ${(ep.includes || []).length ? `<ul class="project-checklist">${ep.includes.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      ${ep.shipped_when ? `<p class="s" style="margin-top:12px;padding:9px 11px;border-left:3px solid var(--ok);background:var(--bg);border-radius:0 6px 6px 0;color:var(--muted);font-size:12px;line-height:1.5"><strong style="color:var(--ink)">Shipped when:</strong> ${esc(ep.shipped_when)}</p>` : ''}
      ${prog ? `<div class="project-progress"><div style="width:${trackPct}%"></div></div><div class="project-foot"><span>Track progress</span><span>${trackPct}%</span></div>` : ''}
      <button type="button" class="btn btn-ghost btn-sm" style="width:100%;margin-top:12px" onclick="document.getElementById('qmod${modules.length - 1}').scrollIntoView({behavior:'smooth',block:'start'})">Jump to the final level</button>
    </div>` : '';

  $('courseLevels').innerHTML = courseOutlineHtml(t) + `
    <div style="display:grid;grid-template-columns:250px 1fr 280px;gap:20px;align-items:start" class="quest-grid">
      <aside>${pathCard}${outline}</aside>
      <main>${modulesHtml}</main>
      <aside>${projectCard}</aside>
    </div>
    <style>@media (max-width:1140px){.quest-grid{grid-template-columns:1fr !important}}</style>`;
}

// Free-course curriculum card: a flat, collapsed-by-default list of modules
// (icon + title + lesson pills + count + chevron) instead of the paid
// quest-grid's 3-column layout - that layout reserves a sidebar for the
// Learning Path ring and an end-project card, both of which free tracks
// never populate, leaving a permanently empty column. What happens inside
// an expanded module (classesHtmlFor) is unchanged either way.
const MODULE_STYLES = [
  { bg: '#E3F9F1', fg: '#0A9384' },
  { bg: '#E5F0FF', fg: '#2563EB' },
  { bg: '#F1E9FE', fg: '#9333EA' },
  { bg: '#FFF1E1', fg: '#EA580C' },
];
function courseRequirementsHtml(t) {
  if (!t.time_commitment && !t.prerequisites && !t.environment && !(t.warnings || []).length) return '';
  const fact = (title, body) => body ? `<div class="card"><div class="card-body"><h3 style="margin-bottom:6px">${title}</h3><p class="s" style="line-height:1.6;color:var(--muted)">${esc(body)}</p></div></div>` : '';
  return `<div class="tech-course-facts">
    ${fact('Time commitment', t.time_commitment)}
    ${fact('Prerequisites', t.prerequisites)}
    ${fact('Required environment', t.environment)}
    ${(t.warnings || []).map((warning) => `<div class="card"><div class="card-body" style="border-left:4px solid #EA580C"><h3 style="margin-bottom:6px">Cost and safety notice</h3><p class="s" style="line-height:1.6;color:var(--muted)">${esc(warning)}</p></div></div>`).join('')}
  </div>`;
}
function capstoneCardHtml(t, prog) {
  if (!t.capstone) return '';
  const preview = t.available === false;
  const learner = ME && ['free', 'student'].includes(ME.role), state = prog?.capstone;
  const locked = !state?.unlocked;
  const button = preview
    ? '<button class="btn btn-ghost" disabled>Available when course launches</button>'
    : !ME
    ? '<button class="btn btn-primary" onclick="gate(\'Sign in to enroll and complete the capstone.\')">Sign in to enroll</button>'
    : !learner ? '<button class="btn btn-ghost" disabled>Staff preview</button>'
    : !prog?.enrolled ? '<button class="btn btn-primary" onclick="enrollFreeCourse(this)">Enroll for free</button>'
    : locked ? '<button class="btn btn-ghost" disabled>Pass all assignments to unlock</button>'
    : `<button class="btn btn-primary" onclick="openCapstone()">${state?.submitted ? 'Open capstone submission' : 'Submit capstone'}</button>`;
  const status = preview ? 'Capstone submission opens with enrollment' : state?.passed ? `Passed at ${state.score}%` : state?.submitted ? (state.score == null ? 'Awaiting staff review' : `Scored ${state.score}% - ${state.pass_mark}% required`) : locked ? `${prog?.required_passed || 0}/${prog?.required_total || 12} assignments passed` : 'Ready for submission';
  return `<div class="card tech-capstone-card"><div class="card-body">
    <div class="project-eyebrow">Capstone &middot; ${t.capstone.weight || 40}% of final result</div>
    <h3>${esc(t.capstone.title)}</h3>
    <p class="s" style="line-height:1.65;color:var(--muted);margin:8px 0 12px">${esc(t.capstone.description)}</p>
    <div class="s" style="font-weight:700;margin-bottom:12px;color:${state?.passed ? 'var(--ok)' : 'var(--muted)'}">${esc(status)}</div>
    ${button}
  </div></div>`;
}
// v25: module rows are a flat, compact list - clicking one NAVIGATES to that
// module's own page (openModule) instead of expanding its lessons inline.
// That inline expansion was what forced this card into an internally-
// scrolling, viewport-height-capped box in the first place; a plain list of
// short rows fits every module with no scrolling anywhere on this page.
function freeCurriculumHtml(t, heroCardHtml, heroStatsHtml, modules, prog, curLevel, levelDone) {
  // A "coming soon" course is unclickable for everyone - except staff, who
  // the API already hands every lesson unlocked (server.js staff_preview)
  // so they can review the syllabus before launch.
  const preview = t.available === false && !(CUR && CUR.staff_preview);
  const doneMods = modules.filter((mod) => mod.levels.every((l) => !l.locked && levelDone(l))).length;
  const pct = modules.length ? Math.round((doneMods / modules.length) * 100) : 0;
  // The server is the authority on which module is open (course-pacing.js):
  // one module at a time, one per day, unlocked by a RELEASED grade. Rendering
  // anything else would invite a click that the API then refuses.
  const paceStates = (prog && prog.modules) || [];
  // The seat rides at the top of the track payload, beside `track`/`levels`.
  // Until it is confirmed the API returns every level locked, so EVERY module
  // row is shut here too - including module 1, which the pacing states alone
  // would still call "available".
  const seat = CUR && CUR.enrollment;
  const pendingSeat = !!(seat && seat.active === false);
  // Modules read Beginner -> Intermediate -> Advanced: the existing order in
  // thirds (free-course-levels.js moduleStage), a header where each starts.
  const stageOf = (i) => FREE_LEVELS[Math.min(2, Math.floor((i * 3) / Math.max(1, modules.length)))];
  const rows = modules.map((mod, mi) => {
    const stage = stageOf(mi), stageHead = modules.length >= 3 && (mi === 0 || stageOf(mi - 1) !== stage)
      ? (() => { const last = modules.map((_, j) => j).filter((j) => stageOf(j) === stage).pop() + 1; return `<div class="curr-stage"><b>${esc(stage.name)}</b>${last > mi + 1 ? `Modules ${mi + 1}-${last}` : `Module ${mi + 1}`}</div>`; })() : '';
    const style = MODULE_STYLES[mi % MODULE_STYLES.length];
    const allDone = mod.levels.every((l) => !l.locked && levelDone(l));
    const pace = paceStates[mi] || null;
    const paceLocked = !preview && (pendingSeat || (!!prog?.enrolled && pace && pace.status === 'locked'));
    const disabled = preview || paceLocked;
    const subtitle = pendingSeat ? esc(seat.confirmation_note || 'Your seat is being confirmed.')
      : paceLocked ? esc(pace.reason || 'Locked.')
      : mod.levels.map((l) => esc(l.title)).join(' &middot; ');
    const pills = mod.levels.map((l) => `<span class="curr-pill">L${l.no}<b>${esc(l.title)}</b></span>`).join('');
    return stageHead + `<button type="button" class="curr-row${paceLocked ? ' curr-row-locked' : ''}"${disabled ? ' disabled aria-disabled="true"' : ` onclick="openModuleEntry(${mi})"`}>
        <span class="curr-icon" style="background:${style.bg};color:${style.fg}"><svg viewBox="0 0 24 24" fill="none">${ICONS[paceLocked ? 'lock' : 'code'] || ICONS.code}</svg></span>
        <span class="curr-info">
          <span class="curr-title">Module ${mi + 1}${mod.title ? ': ' + esc(mod.title) : ''}${allDone ? '<span class="curr-done-dot"></span>' : ''}${pace && pace.status === 'open' ? ' <span class="kbadge quest">In progress</span>' : ''}</span>
          <span class="curr-sub">${subtitle}</span>
        </span>
        <span class="curr-pills">${pills}</span>
        <span class="curr-count">${paceLocked ? 'Locked' : mod.levels.length + ' Lesson' + (mod.levels.length > 1 ? 's' : '')}</span>
        <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>`;
  }).join('');
  // Submissions waiting on the 12h release - the one thing a learner will
  // otherwise read as "my work vanished".
  const holding = Number(prog?.awaiting_grades || 0);
  const holdNote = holding
    ? `<div class="pace-note"><strong>${holding} submission${holding > 1 ? 's' : ''} being graded.</strong> Your grades arrive within ${prog.grading_window_hours || 8} hours, and the next module opens as soon as this one is fully graded. You can close this page - nothing is lost.</div>`
    : '';

  const subj = (t.title.split(':')[1] || t.title).trim();
  const learner = ME && ['free', 'student'].includes(ME.role);
  const reserved = preview && isReserved(t.key);
  // Say the wait plainly rather than leaving a "Continue learning" button that
  // opens a course with nothing in it. (seat/pendingSeat are resolved above,
  // where the module rows need them too.)
  const seatNote = pendingSeat
    ? `<div class="pace-note pace-note-wait"><strong>${esc(seat.confirmation_note || 'Your seat is being confirmed.')}</strong> Your place on this course is held. We will email you the moment it opens - there is nothing else to do.</div>`
    : '';
  // A staged course now takes a reservation: no content, no course slot, just
  // the launch email. See OpenQuest.reserve in store.js.
  const ctaAction = preview
    ? (reserved || !learner ? '' : `reserveSeat('${esc(t.key)}', this)`)
    : pendingSeat ? ''
    : prog?.reenrollment_required ? "location.href='/open#feedback'"
    : !ME || (learner && !prog?.enrolled) ? 'enrollFreeCourse(this)' : 'continueLearning()';
  const ctaBtnLabel = preview
    ? (reserved ? 'Seat reserved' : !ME ? 'Sign in to reserve a seat' : !learner ? 'Coming soon' : 'Reserve your seat')
    : pendingSeat ? 'Confirming your seat'
    : prog?.reenrollment_required ? 'Contact support to re-enroll'
    : !ME ? 'Sign in to enroll' : !learner ? 'Preview lessons' : !prog?.enrolled ? 'Enroll for free' : prog.passed ? 'Review the course' : 'Continue learning';
  const ctaSub = pendingSeat
    ? `${esc(seat.confirmation_note || '')} Enrolment is confirmed an hour after you join, and this course then counts as one of your two active courses.`
    : prog?.reenrollment_required ? 'This enrollment has ended. Your saved work is preserved; an administrator can restore access with a new completion window.'
    : preview
    ? (reserved
      ? 'Your seat is held. We will email you the day this course opens - nothing else to do.'
      : 'The full syllabus is published. Reserve a seat and we will email you the moment the lectures go live. A reservation is free and does not use either of your two course slots.')
    : !ME
    ? 'Use your existing portal student or free learner account. No second account is needed.'
    : !learner ? 'Enrollment is available to learner accounts only. Staff can preview the course content.'
    : !prog?.enrolled ? `Add ${esc(subj)} to My courses and complete it within three calendar months.`
    : (prog && prog.passed
      ? 'You have completed every module - your certificate has been issued.'
      : `Keep going - ${doneMods}/${modules.length} modules complete.`);

  return `
    <div class="free-course-wrap">
    <div class="free-course-grid">
      <div class="free-course-left">${heroCardHtml}</div>
      <div class="free-course-right">
        <div class="curr-card">
          <div class="curr-head">
            <div>
              <h3>Course Curriculum</h3>
              <p class="s" style="color:var(--muted)">${preview ? 'Preview all modules, lectures and assessment titles before enrollment opens.' : 'Complete all modules and pass the assessments to earn your certificate.'}</p>
              ${(() => { const cat = CATALOGUE.find((c) => c.code === t.course_code); return cat && cat.level_no ? `<p class="s" style="margin-top:4px"><span class="kbadge quest">Level ${cat.level_no} &middot; ${esc(cat.level)}</span> ${(cat.recommended_first || []).length ? 'Best taken after ' + cat.recommended_first.map((r) => `<a href="#" onclick="openCourseByCode('${esc(r.code)}');return false">${esc(r.title)}</a>`).join(' and ') + '.' : 'No experience needed - start here.'}</p>` : ''; })()}
            </div>
            <div class="curr-head-right">
              <div class="hero-stats curr-head-stats">${heroStatsHtml}</div>
              <div class="curr-progress-wrap">
                <div class="s" style="color:var(--muted)">${modules.length} Modules &middot; ${doneMods}/${modules.length} Completed</div>
                <div class="curr-progress"><div style="width:${pct}%"></div></div>
              </div>
            </div>
          </div>
          ${seatNote}${holdNote}${seat?.expires_at && !prog?.passed ? `<div class="pace-note"><strong>Complete within three months.</strong> Deadline: ${esc(new Date(seat.expires_at).toLocaleString('en-GB', { timeZone: 'Asia/Karachi', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }))} PKT &middot; ${seat.remaining_days} days remaining. Incomplete enrollment ends automatically; saved work is preserved.</div>` : !preview && learner && !prog?.enrolled ? '<p class="hint">Free enrollment includes a three-calendar-month completion window, weekly inactivity reminders and fortnightly completion reminders.</p>' : ''}
          <div class="curr-list">${rows}</div>
        </div>
      </div>
    </div>
    ${courseRequirementsHtml(t)}
    ${capstoneCardHtml(t, prog)}
    <div class="curr-cta">
      <div class="curr-cta-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 5H4a1 1 0 0 0-1 1v1a4 4 0 0 0 4 4M17 5h3a1 1 0 0 1 1 1v1a4 4 0 0 1-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></div>
      <div class="grow">
        <div class="curr-cta-title">${pendingSeat ? 'Seat held &middot; your enrolment is being confirmed' : preview ? (reserved ? 'Your seat is reserved &middot; we will email you at launch' : 'Course syllabus published &middot; reserve your seat now') : t.capstone ? 'Pass all assignments and the capstone to earn your certificate' : 'Pass the required assessments to earn your certificate'}</div>
        <div class="s curr-cta-sub">${ctaSub}</div>
      </div>
      <button type="button" class="btn ${preview && !ctaAction ? 'btn-ghost' : preview ? 'btn-teal' : 'btn-primary'}"${ctaAction ? ` onclick="${ctaAction}"` : ' disabled'}>${ctaBtnLabel}</button>
    </div>
    </div>`;
}

function capstoneHistoryHtml(state) {
  const history=state?.submission?.history||[];
  if(!history.length)return '<div class="empty" style="margin-top:12px">No capstone submission yet.</div>';
  return `<section class="attempt-history" style="margin-top:14px"><h3>Capstone submission history</h3>${history.map((attempt,index)=>`<details><summary>Attempt ${history.length-index} &middot; ${esc(attempt.status==='awaiting_review'?'awaiting staff review':attempt.status)}${attempt.payload.score!=null?' &middot; '+attempt.payload.score+'%':''}</summary><p>${esc(attempt.payload.feedback||attempt.payload.error||'Your capstone evidence is saved.')}</p>${attemptEvidenceHtml(attempt.payload)}</details>`).join('')}</section>`;
}
function addCapstoneLink() {
  const box=$('capstoneEvidenceLinks');if(!box||box.children.length>=8)return;
  const label=document.createElement('label');label.className='field';label.innerHTML=`<span>Additional evidence URL ${box.children.length+1}</span><input class="capstone-evidence-link" type="url" inputmode="url" placeholder="https://" pattern="https://.*">`;box.appendChild(label);label.querySelector('input').focus();
}
function openCapstone() {
  const t=CUR?.track,state=CUR?.progress?.capstone;if(!t?.capstone||!state?.unlocked)return;
  const cfg=t.capstone.submission||{},submission=state.submission;
  // The capstone carries the same "What we're looking for" checklist every
  // other task shows. It is 40% of the course, so leaving it out meant the
  // biggest piece of work was the only one with no stated bar to clear.
  const criteria=(t.capstone.criteria||[]).filter(Boolean);
  openModal(t.capstone.title,`<p class="s" style="line-height:1.65;color:var(--muted)">${esc(t.capstone.description)}</p>
    ${criteria.length?`<div class="slv-block" style="margin-top:12px">
      <div class="slv-block-head"><svg viewBox="0 0 24 24" fill="none">${ICONS.target}</svg>What we're looking for</div>
      <ul class="slv-criteria">${criteria.map((c)=>`<li><svg viewBox="0 0 24 24" fill="none">${ICONS.check}</svg>${esc(c)}</li>`).join('')}</ul>
    </div>`:''}
    <div class="task-status ${state.passed?'ok':'wait'}" style="margin-top:12px"><strong>${state.passed?`Passed at ${state.score}%`:submission?(state.score==null?'Awaiting staff review':`Scored ${state.score}%`):'Ready for submission'}</strong> &middot; ${state.pass_mark}% required &middot; ${t.capstone.weight}% of final result</div>
    <form id="capstoneEvidenceForm" style="margin-top:14px">
      <p class="s evidence-instructions">${esc(cfg.instructions||'Provide the capstone project URL and supporting evidence.')}</p>
      <div id="capstoneEvidenceLinks"><label class="field"><span>${esc(cfg.link_labels?.[0]||'Repository or project URL')}</span><input class="capstone-evidence-link" type="url" inputmode="url" placeholder="https://" pattern="https://.*" required></label></div>
      <button class="btn btn-ghost btn-sm" type="button" onclick="addCapstoneLink()">Add another link</button>
      <label class="field" style="margin-top:12px"><span>Supporting files (up to 8)</span><input name="files" type="file" accept="${esc((cfg.files?.accept||[]).join(','))}" multiple></label>
      <label class="field"><span>Reviewer notes (optional)</span><textarea name="notes" rows="4" maxlength="${Number(cfg.notes?.max_length||4000)}"></textarea></label>
      <button class="btn btn-primary" type="submit">${submission?'Resubmit capstone evidence':'Submit capstone for review'}</button>
    </form>${capstoneHistoryHtml(state)}`);
  $('capstoneEvidenceForm').addEventListener('submit',submitCapstone);
}
async function submitCapstone(event) {
  event.preventDefault();const form=event.currentTarget,button=form.querySelector('button[type="submit"]'),fd=new FormData();
  const links=[...form.querySelectorAll('.capstone-evidence-link')].map(input=>input.value.trim()).filter(Boolean),files=[...form.elements.files.files];
  fd.set('track_key',CUR.track.key);fd.set('links',JSON.stringify(links));fd.set('notes',form.elements.notes.value.trim());if(files[0])fd.set('file',files[0]);for(const file of files.slice(1))fd.append('files',file);
  const requestParts=[];for(const [key,value] of fd.entries())requestParts.push([key,value instanceof File?[value.name,value.size,value.lastModified]:value]);
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(requestParts))))).join('-'),storageKey=`el:capstone:${ME.id}:${digest}`;
  let requestKey;try{requestKey=sessionStorage.getItem(storageKey)||crypto.randomUUID();sessionStorage.setItem(storageKey,requestKey);}catch{requestKey=crypto.randomUUID();}fd.set('request_key',requestKey);
  button.disabled=true;button.textContent='Submitting?';
  try{const out=await api('/api/open/capstone/submit',{method:'POST',body:fd});try{sessionStorage.removeItem(storageKey);}catch{}CUR.progress=(await api('/api/open/progress?track='+encodeURIComponent(CUR.track.key))).progress;closeModal();drawCourse();toast(out.note||'Capstone evidence saved for staff review.');}
  catch(error){modalMsg(error.message);button.disabled=false;button.textContent='Submit capstone for review';}
}

/* ------------------------------ solve + submit ------------------------------ */
function fmtSubDate(iso) {
  if (!iso) return '';
  const d = new Date(String(iso).replace(' ', 'T'));
  if (isNaN(d)) return String(iso).slice(0, 16);
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}
// Levels group into "Modules" by week - same grouping drawCourse() uses for
// its module headings, kept in one place so the breadcrumb, the Course
// Content nav, and the course page always agree on "Module N".
function svModuleMap() {
  const map = new Map(); // week -> { index, levels }
  let idx = 0;
  CUR.levels.forEach((l) => {
    const key = l.module_no != null ? `module:${l.module_no}` : `week:${l.week != null ? l.week : l.no}`;
    if (!map.has(key)) { idx += 1; map.set(key, { index: idx, no:l.module_no||idx, title:l.module_title||null, week:l.week, levels: [] }); }
    map.get(key).levels.push(l);
  });
  return map;
}
// v27: "watched this video" is a self-tracking convenience, not a graded or
// certificate-relevant fact - kept client-side (localStorage, per browser)
// rather than adding a new synced/Postgres-backed table for it. Namespaced
// per track so progress in one course never bleeds into another.
function watchedVideosKey(trackKey) { return `el_watched_${trackKey}`; }
function getWatchedVideos(trackKey) {
  try { return new Set(JSON.parse(localStorage.getItem(watchedVideosKey(trackKey)) || '[]')); }
  catch { return new Set(); }
}
function isVideoWatched(trackKey, levelNo) { return getWatchedVideos(trackKey).has(levelNo); }
function markVideoWatched(trackKey, levelNo) {
  const set = getWatchedVideos(trackKey);
  set.add(levelNo);
  try { localStorage.setItem(watchedVideosKey(trackKey), JSON.stringify([...set])); } catch {}
}
// A submission only counts as "done" once it's graded AND at or above the
// course's pass mark - a graded-but-failed attempt is not "passed" and
// shouldn't light up as complete.
function problemPassed(l, pr) {
  const sub = CUR.progress && CUR.progress.submissions[`${l.no}:${pr.pid}`];
  return !!(sub && sub.score != null && sub.score >= (pr.pass_mark ?? CUR.track.pass_mark ?? 60));
}
function levelPassed(l) { return (l.problems || []).filter(pr=>pr.required!==false&&!pr.optional).every((pr) => problemPassed(l, pr)); }
// Overall course completion, shown as the percentage pill on the solve
// workspace's top bar - the fraction of lectures whose assignment has
// actually been PASSED (same bar the automatic certificate uses), not just
// attempted/graded.
function coursePercent() {
  if (!CUR || !CUR.levels.length) return 0;
  if (!CUR.progress?.required_total) return 0;
  const capstoneCredit=CUR.track.capstone&&CUR.progress.capstone?.passed?1:0,total=CUR.progress.required_total+(CUR.track.capstone?1:0);
  return Math.round((CUR.progress.required_passed+capstoneCredit)/total*100);
}
function svProgressHtml() {
  const pct = coursePercent();
  return `<div class="sv-progress-pill"><span class="pct">${pct}% complete</span><span class="bar"><div style="width:${pct}%"></div></span></div>`;
}
// Course Content nav (v23): a compact week > lecture > (video/assignment)
// tree beside the solve workspace, built from the same CUR data already
// loaded for the page - no new requests. Clicking an item calls the
// existing openSolve()/openSolveVideo(), so it is a navigation shortcut,
// not a new workflow.
// v24: each lecture with a real video lists TWO subpoints - the video (opens
// the dedicated full-width video page, openSolveVideo()) and the
// assignment(s) (opens the description/criteria/compiler workspace,
// openSolve()) - kept as two separate pages rather than stacked in one
// column so neither the video nor the compiler has to squeeze into a
// narrow shared column.
// v27: the video subpoint is labelled with the topic's own title (not the
// generic word "Video") and the assignment subpoint with the generic label
// "Assignment" (not the quest's own title) - the reverse of how each used to
// read, per feedback that the specific info belonged on the video row and
// the generic label on the assignment row.
// A module the pacing rules have closed (course-pacing.js) reads as locked in
// this sidebar too. svModuleMap() builds its index in the same order
// moduleStates() does, so state N-1 belongs to module N. Without this the
// sidebar would keep inviting clicks into a module the API then refuses.
function svModulePaceLocked(modIndex) {
  // An unconfirmed seat shuts the whole course, module 1 included - the API has
  // already returned every level locked, so the sidebar must agree.
  const seat = CUR && CUR.enrollment;
  if (seat && seat.active === false) {
    return { status: 'locked', reason: seat.confirmation_note || 'Your seat is being confirmed.' };
  }
  const prog = CUR && CUR.progress;
  if (!prog || !prog.enrolled || !Array.isArray(prog.modules)) return null;
  const st = prog.modules[modIndex - 1];
  return st && st.status === 'locked' ? st : null;
}
function svNavHtml() {
  const t = CUR.track;
  const unitLabel = 'Lesson';
  let html = '<div class="svc-nav-head">Course Content</div>';
  for (const [, mod] of svModuleMap()) {
    const paced = svModulePaceLocked(mod.index);
    html += `<div class="svc-week${paced ? ' locked' : ''}">Module ${mod.index}${mod.title ? ' &middot; ' + esc(mod.title) : ' &middot; Week ' + mod.week}${paced ? ' <span class="svc-lock">Locked</span>' : ''}</div>`;
    if (paced) {
      html += `<div class="s svc-lock-note">${esc(paced.reason || 'Locked.')}</div>`;
      continue;
    }
    html += mod.levels.map((l) => {
      const isCurLevel = (CUR_PROBLEM && l.no === CUR_PROBLEM.level) || CUR_VIDEO_LEVEL === l.no;
      const watched = levelHasVideo(l) && isVideoWatched(t.key, l.no);
      const videoRow = levelHasVideo(l)
        ? `<button type="button" class="svc-problem svc-video${CUR_VIDEO_LEVEL === l.no ? ' active' : ''}${watched ? ' done' : ''}" onclick="openSolveVideo(${l.no})">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" style="flex:none"><path d="M8 5v14l11-7z"/></svg><span class="lbl">${esc(l.title)}</span><span class="dot"></span>
            </button>`
        : '';
      const multi = (l.problems || []).length > 1;
      const body = l.locked
        ? '<div class="s" style="padding:6px 8px;color:var(--muted-2)">Locked</div>'
        : videoRow + (l.problems || []).map((pr, pi) => {
            const isDone = problemPassed(l, pr);
            const isActive = !CUR_VIDEO_LEVEL && isCurLevel && CUR_PROBLEM && pr.pid === CUR_PROBLEM.pid;
            return `<button type="button" class="svc-problem${isActive ? ' active' : ''}${isDone ? ' done' : ''}" onclick="openSolve(${l.no}, ${pr.pid})">
              <span class="dot"></span><span class="lbl">Practice${multi ? ' ' + (pi + 1) : ''}</span>
            </button>`;
          }).join('');
      return `<div class="svc-level${isCurLevel ? ' open' : ''}">
        <button type="button" class="svc-level-head" onclick="this.closest('.svc-level').classList.toggle('open')">
          <svg class="chev" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span class="lbl">${unitLabel} ${l.no}</span>${levelPassed(l) ? '<span class="dot" style="background:var(--teal);flex:none"></span>' : ''}
        </button>
        <div class="svc-problems">${body}</div>
      </div>`;
    }).join('');
  }
  return html;
}
// Theory & Quest subpoint: description, criteria, hint and the compiler -
// deliberately no embedded video here (see openSolveVideo below) so this
// column isn't squeezed by a video competing for the same space; a small
// link back to the video subpoint is offered instead when one exists.
function openSolve(levelNo, pid, skipPush) {
  EL.drafts.flushAll();
  const lvl = CUR.levels.find((l) => l.no === levelNo);
  const p = lvl && (lvl.problems || []).find((x) => x.pid === pid);
  if (!p || lvl.locked) return;
  recordFreeCourseOpen(levelNo, pid);
  COURSE_SCROLL_Y = window.scrollY;
  CUR_PROBLEM = { level: levelNo, pid, problem: p };
  CUR_VIDEO_LEVEL = null;
  openTab('solve');
  if (!skipPush) pushNav({ v: 'solve', key: CUR.track.key, level: levelNo, pid, catalogue:history.state?.catalogue });
  $('svSplit').classList.remove('video-view');
  const unitLabel = 'Lesson';
  const moduleKey = lvl.module_no != null ? `module:${lvl.module_no}` : `week:${lvl.week != null ? lvl.week : lvl.no}`;
  const moduleIdx = (svModuleMap().get(moduleKey) || {}).index || 1;
  const multiProblems = (lvl.problems || []).length > 1;
  const problemIdx = multiProblems ? (lvl.problems || []).findIndex((x) => x.pid === pid) : -1;
  $('svCrumb').innerHTML = `
    <a onclick="backToCourse()">${esc(CUR.track.title)}</a>
    <svg class="crumb-sep" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span>Module ${moduleIdx}</span>
    <svg class="crumb-sep" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span>${unitLabel} ${lvl.no}</span>
    <svg class="crumb-sep" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span class="crumb-cur">Practice${problemIdx >= 0 ? ' ' + (problemIdx + 1) : ''}</span>`;
  $('svNav').innerHTML = svNavHtml();
  $('svProgress').innerHTML = svProgressHtml();
  $('svLeft').innerHTML = `
    <div class="card slv-card"><div class="card-body">
      <div class="slv-eyebrow">${unitLabel} ${lvl.no} &middot; ${esc(lvl.title || '')}<span style="flex:1"></span><span class="lc-diff ${DIFF(p.difficulty)}">${DIFF(p.difficulty)}</span></div>
      <div class="slv-head">
        <h2>${esc(p.title)}</h2>
        <span class="slv-gems"><svg viewBox="0 0 24 24" fill="none">${ICONS.gem}</svg>${p.points} ${['staff', 'quiz'].includes(p.grading_mode) ? 'marks' : 'gems'}${p.duration ? ` &middot; ${esc(p.duration)}` : ''}</span>
      </div>
      ${levelHasVideo(lvl) ? `<button type="button" class="btn btn-ghost btn-sm" style="margin-top:10px;display:inline-flex;gap:6px;align-items:center" onclick="openSolveVideo(${lvl.no})">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>${lvl.resource_url ? 'Read lesson guide' : 'Watch the topic video'}</button>` : ''}
      <div class="s" id="svDesc" style="white-space:pre-line;line-height:1.65;font-size:13.5px;margin-top:8px">${esc(p.description || '')}</div>
      ${p.deliverable ? `<div class="s" style="margin-top:12px;line-height:1.6"><strong>Deliverable:</strong> ${esc(p.deliverable)}</div>` : ''}
      ${p.submission_text ? `<div class="s" style="margin-top:8px;line-height:1.6"><strong>Submission evidence:</strong> ${esc(p.submission_text)}</div>` : ''}
      <div class="s" id="svRefs" style="margin-top:10px"></div>
    </div></div>
    ${(p.criteria || []).length ? `
      <div class="slv-block">
        <div class="slv-block-head"><svg viewBox="0 0 24 24" fill="none">${ICONS.target}</svg>What we're looking for</div>
        <ul class="slv-criteria">${p.criteria.map((c) => `<li><svg viewBox="0 0 24 24" fill="none">${ICONS.check}</svg>${esc(c)}</li>`).join('')}</ul>
      </div>` : ''}
    <div id="svGradedBox"></div>
    ${(p.reference && (p.reference.rows || []).length) ? `
      <div class="slv-block">
        <div class="slv-block-head">${esc(p.reference.title || 'Reference')}</div>
        <div class="slv-refgrid">${p.reference.rows.map((r, i) => `<div class="slv-refcell c${i % 5}"><div class="rng">${esc(r.range)}</div><div class="lbl">${esc(r.label)}</div></div>`).join('')}</div>
      </div>` : ''}
    ${p.hint ? `
      <details class="slv-block slv-hint">
        <summary><svg viewBox="0 0 24 24" fill="none" style="width:16px;height:16px;color:var(--primary)">${ICONS.bulb}</svg><span class="slv-block-head" style="display:inline">Need a hint?</span><svg class="chev" viewBox="0 0 24 24" fill="none">${ICONS.chev}</svg></summary>
        <div class="slv-hint-body">${esc(p.hint)}</div>
      </details>` : ''}`;
  $('svRefs').innerHTML = (p.refs || []).length
    ? '<strong>Resources and documentation:</strong><br>' + p.refs.map((r) => `<a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[0])}</a>`).join(' · ')
    : '';
  drawSolveStatus();
  drawWorkArea();
}
// Video subpoint: just the video, full-width (no compiler, no cramped
// column) - the compiler has nothing to do until the learner is actually
// solving the quest, so it doesn't need to be on screen while they watch.
// "Continue to the quest" hands off to the normal openSolve() workspace.
function openSolveVideo(levelNo, skipPush) {
  const lvl = CUR.levels.find((l) => l.no === levelNo);
  if (!lvl || lvl.locked || !levelHasVideo(lvl)) return;
  recordFreeCourseOpen(levelNo);
  COURSE_SCROLL_Y = window.scrollY;
  CUR_VIDEO_LEVEL = levelNo;
  openTab('solve');
  if (!skipPush) pushNav({ v: 'video', key: CUR.track.key, level: levelNo, catalogue:history.state?.catalogue });
  $('svSplit').classList.add('video-view');
  const unitLabel = 'Lesson';
  const moduleKey = lvl.module_no != null ? `module:${lvl.module_no}` : `week:${lvl.week != null ? lvl.week : lvl.no}`;
  const moduleIdx = (svModuleMap().get(moduleKey) || {}).index || 1;
  $('svCrumb').innerHTML = `
    <a onclick="backToCourse()">${esc(CUR.track.title)}</a>
    <svg class="crumb-sep" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span>Module ${moduleIdx}</span>
    <svg class="crumb-sep" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span>${unitLabel} ${lvl.no}</span>
    <svg class="crumb-sep" viewBox="0 0 24 24" fill="none"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span class="crumb-cur">${esc(lvl.title || '')}</span>`;
  $('svNav').innerHTML = svNavHtml();
  $('svProgress').innerHTML = svProgressHtml();
  const firstProblem = (lvl.problems || [])[0];
  const watched = isVideoWatched(CUR.track.key, lvl.no);
  $('svLeft').innerHTML = `
    <div class="card slv-card"><div class="card-body">
      <div class="slv-eyebrow">${unitLabel} ${lvl.no} &middot; ${esc(lvl.title || '')}</div>
      <div class="slv-head"><h2>${esc(lvl.title || '')}</h2></div>
      ${videoLinksHtml(lvl, true)}
      ${lessonStudyGuideHtml(lvl)}
      ${watched
        ? `<div class="s" style="margin-top:14px;display:inline-flex;align-items:center;gap:6px;color:var(--teal);font-weight:700">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 6 9 17l-5-5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>Video watched</div>`
        : `<button type="button" class="btn btn-ghost btn-sm" style="margin-top:14px;display:inline-flex;gap:6px;align-items:center" onclick="markVideoWatched('${esc(CUR.track.key)}', ${lvl.no}); openSolveVideo(${lvl.no}, true)">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M20 6 9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Mark video as watched</button>`}
      ${firstProblem ? `<button type="button" class="btn btn-primary" style="margin-top:16px;margin-left:10px" onclick="openSolve(${lvl.no}, ${firstProblem.pid})">Continue to the quest &rarr;</button>` : ''}
    </div></div>`;
  $('svWorkArea').innerHTML = '';
}
function showFullFeedback() {
  const sub = CUR.progress && CUR.progress.submissions[`${CUR_PROBLEM.level}:${CUR_PROBLEM.pid}`];
  if (!sub) return;
  openModal('Feedback', `<p class="s" style="white-space:pre-line;line-height:1.6">${esc(sub.feedback || '')}</p>`);
}
function attemptEvidenceHtml(payload) {
  const evidence=payload?.evidence||{},links=evidence.links||[],files=evidence.files||payload?.files||[];
  return `${links.length?`<div class="attempt-evidence-links">${links.map((url,index)=>`<a class="btn btn-ghost btn-sm" href="${esc(url)}" target="_blank" rel="noopener">Evidence link ${index+1}</a>`).join('')}</div>`:''}${evidence.notes?`<p style="white-space:pre-wrap">${esc(evidence.notes)}</p>`:''}${payload?.file_url?`<a class="btn btn-ghost btn-sm" href="${esc(payload.file_url)}" target="_blank" rel="noopener">Download submitted file</a>`:''}${files.filter(file=>file.url!==payload?.file_url).map(file=>`<a class="btn btn-ghost btn-sm" href="${esc(file.url)}" target="_blank" rel="noopener">${esc(file.name||'Evidence file')}</a>`).join('')}`;
}
function drawSolveStatus() {
  if (!CUR_PROBLEM || !CUR) return;
  const sub=CUR.progress?.submissions[CUR_PROBLEM.level+':'+CUR_PROBLEM.pid];
  const box=$('svGradedBox'),results=$('svResults');if(!sub){if(box)box.innerHTML='';if(results)results.innerHTML='';return;}
  const history=sub.history||[],latest=history[0],passMark=CUR_PROBLEM.problem.pass_mark??CUR.track.pass_mark??60;
  if(box)box.innerHTML=sub.score==null?'':`<div class="slv-graded${sub.score>=passMark?'':' wait'}"><div class="g-head">Best score: ${sub.score}% &middot; ${sub.gems} gems</div><p>Required score: ${passMark}%. ${esc(sub.feedback||'')}</p></div>`;
  const state=latest?.status==='awaiting_review'?'awaiting staff review':latest?.status||'awaiting staff review';
  if(results)results.innerHTML=`<section class="attempt-history" aria-label="Submission history"><h3>Submission history</h3><p role="status">Latest attempt: ${esc(state)}${latest?.payload.error?' ? '+esc(latest.payload.error):''}</p><button class="btn btn-ghost btn-sm" onclick="refreshAttempts()">Refresh results</button>${history.map((attempt,index)=>`<details><summary>Attempt ${history.length-index} &middot; ${esc(attempt.status==='awaiting_review'?'awaiting staff review':attempt.status)}${attempt.payload.score!=null?' &middot; '+attempt.payload.score+'%':''} &middot; ${esc(fmtSubDate(attempt.created_at))}</summary><p>${esc(attempt.payload.feedback||attempt.payload.error||'Your work is saved.')}</p>${attempt.payload.code?'<pre>'+esc(attempt.payload.code)+'</pre><button class="btn btn-ghost btn-sm" onclick="restoreAttempt('+attempt.id+')">Load this code into editor</button>':''}${attemptEvidenceHtml(attempt.payload)}${attempt.can_retry?'<button class="btn btn-primary btn-sm" onclick="retryAttempt('+attempt.id+')">Retry grading</button>':''}</details>`).join('')}</section>`;
  clearTimeout(ATTEMPT_POLL);if(history.some(attempt=>['queued','processing'].includes(attempt.status)))ATTEMPT_POLL=setTimeout(()=>refreshAttempts(true),3000);
}
let ATTEMPT_POLL;
async function refreshAttempts(quiet=false){if(!CUR||!CUR_PROBLEM)return;const key=CUR.track.key;try{const d=await api('/api/open/progress?track='+encodeURIComponent(key));if(CUR?.track.key!==key)return;CUR.progress=d.progress;drawSolveStatus();if($('svNav'))$('svNav').innerHTML=svNavHtml();maybeCelebrate();}catch(e){if(!quiet)toast(EL.errorMessage(e),true);}}

/* --------------------------- course completion --------------------------- */
// The moment the final grade lands, the learner has finished the course. Their
// certificate is issued server-side and emailed to them; this is the screen
// that says so, rather than leaving them to notice a toast.
//
// It cannot fire at submit time: grading is asynchronous (course-pacing.js), so
// at the instant of submitting there is no grade and no certificate yet. It
// fires from the attempt poll, which is already running while an attempt is
// queued - so a learner still on the page sees it appear by itself.
function celebratedKey(trackKey) { return `el:celebrated:${(ME && ME.id) || 0}:${trackKey}`; }
function alreadyCelebrated(trackKey) {
  try { return localStorage.getItem(celebratedKey(trackKey)) === '1'; } catch { return false; }
}
function markCelebrated(trackKey) {
  try { localStorage.setItem(celebratedKey(trackKey), '1'); } catch { /* private mode: it just shows again */ }
}
/** Show the congratulations screen once, when the course is genuinely complete. */
function maybeCelebrate() {
  const prog = CUR && CUR.progress;
  if (!prog || !prog.complete || !prog.certificate) return;
  if (alreadyCelebrated(CUR.track.key)) return;
  markCelebrated(CUR.track.key);
  showCourseComplete(CUR.track, prog.certificate);
}
function showCourseComplete(track, cert) {
  const name = (ME && ME.name) ? String(ME.name).trim().split(/\s+/)[0] : 'there';
  openModal('Course complete', `
    <div class="cert-done">
      <div class="cert-done-badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 5H4a1 1 0 0 0-1 1v1a4 4 0 0 0 4 4M17 5h3a1 1 0 0 1 1 1v1a4 4 0 0 1-4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
      </div>
      <h3>Congratulations, ${esc(name)}!</h3>
      <p class="cert-done-sub">You have completed <strong>${esc(track.title)}</strong>. Your verified certificate has been issued and emailed to you.</p>
      <div class="cert-done-serial">Serial <span class="mono">${esc(cert.serial)}</span></div>
      <div class="cert-done-actions">
        <a class="btn btn-primary" href="${esc(cert.url)}" target="_blank" rel="noopener">View your certificate</a>
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Back to the course</button>
      </div>
      <p class="cert-done-note">Anyone can verify it from that page - the QR code on the certificate points to it, so it holds up on a CV or a LinkedIn profile.</p>
    </div>`);
}
window.showCourseComplete = showCourseComplete;
async function retryAttempt(id){try{await api('/api/open/attempts/'+id+'/retry',{method:'POST'});await refreshAttempts();}catch(e){toast(EL.errorMessage(e),true);}}
function restoreAttempt(id){const a=CUR.progress?.submissions[CUR_PROBLEM.level+':'+CUR_PROBLEM.pid]?.history.find(a=>a.id===id);if(!a||!$('svCode'))return;EL.drafts.flushAll();if(a.payload.language&&$('svLang')){$('svLang').value=a.payload.language;$('svLang').dispatchEvent(new Event('change'));}$('svCode').value=a.payload.code||'';$('svCode').dispatchEvent(new Event('input',{bubbles:true}));$('svCode').focus();}
function svLangOptions() {
  // default_language (tracks/free-micro.js, tracks/cs-fundamentals.js) picks
  // which option opens pre-selected, so e.g. the CSS/HTML/JS courses land on
  // the web option instead of defaulting to Python every time.
  const def = CUR_PROBLEM?.problem.language || CUR.track.default_language || 'python';
  const opt = (value, label) => `<option value="${value}"${value === def ? ' selected' : ''}>${label}</option>`;
  return opt('python', 'Python 3') + opt('javascript', 'JavaScript') + opt('typescript', 'TypeScript') + opt('c', 'C') + opt('cpp', 'C++') + opt('java', 'Java') + opt('go', 'Go') + opt('sql', 'SQL') + opt('web', 'HTML / CSS / JS');
}
const SV_NOTE_ICON = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5M12 8h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
function svCertNote() { return CUR.track.free ? (CUR.track.capstone ? ' Pass every required assignment and the staff-reviewed capstone to receive your verified certificate.' : ' Pass every required assessment at its stated threshold and your verified certificate is issued automatically.') : ''; }
// Beginner-track courses (the 5 free fundamentals tracks - see
// tracks/free-micro.js's friendly_grading flag) never mention automated
// grading - how grading works internally isn't something a beginner needs
// to know to trust their result.
function svGradingNote() {
  if (CUR_PROBLEM?.problem?.grading_mode === 'quiz') return 'Answers are checked the moment you submit. Retake it as often as you like - your best score counts.' + svCertNote();
  if (CUR_PROBLEM?.problem?.grading_mode === 'staff' && problemMode(CUR_PROBLEM.problem) === 'code') return 'Your code is saved immediately and reviewed by staff. Your best score is preserved.' + svCertNote();
  if (CUR_PROBLEM?.problem?.grading_mode === 'staff') return 'Your evidence is saved immediately and sent to staff for review. Your best score is preserved.' + svCertNote();
  return CUR.track.friendly_grading
    ? 'Your work is saved before grading. Gems reflect your best result.' + svCertNote()
    : 'Your work is graded automatically. Correct logic earns at least a passing grade. Gems reflect your best result.' + svCertNote();
}
// Per-problem Prompt Lab workbooks and the Excel copilot session live in
// memory for the visit - the submitted artifact is what gets graded.
let SV_LAB = {};
let SV_SHEET = null;
let SV_EXCEL_CHAT = [];
function labKey() { return `${CUR.track.key}:${CUR_PROBLEM.level}:${CUR_PROBLEM.pid}`; }

function addEvidenceLink(label) {
  const box = $('svEvidenceLinks'); if (!box || box.children.length >= 8) return;
  const row = document.createElement('label'); row.className = 'field';
  row.innerHTML = `<span>${esc(label || `Additional evidence URL ${box.children.length + 1}`)}</span><input class="sv-evidence-link" type="url" inputmode="url" placeholder="https://" pattern="https://.*">`;
  box.appendChild(row); row.querySelector('input').focus();
}
function svEvidenceArea(sub) {
  const cfg = CUR_PROBLEM.problem.submission || {}, labels = (cfg.link_labels || []).slice();
  while (labels.length < Math.max(1, Number(cfg.links?.min || 0))) labels.push(`Evidence URL ${labels.length + 1}`);
  if (!labels.length) labels.push('Evidence URL (optional when files or notes are attached)');
  const accept = (cfg.files?.accept || []).join(',');
  $('svWorkArea').innerHTML = `<div class="card"><div class="card-head"><h3>Submit project evidence</h3><span class="s" style="color:var(--muted)">Staff reviewed</span></div><div class="card-body">
    <p class="s evidence-instructions">${esc(cfg.instructions || CUR_PROBLEM.problem.submission_text || 'Attach evidence for this assignment.')}</p>
    <form id="svEvidenceForm">
      <div id="svEvidenceLinks">${labels.map((label, index) => `<label class="field"><span>${esc(label)}</span><input class="sv-evidence-link" type="url" inputmode="url" placeholder="https://" pattern="https://.*"${index < Number(cfg.links?.min || 0) ? ' required' : ''}></label>`).join('')}</div>
      <button class="btn btn-ghost btn-sm" type="button" onclick="addEvidenceLink()">Add another link</button>
      <label class="field" style="margin-top:12px"><span>Supporting files${Number(cfg.files?.min || 0) ? ` — at least ${cfg.files.min} required` : ' (optional)'}</span><input name="files" type="file" accept="${esc(accept)}" multiple${Number(cfg.files?.min || 0) ? ' required' : ''}></label>
      <div id="svFileList" class="hint" style="margin:4px 0 8px"></div>
      <label class="field"><span>Evidence notes${cfg.notes?.required ? '' : ' (optional)'}</span><textarea name="notes" maxlength="${Number(cfg.notes?.max_length || 4000)}" rows="4" placeholder="Add commands run, test results, access instructions, or reviewer context."></textarea></label>
      <button class="btn lc-btn-solve" type="submit">${sub ? 'Resubmit evidence' : 'Submit for staff review'}</button>
    </form><p class="hint" style="margin-top:10px">${svGradingNote()}</p>
  </div></div><div id="svResults" style="margin-top:16px"></div>`;
  const form=$('svEvidenceForm');form.addEventListener('submit',(event)=>{event.preventDefault();submitSolve(form);});
  form.files.addEventListener('change',(event)=>{const names=[...event.target.files].map(file=>file.name);$('svFileList').textContent=names.length?`${names.length} file${names.length===1?'':'s'} attached: ${names.join(', ')}`:'';});
}

// Multiple-choice quiz: answers go to the server, which holds the key and
// marks them instantly. The last result (with explanations) is shown below.
function svQuizArea(sub, readOnly) {
  const questions = (CUR_PROBLEM.problem.quiz && CUR_PROBLEM.problem.quiz.questions) || [];
  const last = sub && sub.quiz ? sub.quiz.answers || [] : [];
  $('svWorkArea').innerHTML = `<div class="card"><div class="card-head"><h3>${readOnly ? 'Quiz preview' : 'Lecture quiz'}</h3><span class="s" style="color:var(--muted)">${questions.length} questions &middot; checked instantly</span></div><div class="card-body">
    <form id="svQuizForm">
      ${questions.map((q, i) => `<fieldset class="quiz-q" style="border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 12px">
        <legend class="s" style="font-weight:700;padding:0 6px">${i + 1}. ${esc(q.question)}</legend>
        ${q.options.map((o, oi) => `<label class="s" style="display:flex;gap:8px;align-items:flex-start;padding:5px 0;cursor:pointer"><input type="radio" name="q${i}" value="${oi}"${last[i] === oi ? ' checked' : ''}${readOnly ? ' disabled' : ''} style="width:auto;margin-top:3px"><span>${esc(o)}</span></label>`).join('')}
        <div class="quiz-feedback s" id="svQuizFb${i}" style="margin-top:4px"></div>
      </fieldset>`).join('')}
      <div id="svQuizScore" class="s" style="margin:0 0 12px"></div>
      ${readOnly ? '<p class="hint">Staff preview - quizzes are answered from learner accounts.</p>' : `<button class="btn lc-btn-solve" type="submit" id="svSubmitBtn">${sub ? 'Retake quiz' : 'Submit answers'}</button><p class="hint" style="margin-top:10px">${svGradingNote()}</p>`}
    </form></div></div><div id="svResults" style="margin-top:16px"></div>`;
  if (readOnly) return;
  const form = $('svQuizForm');
  form.addEventListener('submit', (event) => { event.preventDefault(); submitSolve(form); });
}
function svShowQuizResult(result) {
  if (!result || !Array.isArray(result.results)) return;
  const questions = (CUR_PROBLEM.problem.quiz && CUR_PROBLEM.problem.quiz.questions) || [];
  result.results.forEach((r, i) => {
    const box = $('svQuizFb' + i); if (!box) return;
    const right = questions[i] ? questions[i].options[r.correct_option] : '';
    box.innerHTML = r.correct
      ? `<span style="color:var(--teal);font-weight:700">Correct.</span> ${esc(r.explanation || '')}`
      : `<span style="color:var(--danger);font-weight:700">Not quite.</span> The answer is <strong>${esc(right)}</strong>. ${esc(r.explanation || '')}`;
  });
  const passed = result.score >= Number(CUR_PROBLEM.problem.pass_mark || 60);
  if ($('svQuizScore')) $('svQuizScore').innerHTML = `<strong style="color:${passed ? 'var(--teal)' : 'var(--danger)'}">${result.correct} of ${result.total} correct (${result.score}%)</strong> &middot; ${passed ? 'Passed.' : 'Below the pass mark - review the explanations and retake it.'}`;
}

function drawWorkArea() {
  const isLearner = !ME || ['free', 'student'].includes(ME.role);
  const mode = problemMode(CUR_PROBLEM && CUR_PROBLEM.problem);

  // shared code-editor shell (dark, line-numbered) - staff omit Dataset/Submit
  const codeIde = (opts) => `
    <div class="qide">
      <div class="qide-flex">
        <div class="qide-col-editor">
          <div class="qide-bar">
            <select id="svLang" class="qide-lang" onchange="svLangChanged()">${svLangOptions()}</select>
            <span class="sp"></span>
            ${opts.dataset ? `<label class="qbtn" style="cursor:pointer"><svg viewBox="0 0 24 24" fill="none">${ICONS.database}</svg>Dataset<input type="file" accept=".csv,.tsv,.txt,.json" style="display:none" onchange="svLocalDataset(this)"></label>` : ''}
            <button type="button" class="qbtn" onclick="svClearOutput()"><svg viewBox="0 0 24 24" fill="none">${ICONS.refresh}</svg>Clear</button>
            <button type="button" class="qbtn" id="svRunBtn" onclick="runSolve()"><svg viewBox="0 0 24 24" fill="none">${ICONS.play}</svg>Run</button>
            ${opts.submit ? `<button type="button" class="qbtn primary" id="svSubmitBtn" onclick="submitSolve()">${opts.sub ? 'Resubmit' : 'Submit for grading'}</button>` : ''}
          </div>
          <div class="qide-box">
            <div class="qide-editor">
              <div class="ide2-gutter" id="svGutter"><span>1</span></div>
              <textarea id="svCode" class="ide2-code" spellcheck="false" placeholder="${opts.placeholder}"></textarea>
            </div>
            <div class="qide-status">
              <span id="svStatus">${opts.status}</span>
              <span class="sp"></span>
              <span id="svExecTime"></span>
              <button class="qide-rerun" title="Run again" onclick="runSolve()"><svg viewBox="0 0 24 24" fill="none">${ICONS.play}</svg></button>
            </div>
          </div>
        </div>
        <div class="qide-col-output">
          <div class="qide-out">
            <div class="qide-out-head">Output</div>
            <div id="svTerm"></div>
          </div>
          <div id="svWebWrap" style="display:none">
            <iframe id="svWebFrame" class="web-frame" sandbox="allow-scripts" title="Live preview"></iframe>
            <pre id="svWebLog" class="web-log"></pre>
          </div>
        </div>
      </div>
      ${opts.submit ? '<div id="svResults"></div>' : ''}
      ${opts.submit ? `<div class="qide-note">${SV_NOTE_ICON}<span>${svGradingNote()}</span></div>` : ''}
    </div>`;

  const codeLike = mode === 'code' || mode === 'code-ai';
  if (mode === 'quiz') {
    svQuizArea(isLearner ? CUR.progress && CUR.progress.submissions[`${CUR_PROBLEM.level}:${CUR_PROBLEM.pid}`] : null, !isLearner);
    return;
  }
  if (!isLearner) {
    // Staff can read and run everything, but submissions are for learners.
    $('svWorkArea').innerHTML = codeLike
      ? codeIde({ dataset: false, submit: false, placeholder: '# Staff preview — run code freely. Submissions are for learner accounts.', status: 'Staff preview — submissions are for learner accounts.' }) + (mode === 'code-ai' ? svAiPanelHtml() : '')
      : `<div class="card"><div class="card-body"><p class="s" style="color:var(--muted)">Staff preview — this task takes ${mode === 'prompt' ? 'Prompt Lab workbook' : mode === 'evidence' ? 'links, notes and evidence files' : 'file'} submissions from learner accounts.</p></div></div>`;
    if (codeLike) { SV_TERM = EchoTerm.mount($('svTerm')); SV_LAST_RUN = null; EchoRun.wireEditor($('svCode')); svSyncGutter(); svLangChanged(); if (mode === 'code-ai') svWireAiPanel(); }
    return;
  }

  const sub = CUR.progress && CUR.progress.submissions[`${CUR_PROBLEM.level}:${CUR_PROBLEM.pid}`];
  if (codeLike) {
    // BC-05 style: the compiler with the AI copilot right beside it - the
    // same explain / fix / generate assistant as the free /compiler.
    $('svWorkArea').innerHTML = codeIde({ dataset: true, submit: true, sub, placeholder: '# Write your solution here. Run to test, submit for grading and gems.', status: 'Ready — runs in your browser, nothing to install.' }) + (mode === 'code-ai' ? svAiPanelHtml() : '');
    SV_TERM = EchoTerm.mount($('svTerm')); SV_LAST_RUN = null;
    EchoRun.wireEditor($('svCode'));
    svSyncGutter();
    EL.drafts.bind({editor:$('svCode'),language:$('svLang'),identity:['free',CUR.track.key,CUR_PROBLEM.level,CUR_PROBLEM.pid],initial:sub?.code || '',starter:lang=>EL.starter(lang,CUR_PROBLEM.problem)});
    svLangChanged();
    if (mode === 'code-ai') svWireAiPanel();
  } else if (mode === 'prompt') {
    svPromptLabArea(sub);
  } else if (mode === 'excel-ai') {
    svExcelArea(sub);
  } else if (mode === 'evidence') {
    svEvidenceArea(sub);
  } else {
    const CFG = {
      doc: { accept: '.pdf,.doc,.docx', multiple: false, label: 'Your report (Word or PDF)', blurb: 'This course takes report submissions - upload your work as a Word or PDF file only.' },
      multi: { accept: '.pdf,.png,.jpg,.jpeg', multiple: true, label: 'Your designs (PDF / PNG / JPEG - select several at once)', blurb: 'This course takes design submissions - upload your exports as PDF or images. You can attach multiple files in one submission.' },
      file: { accept: '.pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.png,.jpg,.jpeg,.zip', multiple: false, label: 'Your work', blurb: 'This course takes file submissions - upload your deliverable as PDF, Word, PNG, or JPEG (ZIP for multi-file work).' },
    };
    const cfg = CFG[mode] || CFG.file;
    $('svWorkArea').innerHTML = `
      <div class="card"><div class="card-head"><h3>Submit your work</h3></div>
        <div class="card-body">
          <p class="s" style="color:var(--muted);margin-bottom:12px">${cfg.blurb}</p>
          <form id="svFileForm">
            <label class="field"><span>${cfg.label}</span><input name="file" type="file" accept="${cfg.accept}" ${cfg.multiple ? 'multiple' : ''} required></label>
            <div id="svFileList" class="hint" style="margin:4px 0 8px"></div>
            <button class="btn lc-btn-solve">${sub ? 'Resubmit for grading' : 'Submit for grading'}</button>
          </form>
          <p class="hint" style="margin-top:10px">${svGradingNote()}</p>
        </div></div>
      <div id="svResults" style="margin-top:16px"></div>`;
    $('svFileForm').addEventListener('submit', (e) => { e.preventDefault(); submitSolve(e.target); });
    $('svFileForm').file.addEventListener('change', (e) => {
      const names = [...e.target.files].map((f) => f.name);
      $('svFileList').textContent = names.length > 1 ? `${names.length} files attached: ${names.join(', ')}` : '';
    });
  }
  drawSolveStatus();
}

/* ---------- AI copilot panel beside the compiler (code-ai courses) ---------- */
function svAiPanelHtml() {
  return `
    <div class="card" style="margin-top:14px"><div class="card-head"><h3>AI copilot</h3><span class="s" style="color:var(--muted)">Explain, fix, improve - you review and own every line</span></div>
      <div class="card-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
          ${['Explain this code', 'Fix errors', 'Optimize code', 'Generate code'].map((a) => `<button type="button" class="btn btn-ghost btn-sm" onclick="svAiQuick('${a}')">${a}</button>`).join('')}
        </div>
        <div id="svAiBody" style="max-height:260px;overflow:auto;display:flex;flex-direction:column;gap:8px">
          <p class="s" style="color:var(--muted)">Ask the copilot about the code in your editor - it sees what you have written.</p>
        </div>
        <form id="svAiForm" style="display:flex;gap:8px;margin-top:10px">
          <input id="svAiInput" class="field" style="flex:1;margin:0" placeholder="Ask anything about your code...">
          <button class="btn btn-ghost">Ask</button>
        </form>
      </div></div>`;
}
function svWireAiPanel() {
  const f = $('svAiForm'); if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('svAiInput').value.trim(); if (!v) return;
    $('svAiInput').value = '';
    svAiSend(v, null);
  });
}
function svAiQuick(action) { svAiSend(action, action); }
function svAiBubble(text, mine) {
  const body = $('svAiBody'); if (!body) return null;
  const empty = body.querySelector('p'); if (empty && body.children.length === 1) empty.remove();
  const el = document.createElement('div');
  el.className = 's';
  el.style.cssText = `padding:9px 12px;border-radius:10px;white-space:pre-wrap;line-height:1.55;background:${mine ? 'var(--primary-soft, rgba(124,58,237,.08))' : 'var(--bg)'};border:1px solid var(--line)`;
  el.textContent = text;
  body.appendChild(el);
  body.scrollTop = body.scrollHeight;
  return el;
}
async function svAiSend(displayText, action) {
  if (!ME) { gate('Sign in free to use the AI copilot.'); return; }
  svAiBubble(displayText, true);
  const reply = svAiBubble('Thinking...');
  try {
    const d = await api('/api/compiler/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, code: $('svCode') ? $('svCode').value : '', language: $('svLang') ? $('svLang').value : 'python', question: action ? null : displayText }) });
    if (reply) reply.textContent = d.reply;
  } catch (e) { if (reply) { reply.textContent = e.message; reply.style.color = 'var(--danger)'; } }
}

/* -------------- Prompt Lab workbook (prompt-engineering courses) -------------- */
function svPromptLabArea(sub) {
  $('svWorkArea').innerHTML = `
    <div class="card"><div class="card-head"><h3>Prompt Lab - your workbook</h3><span class="s" style="color:var(--muted)">Write, run, refine - then submit the workbook</span></div>
      <div class="card-body">
        <p class="s" style="color:var(--muted);margin-bottom:10px">This course works like a compiler for prompts: run your prompt against a real model, refine it until the output is dependable, and submit the whole workbook (prompts + outputs) directly for grading.</p>
        <div id="svLabBook" style="display:flex;flex-direction:column;gap:10px;max-height:340px;overflow:auto;margin-bottom:10px"></div>
        <textarea id="svLabPrompt" class="field" rows="5" style="width:100%;font-family:var(--font-mono, monospace);font-size:13px" placeholder="Write your prompt here, exactly as you would give it to ChatGPT or Claude..."></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center">
          <button type="button" class="btn btn-ghost btn-sm" onclick="svLabClear()">Clear workbook</button>
          <span style="flex:1"></span>
          <button type="button" class="btn btn-ghost" id="svLabRun" onclick="svLabRun()">Run prompt</button>
          <button type="button" class="btn lc-btn-solve" id="svSubmitBtn" onclick="submitSolve()">${sub ? 'Resubmit workbook' : 'Submit workbook for grading'}</button>
        </div>
        <p class="hint" style="margin-top:10px">${svGradingNote()}</p>
      </div></div>
    <div id="svResults" style="margin-top:16px"></div>`;
  svDrawLabBook();
}
function svDrawLabBook() {
  const box = $('svLabBook'); if (!box) return;
  const entries = SV_LAB[labKey()] || [];
  box.innerHTML = entries.length ? entries.map((e, i) => `
    <div style="border:1px solid var(--line);border-radius:10px;overflow:hidden">
      <div class="s" style="padding:8px 12px;background:var(--bg);white-space:pre-wrap"><strong style="color:var(--primary)">Prompt ${i + 1}</strong><br>${esc(e.prompt)}</div>
      <div class="s" style="padding:8px 12px;white-space:pre-wrap;border-top:1px solid var(--line)"><strong style="color:var(--ok)">Model output</strong><br>${esc(e.reply)}</div>
    </div>`).join('')
    : '<p class="s" style="color:var(--muted)">Your workbook is empty - run your first prompt below.</p>';
  box.scrollTop = box.scrollHeight;
}
async function svLabRun() {
  if (!ME) { gate('Sign in free to run prompts in the lab.'); return; }
  const ta = $('svLabPrompt'); const prompt = ta.value.trim();
  if (!prompt) { toast('Write your prompt first.', true); return; }
  const btn = $('svLabRun'); btn.disabled = true; btn.textContent = 'Running...';
  try {
    const d = await api('/api/open/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'prompt', prompt }) });
    (SV_LAB[labKey()] = SV_LAB[labKey()] || []).push({ prompt, reply: d.reply });
    ta.value = '';
    svDrawLabBook();
  } catch (e) { if (!e.handled) toast(e.message, true); }
  btn.disabled = false; btn.textContent = 'Run prompt';
}
function svLabClear() { delete SV_LAB[labKey()]; svDrawLabBook(); }

/* ------------- Excel workbook + linked AI copilot (excel-ai courses) ------------- */
function svExcelArea(sub) {
  $('svWorkArea').innerHTML = `
    <div class="card"><div class="card-head"><h3>Your workbook + AI copilot</h3><span class="s" style="color:var(--muted)">Upload, analyse with AI, submit</span></div>
      <div class="card-body">
        <p class="s" style="color:var(--muted);margin-bottom:10px">Upload your Excel workbook (.xlsx) or CSV, load it into the AI copilot to analyse, build formulas, or clean it in context - then submit the finished workbook for grading.</p>
        <form id="svFileForm">
          <label class="field"><span>Your workbook (.xlsx / .csv)</span><input name="file" type="file" accept=".xlsx,.csv" required></label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
            <button type="button" class="btn btn-ghost" onclick="svExcelLoad()">Load into AI copilot</button>
            <button class="btn lc-btn-solve">${sub ? 'Resubmit workbook' : 'Submit workbook for grading'}</button>
          </div>
        </form>
        <div id="svSheetInfo" class="hint" style="margin-top:8px">No sheet loaded into the copilot yet.</div>
        <div style="margin-top:12px;border-top:1px solid var(--line);padding-top:12px">
          <div class="s" style="font-weight:700;color:var(--ink);margin-bottom:8px">AI copilot - linked to your sheet</div>
          <div id="svExcelBody" style="max-height:280px;overflow:auto;display:flex;flex-direction:column;gap:8px">
            <p class="s" style="color:var(--muted)">Load your workbook above, then ask anything: "what are the top trends?", "write the XLOOKUP for prices", "standardise the city names".</p>
          </div>
          <form id="svExcelForm" style="display:flex;gap:8px;margin-top:10px">
            <input id="svExcelQ" class="field" style="flex:1;margin:0" placeholder="Ask the copilot about your sheet...">
            <button class="btn btn-ghost">Ask</button>
          </form>
        </div>
        <p class="hint" style="margin-top:10px">${svGradingNote()}</p>
      </div></div>
    <div id="svResults" style="margin-top:16px"></div>`;
  $('svFileForm').addEventListener('submit', (e) => { e.preventDefault(); submitSolve(e.target); });
  $('svExcelForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $('svExcelQ').value.trim(); if (!q) return;
    $('svExcelQ').value = '';
    svExcelAsk(q);
  });
  if (SV_SHEET) $('svSheetInfo').textContent = `Loaded into the copilot: ${SV_SHEET.name}`;
}
function svExcelBubble(text, mine) {
  const body = $('svExcelBody'); if (!body) return null;
  const empty = body.querySelector('p'); if (empty && body.children.length === 1) empty.remove();
  const el = document.createElement('div');
  el.className = 's';
  el.style.cssText = `padding:9px 12px;border-radius:10px;white-space:pre-wrap;line-height:1.55;background:${mine ? 'var(--primary-soft, rgba(124,58,237,.08))' : 'var(--bg)'};border:1px solid var(--line)`;
  el.textContent = text;
  body.appendChild(el);
  body.scrollTop = body.scrollHeight;
  return el;
}
async function svExcelLoad() {
  if (!ME) { gate('Sign in free to use the Excel copilot.'); return; }
  const input = $('svFileForm').file;
  const f = input.files && input.files[0];
  if (!f) { toast('Choose your Excel or CSV file first.', true); return; }
  $('svSheetInfo').textContent = 'Reading your workbook...';
  try {
    const fd = new FormData(); fd.set('file', f);
    const d = await api('/api/open/excel-extract', { method: 'POST', body: fd });
    SV_SHEET = { name: d.name, text: d.text };
    SV_EXCEL_CHAT = [];
    $('svSheetInfo').textContent = `Loaded into the copilot: ${d.name}`;
    svExcelBubble(`Workbook loaded (${d.name}). Preview:\n${d.preview}`, false);
  } catch (e) { $('svSheetInfo').textContent = 'Could not load that file.'; if (!e.handled) toast(e.message, true); }
}
async function svExcelAsk(question) {
  svExcelBubble(question, true);
  const reply = svExcelBubble('Thinking...');
  try {
    const d = await api('/api/open/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'excel', question, sheet: SV_SHEET ? SV_SHEET.text : null, sheet_name: SV_SHEET ? SV_SHEET.name : null, history: SV_EXCEL_CHAT }) });
    if (reply) reply.textContent = d.reply;
    SV_EXCEL_CHAT.push({ role: 'user', content: question }, { role: 'assistant', content: d.reply });
    SV_EXCEL_CHAT = SV_EXCEL_CHAT.slice(-8);
  } catch (e) { if (reply) { reply.textContent = e.message; reply.style.color = 'var(--danger)'; } }
}
function svSyncGutter() {
  const code = $('svCode'), g = $('svGutter'); if (!code || !g) return;
  const n = code.value.split('\n').length || 1;
  let h = ''; for (let i = 1; i <= n; i++) h += `<span>${i}</span>`;
  g.innerHTML = h; g.scrollTop = code.scrollTop;
  if (!code._gutterWired) {
    code._gutterWired = true;
    code.addEventListener('input', svSyncGutter);
    code.addEventListener('scroll', () => { g.scrollTop = code.scrollTop; });
  }
}
function svLocalDataset(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  if (f.size > 20 * 1024 * 1024) { toast('Keep datasets under 20 MB.', true); input.value = ''; return; }
  const reader = new FileReader();
  reader.onload = () => {
    SV_FILES = SV_FILES.filter((x) => x.name !== f.name);
    SV_FILES.push({ name: f.name, bytes: reader.result });
    toast(`${f.name} loaded - read it by name in your code.`);
  };
  reader.readAsArrayBuffer(f);
  input.value = '';
}
function svRunLabel(running) {
  return running
    ? `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>Stop`
    : `<svg viewBox="0 0 24 24" fill="none">${ICONS.play}</svg>Run`;
}
// HTML/CSS/JS (web) runs as a live sandboxed preview, not in the shared
// terminal - toggle which output area shows, same split dashboard.js uses
// for the paid quest workspace's taskLangChanged().
function svLangChanged() {
  const lang = $('svLang').value, web = lang === 'web';
  const term = $('svTerm'), wrap = $('svWebWrap');
  if (term) term.style.display = web ? 'none' : '';
  if (wrap) wrap.style.display = web ? '' : 'none';
  const code = $('svCode');
  if (code && !code.value.trim() && web) code.placeholder = '<!-- Write HTML, CSS (in <style>) and JavaScript (in <script>) here, then press Run for a live preview. -->';
}
function svClearOutput() {
  if (SV_TERM) SV_TERM.clear();
  const log = $('svWebLog'); if (log) log.textContent = '';
  const frame = $('svWebFrame'); if (frame) frame.srcdoc = '';
  const exec = $('svExecTime'); if (exec) exec.textContent = '';
}
async function runSolve() {
  if (!ME) { gate('The compiler needs a free account - the course outline and every task stay open to read without one.'); return; }
  const btn = $('svRunBtn'); const status = $('svStatus'); const exec = $('svExecTime');
  const code = $('svCode').value;
  if (!code.trim()) { status.textContent = 'Write some code first.'; return; }
  const lang = $('svLang').value;
  if (lang === 'web') {
    EchoRun.clearErrorLine($('svCode'));
    const log = $('svWebLog'); if (log) log.textContent = '';
    EchoWeb.preview($('svWebFrame'), code, (kind, text) => {
      if (!log) return;
      log.textContent += (kind === 'error' ? '✗ ' : kind === 'warn' ? '! ' : '› ') + text + '\n';
      log.scrollTop = log.scrollHeight;
    }, (line) => EchoRun.markErrorLine($('svCode'), line));
    status.textContent = 'Preview updated.';
    return;
  }
  if (EchoRun.isRunning()) { EchoRun.cancel(); if (btn) btn.innerHTML = svRunLabel(false); return; }
  if (btn) btn.innerHTML = svRunLabel(true);
  if (exec) exec.textContent = '';
  status.textContent = 'Running…';
  const started = performance.now();
  SV_LAST_RUN = null;
  try {
    const result = await EchoRun.executeAny(lang, code, { term: SV_TERM, files: SV_FILES, editor:$('svCode'), onStatus: (t) => { status.textContent = t; } });
    // A stopped run or a compiler-service failure is not the program's output.
    SV_LAST_RUN = result && !result.infra && !result.stopped ? { code, lang } : null;
    status.innerHTML = result?.ok
      ? `<span class="done"><svg viewBox="0 0 24 24" fill="none"><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/></svg>Done.</span>`
      : `<span style="color:var(--danger);font-weight:700">Fix the highlighted error${result?.errorLine ? ` on line ${result.errorLine}` : ''}.</span>`;
    if (exec) exec.textContent = 'Execution time: ' + ((performance.now() - started) / 1000).toFixed(2) + 's';
  }
  catch (e) { status.textContent = e.message; }
  if (btn) btn.innerHTML = svRunLabel(false);
}
async function submitSolve(fileForm) {
  if (!ME) { gate('Sign in free to submit this task, earn gems, and collect certificates.'); return; }
  const mode = problemMode(CUR_PROBLEM && CUR_PROBLEM.problem);
  const fd = new FormData();
  fd.set('track_key', CUR.track.key);
  fd.set('level', CUR_PROBLEM.level);
  fd.set('pid', CUR_PROBLEM.pid);
  if (mode === 'quiz') {
    const count = ((CUR_PROBLEM.problem.quiz && CUR_PROBLEM.problem.quiz.questions) || []).length;
    const answers = [];
    for (let i = 0; i < count; i++) {
      const picked = fileForm && fileForm.querySelector(`input[name="q${i}"]:checked`);
      if (!picked) { toast(`Answer question ${i + 1} first.`, true); return; }
      answers.push(Number(picked.value));
    }
    fd.set('answers', JSON.stringify(answers));
  } else if (mode === 'prompt') {
    // The Prompt Lab workbook (every prompt + model output) is the submission.
    const entries = SV_LAB[labKey()] || [];
    if (!entries.length) { toast('Run at least one prompt in the lab first - the workbook is what gets graded.', true); return; }
    fd.set('code', entries.map((e, i) => `PROMPT ${i + 1}:\n${e.prompt}\n\nMODEL OUTPUT ${i + 1}:\n${e.reply}`).join('\n\n----------------\n\n').slice(0, 60000));
    fd.set('language', 'prompt');
  } else if (mode === 'evidence' && fileForm) {
    const links=[...fileForm.querySelectorAll('.sv-evidence-link')].map(input=>input.value.trim()).filter(Boolean);
    const files=[...(fileForm.elements.files?.files||[])],notes=fileForm.elements.notes?.value.trim()||'';
    if (!links.length && !files.length && !notes) { toast('Add at least one evidence link, note, or file.', true); return; }
    fd.set('links',JSON.stringify(links));fd.set('notes',notes);
    if(files.length){fd.set('file',files[0]);for(const file of files.slice(1))fd.append('files',file);}
  } else if (fileForm) {
    const files = [...fileForm.file.files];
    if (!files.length) { toast('Choose your file first.', true); return; }
    fd.set('file', files[0]);
    for (const f of files.slice(1)) fd.append('files', f); // multi-file courses (PDF/image packs)
  } else {
    const code = $('svCode').value;
    if (!code.trim()) { toast('Write your solution first.', true); return; }
    fd.set('code', code);
    fd.set('language', $('svLang').value);
    // Send what the program actually printed, if they ran it. The grader used
    // to reason about behaviour from source alone and got it wrong; with the
    // real output it can check against the brief's expected output instead.
    const ran = SV_TERM && typeof SV_TERM.text === 'function' && lastRunMatches(SV_LAST_RUN, code, $('svLang').value) ? SV_TERM.text().trim() : '';
    if (ran) fd.set('output', ran.slice(0, 4000));
  }
  EL.drafts.flushAll();
  const submitContext=CUR.track.key+':'+CUR_PROBLEM.level+':'+CUR_PROBLEM.pid;
  const requestParts=[];for(const [key,value] of fd.entries())requestParts.push([key,value instanceof File ? [value.name,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await value.arrayBuffer()))).join('-')] : value]);
  const requestHash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(requestParts))))).join('-');
  const pendingKey='el:submit:'+ME.id+':'+requestHash;let requestKey;try{requestKey=sessionStorage.getItem(pendingKey)||crypto.randomUUID();sessionStorage.setItem(pendingKey,requestKey);}catch{requestKey=crypto.randomUUID();}fd.set('request_key',requestKey);
  const btn = $('svSubmitBtn') || (fileForm && fileForm.querySelector('button:not([type="button"])'));
  if (btn) { btn.disabled = true; btn.textContent = 'Submitting...'; }
  try {
    const out = await api('/api/open/submit', { method: 'POST', body: fd });
    try{sessionStorage.removeItem(pendingKey);}catch{}
    if(!CUR_PROBLEM||CUR.track.key+':'+CUR_PROBLEM.level+':'+CUR_PROBLEM.pid!==submitContext)return;
    if (out.quiz_result) { toast(out.note); svShowQuizResult(out.quiz_result); }
    else if (out.graded) toast(`Graded ${out.submission.score}% · ${out.submission.gems} gems earned.`);
    else toast(out.note || 'Attempt saved. Check submission history for its status.');
    // Refresh progress and views
    try { CUR.progress = (await api('/api/open/progress?track=' + encodeURIComponent(CUR.track.key))).progress; } catch {}
    drawSolveStatus();
    if ($('svNav')) $('svNav').innerHTML = svNavHtml();
    // Usually a no-op here - grading is asynchronous, so the course completes
    // later and the attempt poll is what raises the congratulations screen.
    // It still matters for the staff-graded path, where the result is instant.
    if (CUR.progress && CUR.progress.certificate) loadCerts();
    maybeCelebrate();
    if ($('svSubmitBtn')) { $('svSubmitBtn').disabled = false; $('svSubmitBtn').textContent = mode === 'quiz' ? 'Retake quiz' : 'Resubmit'; }
  } catch (e) {
    if (!e.handled) toast(e.message, true);
    if (btn) { btn.disabled = false; btn.textContent = 'Submit for grading'; }
  }
}

/* ---------------------------- events (signed in) ---------------------------- */
const EV_KIND_LABEL = { quest: 'Quest', hackathon: 'Hackathon', competition: 'Competition', webinar: 'Webinar' };
const EV_KIND_TAG = { quest: 'Open Quest', hackathon: 'Hackathon', competition: 'Competition', webinar: 'Webinar' };
const EV_LANG_LABEL = { none: 'File or link submission', python: 'Python 3', javascript: 'JavaScript', typescript: 'TypeScript', c: 'C', cpp: 'C++', java: 'Java', go: 'Go', sql: 'SQL', web: 'HTML / CSS / JS' };
const EV_LANG_SHORT = { none: 'Submission', python: 'Python 3', javascript: 'JavaScript', typescript: 'TypeScript', c: 'C', cpp: 'C++', java: 'Java', go: 'Go', sql: 'SQL', web: 'Web' };
const EV_THUMB = {
  quest: { g: 'linear-gradient(135deg,#0FBFA8,#38BDF8)', glyph: '&gt;_ code' },
  hackathon: { g: 'linear-gradient(135deg,#7C3AED,#6366F1)', glyph: '{ } build' },
  competition: { g: 'linear-gradient(135deg,#F59E0B,#F0A82A)', glyph: '&#9733; compete' },
  webinar: { g: 'linear-gradient(135deg,#2A7BD1,#38BDF8)', glyph: '&#9673; live' },
};
const EV_LANG_GLYPH = { python: 'print(...)', javascript: 'console.log', typescript: 'type App', c: '#include', cpp: 'std::cout', java: 'class Main', go: 'fmt.Println', sql: 'SELECT *', web: '&lt;/&gt; html' };

let EV_ALL = [];
let EV_TAB = 'all';
let EV_PAGE = 1;
const EV_PER = 6;

// event-level helpers derived from its problems
function evPoints(ev) { const p = ev.problems || []; return p.length ? p.reduce((s, x) => s + (x.points || 0), 0) : 100; }
function evDiff(ev) { const p = ev.problems || []; if (!p.length) return 'Easy'; const rank = { Easy: 1, Medium: 2, Hard: 3 }; return p.reduce((m, x) => rank[x.difficulty] > rank[m] ? x.difficulty : m, 'Easy'); }
function evDurLabel(ev) { const m = ev.duration_minutes; if (!m) return null; return m < 60 ? `~${m} minute${m === 1 ? '' : 's'}` : `~${Math.round(m / 60)} hour${Math.round(m / 60) === 1 ? '' : 's'}`; }
// A short, static "time left until this date" label for stat tiles - no
// ticking clock, just a glance-able unit (mins/hours/days).
function evTimeLeft(dt) {
  if (!dt) return '—';
  const ms = new Date(String(dt).replace(' ', 'T')).getTime() - Date.now();
  if (isNaN(ms)) return '—';
  if (ms <= 0) return 'Closed';
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'}`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? '' : 's'}`;
  return `${Math.round(hours / 24)} days`;
}
const DIFF_DOT = { Easy: '#1FA36B', Medium: '#D89A00', Hard: '#D14370' };

async function loadEvents() {
  try {
    // Signed out: the public list (titles, kind, fee, dates, joined count) so
    // anyone can SEE what is running; opening one asks for the free sign-in.
    const d = ME ? await api('/api/events') : await api('/api/public/events');
    EV_ALL = (d.events || []).map((e) => ({ problems: [], ...e }));
    renderEvTabs();
    renderEvStats();
    drawEventList();
  } catch (e) { $('evList').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}

// ShipLens lives only in its own section (the ShipLens nav link). Every
// Events tab leaves it out.
function evTabFilter(tab, ev) {
  if (tab === 'hackathons') return ev.series_kind === 'shiplens';
  if (ev.series_kind === 'shiplens') return false;
  if (tab === 'all') return true;
  if (tab === 'quests') return ev.kind === 'quest';
  if (tab === 'hackathons') return ev.series_kind === 'shiplens';
  if (tab === 'live') return ev.status === 'live';
  if (tab === 'webinars') return ev.kind === 'webinar';
  return true;
}
function renderEvTabs() {
  const defs = [
    ['all', 'All Events'], ['quests', 'Open Quests'],
    ['live', 'Live Events'], ['webinars', 'Webinars'],
  ];
  $('evTabs').innerHTML = EV_TAB === 'hackathons' ? '' : defs.map(([k, label]) => {
    const n = EV_ALL.filter((e) => evTabFilter(k, e)).length;
    return `<button class="ev-tab ${EV_TAB === k ? 'active' : ''}" onclick="setEvTab('${k}')">${label}${n ? ` (${n})` : ''}</button>`;
  }).join('');
  const shipLensMode = EV_TAB === 'hackathons';
  $('tab-events').classList.toggle('shiplens-mode', shipLensMode);
  $('shipLensHub').hidden = !shipLensMode;
  if (shipLensMode) renderShipLensHub();
  if ($('tab-events').style.display !== 'none') document.querySelectorAll('.open-nav .nlink[data-tab="events"]').forEach((link) => {
    const active = Boolean(link.dataset.shiplensNav) === shipLensMode;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
}
function setEvTab(k) { EV_TAB = k; EV_PAGE = 1; renderEvTabs(); drawEventList(); pushNav({v:'events',shiplens:k === 'hackathons'}); }

function shipLensDate(value) {
  if (!value) return 'To be announced';
  const date = new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? esc(String(value)) : esc(date.toLocaleDateString('en-PK', {day:'numeric',month:'long',year:'numeric'}));
}
function renderShipLensHub() {
  const rows = EV_ALL.filter((event) => event.series_kind === 'shiplens');
  const cards = rows.length ? rows.map((event) => {
    const project = event.problems?.[0];
    const closes = event.shiplens_schedule?.reg_closes || event.ends_at;
    const phase = event.shiplens_phase || event.status || 'upcoming';
    const phaseLabel = {registration:'Registration open',submission:'Build window open',pending:'Brief opens soon',grading:'Under review',closed:'Completed'}[phase] || 'Upcoming';
    return `<article class="sl-showcase-card">
      <div class="sl-showcase-art" aria-hidden="true"><span class="sl-showcase-orbit"></span><span class="sl-showcase-window"><span class="sl-showcase-window-bar"></span><span class="sl-showcase-code">&lt; / &gt;</span><span class="sl-showcase-lines"></span></span></div>
      <div class="sl-showcase-copy"><span class="sl-edition">${esc(event.title)}</span><span class="sl-phase">${esc(phaseLabel)}</span><h3>${esc(project?.title || event.title)}</h3><p>${esc((event.description || '').slice(0, 170))}${(event.description || '').length > 170 ? '…' : ''}</p></div>
      <div class="sl-showcase-foot"><span>Registration: ${shipLensDate(closes)}</span><span>Team: 1–2</span><button type="button" onclick="openOpenEvent(${Number(event.id)})" aria-label="View ${esc(event.title)}">View challenge <span aria-hidden="true">↗</span></button></div>
    </article>`;
  }).join('') : '<div class="sl-empty">No ShipLens series is open for browsing yet. Check back for the next brief.</div>';
  $('shipLensHub').innerHTML = `<div class="sl-hero">
    <div class="sl-hero-copy"><span class="sl-hero-kicker">Monthly build competition</span><h1>Ship<span>Lens</span></h1><h2>Build. Compete. Ship. Stand out.</h2><p>Turn a real brief into a working, portfolio-ready project. Build with a team of one or two, publish your code, deploy your work and defend your decisions.</p><div class="sl-hero-actions"><button type="button" class="sl-primary-link" onclick="document.getElementById('slChallengeList').scrollIntoView({behavior:'smooth'})">Explore challenges <span aria-hidden="true">→</span></button><button type="button" class="sl-secondary-link" onclick="document.getElementById('slHow').scrollIntoView({behavior:'smooth'})">How it works</button></div></div>
    <div class="sl-hero-visual" aria-hidden="true"><div class="sl-visual-ring"></div><div class="sl-visual-laptop"><div class="sl-visual-screen"><span>&lt;ship /&gt;</span><i></i><i></i><i></i></div></div><span class="sl-float sl-float-build">&lt;/&gt; Build</span><span class="sl-float sl-float-ship">↗ Ship</span><span class="sl-float sl-float-win">✦ Compete</span></div>
  </div>
  <div class="sl-benefits" id="slHow"><div><b>◎</b><strong>Real-world challenges</strong><span>Work from a practical brief with clear deliverables.</span></div><div><b>▤</b><strong>Show your work</strong><span>Share source code and a live project reviewers can explore.</span></div><div><b>◇</b><strong>Earn recognition</strong><span>Receive judging feedback and compete for recognition.</span></div><div><b>♧</b><strong>Grow with the community</strong><span>Build alongside peers and learn by shipping.</span></div></div>
  <div class="sl-section-head" id="slChallengeList"><div><span>THE CURRENT SERIES</span><h2>ShipLens challenges</h2></div><p>Dates and project details come from each live competition.</p></div><div class="sl-showcase-grid">${cards}</div>`;
}

function renderEvStats() {
  const events = EV_ALL.filter((e) => e.series_kind !== 'shiplens');
  const quests = events.filter((e) => e.kind === 'quest').length;
  const webinars = events.filter((e) => e.kind === 'webinar').length;
  const live = events.filter((e) => e.status === 'live').length;
  const gems = (ME && ME.gamify && ME.gamify.gems) || 0;
  const ic = {
    q: '<path d="M4 5h16M4 12h16M4 19h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    t: '<path d="M6 4h12v3a6 6 0 0 1-12 0V4zM9 15h6M12 15v4M8 21h8" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    l: '<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M6 6a8 8 0 0 0 0 12M18 6a8 8 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    g: '<path d="M6 3h12l3.5 5.5L12 21 2.5 8.5 6 3z" fill="currentColor" opacity=".9"/>',
    p: '<circle cx="9" cy="8" r="3.2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.5a3 3 0 0 1 0 5.5M21 20c0-2.4-1.4-4.5-3.5-5.4" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  };
  const cell = (cls, icon, val, label) => `<div class="ev-stat ${cls}"><span class="ev-stat-ic"><svg viewBox="0 0 24 24" fill="none">${icon}</svg></span><div><b>${val}</b><span>${label}</span></div></div>`;
  $('evStats').innerHTML =
    cell('c1', ic.q, quests, 'Open Quests') +
    cell('c2', ic.t, webinars, 'Webinars') +
    cell('c3', ic.l, live, 'Live Events') +
    cell('c4', ic.g, gems.toLocaleString(), 'My Gems Earned');
}

function evThumb(ev) {
  const base = EV_THUMB[ev.kind] || EV_THUMB.quest;
  const glyph = (ev.compiler && EV_LANG_GLYPH[ev.compiler]) || base.glyph;
  return `<div class="ev-thumb" style="background:${base.g}"><span class="glyph">${glyph}</span></div>`;
}
function evKindClass(ev) { return ev.status === 'live' && ev.kind !== 'quest' ? 'live' : ev.kind; }
function evKindTag(ev) { return ev.series_kind === 'shiplens' ? 'ShipLens' : ev.status === 'live' && ev.kind === 'webinar' ? 'Live Event' : (EV_KIND_TAG[ev.kind] || ev.kind); }

function drawEventList() {
  const fmtDeadline = (d) => { try { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return d; } };
  const q = ($('evSearch').value || '').toLowerCase().trim();
  const fd = $('evDiff').value, fl = $('evLang').value, fdur = $('evDur').value, sort = $('evSort').value;
  let rows = EV_ALL.filter((e) => evTabFilter(EV_TAB, e));
  if (q) rows = rows.filter((e) => (e.title + ' ' + (e.description || '')).toLowerCase().includes(q));
  if (fd) rows = rows.filter((e) => (e.problems || []).some((p) => p.difficulty === fd) || (!( e.problems || []).length && fd === 'Easy'));
  if (fl) rows = rows.filter((e) => (e.compiler || 'none') === fl);
  if (fdur) rows = rows.filter((e) => { const m = e.duration_minutes || 0; return fdur === 'short' ? (m && m < 15) : fdur === 'mid' ? (m >= 15 && m <= 60) : m > 60; });
  if (sort === 'old') rows.sort((a, b) => a.id - b.id);
  else if (sort === 'points') rows.sort((a, b) => evPoints(b) - evPoints(a));
  else rows.sort((a, b) => b.id - a.id);

  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / EV_PER));
  if (EV_PAGE > pages) EV_PAGE = pages;
  const slice = rows.slice((EV_PAGE - 1) * EV_PER, EV_PAGE * EV_PER);

  if (!total) { $('evList').innerHTML = '<div class="empty">No events match your filters right now - try clearing them, or watch the Announcements tab.</div>'; $('evPager').innerHTML = ''; return; }

  const clock = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const star = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3z" stroke="currentColor" stroke-width="1.6"/></svg>';
  const langI = '<svg viewBox="0 0 24 24" fill="none"><path d="m8 8-4 4 4 4M16 8l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  $('evList').innerHTML = slice.map((ev) => {
    const diff = evDiff(ev);
    const durL = evDurLabel(ev);
    const cta = !ME ? 'Sign in to join' : ev.my_entry ? 'Continue' : ev.kind === 'webinar' ? 'Join Live' : ev.kind === 'quest' ? 'Open Quest' : 'View Details';
    const pill = ev.my_entry ? '<span class="ev-pill reg">Registered</span>'
      : ev.status === 'upcoming' ? '<span class="ev-pill up">Upcoming</span>'
      : ev.entry === 'paid' ? `<span class="ev-pill paid">PKR ${ev.fee_pkr}</span>`
      : '<span class="ev-pill free">Free</span>';
    const avg = ev.my_progress && ev.my_progress.avg != null
      ? `<span class="ev-avg">Average so far: ${ev.my_progress.avg}%</span>`
      : '';
    return `<div class="ev-row${ev.series_kind === 'shiplens' ? ' shiplens-event-row' : ''}" onclick="openOpenEvent(${ev.id})" style="cursor:pointer">
      ${evThumb(ev)}
      <div class="ev-body">
        <span class="ev-kind ${evKindClass(ev)}">${evKindTag(ev)}</span>
        <h4>${esc(ev.title)}</h4>
        <div class="desc">${esc(ev.description || 'Join this event and start earning gems.')}</div>
        ${ev.series_kind === 'shiplens' ? `<div class="s" style="margin-top:6px">${esc(ev.problems?.[0]?.difficulty || 'Project')}: ${esc(ev.problems?.[0]?.title || 'ShipLens project')} · Teams of 1–2 · PKR ${Number(ev.fee_pkr).toLocaleString()}</div>
          <details onclick="event.stopPropagation()" style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;color:var(--primary)">Preview project</summary>${ShipLensUI.projectCard(ev.problems?.[0], esc, ev.shiplens_schedule)}</details>` : ''}
        <div class="ev-meta">
          <span class="m">${star} ${evPoints(ev)} pts</span>
          <span class="m">${langI} ${EV_LANG_SHORT[ev.compiler] || 'Submission'}</span>
          <span class="m"><span class="dot" style="background:${DIFF_DOT[diff]}"></span>${diff}</span>
          ${durL ? `<span class="m">${clock} ${durL}</span>` : ''}
          ${ev.deadline ? `<span class="m" style="color:var(--danger)">${clock} Due ${fmtDeadline(ev.deadline)}</span>` : ''}
        </div>
      </div>
      <div class="ev-aside" onclick="event.stopPropagation()">
        ${pill}
        <button class="ev-cta ${ev.my_entry ? 'solid' : ''}" onclick="openOpenEvent(${ev.id})">${cta}</button>
        ${avg}
      </div>
    </div>`;
  }).join('');

  // pager
  if (pages <= 1) { $('evPager').innerHTML = ''; return; }
  let btns = `<button ${EV_PAGE === 1 ? 'disabled' : ''} onclick="evGoPage(${EV_PAGE - 1})">&lsaquo;</button>`;
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - EV_PAGE) <= 1) btns += `<button class="${i === EV_PAGE ? 'active' : ''}" onclick="evGoPage(${i})">${i}</button>`;
    else if (i === EV_PAGE - 2 || i === EV_PAGE + 2) btns += '<button disabled>…</button>';
  }
  btns += `<button ${EV_PAGE === pages ? 'disabled' : ''} onclick="evGoPage(${EV_PAGE + 1})">&rsaquo;</button>`;
  $('evPager').innerHTML = btns;
}
function evGoPage(p) { EV_PAGE = p; drawEventList(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
async function loadCerts() {
  try {
    const d = await api('/api/certificates/mine');
    if (!d.certificates.length) { $('certBox').innerHTML = ''; return; }
    $('certBox').innerHTML = `<div class="card"><div class="card-head"><h3>My certificates</h3><span class="s" style="color:var(--muted)">QR-verified · Share to LinkedIn</span></div>
      <div class="card-body tight">${d.certificates.map((c) => `
        <div class="list-row" style="padding:10px 4px">
          <div class="grow"><div class="t">${esc(c.title)}</div>
            <div class="s" style="color:var(--muted)">${esc(c.kind)} · ${esc(c.completion_date)} · Serial <span class="mono">${esc(c.serial)}</span></div></div>
          <a class="btn btn-teal btn-sm" href="${esc(c.url)}" target="_blank" rel="noopener">View and download</a>
        </div>`).join('')}</div></div>`;
  } catch { $('certBox').innerHTML = ''; }
}
/* ------------------------------- my profile (v18) -------------------------------
 * Open (free) accounts' own dashboard: gems/stage/streak, every free quest
 * track attempted, hackathons and events joined, challenges, certificates,
 * and self-service password change (or first-time set, for Google accounts).
 */
function openProfileTab() { openTab('profile'); loadProfile(); }
function profFmtDate(d) {
  if (!d) return '—';
  try { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return d; }
}
/* --------------------------- profile: my courses ---------------------------
 * The profile used to be one long scroll of five cards. It is now four named
 * panels, opening on the one a learner actually comes here for: which courses
 * they are studying, how far in they are, and what unlocks next.
 */
let PROF_PANEL = 'courses';
const PROF_PANELS = [['courses', 'My courses'], ['achievements', 'Achievements'], ['activity', 'Activity'], ['account', 'Account']];
function profSubTab(key) {
  PROF_PANEL = key;
  for (const [k] of PROF_PANELS) {
    const panel = $('profPanel-' + k), tab = $('profTab-' + k);
    if (panel) panel.hidden = k !== key;
    if (tab) tab.classList.toggle('active', k === key);
  }
}
window.profSubTab = profSubTab;
function profPanelNav() {
  return `<div class="prof-tabs" role="tablist">${PROF_PANELS.map(([k, label]) =>
    `<button type="button" id="profTab-${k}" class="prof-tab${k === PROF_PANEL ? ' active' : ''}" role="tab" onclick="profSubTab('${k}')">${esc(label)}</button>`).join('')}</div>`;
}
function whenText(iso) {
  if (!iso) return '';
  const mins = Math.round((Date.parse(iso) - Date.now()) / 60000);
  if (!Number.isFinite(mins) || mins <= 0) return 'now';
  if (mins < 60) return `in ${mins} min`;
  const hours = Math.round(mins / 60);
  return hours < 48 ? `in ${hours} hour${hours === 1 ? '' : 's'}` : `in ${Math.round(hours / 24)} days`;
}
/** One studied course: progress, which module is live, and the next unlock. */
function profCourseCard(c) {
  const total = (c.required_total || 0) + (c.capstone ? 1 : 0);
  const done = (c.required_passed || 0) + (c.capstone?.passed ? 1 : 0);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const pace = c.pace || null;
  const openMod = pace?.modules?.find((m) => m.status === 'open');
  const nextMod = pace?.modules?.find((m) => m.status === 'available' || m.status === 'locked');
  const holding = Number(pace?.awaiting_grades || 0);
  const pendingSeat = c.active === false;
  let next;
  if (pendingSeat) next = c.confirmation_note || 'Your seat is being confirmed.';
  else if (c.completed) next = 'Course complete - your certificate has been issued.';
  else if (holding) next = `${holding} submission${holding > 1 ? 's' : ''} being graded - results due ${whenText(pace.next_release)}, and the next module opens with them.`;
  else if (openMod) next = `Module ${openMod.no} is open${openMod.title ? ': ' + esc(openMod.title) : ''}.`;
  else if (nextMod && nextMod.status === 'available') next = `Module ${nextMod.no} is ready to start.`;
  else if (nextMod && nextMod.unlocks_at) next = `Module ${nextMod.no} unlocks ${whenText(nextMod.unlocks_at)}.`;
  else if (nextMod) next = esc(nextMod.reason || 'Waiting on your last grade.');
  else next = 'Ready when you are.';
  return `<div class="prof-course">
    <div class="prof-course-head">
      <div class="grow">
        <div class="t">${esc(c.title)}</div>
        <div class="s" style="color:var(--muted)">${c.course_code ? esc(c.course_code) + ' &middot; ' : ''}${done}/${total || '?'} assessments passed${c.assignment_average != null ? ' &middot; average ' + c.assignment_average + '%' : ''}</div>
      </div>
      <span class="grade-chip ${c.completed ? 'ok' : pendingSeat ? 'none' : 'wait'}">${c.completed ? 'Completed' : pendingSeat ? 'Confirming' : 'Studying'}</span>
    </div>
    <div class="cl-bar"><div class="cl-fill" style="width:${pct}%"></div></div>
    <div class="prof-course-foot">
      <span class="s">${next}</span>
      <button type="button" class="btn ${pendingSeat ? 'btn-ghost' : 'btn-teal'} btn-sm" onclick="openCourse('${esc(c.track_key)}')">${c.completed ? 'Review' : pendingSeat ? 'View syllabus' : 'Continue'}</button>
    </div>
  </div>`;
}
function profReservedCard(w) {
  return `<div class="prof-course reserved">
    <div class="prof-course-head">
      <div class="grow">
        <div class="t">${esc(w.title)}</div>
        <div class="s" style="color:var(--muted)">${w.course_code ? esc(w.course_code) + ' &middot; ' : ''}Seat reserved - we will email you the day it opens.</div>
      </div>
      <span class="grade-chip none">Reserved</span>
    </div>
  </div>`;
}
function profTrackRow(t) {
  const pct = t.required_total ? Math.round((t.required_passed + (t.capstone?.passed ? 1 : 0)) / (t.required_total + (t.capstone ? 1 : 0)) * 100) : (t.total ? Math.round((t.graded / t.total) * 100) : 0);
  return `<div class="list-row">
    <div class="grow">
      <div class="t">${esc(t.title)}${t.free ? ' <span class="kbadge quest">Free course</span>' : ''}</div>
      <div class="s" style="color:var(--muted)">${t.graded}/${t.total} assignments graded${t.assignment_average != null ? ' &middot; assignment average ' + t.assignment_average + '%' : t.avg != null ? ' &middot; avg ' + t.avg + '%' : ''}${t.capstone ? ' &middot; capstone ' + (t.capstone.passed ? 'passed' : t.capstone.submitted ? 'submitted' : 'pending') : ''}${t.weighted_score != null ? ' &middot; final ' + t.weighted_score + '%' : ''} &middot; ${t.gems} gems earned</div>
      <div class="cl-bar" style="margin-top:6px;max-width:280px"><div class="cl-fill" style="width:${pct}%"></div></div>
    </div>
    <span class="grade-chip ${t.passed ? 'ok' : (t.complete ? 'wait' : 'none')}">${t.passed ? 'Passed' : (t.complete ? 'Completed' : 'In progress')}</span>
  </div>`;
}
function profHackRow(h) {
  const cls = h.status === 'ended' ? (h.score != null ? 'ok' : 'none') : 'wait';
  return `<div class="list-row">
    <div class="grow"><div class="t">${esc(h.title)}</div>
      <div class="s" style="color:var(--muted)">Team: ${esc(h.team_name)} &middot; registered ${profFmtDate((h.registered_at || '').slice(0, 10))}${h.submitted ? ' &middot; submitted' : ''}${h.score != null ? ' &middot; score ' + h.score + '%' : ''}</div></div>
    <span class="grade-chip ${cls}">${esc(h.status)}</span>
  </div>`;
}
function profEventRow(e) {
  const cls = ['ended', 'closed'].includes(e.status) ? (e.score != null ? 'ok' : 'none') : 'wait';
  return `<div class="list-row">
    <div class="grow"><div class="t">${esc(e.title)} <span class="kbadge ${e.kind === 'webinar' ? 'webinar' : e.kind === 'hackathon' ? 'hackathon' : 'quest'}">${esc(e.kind)}</span></div>
      <div class="s" style="color:var(--muted)">registered ${profFmtDate((e.registered_at || '').slice(0, 10))}${e.submitted ? ' &middot; submitted' : ''}${e.score != null ? ' &middot; score ' + e.score + '%' : ''}</div></div>
    <span class="grade-chip ${cls}">${esc(e.status)}</span>
  </div>`;
}
function profChallRow(c) {
  const cls = { approved: 'ok', pending: 'wait', rejected: 'none' }[c.status] || 'none';
  return `<div class="list-row">
    <div class="grow"><div class="t">${esc(c.title)}</div></div>
    <span class="grade-chip ${cls}">${c.status === 'approved' ? 'Solved &middot; ' + c.gems + ' gems' : esc(c.status)}</span>
  </div>`;
}
function profCertRow(c) {
  return `<div class="list-row">
    <div class="grow"><div class="t">${esc(c.title)}</div>
      <div class="s" style="color:var(--muted)">${esc(c.kind)} &middot; ${profFmtDate(c.completion_date)} &middot; Serial <span class="mono">${esc(c.serial)}</span></div></div>
    <a class="btn btn-teal btn-sm" href="${esc(c.url)}" target="_blank" rel="noopener">View</a>
  </div>`;
}
async function loadProfile() {
  const box = $('profileBox');
  if (!ME) { box.innerHTML = gateCardHtml('Sign in to see your profile.'); return; }
  box.innerHTML = '<div class="empty">Loading&hellip;</div>';
  let d;
  try { d = await api('/api/my/open-profile'); }
  catch (e) { box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
  const p = d.profile;
  await loadMyEnrollments();
  // At most two courses can be active, so this is two requests at worst.
  await Promise.all(MY_COURSES.filter((c) => !c.completed).map(async (c) => {
    try {
      const r = await api('/api/open/progress?track=' + encodeURIComponent(c.track_key));
      const pendingDue = Object.values(r.progress?.submissions || {}).filter((s) => s.grade_pending).map((s) => s.grade_due_by).filter(Boolean).sort();
      c.pace = { modules: r.progress?.modules || [], awaiting_grades: r.progress?.awaiting_grades || 0, next_release: pendingDue[0] || null };
    } catch { /* a course whose pacing will not load still renders its progress */ }
  }));
  const slotNote = MY_SLOTS.active >= MY_SLOTS.limit
    ? `You are studying ${MY_SLOTS.active} of ${MY_SLOTS.limit} courses. Finish one to start another.`
    : `You are studying ${MY_SLOTS.active} of ${MY_SLOTS.limit} courses - ${MY_SLOTS.limit - MY_SLOTS.active} slot${MY_SLOTS.limit - MY_SLOTS.active === 1 ? '' : 's'} free.`;
  box.innerHTML = `
    <div class="card"><div class="card-body" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
      <span class="av-sm" style="width:64px;height:64px;font-size:24px;flex:none">${p.avatar ? `<img src="${esc(p.avatar)}" alt="">` : esc((p.name || '?').charAt(0).toUpperCase())}</span>
      <div style="flex:1;min-width:220px">
        <div style="font-size:19px;font-weight:700;font-family:var(--font-display)">${esc(p.name)}</div>
        <div class="s" style="color:var(--muted)">Reg no <span class="mono">${esc(p.reg_no || '—')}</span>${p.email ? ' &middot; ' + esc(p.email) : ''} &middot; member since ${profFmtDate(p.member_since)}</div>
        <div class="s" style="margin-top:4px">${esc(p.stage.name)} stage</div>
      </div>
      <div style="display:flex;gap:22px;text-align:center">
        <div><div style="font-family:var(--font-display);font-size:22px;color:var(--ink)">${p.gems.toLocaleString()}</div><div class="s" style="color:var(--muted-2);font-size:11px;text-transform:uppercase">Gems</div></div>
        <div><div style="font-family:var(--font-display);font-size:22px;color:var(--ink)">${p.streak}</div><div class="s" style="color:var(--muted-2);font-size:11px;text-transform:uppercase">Streak</div></div>
        <div><div style="font-family:var(--font-display);font-size:22px;color:var(--ink)">${p.best_streak}</div><div class="s" style="color:var(--muted-2);font-size:11px;text-transform:uppercase">Best</div></div>
      </div>
    </div></div>

    ${profPanelNav()}

    <div id="profPanel-courses"${PROF_PANEL === 'courses' ? '' : ' hidden'}>
      <div class="card"><div class="card-head"><h3>Courses I am studying</h3><span class="s" style="color:var(--muted)">${MY_SLOTS.active}/${MY_SLOTS.limit} slots</span></div>
        <div class="card-body">
          <p class="s" style="color:var(--muted);margin-bottom:12px">${esc(slotNote)} One module opens per day, and grades are released 12 hours after you submit.</p>
          ${MY_COURSES.length ? MY_COURSES.map(profCourseCard).join('') : `<div class="empty">No courses yet - <a href="/open#free">browse the free courses</a>.</div>`}
        </div></div>

      ${MY_WAITLIST.length ? `<div class="card"><div class="card-head"><h3>Seats reserved</h3><span class="s" style="color:var(--muted)">${MY_WAITLIST.length} course${MY_WAITLIST.length > 1 ? 's' : ''}</span></div>
        <div class="card-body">
          <p class="s" style="color:var(--muted);margin-bottom:12px">These courses have not launched yet. A reservation costs neither money nor a course slot.</p>
          ${MY_WAITLIST.map(profReservedCard).join('')}
        </div></div>` : ''}
    </div>

    <div id="profPanel-achievements"${PROF_PANEL === 'achievements' ? '' : ' hidden'}>
      <div class="card"><div class="card-head"><h3>Certificates</h3><span class="s" style="color:var(--muted)">${p.certificates.length} earned</span></div>
        <div class="card-body tight">${p.certificates.length ? p.certificates.map(profCertRow).join('') : '<div class="empty">Complete a free course to earn your first certificate.</div>'}</div></div>

      <div class="card"><div class="card-head"><h3>All courses &amp; quests</h3><span class="s" style="color:var(--muted)">${p.tracks.length} joined</span></div>
        <div class="card-body tight">${p.tracks.length ? p.tracks.map(profTrackRow).join('') : `<div class="empty">No courses joined yet - <a href="/open#free">browse free courses</a>.</div>`}</div></div>

      <div class="card"><div class="card-head"><h3>Challenges</h3><span class="s" style="color:var(--muted)">${p.challenges.length} attempted</span></div>
        <div class="card-body tight">${p.challenges.length ? p.challenges.map(profChallRow).join('') : '<div class="empty">No challenges attempted yet.</div>'}</div></div>
    </div>

    <div id="profPanel-activity"${PROF_PANEL === 'activity' ? '' : ' hidden'}>
      <div class="card"><div class="card-head"><h3>Hackathons</h3><span class="s" style="color:var(--muted)">${p.hackathons.length} joined</span></div>
        <div class="card-body tight">${p.hackathons.length ? p.hackathons.map(profHackRow).join('') : '<div class="empty">No hackathons joined yet.</div>'}</div></div>

      <div class="card"><div class="card-head"><h3>Events</h3><span class="s" style="color:var(--muted)">${p.events.length} joined</span></div>
        <div class="card-body tight">${p.events.length ? p.events.map(profEventRow).join('') : '<div class="empty">No events joined yet.</div>'}</div></div>
    </div>

    <div id="profPanel-account"${PROF_PANEL === 'account' ? '' : ' hidden'}>

    <div class="card"><div class="card-head"><h3>Account</h3></div>
      <div class="card-body">
        <div class="form-msg" id="pwMsg"></div>
        <form id="pwForm">
          ${p.has_password ? `<label class="field"><span>Current password</span><input name="current" type="password" required></label>` : `<p class="s" style="color:var(--muted);margin-bottom:10px">You signed up with Google and don't have a password yet - set one below as a backup way to sign in.</p>`}
          <label class="field"><span>New password</span><input name="next" type="password" minlength="8" required placeholder="At least 8 characters"></label>
          <button class="btn btn-primary" id="pwBtn">${p.has_password ? 'Change password' : 'Set password'}</button>
        </form>
      </div></div>
    </div>`;
  $('pwForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const btn = $('pwBtn'); btn.disabled = true;
    const el = $('pwMsg'); el.className = 'form-msg'; el.textContent = '';
    try {
      await api('/api/me/password', { method: 'POST', body: JSON.stringify({ current: f.current ? f.current.value : undefined, next: f.next.value }) });
      el.className = 'form-msg ok'; el.textContent = 'Saved.'; f.reset();
      if (!p.has_password) loadProfile();
    } catch (err) { el.className = 'form-msg err'; el.textContent = err.message; }
    btn.disabled = false;
  });
}

/* ---------------------- event detail (full page) ---------------------- */
let CUR_EV_PID = null;   // selected problem on the detail page
let EV_OUT_TERM = null;  // output terminal for the code editor
let EV_CD_TIMER = null;  // countdown interval
let EV_EDITOR_LIGHT = false;

function evRunnableLang(ev) { return ['python', 'javascript', 'typescript', 'c', 'cpp', 'java', 'go', 'sql', 'web'].includes(ev.compiler) ? ev.compiler : null; }
function evCurProblem() { const ps = (CUR_EVENT && CUR_EVENT.event.problems) || []; const pid = CUR_EVENT?.event?.series_kind === 'shiplens' && CUR_EVENT?.my_entry?.challenge_pid ? CUR_EVENT.my_entry.challenge_pid : CUR_EV_PID; return ps.find((p) => p.pid === pid) || ps[0] || null; }
function evDraftKey(eid, pid) { return `echoev:${eid}:${pid || 0}:${(ME && ME.id) || 0}`; }

async function openOpenEvent(id) {
  if (!ME) {
    const publicEvent = EV_ALL.find((event) => Number(event.id) === Number(id));
    if (publicEvent?.series_kind !== 'shiplens') { gate('Join with a free account to enter an event and save your submissions.'); return; }
    CUR_EVENT = {event:publicEvent,my_entry:null,can_participate:false,participate_msg:'Sign in to register or submit.',my_submissions:{},my_progress:null,board:[],comments:[]};
    CUR_EV_PID = publicEvent.problems?.[0]?.pid || null;
    renderEventDetail();
    openTab('eventDetail');
    return;
  }
  try {
    const d = await api(`/api/events/${id}`);
    CUR_EVENT = d;
    const ps = d.event.problems || [];
    CUR_EV_PID = d.event.series_kind === 'shiplens' && d.my_entry?.challenge_pid ? d.my_entry.challenge_pid : ps.length ? ps[0].pid : null;
    renderEventDetail();
    openTab('eventDetail');
  } catch (e) { toast(e.message, true); }
}
function backToEventList() { navigateOpen({v:'events',shiplens:CUR_EVENT?.event?.series_kind === 'shiplens'}); }

function evCompact(dt) {
  if (!dt) return null;
  const d = new Date(String(dt).replace(' ', 'T'));
  if (isNaN(d)) return null;
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
}
function evCalLink(ev) {
  const s = evCompact(ev.starts_at || ev.ends_at), e = evCompact(ev.ends_at || ev.starts_at);
  if (!s || !e) return null;
  const q = new URLSearchParams({ action: 'TEMPLATE', text: ev.title, dates: `${s}/${e}`, details: (ev.description || '').slice(0, 400) });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

function renderEventDetail() {
  const d = CUR_EVENT, ev = d.event;
  const p = evCurProblem();
  const points = p ? p.points : (ev.problems || []).reduce((s, x) => s + (x.points || 0), 0) || 100;
  const diff = p ? DIFF(p.difficulty) : evDiff(ev);
  const durL = evDurLabel(ev);
  const prog = d.my_progress;
  const clock = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const star = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3z" stroke="currentColor" stroke-width="1.6"/></svg>';
  const langI = '<svg viewBox="0 0 24 24" fill="none"><path d="m8 8-4 4 4 4M16 8l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const checkI = '<svg viewBox="0 0 24 24" fill="none"><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/></svg>';

  // ---- icon rail (left) ----
  const railDefs = [
    ['overview', 'Overview', '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>'],
    ['submissions', ev.kind === 'webinar' ? 'Join' : 'Submissions', '<path d="M4 4h16v12H4z"/><path d="M8 20h8M12 16v4"/>'],
    ['leaderboard', 'Leaderboard', '<path d="M8 21V9M16 21V5M4 21h16"/>'],
    ['discussion', 'Discussion', '<path d="M5 5h14v10H9l-4 4z"/>'],
  ];
  const cCount = (d.comments || []).length;
  const rail = `<div class="evd-rail">${railDefs.map(([k, label, path]) =>
    `<a onclick="evNavGo('${k}')" data-sec="${k}"><svg viewBox="0 0 24 24">${path}</svg>${label}${k === 'discussion' && cCount ? `<span class="cnt">${cCount}</span>` : ''}</a>`).join('')}</div>`;

  // ---- gradient hero banner ----
  const heroPills = (ev.series_kind === 'shiplens' ? [
    `<span class="ehd-pill">Team: 1–2 members</span>`,
    `<span class="ehd-pill">Entry: PKR ${Number(ev.fee_pkr || 0).toLocaleString()}</span>`,
    ev.shiplens_schedule?.submission_deadline ? `<span class="ehd-pill">Submit by ${shipLensDate(ev.shiplens_schedule.submission_deadline)}</span>` : '',
  ] : [
    `<span class="ehd-pill"><span class="dot" style="background:${DIFF_DOT[diff]}"></span>${diff}</span>`,
    `<span class="ehd-pill">${star}${points} pts</span>`,
    `<span class="ehd-pill">${langI}${EV_LANG_SHORT[ev.compiler] || 'Submission'}</span>`,
    durL ? `<span class="ehd-pill">${clock}${durL}</span>` : '',
    ev.auto_certificate ? `<span class="ehd-pill">${checkI}Certificate at ${ev.pass_mark}%+</span>` : '',
  ]).join('');
  const heroSub = ev.series_kind === 'shiplens' ? (p ? `${esc(diff)}: ${esc(p.title)}` : '') : '';
  const hero = `<div class="evd-hero${ev.series_kind === 'shiplens' ? ' sl-detail-hero' : ''}">
    <span class="ehd-badge">${evKindTag(ev)}</span>
    <h2>${esc(ev.title)}</h2>
    ${heroSub ? `<div class="ehd-sub">${heroSub}</div>` : ''}
    <div class="ehd-desc">${esc((ev.description || '').slice(0, 220))}${(ev.description || '').length > 220 ? '…' : ''}</div>
    ${ev.series_kind === 'shiplens' ? '<div class="sl-detail-mantra">Build it <span>→</span> Ship it <span>→</span> Defend it</div>' : ''}
    <div class="ehd-pills">${heroPills}</div>
    <div class="ehd-glyph"><svg viewBox="0 0 24 24"><path d="M3 17l3-9 3 6 3-11 3 9 3-5 3 10" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  </div>`;

  // ---- middle column sections ----
  const fmtDT = (v) => v ? esc(String(v).replace('T', ' ')) : '—';
  const slTba = (v) => v ? esc(String(v).replace('T', ' ')) : 'to be announced';
  const banner = ev.auto_grade
    ? `<div class="evd-banner">${checkI}<span>Submissions are graded instantly. Correct logic earns at least a passing grade.</span></div>` : '';

  // ---- overview stat tiles ----
  const closesAt = ev.series_kind === 'shiplens' ? ev.shiplens_schedule?.reg_closes : ev.ends_at;
  const statsRow = ev.series_kind === 'shiplens' ? `<div class="ev-stats" style="margin-bottom:16px">
    <div class="ev-stat c2"><span class="ev-stat-ic">◷</span><div><b>${shipLensDate(ev.shiplens_schedule?.submission_deadline)}</b><span>Project deadline</span></div></div>
    <div class="ev-stat c4"><span class="ev-stat-ic">✦</span><div><b>${esc(({registration:'Registration',pending:'Brief release',submission:'Build window',grading:'Judging',closed:'Completed'})[ev.shiplens_phase] || 'Upcoming')}</b><span>Current phase</span></div></div>
  </div>` : `<div class="ev-stats" style="margin-bottom:16px">
    <div class="ev-stat c2"><span class="ev-stat-ic">${clock}</span><div><b>${esc(evTimeLeft(closesAt))}</b><span>Closes In</span></div></div>
    <div class="ev-stat c4"><span class="ev-stat-ic">${checkI}</span><div><b>${ev.auto_certificate ? ev.pass_mark + '%+' : '—'}</b><span>Certificate</span></div></div>
  </div>`;

  // ---- right sidebar: registration status + CTA ----
  const regOpenNow = ev.series_kind === 'shiplens' ? ['upcoming', 'registration'].includes(ev.shiplens_phase) : ['upcoming', 'live'].includes(ev.status);
  const canRegister = !d.my_entry && regOpenNow;
  const regPill = d.my_entry
    ? (d.can_participate ? `<span class="evd-reg-pill ok">${checkI}${ev.series_kind === 'shiplens' ? 'Enrolled' : 'Registered'}</span>`
      : `<span class="evd-reg-pill ${d.participate_msg && /reject/i.test(d.participate_msg) ? 'bad' : 'wait'}">${clock}${d.participate_msg && /reject/i.test(d.participate_msg) ? 'Payment rejected' : 'Awaiting confirmation'}</span>`)
    : `<span class="evd-reg-pill ${regOpenNow || ev.series_kind === 'shiplens' && ev.shiplens_phase === 'submission' ? 'ok' : 'bad'}">${regOpenNow ? checkI : ''}${regOpenNow ? 'Registration Open' : ev.series_kind === 'shiplens' && ev.shiplens_phase === 'submission' ? 'Build window open' : 'Registration Closed'}</span>`;
  const regCta = canRegister
    ? `<button type="button" class="evd-cta" onclick="regOpenEvent(${ev.id})">Register — ${ev.entry === 'paid' ? 'PKR ' + ev.fee_pkr : 'Free'}</button>`
    : d.my_entry && ev.series_kind === 'shiplens'
      ? `<a class="evd-cta ghost" href="/api/events/${ev.id}/challan" target="_blank" rel="noopener">Download fee challan</a>` : '';
  const regCard = `<div class="evd-reg-card">${regPill}${regCta}
    ${d.my_entry && !d.can_participate && d.participate_msg ? `<div class="s" style="color:var(--muted);margin-top:10px;font-size:12px">${esc(d.participate_msg)}</div>` : ''}
    ${prog && prog.passed ? `<div class="task-status ok" style="margin-top:10px"><strong>Passed with ${prog.avg}%</strong></div>` : ''}
    ${ev.series_kind === 'shiplens' && d.my_entry ? `<div class="s" style="color:var(--muted);margin-top:10px;font-size:12px">Team of ${(d.my_entry.team_details || []).length} · ${esc((ev.problems || []).find((item) => item.pid === d.my_entry.challenge_pid)?.title || '')}</div>` : ''}
  </div>`;

  // ---- right sidebar: schedule box (ShipLens) / countdown (everything else) ----
  const calI = '<path d="M8 2v4M16 2v4M3 8h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" stroke-linecap="round" stroke-linejoin="round"/>';
  const cal = evCalLink(ev);
  const calLink = cal ? `<a href="${esc(cal)}" target="_blank" rel="noopener" style="font-weight:700">Add to calendar</a>` : '';
  const scheduleBox = ev.series_kind === 'shiplens' && ev.shiplens_schedule
    ? `<div class="evd-schedule"><svg viewBox="0 0 24 24" fill="none">${calI}</svg><div class="rows">
        <div>Registration closes ${fmtDT(ev.shiplens_schedule.reg_closes)}</div>
        <div>Task opens ${slTba(ev.shiplens_schedule.task_opens_at)}</div>
        <div>Submit by ${slTba(ev.shiplens_schedule.submission_deadline)}</div>
        <div>Results by ${slTba(ev.shiplens_schedule.results_due_at)}</div>
        ${calLink}
      </div></div>`
    : ev.ends_at ? `<div class="evd-schedule" style="background:var(--violet-soft);border-color:transparent"><svg viewBox="0 0 24 24" fill="none" style="color:var(--primary)">${calI}</svg><div class="rows" style="color:var(--primary-deep)">
        <div>Ends ${fmtDT(ev.ends_at)}</div>
        ${calLink}
      </div></div>` : '';

  // ---- right sidebar: workspace teaser ----
  const workReady = d.can_participate && (ev.series_kind !== 'shiplens' || ev.shiplens_phase === 'submission');
  const workMsg = !d.my_entry ? ev.series_kind === 'shiplens' && !regOpenNow ? 'Registration is closed. Registered builders can sign in to submit their projects.' : 'Register for this event to unlock the workspace and start submitting.'
    : !d.can_participate ? (d.participate_msg || 'Waiting for access.')
    : ev.series_kind === 'shiplens' && ev.shiplens_phase === 'pending' ? (ev.shiplens_schedule.task_opens_at ? `Your task opens on ${fmtDT(ev.shiplens_schedule.task_opens_at)}.` : 'Registration is closed. The competition dates will be announced soon.')
    : ev.series_kind === 'shiplens' && ['grading', 'closed'].includes(ev.shiplens_phase) ? 'The submission window for this series has closed.'
    : 'Ready — head to Submissions to send your work.';
  const cloudI = '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" stroke-linecap="round" stroke-linejoin="round"/>';
  const workCard = `<div class="evd-panel-card">
    <div class="ic"><svg viewBox="0 0 24 24" fill="none">${cloudI}</svg></div>
    <h4>Workspace</h4>
    <p>${esc(workMsg)}</p>
    ${workReady ? `<button type="button" class="evd-cta" onclick="evNavGo('submissions')">Go to Submissions</button>` : ''}
  </div>`;

  // ---- right sidebar: key details ----
  const kdRow = (iconPath, label, val) => `<div class="evd-kd-row"><div class="ic"><svg viewBox="0 0 24 24" fill="none">${iconPath}</svg></div><div class="txt"><div class="lbl">${label}</div><div class="val">${val}</div></div></div>`;
  const trophyI = '<path d="M8 4h8v4a4 4 0 0 1-8 0V4z" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 4H5a3 3 0 0 0 3 4M16 4h3a3 3 0 0 1-3 4" stroke-linecap="round"/><path d="M12 12v4M9 20h6M10 16h4v4h-4z" stroke-linecap="round" stroke-linejoin="round"/>';
  const ticketI = '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8z" stroke-linecap="round" stroke-linejoin="round"/>';
  const usersI = '<path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" stroke-linecap="round"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke-linecap="round"/><path d="M16 3.13a4 4 0 0 1 0 7.75" stroke-linecap="round"/>';
  const keyDetailsCard = `<div class="evd-panel-card">
    <h4 style="margin-bottom:10px">Key Details</h4>
    ${kdRow(trophyI, 'Event Type', esc(evKindTag(ev)))}
    ${kdRow(ticketI, 'Entry', ev.entry === 'paid' ? 'PKR ' + ev.fee_pkr : 'Free')}
    ${ev.series_kind === 'shiplens' ? kdRow(usersI, 'Team size', '1–2 members') : kdRow(checkI, 'Pass mark', ev.pass_mark + '%')}
  </div>`;

  // problem statement block (shared by Overview + Problem Statement)
  const selector = (ev.problems || []).length > 1
    ? `<div class="evd-chips" style="margin-bottom:12px">${ev.problems.map((x) =>
        `<span class="evd-chip" style="cursor:pointer;${x.pid === CUR_EV_PID ? 'border-color:var(--primary);color:var(--primary)' : ''}" onclick="evSelectProblem(${x.pid})">${esc(x.title)}</span>`).join('')}</div>` : '';
  const body = p
    ? (p.locked ? (ev.shiplens_schedule?.task_opens_at ? `The full brief for <strong>${esc(p.title)}</strong> opens on ${fmtDT(ev.shiplens_schedule.task_opens_at)}.` : `The full brief for <strong>${esc(p.title)}</strong> opens once the competition dates are announced.`) : esc(p.description || 'No description provided.'))
    : esc(ev.description || 'See the instructions and documents for details.');
  const ioBlock = p && (p.input_spec || p.output_spec) ? `
    <h4>Input</h4><p>${esc(p.input_spec || 'No input is provided.')}</p>
    <h4>Output</h4><p>${esc(p.output_spec || 'No output should be produced.')}</p>` : '';
  const hasExample = p && (p.example_input || p.example_output);
  const problemBlock = ev.series_kind === 'shiplens' ? ShipLensUI.projectCard(p, esc, ev.shiplens_schedule) : `${selector}<p>${body}</p>${ioBlock}
    <details class="evd-ex"><summary>▾ Examples</summary>
      <div class="evd-ex-row"><div class="k">Input</div><div class="v">${hasExample ? esc(p.example_input || '(none)') : '(see the problem statement)'}</div></div>
      <div class="evd-ex-row"><div class="k">Output</div><div class="v">${hasExample ? esc(p.example_output || '(none)') : 'Produce the result described above.'}</div></div>
    </details>`;

  const problemSec = `<div class="evd-sec" id="evdSec-problem">
    <h3>Problem Statement</h3>
    ${problemBlock}
  </div>`;

  // instructions
  // The server only sends the resources this viewer may see (ShipLens task
  // resources open for paid teams with the brief).
  const files = !(ev.files || []).length ? ''
    : ev.series_kind === 'shiplens'
      ? `<h4>Task resources</h4><ul style="padding-left:18px;margin:6px 0">${ev.files.map((f) => `<li style="margin:4px 0"><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name)}</a> <span class="muted">(${f.kind === 'link' ? 'link' : 'document'})</span>${f.note ? `<br><span class="muted">${esc(f.note)}</span>` : ''}</li>`).join('')}</ul>`
      : `<h4>Documents</h4><p>${ev.files.map((f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name)}</a>`).join(' &nbsp;·&nbsp; ')}</p>`;
  const instructionsSec = `<div class="evd-sec" id="evdSec-instructions">
    <h3>Instructions</h3>
    <p class="muted">${ev.series_kind === 'shiplens' ? 'Build your selected project with a team of one or two, then submit a GitHub repository and a live deployment link. Finance must confirm your challan payment first.' : `Reach the pass mark of <strong>${ev.pass_mark}%</strong> to clear this ${EV_KIND_LABEL[ev.kind].toLowerCase()}.${ev.auto_certificate ? ' A verified certificate is issued automatically when you pass.' : ''}${ev.entry === 'paid' ? ` Entry fee: PKR ${ev.fee_pkr}.` : ' This event is free to enter.'}`}</p>
    ${ev.dataset_url ? '<h4>Dataset</h4><p class="muted">A dataset is loaded into the editor automatically when you run your code.</p>' : ''}
    ${files}
    ${ev.series_kind === 'shiplens' ? `<h4>Full series rules and requirements</h4><div class="sl-rules">${esc(ev.description || '')}</div>` : ''}
  </div>`;

  // submissions
  const subs = Object.values(d.my_submissions || {}).filter((s) => s && s.submitted_at)
    .sort((a, b) => String(b.submitted_at).localeCompare(a.submitted_at));
  const subRows = subs.length ? subs.map((s, i) => {
    const passed = s.score != null && s.score >= ev.pass_mark;
    const cls = s.score == null ? 'wait' : passed ? 'ok' : 'bad';
    const label = s.score == null ? (ev.series_kind === 'shiplens' ? 'Under review' : 'Grading') : passed ? 'Accepted' : (ev.series_kind === 'shiplens' ? 'Needs revision' : 'Wrong Answer');
    const icon = s.score == null ? '<path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6" fill="none"/>'
      : passed ? '<path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6" fill="none"/>'
      : '<path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6" fill="none"/>';
    return `<div class="sub-row">
      <span class="sub-ic ${cls}"><svg viewBox="0 0 24 24" fill="none">${icon}</svg></span>
      <div class="grow"><div class="st">Submission #${subs.length - i}${i === 0 ? ' (Latest)' : ''}</div><div class="sub-when">Submitted ${esc(s.submitted_at)}</div></div>
      <span class="sub-tag ${cls}">${label}</span>
      ${ev.series_kind === 'shiplens' ? `<div class="sl-sub-links">${s.github_link ? `<a href="${esc(s.github_link)}" target="_blank" rel="noopener">GitHub repository ↗</a>` : ''}${s.render_link ? `<a href="${esc(s.render_link)}" target="_blank" rel="noopener">Live deployment ↗</a>` : ''}${s.vercel_link ? `<a href="${esc(s.vercel_link)}" target="_blank" rel="noopener">Vercel deployment ↗</a>` : ''}${s.link ? `<a href="${esc(s.link)}" target="_blank" rel="noopener">Walkthrough video ↗</a>` : ''}${s.file_url ? `<a href="${esc(s.file_url)}" target="_blank" rel="noopener">${esc(s.file_name || 'Project attachment')} ↗</a>` : ''}${s.note ? `<span>${esc(s.note)}</span>` : ''}</div>` : ''}
      ${s.score != null ? `<span class="sub-score">${s.score}/100 pts</span>` : ''}
      ${s.pid ? `<button class="sub-link" onclick="evSelectProblem(${s.pid});evScrollWork()">View details ›</button>` : ''}
    </div>`;
  }).join('') : `<p class="muted">${ev.series_kind === 'shiplens' ? 'No project submitted yet. Add your repository and live deployment below.' : 'No submissions yet — write your solution and submit it from the editor.'}</p>`;
  const submissionsSec = `<div class="evd-sec" id="evdSec-submissions">
    ${ev.kind === 'webinar' ? '' : `<h3>Your Submissions</h3>${subRows}`}
    ${renderEventWorkspace()}
  </div>`;

  const overview = `<div class="evd-sec" id="evdSec-overview">
    <h3 style="margin-bottom:14px">Overview</h3>
    ${ev.series_kind === 'shiplens'
      ? `<section class="evd-event-description"><h3>About the challenge</h3><p>${esc((ev.description || 'Event details will be announced soon.').split(/\n\s*\n/)[0])}</p><button type="button" onclick="evNavGo('instructions')">Read full rules →</button></section>`
      : `<p class="muted" style="margin-bottom:16px">${esc((ev.description || '').slice(0, 260))}${(ev.description || '').length > 260 ? '…' : ''}</p>`}
    ${statsRow}
    ${ev.series_kind === 'shiplens' ? '<div class="sl-steps"><div><b>01</b><strong>Register</strong><span>Join solo or as a pair and complete payment.</span></div><div><b>02</b><strong>Build</strong><span>Use the released brief to make a working project.</span></div><div><b>03</b><strong>Upload & submit</strong><span>Send your repository, live link and optional attachment.</span></div><div><b>04</b><strong>Get reviewed</strong><span>Reviewers score the project and share feedback.</span></div></div>' : ''}
    ${banner}
    <h3 style="margin-top:6px;display:flex;align-items:center;gap:8px"><svg class="ic" viewBox="0 0 24 24" fill="none" width="17" height="17"><path d="M6 3h9l3 3v15H6z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Problem Statement</h3>
    ${ev.series_kind === 'shiplens' ? `<div class="sl-project-preview"><span>${esc(p?.difficulty || 'Project')} challenge</span><h4>${esc(p?.title || ev.title)}</h4><p>${p?.locked ? 'The full brief opens when the build window starts.' : esc((p?.description || '').slice(0, 320)) + ((p?.description || '').length > 320 ? '…' : '')}</p><button type="button" onclick="evNavGo('problem')">${p?.locked ? 'See release date' : 'Read the full brief'} →</button></div>` : problemBlock}
    ${ME ? '<h3 style="margin-top:20px">Your Submissions</h3>' + subRows : ''}
    ${d.can_participate ? '<button class="btn btn-primary btn-block" style="margin-top:6px" onclick="evNavGo(\'submissions\')">+ New Submission</button>' : ''}
  </div>`;

  // leaderboard
  const board = (d.board || []).slice(0, 12);
  const boardRows = board.length ? board.map((b, i) => `<div class="sub-row" style="${b.user_id === (ME && ME.id) ? 'border-color:var(--primary);background:var(--violet-soft)' : ''}">
      <span class="sub-ic ${i < 3 ? 'ok' : 'wait'}" style="font-weight:800">${i + 1}</span>
      <div class="grow"><div class="st">${esc(b.name)}${b.user_id === (ME && ME.id) ? ' (you)' : ''}</div><div class="sub-when">${b.submissions} submission${b.submissions === 1 ? '' : 's'} · ${b.tier}</div></div>
      ${b.avg != null ? `<span class="sub-score">${b.avg}%</span>` : '<span class="sub-tag wait">Pending</span>'}
    </div>`).join('') : '<p class="muted">No scores on the board yet — be the first to submit.</p>';
  const leaderboardSec = `<div class="evd-sec" id="evdSec-leaderboard"><h3>Leaderboard</h3>${boardRows}</div>`;

  // discussion
  const discussionSec = `<div class="evd-sec" id="evdSec-discussion"><h3>Discussion</h3><div id="evDisc"></div></div>`;

  const tabDefs = [
    ['overview', 'Overview'], ['problem', ev.series_kind === 'shiplens' ? 'Full Brief' : 'Problem Statement'], ['instructions', ev.series_kind === 'shiplens' ? 'Rules' : 'Instructions'],
    ['submissions', ev.kind === 'webinar' ? 'Join' : 'Submissions'], ['leaderboard', 'Leaderboard'], ['discussion', 'Discussion'],
  ];
  const tabbar = `<div class="evd-tabbar ev-tabs">${tabDefs.map(([k, label]) =>
    `<button type="button" class="ev-tab" onclick="evNavGo('${k}')" data-sec="${k}">${label}${k === 'discussion' && cCount ? ` (${cCount})` : ''}</button>`).join('')}</div>`;

  const main = `<div class="evd-main">${hero}${tabbar}${overview}${problemSec}${instructionsSec}${submissionsSec}${leaderboardSec}${discussionSec}</div>`;
  const side = `<div class="evd-side2">${regCard}${scheduleBox}${workCard}${keyDetailsCard}</div>`;

  $('evDetail').innerHTML = `<div class="ev-detail2${ev.series_kind === 'shiplens' ? ' sl-event-detail' : ''}">${rail}${main}${side}</div>`;

  // wire editor + discussion
  wireEventWorkspace();
  renderDiscussion();
  evNavGo('overview');
}

function renderEventWorkspace() {
  const d = CUR_EVENT, ev = d.event;
  const p = evCurProblem();
  const lang = evRunnableLang(ev);
  const sub = p ? (d.my_submissions[p.pid] || null) : (d.my_submissions[0] || null);

  // not able to participate yet
  if (!d.can_participate) {
    const why = d.my_entry ? esc(d.participate_msg || 'Waiting for access.') : ev.series_kind === 'shiplens' && !['upcoming', 'registration'].includes(ev.shiplens_phase) ? 'Registration has closed. Registered builders can sign in to submit their projects.' : 'Register for this event to unlock the workspace and start submitting.';
    return `<div class="evd-work"><div class="evd-sec"><h3>Workspace</h3><p class="muted">${why}</p>
      ${!d.my_entry && ['upcoming', 'live'].includes(ev.status) ? `<button class="btn btn-primary btn-block" style="margin-top:12px" onclick="regOpenEvent(${ev.id})">Register${ev.entry === 'paid' ? ' — PKR ' + ev.fee_pkr : ' — Free'}</button>` : ''}
    </div></div>`;
  }
  // ShipLens: paid and confirmed, but the task/submission window has its own
  // clock separate from Finance clearance.
  if (ev.series_kind === 'shiplens' && ev.shiplens_phase !== 'submission') {
    const s = ev.shiplens_schedule || {};
    const msg = ev.shiplens_phase === 'pending' ? (s.task_opens_at ? `Your task opens on ${esc(String(s.task_opens_at).replace('T', ' '))}.` : 'Registration is closed. The competition dates will be announced soon.')
      : ev.shiplens_phase === 'grading' ? `Submissions closed on ${esc(String(s.submission_deadline || '').replace('T', ' '))}. Results are due by ${esc(String(s.results_due_at || '').replace('T', ' '))}.`
      : 'The submission window for this series has closed.';
    return `<div class="evd-work"><div class="evd-sec"><h3>Workspace</h3><p class="muted">${msg}</p></div></div>`;
  }

  // webinar: join link
  if (ev.kind === 'webinar') {
    return `<div class="evd-work"><div class="evd-sec"><h3>Join the session</h3>
      ${ev.meeting_link ? `<p class="muted" style="margin-bottom:12px">You are registered. Use the link below at the scheduled time.</p><a class="btn btn-primary btn-block" href="${esc(ev.meeting_link)}" target="_blank" rel="noopener">Join the webinar</a>`
        : '<p class="muted">You are registered. The join link will appear here before the session starts.</p>'}
    </div></div>`;
  }

  const feedback = renderFeedback(sub, ev);

  // code editor
  if (lang) {
    const draft = localStorage.getItem(evDraftKey(ev.id, p && p.pid));
    const code = (sub && sub.code) || draft || '';
    return `<div class="evd-work">
      <div class="ide2" id="ide2">
        <div class="ide2-bar">
          <span class="ttl">Code Editor</span><span class="sp"></span>
          <span class="ide2-lang">${EV_LANG_LABEL[lang]}</span>
          <span class="ide2-toggle" onclick="evToggleEditorTheme()">Dark<span class="ide2-sw" id="ide2Sw"></span></span>
        </div>
        <div class="ide2-editor">
          <div class="ide2-gutter" id="evGutter"><span>1</span></div>
          <textarea class="ide2-code" id="evCode" spellcheck="false" placeholder="# Write your code here"></textarea>
        </div>
        <div class="ide2-actions">
          <button class="ide2-run" id="evRunBtn" onclick="evRunCode()"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 5v14l11-7z"/></svg>Run Code</button>
          <button class="ide2-ghost" onclick="evClearOutput()">Clear</button>
          <span class="sp"></span>
          <button class="ide2-ghost" onclick="evSaveDraft()">Save Draft</button>
          <button class="ide2-submit" id="evSubmitBtn" onclick="evSubmitCode()">${sub ? 'Resubmit' : 'Submit for Grading'}</button>
        </div>
      </div>
      <div class="ide2-out"><div class="oh">Output</div><div class="ob" id="evOutBody"><span class="ph">Run your code to see the output here...</span></div></div>
      ${feedback}
      <textarea id="evCodeSeed" style="display:none">${esc(code)}</textarea>
    </div>`;
  }

  // file / link submission
  return `<div class="evd-work">
    <div class="evd-sec"><h3>${ev.series_kind === 'shiplens' ? 'Upload your ShipLens project' : 'Submit your work'}</h3>
      ${ev.series_kind === 'shiplens' ? '<p class="muted sl-upload-intro">Add your source repository and at least one live deployment. You can also attach a project archive or PDF for the judges.</p>' : ''}
      <form id="evFileForm">
        ${ev.series_kind === 'shiplens' ? `
          <label class="field"><span>GitHub repository URL</span><input name="github_link" type="url" required placeholder="https://github.com/you/project" value="${esc(sub?.github_link || '')}"></label>
          <label class="field"><span>Render deployment URL (optional)</span><input name="render_link" type="url" placeholder="https://your-project.onrender.com" value="${esc(sub?.render_link || '')}"></label>
          <label class="field"><span>Vercel deployment URL (optional)</span><input name="vercel_link" type="url" placeholder="https://your-project.vercel.app" value="${esc(sub?.vercel_link || '')}"></label>
          <p class="hint">Add at least one working deployment link. Another HTTPS host can go in the Render field.</p>
          <label class="field"><span>Walkthrough video URL (if your brief asks for one)</span><input name="link" type="url" placeholder="https://www.youtube.com/watch?v=..." value="${esc(sub?.link || '')}"></label>
          <label class="field"><span>Final commit hash and reviewer notes</span><textarea name="note" maxlength="500" placeholder="Paste the final commit hash and any notes for the judges">${esc(sub?.note || '')}</textarea></label>
          <label class="field"><span>Project archive or report (optional, ZIP or PDF, up to 50 MB)</span><input name="file" type="file" accept=".zip,.pdf"></label>
          ${sub?.file_name ? `<p class="hint">Current attachment: ${esc(sub.file_name)}. Leave the field empty to keep it.</p>` : ''}` : `
        <label class="field"><span>Your work as a file (any document)</span><input name="file" type="file"></label>
        <label class="field"><span>Or a link to your project</span><input name="link" type="url" placeholder="https://github.com/you/repo"></label>`}
        <button class="ide2-submit btn-block" style="justify-content:center" id="evSubmitBtn">${ev.series_kind === 'shiplens' ? (sub ? 'Update project submission' : 'Submit project') : (sub ? 'Resubmit' : 'Submit for Grading')}</button>
      </form>
    </div>
    ${feedback}
  </div>`;
}

function renderFeedback(sub, ev) {
  if (!sub || sub.score == null) {
    if (sub) return `<div class="ide2-fb pending"><div><div class="fh">Feedback</div><div class="ftxt">Your submission is in the grading queue — check back shortly.</div></div></div>`;
    return `<div class="ide2-fb empty"><div><div class="fh">Feedback</div><div class="ftxt">Submit your solution to see your score and feedback here.</div></div></div>`;
  }
  const passed = sub.score >= ev.pass_mark;
  const ring = passed ? 'var(--ok)' : sub.score >= ev.pass_mark * 0.6 ? '#D89A00' : '#D14370';
  const lead = passed ? '✓ Great job! Your solution is correct.' : '✗ Keep going — review the feedback and resubmit.';
  return `<div class="ide2-fb${passed ? '' : ' pending'}">
    <div><div class="fh">Feedback</div>
      <div class="ftxt"><span class="${passed ? 'ok' : 'bad'}">${lead}</span>${sub.ai_feedback ? '<br>' + esc(sub.ai_feedback) : ''}</div>
    </div>
    <div style="text-align:center">
      <div class="score-ring" style="--pct:${sub.score};--ring-color:${ring}"><span class="val">${sub.score}<span style="font-size:12px;color:var(--muted)">/100</span></span></div>
    </div>
  </div>`;
}

function wireEventWorkspace() {
  EV_OUT_TERM = null; EV_LAST_RUN = null; // the previous output terminal's DOM was just replaced
  const seed = $('evCodeSeed'), code = $('evCode');
  if (code) {
    if (seed) code.value = seed.value;
    EchoRun.wireEditor(code);
    code.addEventListener('input', evSyncGutter);
    code.addEventListener('scroll', () => { const g = $('evGutter'); if (g) g.scrollTop = code.scrollTop; });
    evSyncGutter();
    if (EV_EDITOR_LIGHT) $('ide2').classList.add('light'), $('ide2Sw') && $('ide2Sw').classList.add('off');
  }
  const ff = $('evFileForm');
  if (ff) ff.addEventListener('submit', (e) => { e.preventDefault(); evSubmitFile(ff); });
}
function evSyncGutter() {
  const code = $('evCode'), g = $('evGutter'); if (!code || !g) return;
  const n = code.value.split('\n').length || 1;
  let h = ''; for (let i = 1; i <= n; i++) h += `<span>${i}</span>`;
  g.innerHTML = h; g.scrollTop = code.scrollTop;
}
function evToggleEditorTheme() {
  EV_EDITOR_LIGHT = !EV_EDITOR_LIGHT;
  const ide = $('ide2'), sw = $('ide2Sw');
  if (ide) ide.classList.toggle('light', EV_EDITOR_LIGHT);
  if (sw) sw.classList.toggle('off', EV_EDITOR_LIGHT);
}

function evSelectProblem(pid) { if (CUR_EVENT?.event?.series_kind === 'shiplens' && CUR_EVENT?.my_entry?.challenge_pid) return; CUR_EV_PID = pid; renderEventDetail(); }
function evScrollWork() { evNavGo('submissions'); const w = document.querySelector('.evd-work'); if (w) w.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
// The left nav switches the middle column between sections (one visible at a
// time) so the page stays roughly one screen tall.
function evNavGo(sec) {
  document.querySelectorAll('.evd-main > .evd-sec').forEach((s) => { s.style.display = s.id === 'evdSec-' + sec ? '' : 'none'; });
  evSetActiveNav(sec);
}
function evSetActiveNav(sec) { document.querySelectorAll('.evd-rail a, .evd-tabbar .ev-tab').forEach((a) => a.classList.toggle('active', a.dataset.sec === sec)); }

function startEventCountdown() {
  stopEventCountdown();
  const ev = CUR_EVENT && CUR_EVENT.event;
  if (!ev || !ev.ends_at || !$('cd-d')) return;
  const end = new Date(String(ev.ends_at).replace(' ', 'T')).getTime();
  const tick = () => {
    if (!$('cd-d')) { stopEventCountdown(); return; }
    let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    const dd = Math.floor(s / 86400); s -= dd * 86400;
    const hh = Math.floor(s / 3600); s -= hh * 3600;
    const mm = Math.floor(s / 60); s -= mm * 60;
    const p = (n) => String(n).padStart(2, '0');
    $('cd-d').textContent = p(dd); $('cd-h').textContent = p(hh); $('cd-m').textContent = p(mm); $('cd-s').textContent = p(s);
  };
  tick(); EV_CD_TIMER = setInterval(tick, 1000);
}
function stopEventCountdown() { if (EV_CD_TIMER) { clearInterval(EV_CD_TIMER); EV_CD_TIMER = null; } }

/* -------- run / submit / draft -------- */
async function evRunCode() {
  const ev = CUR_EVENT.event, lang = evRunnableLang(ev);
  const btn = $('evRunBtn'), code = $('evCode');
  if (!code.value.trim()) { evOutText('Write some code first.'); return; }
  if (lang === 'web') {
    EchoRun.clearErrorLine(code);
    $('evOutBody').innerHTML = '<iframe id="evWebFrame" class="web-frame" sandbox="allow-scripts" title="Live preview"></iframe><pre id="evWebLog" class="web-log"></pre>';
    const log = $('evWebLog');
    EchoWeb.preview($('evWebFrame'), code.value, (kind, text) => {
      log.textContent += (kind === 'error' ? '✗ ' : kind === 'warn' ? '! ' : '› ') + text + '\n';
    }, (line) => EchoRun.markErrorLine(code, line));
    return;
  }
  if (EchoRun.isRunning()) { EchoRun.cancel(); btn.innerHTML = evRunLabel(); return; }
  if (!EV_OUT_TERM) { $('evOutBody').innerHTML = ''; EV_OUT_TERM = EchoTerm.mount($('evOutBody')); }
  EV_OUT_TERM.clear();
  btn.innerHTML = '■ Stop';
  const files = [];
  if (ev.dataset_url) { try { files.push(await EchoRun.fetchDataset(ev.dataset_url)); } catch (e) { EV_OUT_TERM.print('[Dataset: ' + e.message + ']\n'); } }
  for (const f of (ev.files || [])) if (/\.(csv|tsv|txt|json)$/i.test(f.name)) files.push({ name: f.name, url: f.url });
  EV_LAST_RUN = null;
  const ranCode = code.value;
  try {
    const result = await EchoRun.executeAny(lang, ranCode, { term: EV_OUT_TERM, files, editor:code, onStatus: () => {} });
    EV_LAST_RUN = result && !result.infra && !result.stopped ? { code: ranCode, lang } : null;
  }
  catch (e) { EV_OUT_TERM.print('\n[' + e.message + ']\n'); }
  btn.innerHTML = evRunLabel();
}
function evRunLabel() { return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 5v14l11-7z"></path></svg>Run Code'; }
function evOutText(t) { const b = $('evOutBody'); if (b) b.innerHTML = `<span class="ph">${esc(t)}</span>`; }
function evClearOutput() { if (EV_OUT_TERM) EV_OUT_TERM.clear(); else evOutText('Run your code to see the output here...'); }
function evSaveDraft() {
  const ev = CUR_EVENT.event, p = evCurProblem(), code = $('evCode');
  if (!code) return;
  localStorage.setItem(evDraftKey(ev.id, p && p.pid), code.value);
  toast('Draft saved on this device.');
}
async function evSubmitCode() {
  const ev = CUR_EVENT.event, p = evCurProblem(), lang = evRunnableLang(ev);
  const code = $('evCode').value;
  if (!code.trim()) { toast('Write your solution in the editor first.', true); return; }
  const btn = $('evSubmitBtn'); btn.disabled = true; btn.textContent = 'Grading…';
  const fd = new FormData();
  if (p) fd.set('pid', p.pid);
  fd.set('code', code); fd.set('language', lang);
  // Same as the free-course path: send what the program actually printed, so
  // the grader checks real output instead of guessing from the source.
  const ran = EV_OUT_TERM && typeof EV_OUT_TERM.text === 'function' && lastRunMatches(EV_LAST_RUN, code, lang) ? EV_OUT_TERM.text().trim() : '';
  if (ran) fd.set('output', ran.slice(0, 4000));
  try {
    const out = await api(`/api/events/${ev.id}/submit`, { method: 'POST', body: fd });
    localStorage.removeItem(evDraftKey(ev.id, p && p.pid));
    afterSubmitToast(out);
    await openOpenEvent(ev.id);
  } catch (err) { toast(err.message, true); btn.disabled = false; btn.textContent = 'Submit for Grading'; }
}
async function evSubmitFile(form) {
  const ev = CUR_EVENT.event, p = evCurProblem();
  const fd = new FormData(form);
  if (p) fd.set('pid', p.pid);
  if (!fd.get('file') || !fd.get('file').size) fd.delete('file');
  if (!fd.get('link')) fd.delete('link');
  if (ev.series_kind === 'shiplens' && !fd.get('render_link') && !fd.get('vercel_link')) { toast('Add at least one live deployment link.', true); return; }
  if (ev.series_kind !== 'shiplens' && !fd.has('file') && !fd.get('link')) { toast('Attach a file or paste a link first.', true); return; }
  const btn = $('evSubmitBtn'); btn.disabled = true; btn.textContent = 'Submitting…';
  try {
    const out = await api(`/api/events/${ev.id}/submit`, { method: 'POST', body: fd });
    afterSubmitToast(out);
    await openOpenEvent(ev.id);
  } catch (err) { toast(err.message, true); btn.disabled = false; btn.textContent = 'Submit for Grading'; }
}
function afterSubmitToast(out) {
  const ev = CUR_EVENT && CUR_EVENT.event;
  if (out.cert) toast(`Passed — certificate ${out.cert.serial} issued. Find it under Events › My certificates.`);
  else if (out.submission && out.submission.score != null) toast(`Graded: ${out.submission.score}/100. ${certGapMsg(out.progress, ev)}`);
  else toast('Submitted — it will be graded soon.');
  loadEvents(); loadCerts();
}
// Explains, in one line, exactly why a graded submission did NOT issue a
// certificate yet - so "graded but no certificate" is never a mystery.
function certGapMsg(prog, ev) {
  if (!prog || !ev) return '';
  if (!ev.auto_certificate) return 'This event does not auto-issue certificates.';
  if (prog.graded < prog.total) return `${prog.graded}/${prog.total} tasks graded so far - your certificate issues once every task is graded and passing.`;
  if (prog.avg != null && prog.avg < ev.pass_mark) return `Average ${prog.avg}% is below the ${ev.pass_mark}% pass mark needed.`;
  return '';
}

/* -------- registration (modal) -------- */
function regOpenEvent(eid) {
  if (!ME) { gate('Sign in or create a free account to register for ShipLens.'); return; }
  const ev = CUR_EVENT.event;
  openModal(`Register: ${ev.title}`, `
    <form id="regForm">
      ${ev.series_kind === 'shiplens' ? ShipLensUI.fields(ev, esc, ME) : ev.entry === 'paid' ? `
        <p class="hint" style="margin:0 0 10px">${esc(ev.pay_instructions || `Send PKR ${ev.fee_pkr} to the academy's account, take a screenshot of the transaction, and upload the picture below. The admin verifies it before you can participate.`)}</p>
        <label class="field"><span>Screenshot of your payment transaction (PNG / JPG)</span><input name="file" type="file" accept=".png,.jpg,.jpeg,.webp" required></label>` :
      '<p class="s" style="color:var(--muted);margin-bottom:10px">This event is free - register and you are in.</p>'}
      <button class="btn btn-primary btn-block">Register</button></form>`);
  if (ev.series_kind === 'shiplens') ShipLensUI.wire($('regForm'));
  $('regForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const btn = f.querySelector('button'); btn.disabled = true;
    try {
      const body = new FormData(f);
      if (ev.series_kind === 'shiplens') { const selected = ShipLensUI.read(f); body.set('challenge_pid', selected.challenge_pid); body.set('team_details', JSON.stringify(selected.team_details)); }
      await api(`/api/events/${eid}/register`, { method: 'POST', body });
      toast(ev.series_kind === 'shiplens' ? 'Team registered. Download the challan and send payment proof to Finance.' : ev.entry === 'paid' ? 'Registered - your payment screenshot is being verified.' : 'Registered - good luck.');
      closeModal();
      await openOpenEvent(eid); loadEvents();
    } catch (err) { modalMsg(err.message); btn.disabled = false; }
  });
}

/* -------- discussion -------- */
function renderDiscussion() {
  const d = CUR_EVENT, box = $('evDisc'); if (!box) return;
  const comments = d.comments || [];
  if (!ME) { box.innerHTML = '<p class="muted">Sign in to read and join the discussion.</p>'; return; }
  const form = `<form class="disc-form" id="discForm">
      <textarea name="body" placeholder="Ask a question or share a tip…" required></textarea>
      <button class="btn btn-primary" style="align-self:flex-start">Post</button>
    </form>`;
  const list = comments.length ? comments.map((c) => {
    const init = (c.name || '?').charAt(0).toUpperCase();
    const canDel = c.user_id === (ME && ME.id) || ['admin', 'instructor'].includes(ME && ME.role);
    return `<div class="disc-item">
      <div class="disc-av">${c.avatar ? `<img src="${esc(c.avatar)}" alt="">` : init}</div>
      <div class="disc-main">
        <div class="disc-head"><span class="disc-name">${esc(c.name)}</span>${c.staff ? '<span class="disc-staff">Staff</span>' : ''}<span class="disc-when">${esc(c.created_at)}</span>${canDel ? `<button class="disc-del" onclick="deleteEventComment(${c.id})">Delete</button>` : ''}</div>
        <div class="disc-body">${esc(c.body)}</div>
      </div>
    </div>`;
  }).join('') : '<p class="muted" style="color:var(--muted)">No comments yet — start the conversation.</p>';
  box.innerHTML = form + list;
  $('discForm').addEventListener('submit', postEventComment);
}
async function postEventComment(e) {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button'), body = f.body.value.trim();
  if (!body) return;
  btn.disabled = true;
  try {
    const out = await api(`/api/events/${CUR_EVENT.event.id}/comments`, { method: 'POST', body: JSON.stringify({ body }) });
    CUR_EVENT.comments = (CUR_EVENT.comments || []).concat(out.comment);
    renderDiscussion(); evBumpCommentCount();
  } catch (err) { toast(err.message, true); btn.disabled = false; }
}
async function deleteEventComment(cid) {
  try {
    await api(`/api/events/${CUR_EVENT.event.id}/comments/${cid}`, { method: 'DELETE' });
    CUR_EVENT.comments = (CUR_EVENT.comments || []).filter((c) => c.id !== cid);
    renderDiscussion(); evBumpCommentCount();
  } catch (err) { toast(err.message, true); }
}
function evBumpCommentCount() {
  const n = (CUR_EVENT.comments || []).length;
  const link = document.querySelector('.evd-rail a[data-sec="discussion"]');
  if (link) {
    let cnt = link.querySelector('.cnt');
    if (!n && cnt) cnt.remove();
    else if (n) { if (!cnt) { cnt = document.createElement('span'); cnt.className = 'cnt'; link.appendChild(cnt); } cnt.textContent = n; }
  }
  const tab = document.querySelector('.evd-tabbar .ev-tab[data-sec="discussion"]');
  if (tab) tab.textContent = `Discussion${n ? ` (${n})` : ''}`;
}
