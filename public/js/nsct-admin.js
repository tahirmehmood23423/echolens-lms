'use strict';

const API = '/api/nsct/admin';
let currentUser = null;

async function api(path, opts = {}) {
  const r = await fetch(API + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}
function post(path, body) { return api(path, { method: 'POST', body: JSON.stringify(body) }); }
function patch(path, body) { return api(path, { method: 'PATCH', body: JSON.stringify(body) }); }
function del(path) { return api(path, { method: 'DELETE' }); }

function esc(s) {
  if (s == null) return '';
  const d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function logout() {
  document.cookie = 'el_token=; Max-Age=0; path=/';
  window.location.href = '/login';
}

function showModal(html) {
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalOverlay').classList.remove('hidden');
}
function hideModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}
document.getElementById('modalOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) hideModal();
});

function statusBadge(status) {
  const map = { open: 'badge-amber', resolved: 'badge-green', dismissed: 'badge-gray', approved: 'badge-green', draft: 'badge-gray', reviewed: 'badge-teal', retired: 'badge-red' };
  return `<span class="badge ${map[status] || 'badge-gray'}">${esc(status)}</span>`;
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ---- ROUTING ----

const PAGES = ['dashboard', 'questions', 'topics', 'quality', 'error-reports', 'users', 'entitlements', 'university', 'waitlist', 'audit'];

function route() {
  const hash = location.hash.slice(1) || 'dashboard';
  const page = PAGES.includes(hash) ? hash : 'dashboard';

  document.querySelectorAll('#sidebar a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });

  const el = document.getElementById('pageContent');
  el.innerHTML = '<p>Loading...</p>';

  if (page === 'dashboard') loadDashboard(el);
  else if (page === 'questions') loadQuestions(el);
  else if (page === 'topics') loadTopics(el);
  else if (page === 'quality') loadQuality(el);
  else if (page === 'error-reports') loadErrorReports(el);
  else if (page === 'users') loadUsers(el);
  else if (page === 'entitlements') loadEntitlements(el);
  else if (page === 'university') loadUniversity(el);
  else if (page === 'waitlist') loadWaitlist(el);
  else if (page === 'audit') loadAuditLog(el);
}

window.addEventListener('hashchange', route);

// ---- INIT ----
(async function init() {
  try {
    const r = await fetch('/api/auth/me');
    if (!r.ok) throw new Error();
    const u = await r.json();
    if (u.role !== 'admin') {
      document.getElementById('pageContent').innerHTML = '<div class="empty-state"><p>Admin access required.</p><a href="/nsct/app">Go to student app</a></div>';
      return;
    }
    currentUser = u;
    route();
  } catch {
    window.location.href = '/login';
  }
})();

// ---- DASHBOARD ----

async function loadDashboard(el) {
  try {
    const d = await api('/dashboard');
    el.innerHTML = `
      <h1>NSCT Admin Dashboard</h1>
      <div class="stat-grid">
        <div class="stat-card"><div class="stat-value">${d.total_users}</div><div class="stat-label">Total Users</div></div>
        <div class="stat-card"><div class="stat-value">${d.total_attempts}</div><div class="stat-label">Diagnostic Attempts</div></div>
        <div class="stat-card"><div class="stat-value">${d.avg_score}</div><div class="stat-label">Avg Score</div></div>
        <div class="stat-card"><div class="stat-value">PKR ${(d.estimated_revenue || 0).toLocaleString()}</div><div class="stat-label">Estimated Revenue</div></div>
        <div class="stat-card"><div class="stat-value">${d.error_reports.open || 0}</div><div class="stat-label">Open Error Reports</div></div>
        <div class="stat-card"><div class="stat-value">${Object.values(d.entitlements_by_product).reduce((s, v) => s + v, 0)}</div><div class="stat-label">Active Entitlements</div></div>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div class="card" style="padding:16px;">
          <h3 style="font-size:0.95rem; margin-bottom:12px; color:var(--navy);">Entitlements by Product</h3>
          ${Object.entries(d.entitlements_by_product).map(([k, v]) =>
            `<div style="display:flex; justify-content:space-between; padding:4px 0; font-size:0.9rem;"><span>${esc(k.replace(/_/g, ' '))}</span><strong>${v}</strong></div>`
          ).join('') || '<p style="color:var(--gray-500); font-size:0.85rem;">No entitlements yet</p>'}
        </div>
        <div class="card" style="padding:16px;">
          <h3 style="font-size:0.95rem; margin-bottom:12px; color:var(--navy);">Waitlist by Plan</h3>
          ${Object.entries(d.waitlist_by_plan).map(([k, v]) =>
            `<div style="display:flex; justify-content:space-between; padding:4px 0; font-size:0.9rem;"><span>${esc(k)}</span><strong>${v}</strong></div>`
          ).join('') || '<p style="color:var(--gray-500); font-size:0.85rem;">No waitlist entries</p>'}
        </div>
      </div>
      <div class="card" style="padding:16px; margin-top:16px;">
        <h3 style="font-size:0.95rem; margin-bottom:8px; color:var(--navy);">Course Content</h3>
        <p id="contentStatus" style="font-size:0.9rem; color:var(--gray-500);">Checking...</p>
        <button class="btn btn-primary btn-sm" id="reseedBtn" onclick="reseedContent()">Re-run content import</button>
        <div id="reseedResult" style="margin-top:10px; font-size:0.85rem;"></div>
      </div>
      <div class="card" style="padding:16px; margin-top:16px;">
        <h3 style="font-size:0.95rem; margin-bottom:12px; color:var(--navy);">Content Counts</h3>
        <div style="display:flex; flex-wrap:wrap; gap:16px;">
          ${d.questions_by_type.map(r =>
            `<div style="font-size:0.85rem;"><strong>${r.count}</strong> ${esc(r.set_type)} (${esc(r.status)})</div>`
          ).join('')}
        </div>
      </div>
      <div class="card" style="padding:16px; margin-top:16px;">
        <h3 style="font-size:0.95rem; margin-bottom:12px; color:var(--navy);">Analytics Events</h3>
        <table class="admin-table">
          <thead><tr><th>Event</th><th>Count</th></tr></thead>
          <tbody>${d.analytics.map(r => `<tr><td>${esc(r.event)}</td><td>${r.count}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    `;
    loadContentStatus();
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

function renderContentStatus(st) {
  const el = document.getElementById('contentStatus');
  if (!el) return;
  const practice = st.practice || [];
  const imported = practice.reduce((n, r) => n + r.mcqs, 0);
  const tests = practice.reduce((n, r) => n + r.tests, 0);
  let html = `${st.core_courses} core courses and ${st.domain_courses} domain courses are in the database (expected 10 and 29).<br>`
    + `Practice MCQs: ${imported} in the database` + (st.file_mcqs != null ? ` (${st.file_mcqs} in the deployed files)` : '')
    + `, ${tests} practice tests built.`;
  if (practice.length) html += '<br>' + practice.map(r => `${esc(r.code)}: ${r.mcqs} MCQs, ${r.tests} tests`).join(' · ');
  if (st.last_run) {
    const failed = st.last_run.steps.filter(s => !s.ok);
    html += `<br>Last import ${esc(new Date(st.last_run.at).toLocaleString())}: `
      + (failed.length ? failed.map(s => `<span style="color:#dc2626">${esc(s.step)} failed: ${esc(s.error)}</span>`).join('; ') : 'all steps OK.');
  }
  el.innerHTML = html;
}

async function loadContentStatus() {
  try { renderContentStatus(await api('/content-status')); } catch (err) {
    const el = document.getElementById('contentStatus');
    if (el) el.textContent = err.message;
  }
}

async function reseedContent() {
  const btn = document.getElementById('reseedBtn');
  const out = document.getElementById('reseedResult');
  btn.disabled = true;
  out.textContent = 'Importing... this can take a minute.';
  try {
    const d = await api('/reseed', { method: 'POST' });
    renderContentStatus(d.status);
    out.innerHTML = d.steps.map(s => `<div>${s.ok ? '&#10003;' : '&#10007;'} ${esc(s.step)}${s.ok ? '' : ': <span style="color:#dc2626">' + esc(s.error) + '</span>'}</div>`).join('');
  } catch (err) {
    out.textContent = err.message;
  }
  btn.disabled = false;
}

// ---- QUESTIONS ----

let questionsState = { course: '', set_type: '', status: '', search: '', page: 1 };

async function loadQuestions(el) {
  const s = questionsState;
  const params = new URLSearchParams();
  if (s.course) params.set('course', s.course);
  if (s.set_type) params.set('set_type', s.set_type);
  if (s.status) params.set('status', s.status);
  if (s.search) params.set('search', s.search);
  params.set('page', s.page);

  try {
    const d = await api('/questions?' + params);
    el.innerHTML = `
      <h1>Question Library</h1>
      <button class="btn btn-primary btn-sm" style="margin-bottom:12px;" onclick="showCreateQuestion()">+ New Question</button>
      <div class="admin-toolbar">
        <select onchange="questionsState.course=this.value; questionsState.page=1; loadQuestions(document.getElementById('pageContent'))">
          <option value="">All Courses</option>
          ${['PF','OOP','DB','DS','IS','AI','CN','SE','OS','AOA'].map(c =>
            `<option value="${c}" ${s.course === c ? 'selected' : ''}>${c}</option>`
          ).join('')}
        </select>
        <select onchange="questionsState.set_type=this.value; questionsState.page=1; loadQuestions(document.getElementById('pageContent'))">
          <option value="">All Types</option>
          <option value="diagnostic" ${s.set_type==='diagnostic'?'selected':''}>Diagnostic</option>
          <option value="sample" ${s.set_type==='sample'?'selected':''}>Sample</option>
          <option value="bank" ${s.set_type==='bank'?'selected':''}>Bank</option>
          <option value="mock" ${s.set_type==='mock'?'selected':''}>Mock</option>
        </select>
        <select onchange="questionsState.status=this.value; questionsState.page=1; loadQuestions(document.getElementById('pageContent'))">
          <option value="">All Statuses</option>
          <option value="approved" ${s.status==='approved'?'selected':''}>Approved</option>
          <option value="draft" ${s.status==='draft'?'selected':''}>Draft</option>
          <option value="reviewed" ${s.status==='reviewed'?'selected':''}>Reviewed</option>
          <option value="retired" ${s.status==='retired'?'selected':''}>Retired</option>
        </select>
        <input type="text" placeholder="Search code or stem..." value="${esc(s.search)}"
          onkeydown="if(event.key==='Enter'){questionsState.search=this.value; questionsState.page=1; loadQuestions(document.getElementById('pageContent'))}">
        <span style="font-size:0.85rem; color:var(--gray-500);">${d.total} questions</span>
      </div>
      <table class="admin-table">
        <thead><tr><th>Code</th><th>Course</th><th>Type</th><th>Status</th><th>Difficulty</th><th>Stem</th><th>v</th></tr></thead>
        <tbody>
          ${d.questions.map(q => `
            <tr style="cursor:pointer" onclick="showQuestionDetail(${q.id})">
              <td><strong>${esc(q.code)}</strong></td>
              <td>${esc(q.course_code)}</td>
              <td>${esc(q.set_type)}</td>
              <td>${statusBadge(q.status)}</td>
              <td>${esc(q.difficulty)}</td>
              <td class="truncate">${esc(q.stem)}</td>
              <td>${q.version || 1}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div style="display:flex; gap:8px; margin-top:12px; align-items:center;">
        ${s.page > 1 ? `<button class="btn btn-sm btn-ghost" onclick="questionsState.page--; loadQuestions(document.getElementById('pageContent'))">Previous</button>` : ''}
        <span style="font-size:0.85rem; color:var(--gray-500);">Page ${d.page} of ${Math.ceil(d.total / 50) || 1}</span>
        ${d.questions.length === 50 ? `<button class="btn btn-sm btn-ghost" onclick="questionsState.page++; loadQuestions(document.getElementById('pageContent'))">Next</button>` : ''}
      </div>
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

async function showQuestionDetail(id) {
  try {
    const d = await api('/questions/' + id);
    const q = d.question;
    showModal(`
      <h2>${esc(q.code)}</h2>
      <p style="font-size:0.85rem; color:var(--gray-500); margin-bottom:12px;">${esc(q.course_name)} | ${esc(q.topic_name || '')} | ${esc(q.set_type)} | v${q.version || 1}</p>
      <div style="margin-bottom:12px;"><strong>Stem:</strong><br>${esc(q.stem)}</div>
      ${q.code_snippet ? `<pre style="background:var(--gray-100); padding:10px; border-radius:6px; font-size:0.85rem; overflow-x:auto; margin-bottom:12px;">${esc(q.code_snippet)}</pre>` : ''}
      <div style="margin-bottom:12px;">
        <div>A. ${esc(q.option_a)}</div>
        <div>B. ${esc(q.option_b)}</div>
        <div>C. ${esc(q.option_c)}</div>
        <div>D. ${esc(q.option_d)}</div>
      </div>
      <div style="margin-bottom:12px;"><strong>Answer:</strong> ${esc(q.answer)} | <strong>Level:</strong> ${esc(q.level)} | <strong>Difficulty:</strong> ${esc(q.difficulty)}</div>
      <div style="margin-bottom:12px;"><strong>Explanation:</strong><br>${esc(q.explanation)}</div>
      <div class="form-group">
        <label>Status</label>
        <select id="qStatusSelect">
          ${['draft','reviewed','approved','retired'].map(s => `<option value="${s}" ${q.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-primary btn-sm" onclick="updateQuestionStatus(${q.id})">Save</button>
        <button class="btn btn-ghost btn-sm" onclick="hideModal()">Close</button>
      </div>
    `);
  } catch (err) {
    showModal(`<p>${esc(err.message)}</p><button class="btn btn-ghost btn-sm" onclick="hideModal()">Close</button>`);
  }
}

const NSCT_COURSES = ['PF','OOP','DB','DS','IS','AI','CN','SE','OS','AOA'];
let topicsCache = null;

function showCreateQuestion() {
  showModal(`
    <h2>New Question</h2>
    <div class="form-group"><label>Course</label>
      <select id="qCourse" onchange="loadTopicsForCourse()">${NSCT_COURSES.map(c => `<option value="${c}">${c}</option>`).join('')}</select>
    </div>
    <div class="form-group"><label>Set Type</label>
      <select id="qSetType" onchange="document.getElementById('qMockNoGroup').style.display = this.value === 'mock' ? '' : 'none'">
        <option value="bank">Bank</option>
        <option value="diagnostic">Diagnostic</option>
        <option value="sample">Sample</option>
        <option value="mock">Mock</option>
      </select>
    </div>
    <div class="form-group" id="qMockNoGroup" style="display:none"><label>Which mock (1-6)</label>
      <select id="qMockNo">${[1,2,3,4,5,6].map((n) => `<option value="${n}">Mock ${n}</option>`).join('')}</select>
    </div>
    <div class="form-group"><label>Topic (optional)</label><select id="qTopic"><option value="">None</option></select></div>
    <div class="form-group"><label>Level</label><input type="text" id="qLevel" placeholder="e.g. L2"></div>
    <div class="form-group"><label>Graduate Attribute</label><input type="text" id="qGa"></div>
    <div class="form-group"><label>Competency</label><input type="text" id="qCompetency"></div>
    <div class="form-group"><label>Difficulty</label>
      <select id="qDifficulty"><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select>
    </div>
    <div class="form-group"><label>Question (stem)</label><textarea id="qStem"></textarea></div>
    <div class="form-group"><label>Code snippet (optional)</label><textarea id="qSnippet"></textarea></div>
    <div class="form-group"><label>Code language (optional)</label><input type="text" id="qLang" placeholder="e.g. c"></div>
    <div class="form-group"><label>Option A</label><input type="text" id="qOptA"></div>
    <div class="form-group"><label>Option B</label><input type="text" id="qOptB"></div>
    <div class="form-group"><label>Option C</label><input type="text" id="qOptC"></div>
    <div class="form-group"><label>Option D</label><input type="text" id="qOptD"></div>
    <div class="form-group"><label>Correct Answer</label>
      <select id="qAnswer"><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option></select>
    </div>
    <div class="form-group"><label>Explanation</label><textarea id="qExplanation"></textarea></div>
    <div class="form-group"><label>Why A</label><textarea id="qWhyA"></textarea></div>
    <div class="form-group"><label>Why B</label><textarea id="qWhyB"></textarea></div>
    <div class="form-group"><label>Why C</label><textarea id="qWhyC"></textarea></div>
    <div class="form-group"><label>Why D</label><textarea id="qWhyD"></textarea></div>
    <p style="font-size:0.8rem; color:var(--gray-500); margin-bottom:12px;">Saved as a draft - review and approve it from the library once it's in.</p>
    <div style="display:flex; gap:8px;">
      <button class="btn btn-primary btn-sm" onclick="submitQuestion()">Create</button>
      <button class="btn btn-ghost btn-sm" onclick="hideModal()">Cancel</button>
    </div>
  `);
  loadTopicsForCourse();
}

async function loadTopicsForCourse() {
  const sel = document.getElementById('qTopic');
  const course = document.getElementById('qCourse').value;
  try {
    if (!topicsCache) topicsCache = (await api('/topics')).topics;
    const matches = topicsCache.filter((t) => t.course_code === course);
    sel.innerHTML = '<option value="">None</option>' + matches.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('');
  } catch (err) {
    sel.innerHTML = '<option value="">None</option>';
  }
}

async function submitQuestion() {
  try {
    await post('/questions', {
      course: document.getElementById('qCourse').value,
      set_type: document.getElementById('qSetType').value,
      mock_no: document.getElementById('qSetType').value === 'mock' ? document.getElementById('qMockNo').value : null,
      topic_id: document.getElementById('qTopic').value || null,
      level: document.getElementById('qLevel').value,
      ga: document.getElementById('qGa').value,
      competency: document.getElementById('qCompetency').value,
      difficulty: document.getElementById('qDifficulty').value,
      stem: document.getElementById('qStem').value,
      code_snippet: document.getElementById('qSnippet').value,
      code_lang: document.getElementById('qLang').value,
      option_a: document.getElementById('qOptA').value,
      option_b: document.getElementById('qOptB').value,
      option_c: document.getElementById('qOptC').value,
      option_d: document.getElementById('qOptD').value,
      answer: document.getElementById('qAnswer').value,
      explanation: document.getElementById('qExplanation').value,
      why_a: document.getElementById('qWhyA').value,
      why_b: document.getElementById('qWhyB').value,
      why_c: document.getElementById('qWhyC').value,
      why_d: document.getElementById('qWhyD').value,
    });
    hideModal();
    loadQuestions(document.getElementById('pageContent'));
  } catch (err) {
    alert(err.message);
  }
}

async function updateQuestionStatus(id) {
  try {
    const status = document.getElementById('qStatusSelect').value;
    await patch('/questions/' + id, { status });
    hideModal();
    loadQuestions(document.getElementById('pageContent'));
  } catch (err) {
    alert(err.message);
  }
}

// ---- TOPICS ----

async function loadTopics(el) {
  try {
    const d = await api('/topics');
    el.innerHTML = `
      <h1>Topics and Notes</h1>
      <table class="admin-table">
        <thead><tr><th>Course</th><th>Topic</th><th>Free</th><th>Notes</th><th>v</th></tr></thead>
        <tbody>
          ${d.topics.map(t => `
            <tr style="cursor:pointer" onclick="showTopicDetail(${t.id})">
              <td>${esc(t.course_code)}</td>
              <td>${esc(t.title)}</td>
              <td>${t.is_free ? '<span class="badge badge-green">free</span>' : '<span class="badge badge-gray">paid</span>'}</td>
              <td>${t.notes_length ? `${Math.round(t.notes_length / 1024)}KB` : 'none'}</td>
              <td>${t.version || 1}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

async function showTopicDetail(id) {
  try {
    const d = await api('/topics/' + id);
    const t = d.topic;
    showModal(`
      <h2>${esc(t.course_code)} - ${esc(t.title)}</h2>
      <p style="font-size:0.85rem; color:var(--gray-500); margin-bottom:12px;">v${t.version || 1} - exactly what a student sees in the lesson sidebar, so proofread it here before saving.</p>
      <div class="form-group"><label>Title</label><input type="text" id="topicTitle" value="${esc(t.title)}"></div>
      <div class="form-group"><label style="display:flex; align-items:center; gap:8px;"><input type="checkbox" id="topicFree" style="width:auto;" ${t.is_free ? 'checked' : ''}> Free sample topic (visible to everyone, not just paid students)</label></div>
      <div class="form-group"><label>Notes (Markdown)</label><textarea id="topicNotes" style="min-height:320px; font-family:monospace; font-size:0.85rem;">${esc(t.notes_md || '')}</textarea></div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-primary btn-sm" onclick="saveTopicNotes(${t.id})">Save</button>
        <button class="btn btn-ghost btn-sm" onclick="hideModal()">Cancel</button>
      </div>
    `);
  } catch (err) {
    showModal(`<p>${esc(err.message)}</p><button class="btn btn-ghost btn-sm" onclick="hideModal()">Close</button>`);
  }
}

async function saveTopicNotes(id) {
  try {
    await patch('/topics/' + id, {
      title: document.getElementById('topicTitle').value,
      is_free: document.getElementById('topicFree').checked,
      notes_md: document.getElementById('topicNotes').value,
    });
    hideModal();
    loadTopics(document.getElementById('pageContent'));
  } catch (err) {
    alert(err.message);
  }
}

// ---- QUALITY ----

async function loadQuality(el) {
  try {
    const d = await api('/quality');
    el.innerHTML = `
      <h1>Question Quality Analytics</h1>
      <p style="font-size:0.85rem; color:var(--gray-500); margin-bottom:16px;">Shows questions with at least 5 practice answers. p-value is the proportion of students who got it right.</p>
      <table class="admin-table">
        <thead><tr><th>Code</th><th>Course</th><th>Difficulty</th><th>Answers</th><th>p-value</th><th>Distractor Distribution</th><th>Flags</th></tr></thead>
        <tbody>
          ${d.questions.map(q => {
            const p = q.p_value != null ? +parseFloat(q.p_value).toFixed(2) : null;
            const total = +q.total_answers || 1;
            const pA = Math.round((+q.pick_a / total) * 100);
            const pB = Math.round((+q.pick_b / total) * 100);
            const pC = Math.round((+q.pick_c / total) * 100);
            const pD = Math.round((+q.pick_d / total) * 100);
            const flags = [];
            if (p !== null && p < 0.2) flags.push('too hard');
            if (p !== null && p > 0.9) flags.push('too easy');
            return `
              <tr>
                <td><strong>${esc(q.code)}</strong></td>
                <td>${esc(q.course_code)}</td>
                <td>${esc(q.difficulty)}</td>
                <td>${q.total_answers}</td>
                <td><strong style="color:${p < 0.2 ? 'var(--red-500)' : p > 0.9 ? 'var(--amber-500)' : 'var(--green-500)'}">${p !== null ? p : ''}</strong></td>
                <td>
                  <div class="quality-bar" title="A:${pA}% B:${pB}% C:${pC}% D:${pD}%">
                    <span style="width:${pA}%; background:var(--teal);"></span>
                    <span style="width:${pB}%; background:var(--bright-teal);"></span>
                    <span style="width:${pC}%; background:var(--mint);"></span>
                    <span style="width:${pD}%; background:var(--navy);"></span>
                  </div>
                  <div style="font-size:0.7rem; color:var(--gray-500); margin-top:2px;">A:${pA}% B:${pB}% C:${pC}% D:${pD}%</div>
                </td>
                <td>${flags.length ? flags.map(f => `<span class="badge badge-red">${f}</span>`).join(' ') : ''}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
      ${!d.questions.length ? '<div class="empty-state"><p>Not enough practice data yet (need at least 5 answers per question).</p></div>' : ''}
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

// ---- ERROR REPORTS ----

let errorReportStatus = 'open';

async function loadErrorReports(el) {
  try {
    const d = await api('/error-reports?status=' + errorReportStatus);
    el.innerHTML = `
      <h1>Error Reports</h1>
      <div class="admin-toolbar">
        <select onchange="errorReportStatus=this.value; loadErrorReports(document.getElementById('pageContent'))">
          <option value="open" ${errorReportStatus==='open'?'selected':''}>Open</option>
          <option value="resolved" ${errorReportStatus==='resolved'?'selected':''}>Resolved</option>
          <option value="dismissed" ${errorReportStatus==='dismissed'?'selected':''}>Dismissed</option>
        </select>
        <span style="font-size:0.85rem; color:var(--gray-500);">${d.reports.length} reports</span>
      </div>
      ${d.reports.length ? `
        <table class="admin-table">
          <thead><tr><th>Date</th><th>Question</th><th>Course</th><th>Report</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${d.reports.map(r => `
              <tr>
                <td>${formatDate(r.created_at)}</td>
                <td><strong>${esc(r.question_code)}</strong></td>
                <td>${esc(r.course_code)}</td>
                <td class="truncate" title="${esc(r.report_text)}">${esc(r.report_text)}</td>
                <td>${statusBadge(r.status)}</td>
                <td>
                  ${r.status === 'open' ? `
                    <button class="btn btn-sm btn-ghost" onclick="resolveReport(${r.id}, 'resolved')">Resolve</button>
                    <button class="btn btn-sm btn-ghost" onclick="resolveReport(${r.id}, 'dismissed')">Dismiss</button>
                  ` : (r.admin_notes ? `<span style="font-size:0.8rem; color:var(--gray-500);">${esc(r.admin_notes)}</span>` : '')}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<div class="empty-state"><p>No error reports with this status.</p></div>'}
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

async function resolveReport(id, status) {
  const notes = prompt('Admin notes (optional):');
  try {
    await patch('/error-reports/' + id, { status, admin_notes: notes || '' });
    loadErrorReports(document.getElementById('pageContent'));
  } catch (err) {
    alert(err.message);
  }
}

// ---- USERS ----

let usersSearch = '';
let usersPage = 1;

async function loadUsers(el) {
  try {
    const params = new URLSearchParams();
    if (usersSearch) params.set('search', usersSearch);
    params.set('page', usersPage);
    const d = await api('/users?' + params);
    el.innerHTML = `
      <h1>Users and Access</h1>
      <div class="admin-toolbar">
        <input type="text" placeholder="Search by ID, university..." value="${esc(usersSearch)}"
          onkeydown="if(event.key==='Enter'){usersSearch=this.value; usersPage=1; loadUsers(document.getElementById('pageContent'))}">
        <span style="font-size:0.85rem; color:var(--gray-500);">${d.total} users</span>
      </div>
      <table class="admin-table">
        <thead><tr><th>ID</th><th>University</th><th>Programme</th><th>Semester</th><th>Attempts</th><th>Best</th><th>Products</th><th>Actions</th></tr></thead>
        <tbody>
          ${d.users.map(u => `
            <tr>
              <td>${u.user_id}</td>
              <td>${esc(u.university || '')}</td>
              <td>${esc(u.programme || '')}</td>
              <td>${esc(u.semester || '')}</td>
              <td>${u.attempts || 0}</td>
              <td>${u.best_score != null ? u.best_score : ''}</td>
              <td>${(u.products || []).map(p => `<span class="badge badge-teal">${esc(p.replace(/_/g, ' '))}</span>`).join(' ') || '<span class="badge badge-gray">free</span>'}</td>
              <td><button class="btn btn-sm btn-ghost" onclick="showGrantEntitlement(${u.user_id})">Grant</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div style="display:flex; gap:8px; margin-top:12px; align-items:center;">
        ${usersPage > 1 ? `<button class="btn btn-sm btn-ghost" onclick="usersPage--; loadUsers(document.getElementById('pageContent'))">Previous</button>` : ''}
        <span style="font-size:0.85rem; color:var(--gray-500);">Page ${d.page}</span>
        ${d.users.length === 50 ? `<button class="btn btn-sm btn-ghost" onclick="usersPage++; loadUsers(document.getElementById('pageContent'))">Next</button>` : ''}
      </div>
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

function showGrantEntitlement(userId) {
  showModal(`
    <h2>Grant Entitlement</h2>
    <p style="font-size:0.85rem; color:var(--gray-500); margin-bottom:12px;">User ID: ${userId}</p>
    <div class="form-group">
      <label>Product</label>
      <select id="grantProduct">
        <option value="mock_pass">Mock Pass (PKR 999)</option>
        <option value="single_course">Single Course (PKR 399)</option>
        <option value="complete_pack">Complete Pack (PKR 2,499)</option>
        <option value="pro">Pro (PKR 3,999)</option>
        <option value="university_licence">University Licence</option>
      </select>
    </div>
    <div class="form-group">
      <label>Course Code (for Single Course only)</label>
      <select id="grantCourse">
        <option value="">N/A</option>
        ${['PF','OOP','DB','DS','IS','AI','CN','SE','OS','AOA'].map(c => `<option value="${c}">${c}</option>`).join('')}
      </select>
    </div>
    <div class="form-group">
      <label>Notes</label>
      <input type="text" id="grantNotes" placeholder="e.g. Payment confirmed via bank transfer">
    </div>
    <div style="display:flex; gap:8px;">
      <button class="btn btn-primary btn-sm" onclick="submitGrant(${userId})">Grant Access</button>
      <button class="btn btn-ghost btn-sm" onclick="hideModal()">Cancel</button>
    </div>
  `);
}

async function submitGrant(userId) {
  try {
    const product_slug = document.getElementById('grantProduct').value;
    const course_code = document.getElementById('grantCourse').value || null;
    const notes = document.getElementById('grantNotes').value || null;
    await post('/entitlements', { user_id: userId, product_slug, course_code, notes });
    hideModal();
    loadUsers(document.getElementById('pageContent'));
  } catch (err) {
    alert(err.message);
  }
}

// ---- ENTITLEMENTS ----

async function bulkGrantEntitlements() {
  const product_slug = document.getElementById('bulkGrantProduct').value;
  const notes = document.getElementById('bulkGrantNotes').value.trim();
  if (!product_slug) return alert('Select a product first.');
  if (!confirm(`Grant ${product_slug} to ALL NSCT users who have no active entitlement yet?`)) return;
  try {
    const d = await post('/entitlements/bulk-grant', { product_slug, notes: notes || undefined });
    alert(`Done — ${d.granted} entitlement(s) granted.`);
    loadEntitlements(document.getElementById('pageContent'));
  } catch (err) {
    alert(err.message);
  }
}

async function loadEntitlements(el) {
  try {
    const d = await api('/entitlements');
    el.innerHTML = `
      <h1>Entitlements</h1>
      <div class="card mb-16" style="padding:16px;">
        <h3 style="margin:0 0 12px;">Bulk-Grant Access</h3>
        <p style="color:var(--gray-500); font-size:0.85rem; margin-bottom:12px;">Grant access to every NSCT user who has no active entitlement yet. Also automatically re-grants enrolled students from the registration pipeline who lost their entitlement (using their original plan).</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:flex-end;">
          <select id="bulkGrantProduct" class="form-control" style="width:220px;">
            <option value="">Select product…</option>
            <option value="single_course">Single Course</option>
            <option value="complete_pack">Complete Pack</option>
            <option value="pro">Pro</option>
            <option value="university_licence">University Licence</option>
          </select>
          <input type="text" id="bulkGrantNotes" class="form-control" placeholder="Notes (optional)" style="width:240px;">
          <button class="btn btn-primary btn-sm" onclick="bulkGrantEntitlements()">Bulk Grant</button>
        </div>
      </div>
      <table class="admin-table">
        <thead><tr><th>ID</th><th>User</th><th>Product</th><th>Course</th><th>Granted</th><th>Expires</th><th>Notes</th><th>Actions</th></tr></thead>
        <tbody>
          ${d.entitlements.map(e => `
            <tr>
              <td>${e.id}</td>
              <td>${e.user_id}</td>
              <td><span class="badge badge-teal">${esc(e.product_name)}</span></td>
              <td>${esc(e.course_code || 'all')}</td>
              <td>${formatDate(e.granted_at)}</td>
              <td>${e.expires_at ? formatDate(e.expires_at) : 'never'}</td>
              <td class="truncate">${esc(e.notes || '')}</td>
              <td><button class="btn btn-sm btn-ghost" style="color:var(--red-500)" onclick="revokeEntitlement(${e.id})">Revoke</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${!d.entitlements.length ? '<div class="empty-state"><p>No entitlements granted yet.</p></div>' : ''}
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

async function revokeEntitlement(id) {
  if (!confirm('Revoke this entitlement?')) return;
  try {
    await del('/entitlements/' + id);
    loadEntitlements(document.getElementById('pageContent'));
  } catch (err) {
    alert(err.message);
  }
}

// ---- UNIVERSITY BATCHES ----

async function loadUniversity(el) {
  try {
    const d = await api('/university-batches');
    el.innerHTML = `
      <h1>University Batches</h1>
      <button class="btn btn-primary btn-sm" style="margin-bottom:16px;" onclick="showCreateBatch()">Create Batch</button>
      <table class="admin-table">
        <thead><tr><th>University</th><th>Programme</th><th>Contact</th><th>Students</th><th>Created</th></tr></thead>
        <tbody>
          ${d.batches.map(b => `
            <tr>
              <td><strong>${esc(b.university_name)}</strong></td>
              <td>${esc(b.programme || '')}</td>
              <td>${esc(b.contact_name || '')} ${b.contact_email ? `(${esc(b.contact_email)})` : ''}</td>
              <td>${b.student_count}</td>
              <td>${formatDate(b.created_at)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${!d.batches.length ? '<div class="empty-state"><p>No university batches yet.</p></div>' : ''}
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

function showCreateBatch() {
  showModal(`
    <h2>Create University Batch</h2>
    <div class="form-group"><label>University Name</label><input type="text" id="batchUni"></div>
    <div class="form-group"><label>Programme</label><input type="text" id="batchProg" placeholder="e.g. BS Computer Science"></div>
    <div class="form-group"><label>Contact Name</label><input type="text" id="batchContact"></div>
    <div class="form-group"><label>Contact Email</label><input type="email" id="batchEmail"></div>
    <div class="form-group"><label>Notes</label><textarea id="batchNotes"></textarea></div>
    <div style="display:flex; gap:8px;">
      <button class="btn btn-primary btn-sm" onclick="submitBatch()">Create</button>
      <button class="btn btn-ghost btn-sm" onclick="hideModal()">Cancel</button>
    </div>
  `);
}

async function submitBatch() {
  try {
    await post('/university-batches', {
      university_name: document.getElementById('batchUni').value,
      programme: document.getElementById('batchProg').value,
      contact_name: document.getElementById('batchContact').value,
      contact_email: document.getElementById('batchEmail').value,
      notes: document.getElementById('batchNotes').value,
    });
    hideModal();
    loadUniversity(document.getElementById('pageContent'));
  } catch (err) {
    alert(err.message);
  }
}

// ---- WAITLIST ----

async function loadWaitlist(el) {
  try {
    const d = await api('/waitlist');
    el.innerHTML = `
      <h1>Waitlist</h1>
      <table class="admin-table">
        <thead><tr><th>Name</th><th>Email</th><th>WhatsApp</th><th>Plan</th><th>Date</th></tr></thead>
        <tbody>
          ${d.entries.map(w => `
            <tr>
              <td>${esc(w.name)}</td>
              <td>${esc(w.email)}</td>
              <td>${esc(w.whatsapp || '')}</td>
              <td><span class="badge badge-teal">${esc(w.plan)}</span></td>
              <td>${formatDate(w.created_at)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${!d.entries.length ? '<div class="empty-state"><p>No waitlist entries.</p></div>' : ''}
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}

// ---- AUDIT LOG ----

let auditPage = 1;

async function loadAuditLog(el) {
  try {
    const d = await api('/audit-log?page=' + auditPage);
    el.innerHTML = `
      <h1>Audit Log</h1>
      <table class="admin-table">
        <thead><tr><th>Time</th><th>Admin</th><th>Action</th><th>Target</th><th>Detail</th></tr></thead>
        <tbody>
          ${d.entries.map(e => `
            <tr>
              <td style="white-space:nowrap">${formatDate(e.created_at)}</td>
              <td>${e.admin_id}</td>
              <td>${esc(e.action)}</td>
              <td>${e.target_type ? `${esc(e.target_type)} #${esc(e.target_id)}` : ''}</td>
              <td class="truncate" style="font-size:0.8rem; color:var(--gray-500);">${e.detail ? esc(JSON.stringify(e.detail)).substring(0, 80) : ''}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${!d.entries.length ? '<div class="empty-state"><p>No audit log entries.</p></div>' : ''}
      <div style="display:flex; gap:8px; margin-top:12px; align-items:center;">
        ${auditPage > 1 ? `<button class="btn btn-sm btn-ghost" onclick="auditPage--; loadAuditLog(document.getElementById('pageContent'))">Previous</button>` : ''}
        <span style="font-size:0.85rem; color:var(--gray-500);">Page ${auditPage}</span>
        ${d.entries.length === 50 ? `<button class="btn btn-sm btn-ghost" onclick="auditPage++; loadAuditLog(document.getElementById('pageContent'))">Next</button>` : ''}
      </div>
    `;
  } catch (err) {
    el.innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}
