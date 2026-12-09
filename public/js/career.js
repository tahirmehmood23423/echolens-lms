'use strict';
/*
 * EchoLens career paths (/career). One small hash-routed app:
 *   #discover[/...]    Career Discovery: welcome, questions, quiz, matches (career-discovery.js)
 *   #tracks            explore the 12 tracks (public)
 *   #track/<slug>      track detail (public)
 *   #me                My Career Roadmaps (Primary, Secondary, paused, add)
 *   #onboarding        optional preferences
 *   #assess/<key>      assessment intro -> #take (one question per screen)
 *   #result/<id>       attempt result and answer review
 *   #report            skill report, gaps and recommendations
 *   #roadmap[/<slug>]  personalised six-stage roadmap and my projects
 *   #history           attempts and skill score history
 *   #path, #role, #sub, #stake, #sres   job roles, subtracks and comprehensive assessments (career-curriculum.js)
 * Every score comes from the server; this file only displays it.
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const root = $('career');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let ME = null, PENDING_ADVICE = null, TRACKS = null, OPTIONS = null, ATTEMPT = null, SAVE_TIMER = null, TICK = null;

  async function api(path, opts = {}) {
    const res = await fetch(path, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(data.error || 'Something went wrong. Please try again.'); e.status = res.status; e.data = data; throw e; }
    return data;
  }
  const loginUrl = () => '/login?returnTo=' + encodeURIComponent(location.pathname + location.hash);
  const fmtDate = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' }); };
  const STATUS_ICON = { 'Strong': '✓', 'Developing': '◐', 'Needs Improvement': '!', 'Critical Prerequisite Gap': '✕', 'Not Yet Assessed': '?', 'Needs Further Assessment': '?' };
  const STATUS_COLOR = { 'Strong': 'var(--teal-ink)', 'Developing': '#7A4A00', 'Needs Improvement': '#8A1C1C', 'Critical Prerequisite Gap': '#8A1C1C', 'Not Yet Assessed': 'var(--muted)', 'Needs Further Assessment': 'var(--muted)' };
  const CAT = { theory: 'Theory', practical: 'Practical', scenario: 'Scenario' };
  const CAT_DESC = { theory: 'concepts and code tracing', practical: 'hands-on coding, debugging and configuration', scenario: 'real-world problems and decisions' };
  const pctTxt = (v) => (v == null ? '-' : v + '%');
  const status = (s) => `<span class="cr-status" data-icon="${STATUS_ICON[s] || ''}" style="color:${STATUS_COLOR[s] || 'inherit'}">${esc(s)}</span>`;
  // The section nav lives in the page's left sidebar; route() marks the active item from the URL hash,
  // so a slow earlier route can never mark the wrong section. Views still call tabs() as before.
  const tabs = () => '';
  function markSidebar() {
    const view = decodeURIComponent(location.hash.slice(1) || 'tracks').split('/')[0];
    const key = { track: 'tracks', role: 'tracks', sub: 'tracks' }[view] || view;
    document.querySelectorAll('#caNav a').forEach((a) => { if (a.dataset.k === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  const learner = () => ME && ['free', 'student'].includes(ME.role);
  function needLogin(what) {
    return `${tabs('')}<div class="cr-hero"><h1>${esc(what)}</h1><p>Sign in with your free EchoLens account to take assessments and see your personalised roadmap. Exploring career tracks is open to everyone.</p>
      <div class="cr-actions"><a class="cr-btn" href="${loginUrl()}">Sign in</a><a class="cr-btn ghost" href="/open#signup">Create a free account</a><a class="cr-btn ghost" href="#tracks">Explore tracks</a></div></div>`;
  }
  const notLearner = () => `${tabs('')}<div class="cr-note warn">Assessments and roadmaps are for learner accounts. Staff can preview assessments and manage question banks from the admin portal under <b>Career Assessments</b>.</div>`;
  const fail = (e) => { root.innerHTML = `${tabs('')}<section class="cx-error" role="alert"><h2>We could not load this step</h2><p>${esc(e.message)}</p><p class="cr-small">Your saved progress stays safe. Check your connection and try again.</p><button class="cr-btn ghost" id="crRetry">Try again</button></section>`; $('crRetry').onclick = route; };

  /* ------------------------------- tracks ------------------------------- */
  async function loadTracks() { if (!TRACKS) TRACKS = (await api('/api/career/tracks')).tracks; return TRACKS; }
  async function viewTracks() {
    const tracks = await loadTracks(), recommended = new Set(window.CareerDiscovery?.recommended() || []);
    let compare = []; try { compare = JSON.parse(sessionStorage.getItem('elCareerCompare') || '[]').filter(id => tracks.some(t => t.slug === id)).slice(0, 3); } catch {}
    const icon = t => {
      const paths = {
        'frontend-web-developer': 'M3 4h18v16H3z M3 8h18 M8 12l-3 3 3 3 M16 12l3 3-3 3',
        'backend-developer': 'M4 3h16v6H4z M4 15h16v6H4z M7 6h1 M7 18h1 M12 9v6',
        'full-stack-web-developer': 'M3 3h18v7H3z M3 14h8v7H3z M15 14h6v7h-6z M12 10v4',
        'mobile-app-developer': 'M7 2h10v20H7z M10 5h4 M11 19h2',
        'ai-machine-learning-engineer': 'M8 5h8v14H8z M4 8h4 M4 16h4 M16 8h4 M16 16h4 M11 8v8 M13 11h3',
        'generative-ai-llm-developer': 'M3 4h18v13H9l-5 4v-4H3z M8 9h8 M8 12h5',
        'data-analyst-business-intelligence': 'M3 3v18h18 M7 17v-6 M12 17V7 M17 17V4',
        'data-engineer': 'M3 4h7v6H3z M14 14h7v6h-7z M10 7h7v7 M3 17h7 M7 14l3 3-3 3',
        'cybersecurity-analyst': 'M12 2l8 4v6c0 5-8 10-8 10S4 17 4 12V6z M8 12l3 3 5-6',
        'cloud-devops-engineer': 'M7 17a5 5 0 0 1 0-10 6 6 0 0 1 11 2 4 4 0 0 1 0 8 M9 21v-7 M15 21v-7',
        'software-qa-test-automation': 'M4 4h16v17H4z M8 10l2 2 5-5 M8 16h8',
        'software-engineering-dsa': 'M3 10h6v6H3z M15 3h6v6h-6z M15 15h6v6h-6z M9 13h3V6h3 M12 13v5h3'
      };
      return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[t.slug] || paths['backend-developer']}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    };
    root.innerHTML = `${tabs('tracks')}<section class="cr-hero"><span class="cx-eyebrow">Your possibilities, made clear</span><h1>Find a career that fits your curiosity.</h1><p>Explore all 12 technology paths. See the roles, skills and first steps before you decide. Beginners are welcome, and your recommendations never limit your choice.</p><div class="cr-actions"><a class="cr-btn" href="#discover">Discover my direction</a>${learner() ? '<a class="cr-btn ghost" href="#me">My career dashboard</a>' : ''}</div></section>
      <div class="cr-filters" role="search"><label class="sr-only" for="crQ">Search careers, skills or technologies</label><input id="crQ" type="search" placeholder="Search careers, skills or technologies"><label class="sr-only" for="crLevel">Experience level</label><select id="crLevel"><option value="">Every experience level</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select><label class="sr-only" for="crAssess">Assessment availability</label><select id="crAssess"><option value="">All careers</option><option value="1">Assessment available</option></select></div>
      <div class="cx-compare-bar"><span id="cxCompareCount" role="status" aria-live="polite">Choose up to 3 careers to compare</span><button class="cr-btn ghost" id="cxCompare" disabled>Compare careers</button></div><p class="cr-small cr-muted" id="crCount" role="status" aria-live="polite"></p><div class="cr-grid" id="crGrid"></div>`;
    const draw = () => {
      const q = $('crQ').value.trim().toLowerCase(), lvl = $('crLevel').value, av = $('crAssess').value;
      const list = tracks.filter(t => (!lvl || t.suitability.includes(lvl)) && (!av || t.assessment.available) && (!q || [t.title,t.summary,...t.tools,...t.skills.map(s => s.name)].join(' ').toLowerCase().includes(q)));
      $('crCount').textContent = `${list.length} of ${tracks.length} careers`;
      $('crGrid').innerHTML = list.map(t => `<article class="cr-card${recommended.has(t.slug) ? ' is-recommended' : ''}"><div class="cx-track-top"><span class="cx-track-icon">${icon(t)}</span>${recommended.has(t.slug) ? '<span class="cx-recommend">Suggested for you</span>' : ''}</div><h3><a href="#path/${esc(t.slug)}">${esc(t.title)}</a></h3><p>${esc(t.summary)}</p><div class="cr-tags">${t.suitability.slice(0,2).map(s => `<span class="cr-tag">${esc(s)} friendly</span>`).join('')}<span class="cr-tag">${t.job_roles.length} job roles</span></div><p class="cr-small" style="margin:12px 0 0"><b>Core tools:</b> ${t.tools.slice(0,4).map(esc).join(' · ')}</p><p class="cr-small" style="margin:8px 0 0"><b>Start here:</b> Programming foundations</p><div class="cx-track-foot"><a href="#path/${esc(t.slug)}">Explore career <span aria-hidden="true">→</span></a><label class="cx-compare-toggle"><input type="checkbox" data-compare="${esc(t.slug)}"${compare.includes(t.slug) ? ' checked' : ''} aria-label="Compare ${esc(t.title)}"> Compare</label></div></article>`).join('') || '<div class="cx-empty"><h2>No matching careers</h2><p>Try another skill or remove a filter. Every path is still open to you.</p><button class="cr-btn ghost" id="cxClear">Clear filters</button></div>';
      const clear = $('cxClear'); if (clear) clear.onclick = () => { $('crQ').value = ''; $('crLevel').value = ''; $('crAssess').value = ''; draw(); $('crQ').focus(); };
      $('cxCompare').disabled = compare.length < 2; $('cxCompareCount').textContent = compare.length ? `${compare.length} of 3 careers selected` : 'Choose up to 3 careers to compare';
      root.querySelectorAll('[data-compare]').forEach(input => { input.onchange = () => {
        if (input.checked && compare.length === 3) { input.checked = false; $('cxCompareCount').textContent = 'Remove one career before adding another. You can compare up to 3.'; return; }
        compare = input.checked ? [...compare,input.dataset.compare] : compare.filter(id => id !== input.dataset.compare);
        try { sessionStorage.setItem('elCareerCompare',JSON.stringify(compare)); } catch {}
        $('cxCompare').disabled = compare.length < 2; $('cxCompareCount').textContent = `${compare.length} of 3 careers selected`;
      }; });
    };
    $('cxCompare').onclick = () => {
      const chosen = tracks.filter(t => compare.includes(t.slug));
      CareerUI.dialog('Compare your possibilities', `<div class="cx-compare-scroll" tabindex="0" aria-label="Career comparison"><table><thead><tr><th scope="col">What matters to you</th>${chosen.map(t => `<th scope="col">${esc(t.title)}</th>`).join('')}</tr></thead><tbody>${[['Experience',t=>t.suitability.join(', ')],['Core technologies',t=>t.tools.join(', ')],['Job roles',t=>t.job_roles.map(r=>r.title).join('; ')],['Suggested duration',t=>t.duration]].map(([label,value])=>`<tr><th scope="row">${label}</th>${chosen.map(t=>`<td>${esc(value(t))}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">Explore</th>${chosen.map(t=>`<td><a href="#path/${esc(t.slug)}" data-compare-explore>View roles and subtracks</a></td>`).join('')}</tr></tbody></table></div><p>You can choose any career. These are learning pathways, not employment guarantees.</p>`, 'Done', 'Close');
      document.querySelectorAll('[data-compare-explore]').forEach(a => { a.onclick = () => document.querySelector('.cx-dialog').close(); });
    };
    ['crQ','crLevel','crAssess'].forEach(id => $(id).addEventListener('input', draw)); draw();
  }

  async function viewTrack(slug) {
    const t = (await api('/api/career/tracks/' + encodeURIComponent(slug))).track;
    document.title = t.title + ' career track | EchoLens';
    const mine = (ME?.career?.roadmaps?.enrollments || []).find((e) => e.track === t.slug && e.status !== 'archived');
    root.innerHTML = `${tabs('tracks')}
      <p class="cr-small"><a href="#tracks">&larr; All career tracks</a></p>
      <section class="cr-hero"><h1>${esc(t.title)}</h1><p>${esc(t.overview)}</p>
        <div class="cr-tags">${t.suitability.map((s) => `<span class="cr-tag">${esc(s)}</span>`).join('')}<span class="cr-tag">${esc(t.duration)}</span></div>
        <div class="cr-actions">
          <a class="cr-btn" href="#path/${esc(t.slug)}">Job roles and subtracks</a>
          ${learner() ? (mine ? `<a class="cr-btn ghost" href="#me">✓ ${mine.primary ? 'Your Primary roadmap' : mine.status === 'paused' ? 'In your roadmaps (paused)' : 'In your roadmaps'}</a>` : `<button class="cr-btn" id="crPick">Add to my roadmaps</button>`) : ''}
          ${t.assessment.available ? `<a class="cr-btn ghost" href="${learner() ? '#assess/' + esc(t.slug) : loginUrl()}">Take the ${esc(t.title)} assessment</a>` : `<span class="cr-tag">${esc(t.assessment.reason || 'Assessment coming soon')}</span>`}
        </div></section>
      <div class="cr-cols"><div>
        <h2>Roadmap</h2>
        ${t.stages.map((st) => `<div class="cr-stage"><div class="cr-stage-head"><h3>Stage ${st.no}: ${esc(st.name)}</h3></div>
          ${st.skills.length ? `<p class="cr-small"><b>Skills:</b> ${st.skills.map((s) => esc(s.name)).join(', ')}</p>` : ''}
          <p class="cr-small"><b>Project:</b> ${st.projects.map(esc).join('; ')}</p><p class="cr-small cr-muted"><b>Done when:</b> ${esc(st.criteria)}</p></div>`).join('')}
      </div><aside>
        <div class="cr-panel"><h3>Prerequisites</h3><ul>${t.prerequisites.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="cr-panel"><h3>What you will learn</h3><ul>${t.outcomes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="cr-panel"><h3>Core skills</h3><ul>${t.skills.map((s) => `<li>${esc(s.name)}${s.critical ? ' <span class="cr-tag warn">prerequisite</span>' : ''}</li>`).join('')}</ul></div>
        <div class="cr-panel"><h3>Tools</h3><div class="cr-tags">${t.tools.map((x) => `<span class="cr-tag">${esc(x)}</span>`).join('')}</div></div>
        <div class="cr-panel"><h3>EchoLens courses for this track</h3>${t.courses.length ? `<ul>${t.courses.map((c) => `<li><a href="${esc(c.url)}">${esc(c.title)}</a></li>`).join('')}</ul>` : '<p class="cr-muted cr-small">No EchoLens course covers this track yet.</p>'}</div>
        <div class="cr-panel"><h3>Practical assessment</h3><p class="cr-small">${esc(t.practical)}</p></div>
      </aside></div>`;
    const pick = $('crPick');
    if (pick) pick.onclick = async () => {
      pick.disabled = true;
      try { const out = await api('/api/career/me/enrollments', { method: 'POST', body: { track: t.slug } }); await loadMe(); PENDING_ADVICE = out.recommendation; location.hash = '#me'; }
      catch (e) { pick.disabled = false; pick.insertAdjacentHTML('afterend', `<span class="cr-small" role="alert" style="color:#8A1C1C">${esc(e.message)} <a href="#me">Manage my roadmaps</a></span>`); }
    };
  }

  /* ------------------------------ onboarding ------------------------------ */
  async function viewOnboarding() {
    if (!ME) { root.innerHTML = needLogin('Set your career goals'); return; }
    if (!learner()) { root.innerHTML = notLearner(); return; }
    if (!OPTIONS) OPTIONS = await api('/api/career/options');
    const p = ME.career?.preferences || {};
    const sel = (name, list, cur) => `<select name="${name}" id="cr-${name}">${list.map((v) => `<option value="${esc(v)}"${v === (cur || '') ? ' selected' : ''}>${esc(v || 'Prefer not to say')}</option>`).join('')}</select>`;
    root.innerHTML = `${tabs('me')}
      <h1>Your career goals</h1><p class="cr-muted">Every question is optional. You can change these at any time, and your courses are never locked behind this form.</p>
      <form class="cr-form cr-panel" id="crOnb">
        <label for="cr-education_level">Current education level</label>${sel('education_level', OPTIONS.preferences.education_level, p.education_level)}
        <label for="cr-experience">Programming experience so far</label>${sel('experience', OPTIONS.preferences.experience, p.experience)}
        <fieldset style="border:0;padding:0;margin:12px 0 0"><legend style="font-weight:600;font-size:14px">Languages you are familiar with</legend>
          ${OPTIONS.languages.map((l) => `<label class="cr-check"><input type="checkbox" name="languages" value="${esc(l)}"${(p.languages || []).includes(l) ? ' checked' : ''}> ${esc(l)}</label>`).join('')}</fieldset>
        <fieldset style="border:0;padding:0;margin:12px 0 0"><legend style="font-weight:600;font-size:14px">Career areas that interest you (choose any)</legend>
          ${OPTIONS.tracks.map((t) => `<label class="cr-check"><input type="checkbox" name="interests" value="${esc(t.slug)}"${(p.interests || []).includes(t.slug) ? ' checked' : ''}> ${esc(t.title)}</label>`).join('')}</fieldset>
        <label for="cr-preferred_track">Preferred career track</label>
        <select name="preferred_track" id="cr-preferred_track"><option value="">Not sure yet</option>${OPTIONS.tracks.map((t) => `<option value="${esc(t.slug)}"${t.slug === p.preferred_track ? ' selected' : ''}>${esc(t.title)}</option>`).join('')}</select>
        <label for="cr-goals">Your learning goal (optional)</label><textarea name="goals" id="cr-goals" rows="3" maxlength="500" placeholder="e.g. get a frontend internship by next summer">${esc(p.goals || '')}</textarea>
        <label for="cr-weekly_hours">Time you can spend each week</label>${sel('weekly_hours', OPTIONS.preferences.weekly_hours, p.weekly_hours)}
        <div class="cr-actions"><button class="cr-btn" type="submit">Save</button><a class="cr-btn ghost" href="#me">Skip for now</a></div>
        <p id="crOnbMsg" role="status" class="cr-small"></p>
      </form>`;
    $('crOnb').addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target;
      const body = { education_level: f.education_level.value, experience: f.experience.value, weekly_hours: f.weekly_hours.value, preferred_track: f.preferred_track.value, goals: f.goals.value,
        languages: [...f.querySelectorAll('input[name=languages]:checked')].map((x) => x.value), interests: [...f.querySelectorAll('input[name=interests]:checked')].map((x) => x.value) };
      try { await api('/api/career/me/preferences', { method: 'PUT', body }); await loadMe(); location.hash = '#me'; } catch (err) { $('crOnbMsg').textContent = err.message; }
    });
  }

  /* --------------------------- career dashboard --------------------------- */
  const ASSESS_TAG = { common_required: 'warn', skills_to_assess: 'warn', pending_review: '', up_to_date: 'teal' };
  const STATE_TAG = { active: 'teal', paused: 'warn', archived: '' };
  /** One roadmap card. `big` is the Primary card. */
  function roadmapCard(e, rm, big, curriculum = null) {
    const p = e.progress || {}, a = p.assessment_status || {}, n = p.next_activity;
    const act = (action, label, ghost = true) => `<button class="cr-btn${ghost ? ' ghost' : ''} cr-btn-sm" data-act="${action}" data-track="${esc(e.track)}">${label}</button>`;
    return `<article class="cr-road${big ? ' primary' : ''}" aria-label="${esc(e.title)} roadmap">
      <div class="cr-road-head"><h3>${esc(e.title)}</h3>
        <div class="cr-tags">${e.primary ? '<span class="cr-tag teal">★ Primary</span>' : e.status === 'active' ? '<span class="cr-tag">Secondary</span>' : ''}<span class="cr-tag ${STATE_TAG[e.status]}">${esc(e.status[0].toUpperCase() + e.status.slice(1))}</span></div></div>
      ${e.status === 'archived' ? `<p class="cr-small cr-muted">Archived ${fmtDate(e.archived_at)}. Your history and progress are kept.</p>` : `
      ${curriculum ? `<p><b>Target role:</b> ${curriculum.target ? esc(curriculum.target.title) : `<a href="#path/${esc(e.track)}">Choose your target role</a>`}</p><p>${curriculum.passed} / ${curriculum.required} required knowledge checkpoints passed · ${curriculum.assessed_competencies} competencies assessed</p>${curriculum.next ? `<p><b>Next subtrack:</b> <a href="${esc(curriculum.next.href)}">${esc(curriculum.next.title)}</a>${curriculum.next.available ? '' : ' · Assessment in preparation'}</p>` : ''}` : ''}
      <details><summary>Coursework and earlier assessment progress</summary><div class="cr-road-stats">
        <div><span>Level (provisional)</span><b>${esc(p.level || 'Not assessed')}</b></div>
        <div><span>Current stage</span><b>${p.current_stage ? `${p.current_stage}. ${esc(p.stage_name)}` : esc(p.stage_name || '-')}</b></div>
        <div><span>Completed</span><b>${(p.completed_modules || []).length} module${(p.completed_modules || []).length === 1 ? '' : 's'}, ${(p.completed_projects || []).length} project${(p.completed_projects || []).length === 1 ? '' : 's'}</b></div>
      </div>
      <div class="cr-road-progress"><div class="cr-bar" role="progressbar" aria-label="${esc(e.title)} completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.completion_pct || 0}"><i style="width:${p.completion_pct || 0}%"></i></div><b>${p.completion_pct || 0}%</b></div>
      <p class="cr-small"><span class="cr-tag ${ASSESS_TAG[a.state] || ''}">${esc(a.label || 'Assessment status unknown')}</span></p>
      ${!curriculum && n && e.status === 'active' ? `<p class="cr-small"><b>Next:</b> <a href="${esc(n.href)}">${esc(n.label)}</a></p>` : ''}</details>`}
      <div class="cr-actions">
        ${e.status === 'active' ? `<a class="cr-btn${big ? '' : ' ghost'} cr-btn-sm" href="#path/${esc(e.track)}">Open roadmap</a><a class="cr-btn ghost cr-btn-sm" href="#report/${esc(e.track)}">Skill report</a>` : ''}
        ${e.status === 'active' && !e.primary ? act('primary', 'Make Primary', false) : ''}
        ${e.status === 'active' ? act('pause', 'Pause') : ''}
        ${e.status === 'paused' ? act('resume', 'Resume', false) : ''}
        ${e.status !== 'archived' ? act('archive', 'Archive') : ''}
        ${e.status === 'archived' ? `<button class="cr-btn ghost cr-btn-sm" data-add="${esc(e.track)}">Follow again</button>` : ''}
      </div></article>`;
  }
  async function viewMe(advice) {
    if (!ME) { root.innerHTML = needLogin('My Career Roadmaps'); return; }
    if (!learner()) { root.innerHTML = notLearner(); return; }
    const [w, tracks] = await Promise.all([api('/api/career/me/workspace'), loadTracks()]);
    const r = ME.career = w.report, rm = w.roadmaps;
    const active = rm.enrollments.filter((e) => e.status === 'active'), paused = rm.enrollments.filter((e) => e.status === 'paused'), archived = rm.enrollments.filter((e) => e.status === 'archived');
    const secondary = active.filter((e) => !e.primary);
    const following = new Set(rm.enrollments.filter((e) => e.status !== 'archived').map((e) => e.track));
    const canAdd = rm.active_count < rm.max_active, choices = tracks.filter((t) => !following.has(t.slug));
    root.innerHTML = `${tabs('me')}
      ${CareerUI.welcome(w, ME.name)}
      <p class="cr-muted">Follow up to ${rm.max_active} career roadmaps at once. Your <b>Primary</b> roadmap drives your recommendations; skills you have already proved are shared across roadmaps, so you are only assessed on what is new.</p>
      ${r.active ? `<div class="cr-note">You have an assessment in progress. <a class="cr-btn cr-btn-sm" href="#take">Resume: ${esc(r.active.title)}</a></div>` : ''}
      ${advice ? adviceBox(advice) : ''}
      ${rm.primary ? `<h2>Primary roadmap</h2>${roadmapCard(rm.primary, rm, true, r.curriculum)}`
        : `<div class="cr-panel"><h3>${rm.enrollments.length ? 'No active roadmap' : 'You are not following a roadmap yet'}</h3><p class="cr-small">${paused.length ? 'Resume a paused roadmap below, or add a new one.' : 'Choose a career track below to get a personalised, assessment-based roadmap.'} You can still take any assessment and use every course.</p><div class="cr-actions"><a class="cr-btn" href="#discover">Not sure? Try Career Discovery</a></div></div>`}
      ${CareerUI.learning(w)}
      ${secondary.length ? `<h2>Secondary roadmaps</h2><div class="cr-road-grid">${secondary.map((e) => roadmapCard(e, rm, false)).join('')}</div>` : ''}
      ${paused.length ? `<h2>Paused</h2><div class="cr-road-grid">${paused.map((e) => roadmapCard(e, rm, false)).join('')}</div>` : ''}
      <section class="cr-panel" aria-labelledby="crAddH"><h3 id="crAddH">Add a roadmap</h3>
        <p class="cr-small cr-muted">${rm.active_count} of ${rm.max_active} active roadmaps.${canAdd ? '' : ' Pause or archive one to add another.'}</p>
        <form class="cr-add" id="crAdd"><label class="cr-sr" for="crAddTrack">Career track</label>
          <select id="crAddTrack"${canAdd && choices.length ? '' : ' disabled'}><option value="">Choose a career track</option>${choices.map((t) => `<option value="${esc(t.slug)}">${esc(t.title)}</option>`).join('')}</select>
          <label class="cr-check"><input type="checkbox" id="crAddPrimary"${rm.primary ? '' : ' checked disabled'}> Make it my Primary roadmap</label>
          <button class="cr-btn" type="submit"${canAdd && choices.length ? '' : ' disabled'}>Add roadmap</button></form>
        <p id="crRoadMsg" role="alert" class="cr-small"></p></section>
      ${archived.length ? `<details class="cr-panel"><summary><b>Archived roadmaps (${archived.length})</b></summary><div class="cr-road-grid" style="margin-top:10px">${archived.map((e) => roadmapCard(e, rm, false)).join('')}</div></details>` : ''}
      ${CareerUI.activity(w)}
      <p class="cr-muted cr-small">${esc(r.disclaimer)}</p>`;
    const msg = $('crRoadMsg');
    const run = async (fn) => { root.querySelectorAll('[data-act],[data-add],#crAdd button').forEach((b) => { b.disabled = true; }); try { const out = await fn(); await loadMe(); await viewMe(out?.recommendation); } catch (e) { await viewMe(); $('crRoadMsg').textContent = e.message; } };
    root.querySelectorAll('[data-act]').forEach((b) => { b.onclick = () => {
      if (b.dataset.act === 'archive' && !confirm('Archive this roadmap? Your progress and history are kept, and you can follow it again later.')) return;
      run(() => api(`/api/career/me/enrollments/${encodeURIComponent(b.dataset.track)}/${b.dataset.act}`, { method: 'POST' }));
    }; });
    root.querySelectorAll('[data-add]').forEach((b) => { b.onclick = () => run(() => api('/api/career/me/enrollments', { method: 'POST', body: { track: b.dataset.add } })); });
    $('crAdd').onsubmit = (e) => {
      e.preventDefault(); const track = $('crAddTrack').value;
      if (!track) { msg.textContent = 'Choose a career track first.'; return; }
      run(() => api('/api/career/me/enrollments', { method: 'POST', body: { track, primary: $('crAddPrimary').checked } }));
    };
  }
  /** After adding a roadmap: what is reused, what still needs assessing, and what to do next. */
  function adviceBox(a) {
    return `<section class="cr-panel cr-advice" aria-live="polite"><h3>Roadmap added</h3>
      ${a.common_required ? '<p>Start with the common computer-science assessment, which every roadmap builds on.</p>' : '<p>Your recent common computer-science result counts for this roadmap too.</p>'}
      ${a.reused.length ? `<p class="cr-small"><b>Reused from your earlier assessments (${a.reused.length}):</b> ${a.reused.map((x) => esc(x.name)).join(', ')}</p>` : ''}
      ${a.needed.length ? `<p class="cr-small"><b>Still to assess (${a.needed.length}):</b> ${a.needed.map((x) => `${esc(x.name)} <span class="cr-muted">(${esc(x.reason_text)})</span>`).join(', ')}</p>` : ''}
      <div class="cr-actions"><a class="cr-btn" href="${esc(a.next.href)}">${esc(a.next.label)}</a></div></section>`;
  }

  /* ------------------------------ assessments ------------------------------ */
  async function viewAssessIntro(key) {
    if (!ME) { root.innerHTML = needLogin('Skill assessment'); return; }
    if (!learner()) { root.innerHTML = notLearner(); return; }
    const av = await api('/api/career/assessments/' + encodeURIComponent(key));
    if (ME.career.active) { location.hash = '#take'; return; }
    const isTrack = key !== 'common' && !key.startsWith('skill:');
    root.innerHTML = `${tabs('')}
      <h1>${esc(av.title || 'Assessment')}</h1>
      ${av.available ? `<div class="cr-panel">
        <p><b>${isTrack ? 'Up to ' : ''}${av.items} questions</b>, one at a time. A timer shows the time left; the limit is generous, and your answers save automatically, so you can come back if your connection drops.</p>
        <ul><li><b>Every question is multiple choice</b>, from basic to advanced. Some ask you to read code, a query or a command and choose what it does or how to fix it.</li>
          <li><b>Three kinds of question:</b> theory (concepts and code tracing), practical (reading, debugging and fixing real code, queries or configuration) and scenario (real-world problems that need a decision).${av.weights ? ` They count ${av.weights.theory}% / ${av.weights.practical}% / ${av.weights.scenario}% towards your overall score.` : ''}</li>
          ${av.reviewed_items ? `<li><b>${av.reviewed_items} answer${av.reviewed_items === 1 ? '' : 's'} you write yourself</b> (an explanation or a practical submission). EchoLens staff review ${av.reviewed_items === 1 ? 'it' : 'them'} against a published rubric, usually within a few days; your scores update when that happens.</li>` : ''}
          <li>Skip anything you do not know. Skipped questions are not counted as wrong; we simply ask about that skill again later.</li>
          <li>Your results guide your learning. They are not an official qualification.</li></ul>
        ${isTrack ? `<fieldset class="cr-mode"><legend>What should this assessment cover?</legend>
          <label class="cr-check"><input type="radio" name="crMode" value="gap" checked> <span><b>Only skills not yet verified</b> (recommended). Skills you already proved in another assessment, at the depth this roadmap needs, are reused.</span></label>
          <label class="cr-check"><input type="radio" name="crMode" value="full"> <span><b>Full assessment</b> - every skill in this track, with fresh questions.</span></label></fieldset>` : ''}
        <div class="cr-actions"><button class="cr-btn" id="crStart">Start assessment</button><a class="cr-btn ghost" href="#me">Not now</a></div>
        <p id="crStartMsg" role="alert" class="cr-small"></p></div>`
        : `<div class="cr-note warn">${esc(av.reason || 'This assessment is not available yet.')}</div><a class="cr-btn ghost" href="#tracks">Explore tracks</a>`}`;
    const b = $('crStart');
    if (b) b.onclick = async () => {
      b.disabled = true;
      try { ATTEMPT = (await api('/api/career/me/attempts', { method: 'POST', body: { assessment: key, ...(isTrack ? { mode: root.querySelector('input[name=crMode]:checked').value } : {}) } })).attempt; ATTEMPT.cur = 0; location.hash = '#take'; }
      catch (e) {
        $('crStartMsg').textContent = e.message; b.disabled = false;
        if (e.data?.reuse) { const full = root.querySelector('input[name=crMode][value=full]'); if (full) full.checked = true; }
      }
    };
  }

  async function viewTake() {
    if (!ME) { root.innerHTML = needLogin('Assessment'); return; }
    if (!ATTEMPT) {
      const r = await api('/api/career/me/attempts/active');
      if (!r.attempt) { location.hash = r.finalized ? '#result/' + r.finalized.id : '#me'; return; }
      ATTEMPT = r.attempt; ATTEMPT.cur = 0;
    }
    drawQuestion(); window.scrollTo(0, 0);
    clearInterval(TICK); TICK = setInterval(updateTimer, 1000);
  }
  function answered(q) { const v = ATTEMPT.answers[q.id]; return Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== ''; }
  function updateTimer() {
    const el = $('crTimer'); if (!el || !ATTEMPT) return;
    const left = Math.max(0, Math.round((Date.parse(ATTEMPT.expires_at) - Date.now()) / 1000));
    el.textContent = `Time left ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (left === 0) { clearInterval(TICK); submit(true); }
  }
  function drawQuestion() {
    const a = ATTEMPT, q = a.questions[a.cur], n = a.questions.length, v = a.answers[q.id];
    const reviewed = q.grading === 'review';
    const inputs = reviewed
      ? `<label for="crTyped" style="font-weight:600;display:block;margin-top:8px">${q.type === 'submission' ? 'Your code / solution' : 'Your answer'}</label>
         <textarea id="crTyped" rows="${q.type === 'submission' ? 12 : 7}" spellcheck="${q.type === 'submission' ? 'false' : 'true'}" style="width:100%;border:1px solid var(--line-strong);border-radius:10px;padding:10px 12px;font:inherit;${q.type === 'submission' ? 'font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13.5px' : ''}">${esc(v || '')}</textarea>
         ${q.run_lang ? `<div class="cr-actions" style="margin-top:8px"><button type="button" class="cr-btn ghost" id="crRun">Run my code (${esc(q.run_lang === 'python' ? 'Python' : 'JavaScript')})</button><span class="cr-small cr-muted" id="crRunStatus">Optional: test it here before submitting. The reviewer sees your last run's output.</span></div>
           <div id="crTerm" class="term" style="margin-top:8px;min-height:60px"></div>
           ${(a.runs || {})[q.id] ? `<p class="cr-small cr-muted">Last run output (saved):</p><pre style="white-space:pre-wrap;background:#0F172A;color:#E2E8F0;border-radius:8px;padding:8px 10px;font-size:12.5px">${esc(a.runs[q.id])}</pre>` : ''}` : ''}
         <div class="cr-note" style="margin-top:10px"><b>Reviewed by EchoLens staff</b> against this rubric (${q.points} points). Your result updates once it has been reviewed.<ul style="margin:6px 0 0;padding-left:18px">${(q.rubric || []).map((r) => `<li>${esc(r.criterion)} (${r.points})</li>`).join('')}</ul></div>`
      : q.type === 'output'
      ? `<label for="crTyped" style="font-weight:600;display:block;margin-top:8px">Your answer</label><input id="crTyped" type="text" autocomplete="off" spellcheck="false" style="width:100%;min-height:44px;border:1px solid var(--line-strong);border-radius:10px;padding:8px 12px;font:inherit" value="${esc(v || '')}">`
      : `<fieldset style="border:0;padding:0;margin:0"><legend class="sr-only">Options</legend>${q.options.map((o) => `<label class="cr-opt"><input type="${q.multi ? 'checkbox' : 'radio'}" name="crOpt" value="${esc(o.id)}"${[].concat(v || []).includes(o.id) ? ' checked' : ''}><span>${esc(o.text)}</span></label>`).join('')}</fieldset>${q.multi ? '<p class="cr-small cr-muted">Select all that apply.</p>' : ''}`;
    root.innerHTML = `
      <div class="cr-qbar"><b>${esc(a.title)}</b><span id="crTimer" class="cr-small" aria-live="off"></span></div>
      <div class="cr-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${a.questions.filter(answered).length}" aria-label="Questions answered"><i style="width:${Math.round((a.questions.filter(answered).length / n) * 100)}%"></i></div>
      <section class="cr-q" aria-labelledby="crQh">
        <p class="cr-small cr-muted">Question ${a.cur + 1} of ${n} &middot; ${esc(q.skill)} &middot; <span class="cr-tag${q.category === 'practical' ? ' teal' : q.category === 'scenario' ? ' warn' : ''}">${esc(CAT[q.category] || 'Theory')}${reviewed ? ' &middot; staff-reviewed' : ''}</span></p>
        <h2 id="crQh" style="font-family:inherit;font-size:17px;margin:4px 0 6px">${esc(q.prompt)}</h2>
        ${q.code ? `<pre><code>${esc(q.code)}</code></pre>` : ''}
        ${inputs}
        <div class="cr-actions">
          <button class="cr-btn ghost" id="crPrev"${a.cur === 0 ? ' disabled' : ''}>Previous</button>
          ${a.cur < n - 1 ? '<button class="cr-btn" id="crNext">Next</button>' : '<button class="cr-btn" id="crFinish">Finish and see results</button>'}
        </div>
        ${q.type === 'output' || q.grading === 'review' ? '<p class="cr-small cr-muted">Type your answer yourself. Pasting is turned off.</p><p id="crPasteMsg" class="cr-small" style="color:#7A4A00" role="status"></p>' : ''}
        <p id="crSaveMsg" class="cr-small cr-muted" role="status"></p>
      </section>
      <nav class="cr-dots" aria-label="Jump to question">${a.questions.map((x, i) => `<button type="button" data-i="${i}" data-done="${answered(x) ? 1 : 0}"${i === a.cur ? ' aria-current="true"' : ''} aria-label="Question ${i + 1}${answered(x) ? ', answered' : ''}">${i + 1}</button>`).join('')}</nav>
      <div class="cr-actions"><button class="cr-btn ghost" id="crAbandon">Stop and submit what I have answered</button></div>`;
    updateTimer();
    const record = () => {
      if (q.type === 'output' || reviewed) a.answers[q.id] = $('crTyped').value;
      else { const picked = [...root.querySelectorAll('input[name=crOpt]:checked')].map((x) => x.value); a.answers[q.id] = q.multi ? picked : (picked[0] || ''); }
      queueSave();
    };
    root.querySelectorAll('input[name=crOpt]').forEach((x) => x.addEventListener('change', record));
    const runBtn = $('crRun');
    if (runBtn && window.EchoRun && window.EchoTerm) {
      const term = EchoTerm.mount($('crTerm'));
      runBtn.onclick = async () => {
        record(); runBtn.disabled = true;
        try { await EchoRun.executeAny(q.run_lang, $('crTyped').value, { term, onStatus: (t) => { $('crRunStatus').textContent = t; } }); }
        catch (e) { term.print('[' + e.message + ']\n'); }
        a.runs = a.runs || {}; a.runs[q.id] = term.text().slice(0, 4000);
        $('crRunStatus').textContent = 'Output saved for the reviewer (it ran on your device, so it is shown to them as unverified).';
        runBtn.disabled = false; queueSave();
      };
    } else if (runBtn) runBtn.style.display = 'none';
    if ($('crTyped')) {
      const box = $('crTyped');
      box.addEventListener('input', record);
      // Answers must be typed, so the result shows the student's own skill.
      // Paste and drag-and-drop are blocked and counted; the count reaches the reviewer.
      const block = (e) => {
        e.preventDefault();
        a.pastes = a.pastes || {}; a.pastes[q.id] = (a.pastes[q.id] || 0) + 1;
        const m = $('crPasteMsg'); if (m) m.textContent = 'Pasting is turned off in this assessment. Please type your answer so your result reflects your own skills.';
        queueSave();
      };
      box.addEventListener('paste', block);
      box.addEventListener('drop', block);
      box.addEventListener('beforeinput', (e) => { if (e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop') block(e); });
      box.setAttribute('autocomplete', 'off');
      box.focus();
    }
    const go = (i) => { a.cur = i; drawQuestion(); window.scrollTo(0, 0); };
    $('crPrev').onclick = () => go(a.cur - 1);
    if ($('crNext')) $('crNext').onclick = () => go(a.cur + 1);
    if ($('crFinish')) $('crFinish').onclick = () => submit(false);
    $('crAbandon').onclick = () => submit(false);
    root.querySelectorAll('.cr-dots button').forEach((b) => b.onclick = () => go(Number(b.dataset.i)));
  }
  function queueSave() {
    clearTimeout(SAVE_TIMER);
    SAVE_TIMER = setTimeout(async () => {
      const msg = $('crSaveMsg');
      try { await api(`/api/career/me/attempts/${ATTEMPT.id}/answers`, { method: 'PUT', body: { answers: ATTEMPT.answers, runs: ATTEMPT.runs || {}, pastes: ATTEMPT.pastes || {} } }); if (msg) msg.textContent = 'Saved'; }
      catch (e) { if (msg) msg.textContent = 'Not saved yet. We will try again. ' + e.message; }
    }, 800);
  }
  async function submit(timeUp) {
    const left = ATTEMPT.questions.filter((q) => !answered(q)).length;
    if (!timeUp && left && !confirm(`${left} question${left === 1 ? ' is' : 's are'} unanswered. Unanswered questions are not counted as wrong. Submit now?`)) return;
    clearInterval(TICK); clearTimeout(SAVE_TIMER);
    root.innerHTML = '<p class="cr-muted">Scoring your answers&hellip;</p>';
    try {
      const out = await api(`/api/career/me/attempts/${ATTEMPT.id}/submit`, { method: 'POST', body: { answers: ATTEMPT.answers, runs: ATTEMPT.runs || {}, pastes: ATTEMPT.pastes || {} } });
      ATTEMPT = null; await loadMe(); location.hash = '#result/' + out.attempt.id;
    } catch (e) { fail(e); }
  }

  async function viewResult(id) {
    if (!ME) { root.innerHTML = needLogin('Results'); return; }
    const [h, canonical, w] = await Promise.all([api('/api/career/me/history'), api('/api/career/me/st/history'), api('/api/career/me/workspace')]);
    const attempts = [...h.attempts.map(a => ({ ...a, href: '#result/' + a.id })), ...canonical.attempts.map(a => ({ ...a, raw_score: a.overall, href: '#sres/' + a.id }))].sort((a,b) => String(b.submitted_at).localeCompare(String(a.submitted_at)));
    const a = h.attempts.find((x) => x.id === id);
    if (!a) { root.innerHTML = `${tabs('history')}<p class="cr-err">That attempt was not found.</p>`; return; }
    const rv = (await api(`/api/career/me/attempts/${encodeURIComponent(id)}/review`)).review;
    root.innerHTML = `${tabs('history')}
      <h1>${esc(a.title)} - results</h1><p class="cr-muted cr-small">Submitted ${fmtDate(a.submitted_at)}${a.late ? ' &middot; time ran out, so only answers saved in time were scored' : ''}</p>
      <div class="cr-kpis">
        <div class="cr-kpi"><span>Score on answered questions</span><b>${a.raw_score == null ? '-' : a.raw_score + '%'}</b></div>
        <div class="cr-kpi"><span>Answered</span><b>${a.answered} / ${a.total}</b></div>
        ${['theory', 'practical', 'scenario'].map((c) => `<div class="cr-kpi"><span>${CAT[c]} (weight ${a.categories[c].weight})</span><b>${pctTxt(a.categories[c].score)}</b><span>${a.categories[c].answered} scored</span></div>`).join('')}
      </div>
      ${a.pending ? `<div class="cr-note"><b>${a.pending} answer${a.pending === 1 ? ' is' : 's are'} waiting for staff review.</b> They are not counted yet; your scores will update when the review is done.</div>` : ''}
      <div class="cr-actions"><a class="cr-btn" href="#report">See my skill report and roadmap</a></div>
      <h2>Review your answers</h2>
      ${rv.map((r, i) => `<div class="cr-review" data-correct="${r.correct ? 1 : 0}">
        <p class="cr-small cr-muted">${i + 1}. ${esc(r.skill || '')} &middot; ${esc(CAT[r.category] || '')} &middot; ${r.grading === 'review' ? 'staff-reviewed' : 'auto-graded'} &middot;
          <b>${r.grading === 'review' ? (!r.answered ? 'Skipped' : r.pending ? '⏳ Awaiting staff review' : `Reviewed: ${r.review ? r.review.criteria.reduce((x, c) => x + c.points, 0) : 0} / ${r.points} points`) : r.correct ? '✓ Correct' : r.answered ? '✕ Not correct' : 'Skipped'}</b></p>
        <p>${esc(r.prompt || '')}</p>${r.code ? `<pre style="background:#0F172A;color:#E2E8F0;border-radius:8px;padding:10px;overflow-x:auto"><code>${esc(r.code)}</code></pre>` : ''}
        ${r.grading === 'review' ? `
          ${r.answer ? `<p class="cr-small"><b>Your answer:</b></p><pre style="white-space:pre-wrap;background:#F8FAFC;border:1px solid var(--line-strong);border-radius:8px;padding:10px;font-size:13px">${esc(r.answer)}</pre>` : ''}
          ${r.run_output ? `<p class="cr-small"><b>Your last run's output:</b></p><pre style="white-space:pre-wrap;background:#0F172A;color:#E2E8F0;border-radius:8px;padding:8px 10px;font-size:12.5px">${esc(r.run_output)}</pre>` : ''}
          ${r.review ? `<table class="cr-table"><thead><tr><th>Rubric criterion</th><th>Score</th></tr></thead><tbody>${r.review.criteria.map((c) => `<tr><td>${esc(c.criterion)}${c.note ? `<div class="cr-small cr-muted">${esc(c.note)}</div>` : ''}</td><td>${c.points} / ${c.max}</td></tr>`).join('')}</tbody></table>
            <p class="cr-small"><b>Reviewer feedback:</b> ${esc(r.review.comment)}</p>${r.explanation ? `<details><summary class="cr-small">Reference answer</summary><pre style="white-space:pre-wrap;font-size:13px">${esc(r.explanation)}</pre></details>` : ''}`
            : r.answered ? `<p class="cr-small cr-muted">Rubric: ${(r.rubric || []).map((c) => esc(c.criterion) + ' (' + c.points + ')').join('; ')}</p>` : ''}`
        : `<p class="cr-small"><b>Answer:</b> ${esc(r.options.length ? r.options.filter((o) => r.key.includes(o.id)).map((o) => o.text).join('; ') : r.key[0])}</p>
        <p class="cr-small cr-muted">${esc(r.explanation || '')}</p>`}</div>`).join('')}`;
  }

  /* ------------------------------ skill report ------------------------------ */
  const bar = (s) => `<div class="cr-bar${s.evidence !== 'sufficient' ? ' thin' : ''}" aria-hidden="true"><i style="width:${s.score == null ? 0 : s.score}%"></i></div>`;
  const subScores = (by) => (by && Object.values(by).some((v) => v != null && (typeof v === 'number' || v.score != null))
    ? `<div class="cr-small cr-muted">${['theory', 'practical', 'scenario'].map((c) => { const v = by[c]; const sc = typeof v === 'number' ? v : v?.score; return `${CAT[c]} ${pctTxt(sc ?? null)}`; }).join(' &middot; ')}</div>` : '');
  const skillRow = (s) => `<div class="cr-skill"><span>${esc(s.name)}${s.critical ? ' <span class="cr-tag warn">prerequisite</span>' : ''}${subScores(s.by_category)}</span>${bar(s)}<span>${s.score == null ? '' : `<b>${s.score}%</b> `}${status(s.status)}</span></div>`;
  async function viewReport() {
    if (!ME) { root.innerHTML = needLogin('My skill report'); return; }
    if (!learner()) { root.innerHTML = notLearner(); return; }
    const r = ME.career;
    const tracks = await loadTracks();
    const picker = `<label for="crTrackPick" class="cr-small" style="font-weight:600">Show readiness for</label>
      <select id="crTrackPick" style="min-height:40px;border:1px solid var(--line-strong);border-radius:10px;padding:6px 10px;margin-left:6px"><option value="">Choose a track</option>${tracks.map((t) => `<option value="${esc(t.slug)}"${r.track?.slug === t.slug ? ' selected' : ''}>${esc(t.title)}</option>`).join('')}</select>`;
    if (!r.history_count) {
      root.innerHTML = `${tabs('report')}<h1>My skill report</h1>${CareerUI.progress(r.curriculum)}${CareerUI.evidence(r.curriculum)}<div class="cr-note">${r.curriculum?.recent.length ? 'Your comprehensive quiz evidence is shown above. The common CS assessment offers a separate foundational placement check.' : 'Take your first knowledge assessment to find a useful starting point. The common CS assessment takes about 20 minutes.'}</div>
        <div class="cr-actions">${r.assessments.common.available ? '<a class="cr-btn" href="#assess/common">Take the common CS assessment</a>' : `<span class="cr-tag">${esc(r.assessments.common.reason || '')}</span>`}<a class="cr-btn ghost" href="#tracks">Explore tracks</a></div>`;
      return;
    }
    const rd = r.readiness;
    root.innerHTML = `${tabs('report')}
      <h1>My skill report</h1>${CareerUI.progress(r.curriculum)}${CareerUI.evidence(r.curriculum)}
      <p>${picker}</p>
      <div class="cr-note warn"><b>Provisional.</b> ${esc(r.disclaimer)}</div>
      <div class="cr-kpis">
        <div class="cr-kpi"><span>Career track</span><b style="font-size:16px">${r.track ? esc(r.track.title) : 'Not chosen'}</b></div>
        <div class="cr-kpi"><span>Provisional level</span><b style="font-size:16px">${esc(rd?.level || '-')}</b><span>${rd ? 'Confidence: ' + esc(rd.confidence) : ''}</span></div>
        <div class="cr-kpi"><span>Overall (theory + practical + scenario)</span><b>${rd?.score == null ? '-' : rd.score + '%'}</b><span>${rd ? Math.round(rd.coverage * 100) + '% of skills assessed' : ''}</span></div>
        ${['theory', 'practical', 'scenario'].map((c) => `<div class="cr-kpi"><span>${CAT[c]}${rd ? ' (weight ' + rd.evaluation[c].weight + ')' : ''}</span><b>${rd && rd.evaluation[c].sufficient ? pctTxt(rd.evaluation[c].score) : '-'}</b></div>`).join('')}
        <div class="cr-kpi"><span>Common CS score</span><b>${r.common.score == null ? '-' : r.common.score + '%'}</b><span>${r.common.last_attempt ? 'Taken ' + fmtDate(r.common.last_attempt.submitted_at) : 'Not taken'}</span></div>
      </div>
      ${r.pending_reviews ? `<div class="cr-note"><b>${r.pending_reviews} written or practical answer${r.pending_reviews === 1 ? ' is' : 's are'} waiting for staff review.</b> They are not counted yet; this report updates when they are reviewed.</div>` : ''}
      ${rd?.category_feedback ? `<section class="cr-panel" aria-labelledby="crCatH"><h3 id="crCatH">Theory, practical and real-world application</h3>
        <p>${esc(rd.category_feedback.summary)}</p>
        ${rd.category_feedback.rows.map((c) => `<div class="cr-skill"><span><b>${esc(c.name)}</b> <span class="cr-small cr-muted">(${esc(CAT_DESC[c.category])}, weight ${c.weight})</span></span>${bar({ score: c.score, evidence: c.score == null ? 'none' : 'sufficient' })}<span><b>${pctTxt(c.score)}</b></span></div>
          <p class="cr-small cr-muted" style="margin:2px 0 8px">${esc(c.message)}</p>`).join('')}</section>` : ''}
      ${rd ? `<div class="cr-panel"><h3>How your level was worked out</h3><ul>${rd.explanation.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="cr-cols"><div>
        ${rd ? `<h2>${esc(r.track.title)} skills</h2>${rd.skills.map(skillRow).join('')}
          <p class="cr-small cr-muted">Striped bars mean too few questions were answered to be sure. Take the short reassessment for that skill.</p>` : '<div class="cr-note">Choose a career track above to see your readiness for it.</div>'}
        <h2>Common computer-science skills</h2>${r.common.categories.map((c) => skillRow({ ...c, critical: false })).join('')}
        ${r.gaps.length ? `<h2>What to work on next</h2>${r.gaps.map((g) => `<div class="cr-panel"><h3>${esc(g.name)} ${status(g.status)}</h3>
          ${(g.weak_in || []).length ? `<div class="cr-tags" style="margin-bottom:6px">${g.weak_in.map((c) => `<span class="cr-tag bad">Weak: ${esc(CAT[c])}</span>`).join('')}${(g.strong_in || []).map((c) => `<span class="cr-tag teal">Strong: ${esc(CAT[c])}</span>`).join('')}</div>` : ''}
          <p>${esc(g.recommendation)}</p>
          ${g.resources.length ? `<div>${g.resources.map((m) => `<div class="cr-mod"><a href="${esc(m.url)}">${esc(m.course)}: ${esc(m.title)}</a><span class="cr-small">${m.completed ? '✓ Completed' : m.tasks + ' practice task' + (m.tasks === 1 ? '' : 's')}</span></div>`).join('')}</div>` : ''}
          <div class="cr-actions">${g.reassess_available ? `<a class="cr-btn ghost" href="#assess/${esc('skill:' + g.skill)}">${g.status === 'Not Yet Assessed' ? 'Assess this skill' : 'Take the reassessment'}</a>` : '<span class="cr-tag">A reassessment for this skill is coming soon</span>'}</div></div>`).join('')}` : rd ? '<div class="cr-note">No skill gaps for this track. See your roadmap for advanced projects.</div>' : ''}
      </div><aside>
        ${r.strongest.length ? `<div class="cr-panel"><h3>Strongest skills</h3><ul>${r.strongest.map((s) => `<li>${esc(s.name)} - ${s.score}%</li>`).join('')}</ul></div>` : ''}
        ${r.critical_gaps.length ? `<div class="cr-panel"><h3>Critical prerequisite gaps</h3><ul>${r.critical_gaps.map((g) => `<li>${esc(g.name)} - ${g.score}%</li>`).join('')}</ul></div>` : ''}
        ${r.roadmap ? `<div class="cr-panel"><h3>Recommended starting stage</h3><p>${r.roadmap.starting_stage ? `Stage ${r.roadmap.starting_stage}: ${esc(r.roadmap.stages[r.roadmap.starting_stage - 1].name)}` : 'All stages complete'}</p><a class="cr-btn ghost" href="#roadmap/${esc(r.track.slug)}">Open my roadmap</a></div>` : ''}
        <div class="cr-panel"><h3>Reassessment</h3><p class="cr-small">${r.assessments.track?.available ? `Retake the full ${esc(r.track.title)} assessment once a day, or take a short reassessment for one skill whenever you finish its modules.` : 'Short skill reassessments are available from each recommendation.'}</p>
          ${r.track && r.assessments.track?.available ? `<a class="cr-btn ghost" href="#assess/${esc(r.track.slug)}">Take the ${esc(r.track.title)} assessment</a>` : ''}</div>
      </aside></div>`;
    $('crTrackPick').onchange = (e) => { location.hash = '#report/' + e.target.value; };
  }

  /* -------------------------------- roadmap -------------------------------- */
  async function viewRoadmap() {
    if (!ME) { root.innerHTML = needLogin('My roadmap'); return; }
    if (!learner()) { root.innerHTML = notLearner(); return; }
    const r = ME.career;
    if (!r.track) { root.innerHTML = `${tabs('roadmap')}<h1>My learning plan</h1>${CareerUI.progress(r.curriculum)}<div class="cr-note">Choose a career track to get your personalised roadmap.</div><a class="cr-btn" href="#tracks">Explore tracks</a>`; return; }
    const rm = r.roadmap, mine = (r.roadmaps?.enrollments || []).filter((e) => e.status !== 'archived');
    root.innerHTML = `${tabs('roadmap')}
      ${mine.length > 1 ? `<nav class="cr-tags" aria-label="My roadmaps" style="margin-bottom:8px">${mine.map((e) => `<a class="cr-tag${e.track === r.track.slug ? ' teal' : ''}" href="#roadmap/${esc(e.track)}"${e.track === r.track.slug ? ' aria-current="page"' : ''}>${e.primary ? '★ ' : ''}${esc(e.title)}${e.status === 'paused' ? ' (paused)' : ''}</a>`).join('')}</nav>` : ''}
      <h1>${esc(r.track.title)} learning plan</h1>${CareerUI.progress(r.curriculum)}
      ${r.enrollment ? `<p class="cr-small">${r.enrollment.primary ? '<span class="cr-tag teal">★ Primary roadmap</span>' : `<span class="cr-tag">${r.enrollment.status === 'paused' ? 'Paused' : 'Secondary'} roadmap</span>`} <span class="cr-tag">${r.enrollment.progress?.completion_pct ?? 0}% complete</span></p>` : learner() ? '<p class="cr-small"><a href="#me">Add this track to your roadmaps</a> to track progress on it.</p>' : ''}
      <p class="cr-muted">Built from your latest assessment results. Stages where you have already shown the skills are marked complete; critical prerequisites always need to be demonstrated first.</p>
      <div class="cr-steps" aria-label="Roadmap stages">${rm.stages.map((s) => `<span data-status="${s.status}">${s.no}. ${esc(s.name)}<br><small>${esc({ completed: '✓ Done', current: 'You are here', upcoming: 'Next', locked: 'Locked' }[s.status])}</small></span>`).join('')}</div>
      ${rm.stages.map((s) => `<section class="cr-stage" data-status="${s.status}" aria-label="Stage ${s.no}">
        <div class="cr-stage-head"><h3>Stage ${s.no}: ${esc(s.name)}</h3><span class="cr-tag${s.status === 'completed' ? ' teal' : ''}">${esc({ completed: '✓ Completed', current: '→ Start here', upcoming: 'Upcoming', locked: '🔒 Opens after stage 4' }[s.status])}</span></div>
        ${s.skills.length ? `<div>${s.skills.map((k) => `<div class="cr-mod"><span>${esc(k.name)}${k.critical ? ' <span class="cr-tag warn">prerequisite</span>' : ''}</span><span>${k.score == null ? '' : k.score + '% '}${status(k.status)}</span></div>`).join('')}</div>` : ''}
        ${s.modules.length ? `<p class="cr-small" style="margin:10px 0 2px"><b>EchoLens modules</b></p>${s.modules.map((m) => `<div class="cr-mod"><a href="${esc(m.url)}">${esc(m.course)}: ${esc(m.title)}</a><span class="cr-small">${m.completed ? '✓ Completed' : m.tasks + ' task' + (m.tasks === 1 ? '' : 's')}</span></div>`).join('')}` : s.skills.length ? '<p class="cr-small cr-muted">EchoLens does not have a module for these skills yet.</p>' : ''}
        <p class="cr-small"><b>Guided project:</b> ${s.projects.map(esc).join('; ')}</p>
        <p class="cr-small cr-muted"><b>Done when:</b> ${esc(s.criteria)}</p>
        ${s.no >= 5 ? `<form class="cr-form" data-stage="${s.no}"><label for="crProj${s.no}">Link to your project (GitHub or live URL)</label><input id="crProj${s.no}" type="url" placeholder="https://github.com/you/project" value="${esc(s.project?.link || '')}"${s.status === 'locked' ? ' disabled' : ''}>
          <div class="cr-actions"><button class="cr-btn ghost" type="submit"${s.status === 'locked' ? ' disabled' : ''}>Save project link</button></div><p class="cr-small cr-muted" role="status">${s.project ? 'Self-reported, saved ' + fmtDate(s.project.at) : ''}</p></form>` : ''}
        ${s.next_actions.length && s.status !== 'locked' && s.skills.length ? `<div class="cr-actions">${[...new Set(s.next_actions.map((a) => a.skill))].slice(0, 3).map((id) => `<a class="cr-btn ghost" href="#assess/${esc('skill:' + id)}">Assess ${esc(s.skills.find((k) => k.skill === id).name)}</a>`).join('')}</div>` : ''}
      </section>`).join('')}`;
    root.querySelectorAll('form[data-stage]').forEach((f) => f.addEventListener('submit', async (e) => {
      e.preventDefault(); const out = f.querySelector('[role=status]');
      try { await api('/api/career/me/projects', { method: 'POST', body: { track: r.track.slug, stage: f.dataset.stage, link: f.querySelector('input').value } }); await loadMe(); viewRoadmap(); }
      catch (err) { out.textContent = err.message; }
    }));
  }

  /* -------------------------------- history -------------------------------- */
  async function viewHistory() {
    if (!ME) { root.innerHTML = needLogin('Assessment history'); return; }
    if (!learner()) { root.innerHTML = notLearner(); return; }
    const [h, canonical, w] = await Promise.all([api('/api/career/me/history'), api('/api/career/me/st/history'), api('/api/career/me/workspace')]);
    const attempts = [...h.attempts.map(a => ({ ...a, href: '#result/' + a.id })), ...canonical.attempts.map(a => ({ ...a, raw_score: a.overall, href: '#sres/' + a.id }))].sort((a,b) => String(b.submitted_at).localeCompare(String(a.submitted_at)));
    root.innerHTML = `${tabs('history')}<h1>Learning history</h1>${CareerUI.activity(w, 100)}<h2>Assessment history</h2>
      ${attempts.length ? `<div style="overflow-x:auto"><table class="cr-table"><thead><tr><th>Date</th><th>Assessment</th><th>Score</th><th>Answered</th><th></th></tr></thead><tbody>
        ${attempts.map((a) => `<tr><td>${fmtDate(a.submitted_at)}</td><td>${esc(a.title)}</td><td>${a.raw_score == null ? '-' : a.raw_score + '%'}</td><td>${a.answered}/${a.total}</td><td><a href="${esc(a.href)}">Review</a></td></tr>`).join('')}</tbody></table></div>` : '<p class="cr-muted">No assessments yet.</p>'}
      ${h.skills.some((s) => s.history.length > 1) ? `<h2>Improvement over time</h2>${h.skills.filter((s) => s.history.length > 1).map((s) => {
        const first = s.history[0], last = s.history[s.history.length - 1], d = last.score - first.score;
        return `<div class="cr-skill"><span>${esc(s.name)}</span><span class="cr-small">${s.history.map((x) => x.score + '%').join(' → ')}</span><b>${d > 0 ? '▲ +' : d < 0 ? '▼ ' : '= '}${d}</b></div>`;
      }).join('')}` : ''}`;
  }

  /* --------------------------------- router --------------------------------- */
  /** What the Career Discovery screens (career-discovery.js) need from this app. */
  const discoveryCtx = () => ({ root, api, tabs, loginUrl, loadMe, get ME() { return ME; }, setAdvice: (a) => { PENDING_ADVICE = a; } });
  /** What the curriculum screens (career-curriculum.js) need from this app. */
  const curriculumCtx = () => ({ root, api, tabs, loginUrl, learner, get ME() { return ME; } });
  async function loadMe() {
    try { ME = await api('/api/auth/me'); } catch { ME = null; }
    if (ME) { try { ME.career = await api('/api/career/me'); } catch { ME.career = null; } }
  }
  async function route() {
    const signinLink = document.querySelector('[data-public-login]');
    if (signinLink && !ME) signinLink.href = loginUrl();
    clearInterval(TICK);
    markSidebar();
    document.body.classList.toggle('career-exam', ['stake', 'take'].includes(location.hash.slice(1)));
    root.setAttribute('aria-busy','true');
    root.innerHTML = CareerUI.skeleton();
    // A hash navigation can follow an account switch in another tab. Refresh
    // identity before reading browser drafts or rendering private learner data.
    try {
      const current = await api('/api/auth/me');
      const previous = ME;
      if (previous?.id !== current.id) window.CareerCurriculum?.reset?.();
      ME = { ...current, career: previous?.id === current.id ? previous.career : null };
      if (!ME.career && learner()) ME.career = await api('/api/career/me');
    } catch (e) {
      if (e.status === 401) ME = null;
      else { fail(e); root.setAttribute('aria-busy', 'false'); return; }
    }
    // No hash: open Career Discovery once for people with no career activity yet; everyone else sees the tracks.
    if (!location.hash) { const welcome = window.CareerDiscovery && await CareerDiscovery.shouldAutoShow(discoveryCtx()); history.replaceState(null, '', welcome ? '#discover' : learner() ? '#me' : '#tracks'); }
    const [view, arg, sub] = decodeURIComponent(location.hash.slice(1) || 'tracks').split('/');
    document.title = 'Career Paths & Skill Assessment | EchoLens';
    try {
      if (view === 'discover' && window.CareerDiscovery) await CareerDiscovery.render(discoveryCtx(), arg, sub);
      else if (window.CareerLearning && CareerLearning.views.includes(view)) await CareerLearning.render(curriculumCtx(), view, arg, sub);
      else if (window.CareerCurriculum && CareerCurriculum.views.includes(view)) await CareerCurriculum.render(curriculumCtx(), view, arg);
      else if (view === 'track' && arg) await viewTrack(arg);
      else if (view === 'me') { const a = PENDING_ADVICE; PENDING_ADVICE = null; await viewMe(a); }
      else if (view === 'onboarding') await viewOnboarding();
      else if (view === 'assess' && arg) await viewAssessIntro(arg);
      else if (view === 'take') await viewTake();
      else if (view === 'result' && arg) await viewResult(arg);
      else if (view === 'report' || view === 'roadmap') {
        // #roadmap/<track> and #report/<track> show one roadmap; without a track, the Primary.
        if (ME && learner()) ME.career = await api('/api/career/me' + (arg ? '?track=' + encodeURIComponent(arg) : ''));
        await (view === 'report' ? viewReport() : viewRoadmap());
      }
      else if (view === 'history') await viewHistory();
      else await viewTracks();
    } catch (e) { fail(e); }
    root.setAttribute('aria-busy','false');
    if (view !== 'take' && view !== 'stake') root.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);
  (async () => {
    await loadMe();
    const signin = document.querySelector('[data-public-login]');
    if (ME && signin) { signin.textContent = 'My Account'; signin.href = '/home'; }
    route();
  })();
})();
