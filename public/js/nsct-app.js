'use strict';

const API = '/api/nsct';
let currentUser = null;

// ---- COURSE VISUAL METADATA ----
const COURSE_META = {
  OS:  { color: '#1D4ED8', bg: '#EFF6FF', label: 'Operating Systems',
    icon: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>' },
  CN:  { color: '#0891B2', bg: '#ECFEFF', label: 'Computer Networks',
    icon: '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>' },
  DB:  { color: '#2563EB', bg: '#EFF6FF', label: 'Database Systems',
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>' },
  DS:  { color: '#059669', bg: '#F0FDF4', label: 'Data Structures',
    icon: '<path d="M12 2v20M2 12h20"/><path d="M12 2l4 4-4 4-4-4 4-4z"/><path d="M12 18l4 4-4-4-4 4 4-4z"/>' },
  IS:  { color: '#DC2626', bg: '#FEF2F2', label: 'Information Security',
    icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
  AI:  { color: '#7C3AED', bg: '#F5F3FF', label: 'Artificial Intelligence',
    icon: '<path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>' },
  PF:  { color: '#D97706', bg: '#FFFBEB', label: 'Programming Fundamentals',
    icon: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>' },
  OOP: { color: '#7C3AED', bg: '#F5F3FF', label: 'Object Oriented Programming',
    icon: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 12h6M9 15h4"/>' },
  SE:  { color: '#475569', bg: '#F8FAFC', label: 'Software Engineering',
    icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>' },
  SP:  { color: '#475569', bg: '#F8FAFC', label: 'Software Project Management',
    icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>' },
  CO:  { color: '#1D4ED8', bg: '#EFF6FF', label: 'Computer Organisation',
    icon: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>' },
  AL:  { color: '#059669', bg: '#F0FDF4', label: 'Algorithms',
    icon: '<path d="M12 2v20M2 12h20"/>' },
  DL:  { color: '#D97706', bg: '#FFFBEB', label: 'Digital Logic & Design',
    icon: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>' },
};
function courseMeta(code) {
  return COURSE_META[code] || { color: '#0891B2', bg: '#ECFEFF', label: code, icon: '<circle cx="12" cy="12" r="10"/>' };
}
let testState = null;
let autoSaveInterval = null;

// ---- API helpers ----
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
function track(event, meta) { fetch(API + '/track', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event, meta }) }).catch(() => {}); }

// ---- ROUTER ----
const VIEWS = ['loading', 'login', 'signup', 'diagnostic', 'test', 'results', 'study', 'leaderboard', 'discuss', 'dashboard', 'admin'];

function showView(name) {
  VIEWS.forEach(v => {
    const el = document.getElementById('view-' + v);
    if (el) el.classList.toggle('hidden', v !== name);
  });
  const inTest = name === 'test';
  document.getElementById('mainNav').classList.toggle('hidden', inTest);
  // footer is always hidden in the fixed-viewport app shell
}

function route() {
  const hash = location.hash.slice(1) || 'diagnostic';
  const [view, ...params] = hash.split('/');

  if (view === 'login') return showLogin();
  if (view === 'signup') return showSignup();
  if (view === 'diagnostic') return showDiagnosticIntro();
  if (view === 'results' && params[0]) return showResults(params[0]);
  if (view === 'lessons') return showLessons();
  if (view === 'lesson' && params[0]) return showLesson(params[0]);
  if (view === 'topic' && params[0] && params[1]) return showTopic(params[0], params[1]);
  if (view === 'practice' && params[0]) return showPractice(params[0]);
  if (view === 'bank' && params[0]) return showBank(params[0]);
  if (view === 'bank-practice' && params[0]) return showBankPractice(params[0]);
  if (view === 'notes' && params[0]) return showNotes(params[0]);
  if (view === 'leaderboard') return showLeaderboard();
  if (view === 'discuss' && params[0]) return showDiscuss(params[0]);
  if (view === 'dashboard') return showDashboard();
  if (view === 'mocks') return showFullMocks(params[0]);
  if (view === 'programme' && params[0]) return showProgramme(params[0].toUpperCase());
  if (view === 'admin') return showAdmin();
  showDiagnosticIntro();
}

window.addEventListener('hashchange', route);

// ---- INIT ----
(async function init() {
  // Sign-in checks and the course catalogue run in parallel instead of one after another.
  getCoursesCached().catch(() => {});
  const mainReq = fetch('/api/auth/me', { credentials: 'include' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const nsctReq = api('/auth/me').then(d => d.user).catch(() => null);
  const [mainUser, nsctUser] = await Promise.all([mainReq, nsctReq]);
  // The main endpoint decides who is signed in (deactivation, daily activity); the NSCT one adds profile data.
  if (mainUser && mainUser.id) {
    currentUser = nsctUser || { id: mainUser.id, full_name: mainUser.name, email: mainUser.email, role: mainUser.role };
  } else currentUser = null;
  updateNav();
  route();
})();

function updateNav() {
  const dash = document.getElementById('navDash');
  const leaderboard = document.getElementById('navLeaderboard');
  const signIn = document.getElementById('navSignIn');
  const signUp = document.getElementById('navSignUp');
  const logoutBtn = document.getElementById('navLogout');
  const avatar = document.getElementById('navAvatar');
  if (currentUser) {
    dash.classList.remove('hidden');
    leaderboard.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    const acct = document.getElementById('navAccount'); if (acct) acct.classList.remove('hidden');
    signIn.classList.add('hidden');
    signUp.classList.add('hidden');
    if (currentUser.role === 'admin') {
      dash.textContent = 'Admin';
      dash.href = '#admin';
    }
    // User initials avatar
    if (avatar) {
      const name = currentUser.full_name || currentUser.email || '';
      const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
      avatar.textContent = initials;
      avatar.classList.remove('hidden');
    }
  } else {
    dash.classList.add('hidden');
    leaderboard.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    signIn.classList.remove('hidden');
    signUp.classList.remove('hidden');
    const acct2 = document.getElementById('navAccount'); if (acct2) acct2.classList.add('hidden');
    if (avatar) avatar.classList.add('hidden');
  }
}

// ---- DASHBOARD SIDEBAR ----
function renderDashSidebar(sidebarId, activeId) {
  const sb = document.getElementById(sidebarId);
  if (!sb) return;

  const isAdmin = currentUser && currentUser.role === 'admin';

  const studentNav = [
    { id: 'dashboard', label: 'Dashboard', href: '#dashboard',
      svg: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>' },
    { id: 'lessons', label: 'Lessons', href: '#lessons',
      svg: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
    { id: 'diagnostic', label: 'Take Diagnostic', href: '#diagnostic',
      svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>' },
    { id: 'mocks', label: 'Full NSCT Mocks', href: '#mocks',
      svg: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
    { id: 'practice', label: 'Practice Quiz', href: '#lessons',
      svg: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>' },
    { id: 'leaderboard', label: 'Leaderboard', href: '#leaderboard',
      svg: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>' },
    { id: 'performance', label: 'Performance', href: '#dashboard',
      svg: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>' },
  ];

  const adminNav = [
    { id: 'admin', label: 'Overview', href: '#admin',
      svg: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>' },
    { id: 'leads', label: 'Signups', href: '#admin',
      svg: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
    { id: 'attempts', label: 'Attempts', href: '#admin',
      svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>' },
    { id: 'analytics', label: 'Analytics', href: '#admin',
      svg: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>' },
  ];

  const items = isAdmin ? adminNav : studentNav;

  sb.innerHTML =
    '<div class="dash-brand">' + (isAdmin ? 'Admin Portal' : 'Student Portal') + '</div>' +
    '<nav class="dash-nav">' +
    items.map(item =>
      '<a href="' + item.href + '" class="dash-nav-item' + (activeId === item.id ? ' active' : '') + '">' +
      '<svg class="dash-nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + item.svg + '</svg>' +
      '<span>' + item.label + '</span>' +
      '</a>'
    ).join('') +
    '</nav>' +
    '<div class="dash-footer-card">' +
    '<div class="dash-trophy">&#127942;</div>' +
    '<strong>Aim High!</strong>' +
    '<p>Your hard work today leads to success tomorrow.</p>' +
    '</div>' +
    '<div class="dash-logo">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="color:rgba(255,255,255,0.4)">' +
    '<circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/>' +
    '<path d="M8.5 8.5a5 5 0 0 0 0 7"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>' +
    '<path d="M5 5a10 10 0 0 0 0 14"/><path d="M19 5a10 10 0 0 1 0 14"/>' +
    '</svg>' +
    '<span>ECHOLENS</span>' +
    '</div>';
}

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  currentUser = null;
  updateNav();
  window.location.href = '/login';
}

// ---- LOGIN / SIGNUP ----
// Redirect to the main LMS login page. After signing in there the
// session cookie is shared, so NSCT picks the user up automatically.
function showLogin() {
  window.location.href = '/login';
}

function showSignup() {
  window.location.href = '/open#signup';
}

// ---- DIAGNOSTIC INTRO ----
function showDiagnosticIntro() {
  showView('diagnostic');
  const btn = document.getElementById('diagStartBtn');
  const used = document.getElementById('diagUsed');
  const note = document.getElementById('diagAttemptsNote');
  btn.classList.remove('hidden');
  used.classList.add('hidden');
  note.classList.add('hidden');

  if (!currentUser) {
    btn.textContent = 'Sign In to Start';
    btn.onclick = () => { window.location.href = '/login'; };
    return;
  }
  btn.textContent = 'Start Diagnostic';
  btn.onclick = startDiagnostic;
}

async function startDiagnostic() {
  if (!currentUser) { window.location.href = '/login'; return; }
  try {
    const data = await post('/diagnostic/start');
    beginAttempt(data);
    track('diagnostic_start', { attempt_id: data.attempt_id });
  } catch (ex) {
    if (ex.message.includes('all your free')) {
      document.getElementById('diagStartBtn').classList.add('hidden');
      document.getElementById('diagUsed').classList.remove('hidden');
    } else {
      alert(ex.message);
    }
  }
}

// Start or resume any practice test (course mock, subtopic test, full NSCT mock).
async function startTest(testCode) {
  if (!currentUser) { window.location.href = '/login'; return; }
  try {
    const data = await post('/tests/' + encodeURIComponent(testCode) + '/start');
    beginAttempt(data);
  } catch (ex) {
    alert(ex.message);
  }
}

function beginAttempt(data) {
  {
    const title = document.getElementById('testTitle');
    if (title) title.textContent = data.test && data.test.title ? data.test.title : 'NSCT Diagnostic';
    testState = {
      attemptId: data.attempt_id,
      questions: data.questions,
      current: 0,
      answers: {},
      flags: {},
      startedAt: new Date(data.started_at),
      duration: data.duration_minutes * 60,
    };

    data.questions.forEach(q => {
      if (q.saved) {
        if (q.saved.chosen) testState.answers[q.id] = q.saved.chosen;
        if (q.saved.flagged) testState.flags[q.id] = true;
      }
    });

    showView('test');
    renderQuestion();
    startTimer();
    startAutoSave();
  }
}

// ---- TEST TIMER ----
let timerInterval = null;

function startTimer() {
  updateTimer();
  timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
  const elapsed = Math.floor((Date.now() - testState.startedAt.getTime()) / 1000);
  const remaining = Math.max(0, testState.duration - elapsed);
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  const timeStr = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  const cls = 'test-timer' + (remaining <= 60 ? ' danger' : remaining <= 300 ? ' warning' : '');

  const el = document.getElementById('testTimer');
  if (el) { el.textContent = timeStr; el.className = cls; }
  const mob = document.getElementById('testTimerMobile');
  if (mob) { mob.textContent = timeStr; mob.className = cls + ' test-timer-mobile'; }

  // Update the progress bar fill
  const fill = document.getElementById('testTimerFill');
  if (fill) {
    const pct = Math.round((remaining / testState.duration) * 100);
    fill.style.width = pct + '%';
    fill.className = 'test-sidebar-timer-fill' + (remaining <= 60 ? ' danger' : remaining <= 300 ? ' warning' : '');
  }

  // Update answered/flagged chips
  const summary = document.getElementById('testProgressSummary');
  if (summary && testState) {
    const answered = Object.keys(testState.answers).length;
    const flagged = Object.values(testState.flags).filter(Boolean).length;
    summary.innerHTML =
      '<span class="test-prog-chip answered-chip">' + answered + ' answered</span>' +
      '<span class="test-prog-chip flagged-chip">' + flagged + ' flagged</span>';
  }

  if (remaining <= 0) {
    clearInterval(timerInterval);
    submitDiagnostic();
  }
}

function startAutoSave() {
  if (autoSaveInterval) clearInterval(autoSaveInterval);
  autoSaveInterval = setInterval(() => {
    const answers = testState.questions.map(q => ({
      question_id: q.id,
      chosen: testState.answers[q.id] || null,
      flagged: !!testState.flags[q.id],
      time_spent: 0,
    }));
    post('/attempts/' + testState.attemptId + '/save', { answers }).catch(() => {});
  }, 15000);
}

// ---- QUESTION RENDERING ----
function renderQuestion() {
  const q = testState.questions[testState.current];
  const area = document.getElementById('questionArea');
  const chosen = testState.answers[q.id];

  let html = '<div class="question-card">';
  html += '<div class="question-meta">' + esc(q.course) + ' &middot; ' + esc(q.topic || '') + ' &middot; Q' + (testState.current + 1) + ' of ' + testState.questions.length + '</div>';
  html += '<div class="question-stem">' + esc(q.stem) + '</div>';
  if (q.code_snippet) {
    html += renderCode(q.code_snippet, q.code_lang);
  }
  html += '<ul class="option-list">';
  q.options.forEach((opt, i) => {
    const letter = String.fromCharCode(65 + i);
    const sel = chosen === letter ? ' selected' : '';
    html += '<li class="option-item' + sel + '" onclick="pickOption(\'' + letter + '\')">';
    html += '<span class="option-letter">' + letter + '</span>';
    html += '<span>' + esc(opt.text) + '</span>';
    html += '</li>';
  });
  html += '</ul></div>';
  area.innerHTML = html;

  document.getElementById('prevBtn').disabled = testState.current === 0;
  document.getElementById('nextBtn').textContent = testState.current === testState.questions.length - 1 ? 'Next' : 'Next';

  const flagBtn = document.getElementById('flagBtn');
  flagBtn.textContent = testState.flags[q.id] ? 'Unflag' : 'Flag';

  renderPalette();
}

function pickOption(letter) {
  const q = testState.questions[testState.current];
  testState.answers[q.id] = letter;
  renderQuestion();
}

function nextQuestion() {
  if (testState.current < testState.questions.length - 1) {
    testState.current++;
    renderQuestion();
  }
}

function prevQuestion() {
  if (testState.current > 0) {
    testState.current--;
    renderQuestion();
  }
}

function flagQuestion() {
  const q = testState.questions[testState.current];
  testState.flags[q.id] = !testState.flags[q.id];
  renderQuestion();
}

function goToQuestion(idx) {
  testState.current = idx;
  renderQuestion();
}

function togglePalette() {
  document.getElementById('palettePanel').classList.toggle('hidden');
}

function renderPalette() {
  const pal = document.getElementById('palette');
  if (!pal) return;
  pal.innerHTML = testState.questions.map((q, i) => {
    let cls = 'palette-btn';
    if (testState.answers[q.id]) cls += ' answered';
    if (testState.flags[q.id]) cls += ' flagged';
    if (i === testState.current) cls += ' current';
    return '<button class="' + cls + '" title="Q' + (i+1) + '" onclick="goToQuestion(' + i + ')">' + (i + 1) + '</button>';
  }).join('');

  // Keep progress chips in sync
  const summary = document.getElementById('testProgressSummary');
  if (summary) {
    const answered = Object.keys(testState.answers).length;
    const flagged = Object.values(testState.flags).filter(Boolean).length;
    summary.innerHTML =
      '<span class="test-prog-chip answered-chip">' + answered + ' answered</span>' +
      '<span class="test-prog-chip flagged-chip">' + flagged + ' flagged</span>';
  }
}

function confirmSubmit() {
  const total = testState.questions.length;
  const answered = Object.keys(testState.answers).length;
  const flagged = Object.values(testState.flags).filter(Boolean).length;
  const unanswered = total - answered;
  let msg = 'You have answered ' + answered + ' of ' + total + ' questions.';
  if (unanswered > 0) msg += ' ' + unanswered + ' unanswered.';
  if (flagged > 0) msg += ' ' + flagged + ' flagged for review.';
  if (unanswered > 0 || flagged > 0) msg += ' Submit anyway?';
  document.getElementById('submitSummary').textContent = msg;
  document.getElementById('submitModal').classList.remove('hidden');
}

async function submitDiagnostic() {
  document.getElementById('submitModal').classList.add('hidden');
  if (timerInterval) clearInterval(timerInterval);
  if (autoSaveInterval) clearInterval(autoSaveInterval);

  try {
    const answers = testState.questions.map(q => ({
      question_id: q.id,
      chosen: testState.answers[q.id] || null,
      flagged: !!testState.flags[q.id],
      time_spent: 0,
    }));
    const aid = testState.attemptId;
    await post('/attempts/' + aid + '/submit', { answers });
    testState = null;
    location.hash = '#results/' + aid;
  } catch (ex) {
    alert('Submit failed: ' + ex.message);
  }
}

// ---- RESULTS ----
async function showResults(attemptId) {
  showView('results');
  const area = document.getElementById('resultsArea');
  area.innerHTML = '<p class="text-center">Loading results...</p>';
  if (!currentUser) { window.location.href = '/login'; return; }

  try {
    const data = await api('/attempts/' + attemptId + '/review');
    const a = data.attempt;
    let html = '';

    // Score hero
    const bandClass = a.band.toLowerCase().replace(/\s/g, '-');
    html += '<div class="score-hero">';
    html += '<div class="score-big">' + a.score + ' / ' + a.total + '</div>';
    html += '<div class="score-pct">' + a.percentage + '%</div>';
    html += '<div class="band-badge band-' + bandClass + '">' + esc(a.band) + '</div>';
    html += '</div>';

    const isDiag = !data.test || data.test.code === 'NSCT-DIAG-01';
    const testName = isDiag ? 'NSCT Diagnostic' : data.test.title;
    if (!isDiag) html = '<h2 style="color:var(--navy); margin-bottom:12px;">' + esc(testName) + '</h2>' + html;

    // Score by course (full mocks, diagnostic) or by subtopic (course tests)
    const singleCourse = Object.keys(data.by_course).length === 1;
    const breakdown = singleCourse && data.by_topic ? data.by_topic : data.by_course;
    html += '<div class="card mb-24"><h3 style="color:var(--navy); margin-bottom:12px;">Score by ' + (singleCourse ? 'Topic' : 'Course') + '</h3><div class="bar-chart">';
    Object.entries(breakdown).forEach(([code, d]) => {
      const pct = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
      html += '<div class="bar-row">';
      html += '<span class="bar-label">' + esc(code) + '</span>';
      html += '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>';
      html += '<span class="bar-value">' + d.correct + '/' + d.total + '</span>';
      html += '</div>';
    });
    html += '</div></div>';

    // Score by level
    html += '<div class="card mb-24"><h3 style="color:var(--navy); margin-bottom:12px;">Score by Thinking Level</h3><div class="bar-chart">';
    ['Understand', 'Apply', 'Analyze', 'Evaluate'].forEach(level => {
      const d = data.by_level[level] || { total: 0, correct: 0 };
      const pct = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
      html += '<div class="bar-row">';
      html += '<span class="bar-label">' + level + '</span>';
      html += '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>';
      html += '<span class="bar-value">' + d.correct + '/' + d.total + '</span>';
      html += '</div>';
    });
    html += '</div></div>';

    // Weak courses
    if (data.weak_courses.length && !singleCourse) {
      html += '<div class="card mb-24"><h3 style="color:var(--navy); margin-bottom:12px;">Your 3 Weakest Courses</h3>';
      data.weak_courses.forEach(wc => {
        html += '<div style="display:flex; align-items:center; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--gray-200);">';
        html += '<span>' + esc(wc.name) + ' (' + wc.correct + '/' + wc.total + ')</span>';
        html += '<a href="#lesson/' + esc(wc.code) + '" class="btn btn-sm btn-teal">Open Sample Lesson</a>';
        html += '</div>';
      });
      html += '</div>';
    }

    // Answer review
    html += '<div class="card mb-24"><h3 style="color:var(--navy); margin-bottom:16px;">Answer Review</h3>';
    data.questions.forEach((q, i) => {
      const cls = q.is_correct ? 'correct' : 'wrong';
      html += '<div style="margin-bottom:24px; padding-bottom:24px; border-bottom:1px solid var(--gray-200);">';
      html += '<div class="question-meta">Q' + (i + 1) + ' &middot; ' + esc(q.course) + ' &middot; ' + esc(q.topic || '') + ' &middot; ' + esc(q.level) + '</div>';
      html += '<div class="question-stem" style="margin-bottom:12px;">' + esc(q.stem) + '</div>';
      if (q.code_snippet) html += renderCode(q.code_snippet, q.code_lang);
      html += '<ul class="option-list">';
      q.options.forEach((opt, j) => {
        const letter = String.fromCharCode(65 + j);
        let optCls = '';
        if (letter === (q.answer_display || q.answer)) optCls = 'correct';
        else if (letter === q.chosen && !q.is_correct) optCls = 'wrong';
        const youPicked = letter === q.chosen ? ' (your answer)' : '';
        html += '<li class="option-item ' + optCls + '" style="cursor:default;">';
        html += '<span class="option-letter">' + letter + '</span>';
        html += '<span>' + esc(opt.text) + youPicked + '</span>';
        html += '</li>';
      });
      html += '</ul>';
      html += '<div style="margin-top:12px; padding:12px; background:var(--gray-50); border-radius:8px; font-size:0.9rem;">';
      const key = q.answer_display || q.answer;
      const why = q.why_display || q.why;
      html += '<strong>Correct answer: ' + esc(key) + '</strong><br>';
      html += '<p style="margin:8px 0;">' + esc(q.explanation) + '</p>';
      if (q.chosen && !q.is_correct && why && why[q.chosen]) {
        html += '<p style="margin:8px 0; padding:8px 10px; border-left:3px solid #dc2626; background:#fef2f2;"><strong>Why your answer (' + esc(q.chosen) + ') is wrong:</strong> ' + esc(why[q.chosen]) + '</p>';
      }
      if (why) {
        html += '<p style="margin-top:8px; font-weight:600;">Why the other options are wrong:</p>';
        ['A', 'B', 'C', 'D'].forEach(l => {
          if (l !== key && l !== q.chosen && why[l]) {
            html += '<p style="margin:2px 0;"><strong>' + l + '.</strong> ' + esc(why[l]) + '</p>';
          }
        });
      }
      html += '</div></div>';
    });
    html += '</div>';

    // Share card
    html += '<div class="share-card mb-24">';
    html += '<div class="share-score">I scored ' + a.score + ' out of ' + a.total + '</div>';
    html += '<div class="share-text">on the EchoLens ' + esc(testName) + '</div>';
    html += '<p style="font-size:0.8rem; opacity:0.7;">EchoLens NSCT Prep</p>';
    html += '</div>';

    // Pricing CTA (diagnostic only); course tests link back to their course
    if (isDiag) html += renderPricingBlock();
    else if (data.test.kind === 'full_mock' || data.test.kind === 'domain_test') html += '<p><a class="btn btn-teal" href="#mocks">Back to full mocks</a></p>';
    else html += '<p><a class="btn btn-teal" href="#lesson/' + esc(Object.keys(data.by_course)[0] || '') + '">Back to the course</a></p>';

    area.innerHTML = html;
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

// ---- PRACTICE TESTS: course mocks, subtopic tests (course page) and full NSCT mocks ----
const LOCK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

function testButton(t, label) {
  if (t.locked) {
    return '<a class="test-chip locked" href="/nsct#pricing" title="' + (t.kind === 'full_mock' || t.kind === 'domain_test' ? 'Included in Standard (Rs 2,500)' : 'Unlock with Single Course (Rs 500), Bundle of 5 (Rs 1,500) or Standard (Rs 2,500)') + '">' + LOCK_SVG + ' ' + esc(label) + '</a>';
  }
  const state = t.in_progress ? ' in-progress' : t.attempts ? ' done' : '';
  const score = t.attempts && t.best != null ? ' · ' + t.best + '/' + t.question_count : '';
  let html = '<button class="test-chip' + state + (t.tier === 'premium' ? ' premium' : '') + '" onclick="startTest(\'' + esc(t.code) + '\')" title="'
    + (t.in_progress ? 'Resume' : t.attempts ? 'Retake' : 'Start') + ' · ' + t.question_count + ' MCQs · ' + t.duration_minutes + ' min">'
    + esc(label) + score + '</button>';
  if (t.last_attempt_id) html += '<a class="test-review-link" href="#results/' + t.last_attempt_id + '">review</a>';
  return html;
}

function courseTestsHtml(data, opts) {
  opts = opts || {};
  const mocks = data.tests.filter(t => t.kind === 'course_mock');
  const subtopic = data.tests.filter(t => t.kind === 'subtopic_test');
  const practice = data.tests.filter(t => t.kind === 'practice_test');
  // Core courses are laid out in three levels: subtopic tests, course mocks, overall core mocks.
  const levels = !!opts.core;
  let html = '<div class="course-tests-section">';
  if (!opts.noHeading) html += '<div class="course-topics-heading">Practice Tests</div>';
  html += '<p class="course-tests-note">Every answer comes with an explanation and the reason each wrong option is wrong. No question repeats across your package.</p>';
  if (levels) html += '<p class="course-tests-note">Prepare in three levels: master each subtopic first, then take the course mocks, then the overall core mocks across all 10 core courses.</p>';
  if (data.tests.some(t => t.locked)) html += '<p class="course-tests-note"><strong>Locked:</strong> unlock this course with Single Course (Rs 500) or Bundle of 5 (Rs 1,500), or every course with Standard (Rs 2,500). <a href="/nsct#pricing">See plans</a></p>';

  const mockGroup = () => {
    if (!mocks.length) return '';
    let h = '<div class="course-tests-group"><div class="course-tests-label">' + (levels ? 'Level 2 · Course mocks' : 'Course mocks') + ' · 50 MCQs · 100 min</div><div class="test-chip-row">';
    mocks.sort((a, b) => a.seq - b.seq).forEach(t => { h += testButton(t, 'Mock ' + t.seq + (t.tier === 'premium' ? ' ★' : '')); });
    return h + '</div></div>';
  };

  if (!levels) html += mockGroup();

  if (subtopic.length || practice.length) {
    // One row per subtopic with its short tests and its practice tests together.
    const byTopic = new Map();
    const add = (t, key) => {
      if (!byTopic.has(t.topic_id)) byTopic.set(t.topic_id, { title: t.topic_title, sort: t.topic_sort, subtopic: [], practice: [] });
      byTopic.get(t.topic_id)[key].push(t);
    };
    subtopic.forEach(t => add(t, 'subtopic'));
    practice.forEach(t => add(t, 'practice'));
    const oneEach = subtopic.length === new Set(subtopic.map(t => t.topic_id)).size && !practice.length;
    let label = levels ? 'Level 1 · Subtopic tests' : 'Subtopic tests';
    if (subtopic.length && practice.length) label += ' · Tests: 10 MCQs, 20 min · Practice: 20 MCQs, 40 min, every option explained';
    else if (practice.length) label += ' · 20 MCQs · 40 min · every option explained';
    else label += ' · 10 MCQs · 20 min';
    html += '<div class="course-tests-group"><div class="course-tests-label">' + label + '</div>';
    [...byTopic.values()].sort((a, b) => a.sort - b.sort).forEach(g => {
      html += '<div class="subtopic-test-row"><div class="subtopic-test-title">' + esc(g.title) + '</div><div class="test-chip-row">';
      g.subtopic.sort((a, b) => a.seq - b.seq).forEach(t => {
        // Domain courses have one test per subtopic, so label it by name rather than "Test 1".
        html += testButton(t, (oneEach ? 'Start test' : 'Test ' + t.seq) + (t.tier === 'premium' ? ' ★' : ''));
      });
      g.practice.sort((a, b) => a.seq - b.seq).forEach(t => { html += testButton(t, 'Practice ' + t.seq); });
      html += '</div></div>';
    });
    html += '</div>';
  }

  if (levels) {
    html += mockGroup();
    html += '<div class="course-tests-group"><div class="course-tests-label">Level 3 · Overall core mocks · 50 MCQs from all 10 core courses · 100 min</div>'
      + '<a class="btn btn-teal" href="#mocks">Go to the overall core mocks &rsaquo;</a></div>';
  }
  if (data.tests.some(t => t.tier === 'premium')) html += '<p class="course-tests-note">★ Premium tests use hard questions.</p>';
  html += '</div>';
  return html;
}

async function loadCourseTests(code) {
  const box = document.getElementById('courseTests');
  if (!box) return;
  try {
    const data = await api('/courses/' + code + '/tests');
    if (!data.tests.length) return;
    let link = '';
    const course = (coursesCache || []).find(c => c.code === code);
    if (course && course.section === 'II') {
      const prog = String(course.programme || '').split(',')[0];
      link = '<a class="btn btn-primary programme-test-link" href="#programme/' + esc(prog) + '">Take the ' + esc(PROGRAMME_NAMES[prog] || prog) + ' domain test (all 3 courses) &rsaquo;</a>';
    }
    box.innerHTML = link + courseTestsHtml(data, { core: !!course && course.section === 'I' });
  } catch (ex) {
    box.innerHTML = '';
  }
}

// ---- PROGRAMME PAGE: the programme's domain test plus every course and every test in it ----
async function showProgramme(code) {
  showView('study');
  renderStudySidebar(null);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';
  if (!currentUser) { window.location.href = '/login'; return; }
  try {
    const [courses, mocks] = await Promise.all([
      getCoursesCached(),
      api('/full-mocks?programme=' + encodeURIComponent(code)).catch(() => ({ tests: [] })),
    ]);
    const list = courses.filter(c => c.section === 'II' && String(c.programme || '').split(',').includes(code));
    const results = await Promise.all(list.map(c => api('/courses/' + c.code + '/tests').catch(() => ({ tests: [] }))));
    const domainTests = (mocks.tests || []).filter(t => t.kind === 'domain_test');
    let html = '<div class="lesson-body" style="max-width:860px">';
    html += '<h1 style="color:var(--navy); margin-bottom:6px;">' + esc(PROGRAMME_NAMES[code] || code) + '</h1>';
    html += '<p style="color:var(--gray-500); margin-bottom:16px;">Domain Core (Section II): ' + list.length + ' courses. Every test in each course is listed below.</p>';
    html += '<div class="programme-domain-test"><h3 style="margin:0 0 4px;">Domain test (all ' + list.length + ' courses combined)</h3>';
    if (domainTests.length) {
      domainTests.forEach(t => {
        html += '<div class="full-mock-row"><div><strong>' + esc(t.title) + '</strong><div style="color:var(--gray-500); font-size:0.85rem;">' + t.question_count + ' MCQs · ' + t.duration_minutes + ' min'
          + (t.attempts ? ' · best ' + t.best + '/' + t.question_count : '') + '</div></div><div>'
          + testButton(t, t.locked ? 'Locked' : t.in_progress ? 'Resume' : t.attempts ? 'Retake' : 'Start') + '</div></div>';
      });
      if (domainTests.some(t => t.locked)) html += '<p class="course-tests-note">Included in Standard (Rs 2,500), or buy all ' + list.length + ' courses of this programme. <a href="/nsct#pricing">See plans</a></p>';
    } else {
      html += '<div class="alert alert-info">The domain test is being prepared and will appear here.</div>';
    }
    html += '</div>';
    list.forEach((c, i) => {
      html += '<h2 class="programme-course-title"><a href="#lesson/' + esc(c.code) + '">' + esc(c.name) + '</a></h2>';
      html += results[i].tests.length ? courseTestsHtml(results[i], { noHeading: true }) : '<p class="course-tests-note">No tests added yet.</p>';
    });
    html += '</div>';
    area.innerHTML = html;
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

async function showFullMocks(programme) {
  showView('study');
  renderStudySidebar(null);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';
  if (!currentUser) { window.location.href = '/login'; return; }
  try {
    const data = await api('/full-mocks' + (programme ? '?programme=' + encodeURIComponent(programme) : ''));
    let html = '<div class="lesson-body" style="max-width:820px">';
    html += '<h1 style="color:var(--navy); margin-bottom:6px;">Full NSCT Mock Exams</h1>';
    html += '<p style="color:var(--gray-500); margin-bottom:16px;">Each mock follows the HEC paper: about 60 MCQs in 2 hours. 45 come from the 10 Computing Core courses (Section I) and 15 from your programme\'s 3 domain courses (Section II).</p>';
    if (!data.programmes.length) {
      html += '<div class="alert alert-info">Full mocks are being prepared and will appear here soon.</div></div>';
      area.innerHTML = html;
      return;
    }
    html += '<label style="font-weight:600; margin-right:8px;">Programme</label><select onchange="location.hash=\'#mocks/\' + this.value" style="margin-bottom:16px;">';
    data.programmes.forEach(p => {
      html += '<option value="' + esc(p) + '"' + (p === data.programme ? ' selected' : '') + '>' + esc(PROGRAMME_NAMES[p] || p) + '</option>';
    });
    html += '</select>';
    const coreMocks = data.tests.filter(t => t.programme === 'CORE').sort((a, b) => a.seq - b.seq);
    const fullMocks = data.tests.filter(t => t.programme !== 'CORE');
    const mockRow = t => '<div class="full-mock-row"><div><strong>' + esc(t.title) + '</strong>' + (t.tier === 'premium' ? ' <span class="premium-badge">Premium · hard</span>' : '')
        + '<div style="color:var(--gray-500); font-size:0.85rem;">' + t.question_count + ' MCQs · ' + t.duration_minutes + ' min'
        + (t.attempts ? ' · best ' + t.best + '/' + t.question_count : '') + '</div></div>'
        + '<div>' + testButton(t, t.locked ? 'Locked' : t.in_progress ? 'Resume' : t.attempts ? 'Retake' : 'Start') + '</div></div>';
    if (coreMocks.length) {
      html += '<h2 style="color:var(--navy); margin:8px 0 4px;">Overall core mocks</h2>';
      html += '<p style="color:var(--gray-500); margin-bottom:12px;">The third level of preparation, after subtopic tests and course mocks: 50 MCQs, 5 from each of the 10 Computing Core courses.</p>';
      html += '<div class="test-chip-row" style="flex-direction:column; align-items:stretch; margin-bottom:20px;">';
      coreMocks.forEach(t => { html += mockRow(t); });
      html += '</div><h2 style="color:var(--navy); margin:8px 0 4px;">Full NSCT mocks (with your programme\'s domain section)</h2>';
    }
    html += '<div class="test-chip-row" style="flex-direction:column; align-items:stretch;">';
    fullMocks.forEach(t => {
      html += '<div class="full-mock-row"><div><strong>' + esc(t.title) + '</strong>' + (t.tier === 'premium' ? ' <span class="premium-badge">Premium · hard</span>' : '')
        + '<div style="color:var(--gray-500); font-size:0.85rem;">' + t.question_count + ' MCQs · ' + t.duration_minutes + ' min'
        + (t.attempts ? ' · best ' + t.best + '/' + t.question_count : '') + '</div></div>'
        + '<div>' + testButton(t, t.locked ? 'Locked' : t.in_progress ? 'Resume' : t.attempts ? 'Retake' : 'Start') + '</div></div>';
    });
    html += '</div></div>';
    area.innerHTML = html;
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

// ---- STUDY SIDEBAR (courses + subtopics, shared by lessons/practice/bank/notes) ----
let coursesCache = null;
let accessCache = null;
const sampleDataCache = {}; // keyed by course code
const bankDataCache = {};   // keyed by course code
let _topicBankSets = null;  // { code, course, sets: [[q,...], ...] }

// ---- Course categories: Computing Core (Section I) then one group per BS programme (Section II) ----
const PROGRAMME_NAMES = {
  AI: 'BS Artificial Intelligence', CS: 'BS Computer Science', SE: 'BS Software Engineering',
  DS: 'BS Data Science', CY: 'BS Cyber Security', BI: 'BS Bioinformatics', ISY: 'BS Information Systems',
  MG: 'BS Multimedia & Gaming', IT: 'BS Information Technology', CE: 'BS Computer Engineering',
};
function groupCourses(courses) {
  const groups = [{ key: 'core', label: 'Computing Core', sub: 'Section I · all programmes', courses: [] }];
  const byProg = {};
  courses.forEach(c => {
    if (c.section !== 'II') { groups[0].courses.push(c); return; }
    // A course shared by programmes has programme like 'CS,CE' and is listed under each.
    (c.programme || 'OTHER').split(',').forEach(k => {
      if (!byProg[k]) {
        byProg[k] = { key: k, label: PROGRAMME_NAMES[k] || k, sub: 'Domain Core · Section II', courses: [] };
      }
      byProg[k].courses.push(c);
    });
  });
  // Programme order follows PROGRAMME_NAMES (the HEC appendix order used by the seeder).
  Object.keys(PROGRAMME_NAMES).concat(Object.keys(byProg)).forEach(k => {
    if (byProg[k] && !groups.includes(byProg[k])) groups.push(byProg[k]);
  });
  return groups.filter(g => g.courses.length);
}

let coursesPromise = null, coursesAt = 0;
// Reuse an in-flight or very recent catalogue request; otherwise fetch fresh progress.
function loadCourses(force) {
  if (force ? Date.now() - coursesAt > 5000 || !coursesPromise : !coursesPromise) {
    coursesAt = Date.now();
    coursesPromise = api('/courses').then(data => {
      coursesCache = data.courses;
      if (data.access) accessCache = data.access;
      return data;
    }).catch(e => { coursesPromise = null; throw e; });
  }
  return coursesPromise;
}

async function getCoursesCached() {
  if (!coursesCache) await loadCourses();
  return coursesCache;
}

function hasNotesAccess(courseCode) {
  if (!accessCache) return false;
  return accessCache.notes_courses === 'all'
    || (Array.isArray(accessCache.notes_courses) && accessCache.notes_courses.includes(courseCode));
}

function hasBankAccess(courseCode) {
  if (!accessCache) return false;
  return accessCache.bank_courses === 'all'
    || (Array.isArray(accessCache.bank_courses) && accessCache.bank_courses.includes(courseCode));
}

const PLAN_LABELS = {
  mock_pass: 'Mock Pass', single_course: 'Single Course',
  complete_pack: 'Standard', bundle_5: 'Bundle of 5', pro: 'Premium', university_licence: 'University / Batch',
};
const PLAN_RANK = { free: 0, mock_pass: 1, single_course: 1, bundle_5: 1, complete_pack: 2, pro: 3, university_licence: 4 };

async function renderStudySidebar(activeCode) {
  const sidebar = document.getElementById('studySidebar');
  try {
    const courses = await getCoursesCached();
    let html = '<div class="study-course-row study-mocks-link' + (activeCode === null && location.hash.startsWith('#mocks') ? ' active' : '') + '" onclick="location.hash=\'#mocks\'">'
      + '<span class="study-course-dot" style="background:var(--teal);"></span><span class="study-course-name">Full NSCT Mocks</span></div>';
    const groups = groupCourses(courses);
    groups.forEach(g => {
    if (groups.length > 1) html += g.key === 'core' ? '<div class="study-group-label">' + esc(g.label) + '</div>'
      : '<div class="study-group-label study-group-link" onclick="location.hash=\'#programme/' + esc(g.key) + '\'" title="All courses and tests in this programme">' + esc(g.label) + ' &rsaquo;</div>';
    g.courses.forEach(c => {
      const isActive = c.code === activeCode;
      const meta = courseMeta(c.code);
      html += '<div class="study-course-row' + (isActive ? ' active' : '') + '" onclick="location.hash=\'#lesson/' + esc(c.code) + '\'">'
        + '<span class="study-course-dot" style="background:' + meta.color + ';"></span>'
        + '<span class="study-course-name">' + esc(c.name) + '</span>'
        + '</div>';
    });
    });
    sidebar.innerHTML = html;
  } catch (ex) {
    sidebar.innerHTML = '<p class="study-loading">' + esc(ex.message) + '</p>';
  }
}

// ---- LESSONS LIST ----
async function showLessons() {
  showView('study');
  renderStudySidebar(null);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';

  try {
    const data = await loadCourses(true);
    let html = '<h2 style="color:var(--navy); margin-bottom:8px;">Sample Lessons</h2>';
    html += '<p class="mb-24" style="color:var(--gray-500);">One free topic per course. Computing Core courses are common to every programme; Domain Core courses are grouped by your BS programme.</p>';
    groupCourses(data.courses).forEach(g => {
    html += '<h3 class="course-group-title">' + (g.key === 'core' ? esc(g.label) : '<a href="#programme/' + esc(g.key) + '">' + esc(g.label) + ' &rsaquo;</a>') + ' <span class="course-group-sub">' + esc(g.sub) + '</span></h3>';
    html += '<div class="course-grid">';
    g.courses.forEach(c => {
      const free = c.topics.find(t => t.is_free);
      const samplePractice = c.practice_sample || c.practice || { done: 0, correct: 0 };
      const bankPractice = c.practice_bank || { done: 0, correct: 0 };
      const pct = samplePractice.done > 0 ? Math.round((samplePractice.done / 20) * 100) : 0;
      html += '<div class="card course-card" onclick="location.hash=\'#lesson/' + esc(c.code) + '\'">';
      html += '<h3>' + esc(c.name) + '</h3>';
      if (free) html += '<p class="topic">' + esc(free.title) + '</p>';
      if (c.section === 'II') {
        html += '<p class="progress">' + c.topics.length + ' topics</p>';
      } else {
        html += '<p class="progress">20 sample questions'
          + (samplePractice.done > 0 ? ' &middot; ' + samplePractice.done + ' done, ' + samplePractice.correct + ' correct' : '')
          + '</p>';
        html += '<div class="progress-bar"><div class="progress-bar-fill" style="width:' + pct + '%"></div></div>';
      }
      if (c.bank_count) {
        html += '<p class="progress" style="margin-top:6px;">' + c.bank_count + ' bank questions'
          + (bankPractice.done > 0 ? ' &middot; ' + bankPractice.done + ' done' : '') + '</p>';
      }
      html += '</div>';
    });
    html += '</div>';
    });
    area.innerHTML = html;
    track('sample_open');
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

// ---- COURSE ENTRY PAGE (shows 20-MCQ CTA + topic list) ----
async function showLesson(code) {
  showView('study');
  renderStudySidebar(code);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';

  try {
    const data = await api('/courses/' + code + '/sample');
    sampleDataCache[code] = data;
    const course = data.course;
    const meta = courseMeta(code);
    const paid = data.paid_notes_access || false;
    const done = data.questions.filter(q => q.answered).length;
    const correct = data.questions.filter(q => q.answered && q.answered.is_correct).length;
    const pct = data.questions.length ? Math.round(done / data.questions.length * 100) : 0;

    let html = '<div class="lesson-layout">';
    html += '<div class="lesson-body">';
    html += '<a class="lesson-back" href="#lessons"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg> All courses</a>';

    // Hero banner
    html += '<div class="lesson-hero" style="background:linear-gradient(135deg,' + meta.color + 'ee,' + meta.color + '99);">';
    html += '<div class="lesson-hero-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + meta.icon + '</svg></div>';
    html += '<div class="lesson-hero-text"><div class="lesson-hero-label">' + (paid ? 'Full Course' : 'Free Sample') + '</div>';
    html += '<h1 class="lesson-hero-title">' + esc(course.name) + '</h1>';
    const nq = data.questions.length;
    html += '<p class="lesson-hero-topic">' + data.topics.length + ' topics' + (nq ? ' · ' + nq + ' sample questions' : '') + '</p></div></div>';

    // ---- BIG sample-MCQ CTA (the main entry point, only when the course has sample questions) ----
    if (nq) {
    html += '<div class="course-entry-mcq-card">';
    html += '<div class="course-entry-mcq-left">';
    html += '<div class="course-entry-mcq-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div>';
    html += '<div>';
    html += '<div class="course-entry-mcq-title">Start with the ' + nq + ' Sample Questions</div>';
    html += '<div class="course-entry-mcq-sub">Test your baseline knowledge before diving into topics. ' + (done > 0 ? done + ' of ' + nq + ' attempted · ' + correct + ' correct.' : 'No attempts yet.') + '</div>';
    if (done > 0) {
      html += '<div class="course-entry-progress-bar"><div class="course-entry-progress-fill" style="width:' + pct + '%"></div></div>';
    }
    html += '</div></div>';
    html += '<a href="#practice/' + code + '" class="btn btn-primary course-entry-mcq-btn">'
      + (done > 0 ? 'Retake Questions' : 'Attempt Now') + '</a>';
    html += '</div>';
    }

    // ---- Topic list ----
    html += '<div class="course-topics-section">';
    html += '<div class="course-topics-heading">Course Topics</div>';
    data.topics.forEach((t, idx) => {
      const unlocked = t.is_free || paid;
      const href = '#topic/' + esc(code) + '/' + t.id;
      html += '<div class="course-topic-row' + (unlocked ? '' : ' locked') + '"'
        + (unlocked ? ' onclick="location.hash=\'' + href + '\'"' : '') + '>';
      html += '<div class="course-topic-row-num">' + (idx + 1) + '</div>';
      html += '<div class="course-topic-row-info"><div class="course-topic-row-title">' + esc(t.title) + '</div></div>';
      if (unlocked) {
        html += '<svg class="course-topic-row-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
      } else {
        html += '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
      }
      html += '</div>';
    });
    if (!paid) {
      html += '<div class="upgrade-cta" style="margin-top:14px;">';
      html += '<p class="upgrade-cta-title">Unlock all ' + data.topics.length + ' topics &amp; full question bank</p>';
      html += '<p class="upgrade-cta-sub">Single Course Rs 500, Bundle of 5 Rs 1,500 or Standard Rs 2,500</p>';
      html += '<a href="/nsct#pricing" class="btn btn-primary btn-sm">View Plans</a>';
      html += '</div>';
    }
    html += '</div>';

    if (currentUser) html += '<div id="courseTests"></div>';

    if (currentUser) {
      html += '<div class="lesson-action-row">';
      html += '<a href="#bank/' + code + '" class="btn btn-teal btn-sm">Question Bank</a>';
      if (paid) html += '<a href="#notes/' + code + '" class="btn btn-secondary btn-sm">Full Notes</a>';
      html += '</div>';
    }

    html += '</div>'; // .lesson-body

    // Right panel
    html += '<aside class="lesson-aside"><div class="quick-panel">';
    html += '<div class="quick-panel-header" style="background:' + meta.color + ';">'
      + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg><span>Course Overview</span></div>';
    html += '<div class="quick-panel-body">';
    html += '<div class="quick-panel-row"><span class="quick-label">Topics</span><span class="quick-val">' + data.topics.length + '</span></div>';
    if (nq) html += '<div class="quick-panel-row"><span class="quick-label">Sample MCQs</span><span class="quick-val">' + nq + '</span></div>';
    if (done > 0) html += '<div class="quick-panel-row"><span class="quick-label">Your Score</span><span class="quick-val quick-score">' + correct + ' / ' + done + '</span></div>';
    html += '<div class="quick-panel-row"><span class="quick-label">Access</span><span class="quick-val">' + (paid ? '✓ Full' : 'Free topic') + '</span></div>';
    html += '</div>';
    html += '<div class="quick-panel-topics"><div class="quick-topics-label">Topics</div>';
    data.topics.forEach((t, idx) => {
      const unlocked = t.is_free || paid;
      html += '<div class="quick-topic-item' + (unlocked ? ' free' : ' locked') + '" style="' + (unlocked ? 'cursor:pointer;' : '') + '"'
        + (unlocked ? ' onclick="location.hash=\'#topic/' + esc(code) + '/' + t.id + '\'"' : '') + '>'
        + (unlocked ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>'
                    : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>')
        + ' ' + esc(t.title) + '</div>';
    });
    html += '</div></div></aside>';
    html += '</div>'; // .lesson-layout
    area.innerHTML = html;
    if (currentUser) loadCourseTests(code);
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

// ---- SINGLE TOPIC VIEW (notes + topic questions + prev/next) ----
async function showTopic(code, topicId) {
  showView('study');
  renderStudySidebar(code);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';
  topicId = Number(topicId);

  try {
    // Use cache if available, otherwise fetch
    if (!sampleDataCache[code]) {
      sampleDataCache[code] = await api('/courses/' + code + '/sample');
    }
    const data = sampleDataCache[code];
    const course = data.course;
    const meta = courseMeta(code);
    const paid = data.paid_notes_access || false;

    const topicIdx = data.topics.findIndex(t => t.id === topicId);
    if (topicIdx === -1) { area.innerHTML = '<div class="alert alert-error">Topic not found.</div>'; return; }
    const topic = data.topics[topicIdx];
    const prevTopic = topicIdx > 0 ? data.topics[topicIdx - 1] : null;
    const nextTopic = topicIdx < data.topics.length - 1 ? data.topics[topicIdx + 1] : null;

    if (!topic.is_free && !paid) {
      const isLoggedIn = !!currentUser;
      area.innerHTML = '<div class="card text-center" style="padding:40px;margin:24px;">'
        + '<p style="font-size:1.5rem;margin-bottom:12px;">&#128274;</p>'
        + '<p style="font-size:1.05rem;font-weight:700;color:var(--navy);margin-bottom:8px;">This topic is for paid students</p>'
        + (isLoggedIn
          ? '<p style="color:var(--gray-500);margin-bottom:16px;">Your current account does not have an active plan for this content. If you have already paid, please allow a few minutes for your access to be activated, then refresh this page. Contact us if the issue persists.</p>'
            + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">'
            + '<a href="/nsct#pricing" class="btn btn-primary">View Plans</a>'
            + '<a href="#dashboard" class="btn btn-secondary">My Dashboard</a>'
            + '</div>'
          : '<p style="color:var(--gray-500);margin-bottom:16px;">Sign in to your paid account to access this topic.</p>'
            + '<div style="display:flex;gap:10px;justify-content:center;">'
            + '<a href="/login" class="btn btn-primary">Sign In</a>'
            + '<a href="/nsct#pricing" class="btn btn-secondary">View Plans</a>'
            + '</div>')
        + '</div>';
      return;
    }

    // For paid users, also load bank questions and filter to this topic
    let bankQs = [];
    if (paid) {
      try {
        if (!bankDataCache[code]) {
          bankDataCache[code] = await api('/courses/' + code + '/bank');
        }
        bankQs = (bankDataCache[code].questions || []).filter(q => q.topic_id === topicId);
      } catch (_) { /* bank not accessible */ }
    }

    // Sample questions for this topic (fallback: distribute untagged evenly)
    let sampleQs = data.questions.filter(q => q.topic_id === topicId);
    if (sampleQs.length === 0 && bankQs.length === 0) {
      const untagged = data.questions.filter(q => q.topic_id == null);
      const topicCount = data.topics.length || 1;
      sampleQs = untagged.filter((_, i) => i % topicCount === topicIdx);
    }

    // Keep sample and bank separate for sectioned rendering
    const bankIds = new Set(bankQs.map(q => q.id));
    const topicSampleQs = sampleQs.filter(q => !bankIds.has(q.id));
    const topicQs = [...bankQs, ...topicSampleQs]; // merged count for sidebar stat
    const done = topicQs.filter(q => q.answered).length;
    const correct = topicQs.filter(q => q.answered && q.answered.is_correct).length;

    // Split bank questions into practice sets of 20 and store for startTopicPracticeSet()
    const BANK_SET_SIZE = 20;
    const bankSets = [];
    for (let i = 0; i < bankQs.length; i += BANK_SET_SIZE) bankSets.push(bankQs.slice(i, i + BANK_SET_SIZE));
    _topicBankSets = bankSets.length ? { code, course: data.course, sets: bankSets } : null;

    let html = '<div class="lesson-layout">';
    html += '<div class="lesson-body">';
    html += '<a class="lesson-back" href="#lesson/' + esc(code) + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg> ' + esc(course.name) + '</a>';

    // Topic hero
    html += '<div class="lesson-hero" style="background:linear-gradient(135deg,' + meta.color + 'ee,' + meta.color + '99);">';
    html += '<div class="lesson-hero-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + meta.icon + '</svg></div>';
    html += '<div class="lesson-hero-text"><div class="lesson-hero-label">Topic ' + (topicIdx + 1) + ' of ' + data.topics.length + '</div>';
    html += '<h1 class="lesson-hero-title">' + esc(topic.title) + '</h1>';
    html += '<p class="lesson-hero-topic">' + esc(course.name) + '</p></div></div>';

    // Notes
    if (topic.notes_md) {
      html += '<div class="lesson-notes-wrap">' + renderRichMarkdown(topic.notes_md) + '</div>';
    } else if (!paid && !topic.is_free) {
      // Notes exist but hidden — access check handled above, should never reach here
    } else {
      html += '<div class="topic-no-notes">';
      html += '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>';
      html += '<p class="topic-no-notes-title">Notes not added yet</p>';
      html += '<p class="topic-no-notes-sub">Notes for this topic will be available soon.</p>';
      html += '</div>';
    }

    // ── Sample questions (inline, free preview) ───────────────────────────────
    if (topicSampleQs.length > 0) {
      const sampleDone    = topicSampleQs.filter(q => q.answered).length;
      const sampleCorrect = topicSampleQs.filter(q => q.answered && q.answered.is_correct).length;
      html += '<div class="topic-qs-section">';
      html += '<div class="topic-qs-header"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/></svg>'
        + ' Sample Questions (' + topicSampleQs.length + ')';
      if (sampleDone > 0) html += ' <span class="topic-qs-score">' + sampleCorrect + '/' + sampleDone + ' correct</span>';
      html += '</div>';
      topicSampleQs.forEach((q, qi) => { html += renderTopicQCard(q, qi + 1); });
      html += '</div>';
    }

    // ── Bank practice sets (paid, launched as mini-tests) ─────────────────────
    if (bankSets.length > 0) {
      html += '<div class="topic-qs-section">';
      html += '<div class="topic-qs-header"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'
        + ' Bank Practice (' + bankQs.length + ' questions)</div>';
      bankSets.forEach((set, si) => {
        const setDone    = set.filter(q => q.answered).length;
        const setCorrect = set.filter(q => q.answered && q.answered.is_correct).length;
        html += '<div class="topic-practice-set-card">';
        html += '<div class="set-info">';
        html += '<div class="set-title">Practice Set ' + (si + 1) + '</div>';
        html += '<div class="set-meta">' + set.length + ' questions</div>';
        html += '</div>';
        if (setDone > 0) html += '<div class="set-progress">' + setDone + '/' + set.length + ' done &bull; ' + setCorrect + ' correct</div>';
        html += '<button class="btn btn-primary btn-sm" onclick="startTopicPracticeSet(\'' + esc(code) + '\',' + si + ')">Start</button>';
        html += '</div>';
      });
      html += '</div>';
    } else if (!paid && currentUser) {
      html += '<div class="lesson-practice-cta" style="margin:16px 0;">';
      html += '<div class="lesson-practice-cta-left"><div class="lesson-practice-title">Sample Practice</div>';
      html += '<div class="lesson-practice-sub">Take the full 20-question sample test for this course</div></div>';
      html += '<a href="#practice/' + esc(code) + '" class="btn btn-primary">Start Practice</a>';
      html += '</div>';
    }

    // Prev / Next navigation
    html += '<div class="topic-nav-row">';
    if (prevTopic) {
      html += '<a class="topic-nav-btn prev" href="#topic/' + esc(code) + '/' + prevTopic.id + '">'
        + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>'
        + '<span><div class="topic-nav-label">Previous</div><div class="topic-nav-title">' + esc(prevTopic.title) + '</div></span></a>';
    } else { html += '<div></div>'; }
    if (nextTopic) {
      const nextUnlocked = nextTopic.is_free || paid;
      if (nextUnlocked) {
        html += '<a class="topic-nav-btn next" href="#topic/' + esc(code) + '/' + nextTopic.id + '">'
          + '<span><div class="topic-nav-label">Next</div><div class="topic-nav-title">' + esc(nextTopic.title) + '</div></span>'
          + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>';
      } else {
        html += '<div class="topic-nav-btn next locked" style="opacity:0.5;cursor:default;">'
          + '<span><div class="topic-nav-label">Next (locked)</div><div class="topic-nav-title">' + esc(nextTopic.title) + '</div></span>'
          + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>';
      }
    } else {
      html += '<a class="topic-nav-btn next" href="#lesson/' + esc(code) + '">'
        + '<span><div class="topic-nav-label">Done!</div><div class="topic-nav-title">Back to ' + esc(course.name) + '</div></span>'
        + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>';
    }
    html += '</div>';
    html += '</div>'; // .lesson-body

    // Right panel
    html += '<aside class="lesson-aside"><div class="quick-panel">';
    html += '<div class="quick-panel-header" style="background:' + meta.color + ';">'
      + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h8"/></svg><span>All Topics</span></div>';
    html += '<div class="quick-panel-topics" style="padding:10px 0;">';
    data.topics.forEach((t, idx) => {
      const unlocked = t.is_free || paid;
      const isCurrent = t.id === topicId;
      html += '<div class="quick-topic-item' + (unlocked ? ' free' : ' locked') + (isCurrent ? ' current' : '') + '"'
        + (unlocked ? ' style="cursor:pointer;" onclick="location.hash=\'#topic/' + esc(code) + '/' + t.id + '\'"' : '')
        + '><span style="display:inline-block;width:16px;font-size:0.7rem;font-weight:700;color:var(--gray-400);">' + (idx + 1) + '</span> ' + esc(t.title) + '</div>';
    });
    html += '</div>';
    if (topicQs.length > 0) {
      html += '<div style="padding:12px 16px;border-top:1px solid var(--gray-100);">';
      html += '<div style="font-size:0.75rem;color:var(--gray-500);margin-bottom:6px;">Questions this topic</div>';
      html += '<div style="font-size:1.1rem;font-weight:700;color:var(--navy);">' + topicQs.length + ' MCQs</div>';
      if (done > 0) html += '<div style="font-size:0.8rem;color:var(--teal);">' + correct + '/' + done + ' correct</div>';
      html += '</div>';
    }
    html += '</div></aside>';
    html += '</div>'; // .lesson-layout
    area.innerHTML = html;
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

async function topicAnswer(questionId, letter, el) {
  try {
    const data = await post('/practice/' + questionId, { chosen: letter });
    // Update all options in this card
    const card = el.closest('.topic-q-card');
    card.querySelectorAll('.topic-q-opt').forEach(o => {
      o.onclick = null;
      const l = o.querySelector('.topic-q-opt-letter').textContent;
      if (l === letter) o.classList.add(data.correct ? 'correct' : 'wrong');
    });
    // Add feedback
    const fb = document.createElement('div');
    fb.className = 'topic-q-feedback ' + (data.correct ? 'correct' : 'wrong');
    fb.textContent = data.correct ? '✓ Correct!' : '✗ Incorrect — correct answer: ' + data.answer;
    card.appendChild(fb);
    // Update cache
    const qInCache = Object.values(sampleDataCache).flatMap(d => d.questions || []).find(q => q.id === questionId);
    if (qInCache) qInCache.answered = { chosen: letter, is_correct: data.correct };
  } catch (ex) {
    alert(ex.message);
  }
}

// Helper: render a single inline topic question card (used by showTopic)
function renderTopicQCard(q, num) {
  let h = '<div class="topic-q-card" id="tq-' + q.id + '">';
  h += '<div class="topic-q-stem"><strong>Q' + num + '.</strong> ' + esc(q.stem) + '</div>';
  if (q.code_snippet) {
    h += '<pre style="background:#0f172a;color:#e2e8f0;border-radius:8px;padding:12px;font-size:0.82rem;overflow-x:auto;margin:8px 0;"><code>' + esc(q.code_snippet) + '</code></pre>';
  }
  h += '<div class="topic-q-opts">';
  ['A','B','C','D'].forEach(l => {
    const val = q['option_' + l.toLowerCase()];
    if (!val) return;
    let cls = 'topic-q-opt';
    if (q.answered) {
      if (l === q.answered.chosen) cls += q.answered.is_correct ? ' correct' : ' wrong';
    }
    const click = q.answered ? '' : ' onclick="topicAnswer(' + q.id + ',\'' + l + '\',this)"';
    h += '<div class="' + cls + '"' + click + '><span class="topic-q-opt-letter">' + l + '</span>' + esc(val) + '</div>';
  });
  h += '</div>';
  if (q.answered) {
    h += '<div class="topic-q-feedback ' + (q.answered.is_correct ? 'correct' : 'wrong') + '">'
      + (q.answered.is_correct ? '✓ Correct' : '✗ Incorrect — correct answer: ' + (q.answer || '?')) + '</div>';
  }
  h += '</div>';
  return h;
}

// Launch a topic bank practice set (uses the existing bankPractice renderer)
function startTopicPracticeSet(code, setIdx) {
  if (!_topicBankSets || !_topicBankSets.sets[setIdx]) return;
  bankPracticeState = {
    code,
    course: _topicBankSets.course,
    questions: _topicBankSets.sets[setIdx],
    current: 0,
    revealed: {},
  };
  renderBankPracticeQuestion();
}

// ---- PRACTICE MODE ----
let practiceState = null;

async function showPractice(code) {
  showView('study');
  renderStudySidebar(code);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';

  try {
    const data = await api('/courses/' + code + '/sample');
    practiceState = {
      code,
      course: data.course,
      questions: data.questions,
      current: 0,
      revealed: {},
    };
    renderPracticeQuestion();
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

function renderPracticeQuestion() {
  const area = document.getElementById('studyMain');
  const ps = practiceState;
  const q = ps.questions[ps.current];
  const qNum = ps.current + 1;
  const needsLogin = !currentUser && qNum > 3;
  const pct = Math.round((qNum / ps.questions.length) * 100);

  let html = '<div class="practice-header">';
  html += '<div class="practice-header-top">';
  html += '<a href="#lesson/' + ps.code + '" class="practice-back">&larr; ' + esc(ps.course.name) + '</a>';
  html += '<span class="practice-counter">Q ' + qNum + ' / ' + ps.questions.length + '</span>';
  html += '</div>';
  html += '<div class="practice-progress-bar"><div class="practice-progress-fill" style="width:' + pct + '%"></div></div>';
  if (q.topic_name) html += '<div class="practice-topic">' + esc(q.topic_name) + '</div>';
  html += '</div>';

  if (needsLogin) {
    html += '<div class="card text-center" style="padding:40px;">';
    html += '<p style="font-size:1.1rem; color:var(--navy); margin-bottom:12px;">Sign up to continue practising</p>';
    html += '<p style="color:var(--gray-500); margin-bottom:16px;">Questions 1 to 3 are free to try. Create an account to access all 20.</p>';
    html += '<a href="/login" class="btn btn-primary">Sign In to Continue</a>';
    html += '</div>';
    area.innerHTML = html;
    return;
  }

  html += '<div class="card question-card">';
  html += '<div class="question-stem">' + esc(q.stem) + '</div>';
  if (q.code_snippet) html += renderCode(q.code_snippet, q.code_lang);

  const revealed = ps.revealed[q.id];

  html += '<ul class="option-list">';
  ['A', 'B', 'C', 'D'].forEach((letter, i) => {
    const text = [q.option_a, q.option_b, q.option_c, q.option_d][i];
    let cls = '';
    if (revealed) {
      if (letter === revealed.answer) cls = 'correct';
      else if (letter === revealed.chosen && !revealed.correct) cls = 'wrong';
    }
    const clickable = !revealed;
    html += '<li class="option-item ' + cls + '" ' + (clickable ? 'onclick="practiceAnswer(\'' + letter + '\')"' : 'style="cursor:default;"') + '>';
    html += '<span class="option-letter">' + letter + '</span>';
    html += '<span>' + esc(text) + '</span>';
    html += '</li>';
  });
  html += '</ul>';

  if (revealed) {
    html += '<div style="margin-top:12px; padding:12px; border-radius:8px; font-size:0.9rem;'
      + (revealed.correct ? ' background:var(--green-50);' : ' background:var(--red-50);') + '">';
    html += '<strong>' + (revealed.correct ? 'Correct!' : 'Incorrect.') + ' Answer: ' + esc(revealed.answer) + '</strong>';
    html += '<p style="margin:8px 0;">' + esc(revealed.explanation) + '</p>';
    if (revealed.why) {
      ['A', 'B', 'C', 'D'].forEach(l => {
        if (l !== revealed.answer && revealed.why[l]) {
          html += '<p style="margin:2px 0;"><strong>' + l + '.</strong> ' + esc(revealed.why[l]) + '</p>';
        }
      });
    }
    html += '</div>';
  }

  html += renderReportButton(q.id);
  html += '</div>';

  // Nav
  html += '<div class="flex-between mt-16">';
  html += '<button class="btn btn-secondary" ' + (ps.current === 0 ? 'disabled' : '') + ' onclick="practicePrev()">Previous</button>';
  if (ps.current < ps.questions.length - 1) {
    html += '<button class="btn btn-primary" onclick="practiceNext()">Next</button>';
  } else {
    html += '<button class="btn btn-primary" onclick="showPracticeSummary()">See Summary</button>';
  }
  html += '</div>';

  // Answered status
  if (q.answered && !revealed) {
    ps.revealed[q.id] = { chosen: q.answered.chosen, correct: q.answered.is_correct, answer: '?', explanation: 'Previously answered.' };
  }

  area.innerHTML = html;
}

async function practiceAnswer(letter) {
  const q = practiceState.questions[practiceState.current];
  if (practiceState.revealed[q.id]) return;
  try {
    const data = await post('/practice/' + q.id, { chosen: letter });
    practiceState.revealed[q.id] = { chosen: letter, ...data };
    q.answered = { chosen: letter, is_correct: data.correct };
    renderPracticeQuestion();
  } catch (ex) {
    alert(ex.message);
  }
}

function practiceNext() {
  if (practiceState.current < practiceState.questions.length - 1) {
    practiceState.current++;
    renderPracticeQuestion();
  }
}

function practicePrev() {
  if (practiceState.current > 0) {
    practiceState.current--;
    renderPracticeQuestion();
  }
}

function showPracticeSummary() {
  const area = document.getElementById('studyMain');
  const ps = practiceState;
  const answered = ps.questions.filter(q => ps.revealed[q.id] || q.answered);
  const correct = answered.filter(q => (ps.revealed[q.id] && ps.revealed[q.id].correct) || (q.answered && q.answered.is_correct));

  let html = '<div class="card text-center">';
  html += '<h2 style="color:var(--navy); margin-bottom:8px;">Practice Complete</h2>';
  html += '<div class="score-big" style="color:var(--teal);">' + correct.length + ' / ' + ps.questions.length + '</div>';
  html += '<p style="color:var(--gray-500); margin:12px 0;">Score: ' + Math.round((correct.length / ps.questions.length) * 100) + '%</p>';
  html += '<div class="flex-gap" style="justify-content:center; margin-top:16px;">';
  html += '<a href="#lesson/' + ps.code + '" class="btn btn-secondary">Back to Lesson</a>';
  html += '<a href="#lessons" class="btn btn-teal">All Courses</a>';
  html += '</div></div>';

  html += renderPricingBlock();
  area.innerHTML = html;
}

// ---- DASHBOARD ----
async function showDashboard() {
  if (!currentUser) { window.location.href = '/login'; return; }
  showView('dashboard');
  renderDashSidebar('dashSidebar', 'dashboard');
  const area = document.getElementById('dashArea');
  area.innerHTML = '<p class="text-center" style="padding:40px;">Loading...</p>';

  try {
    const data = await api('/me/dashboard');

    let html = '<div class="dash-section">';
    html += '<div class="dash-section-title">Overview</div>';

    // Stat cards with icons
    html += '<div class="stat-grid-v2">';
    html += '<div class="stat-card-v2">';
    html += '<div class="stat-icon teal"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg></div>';
    html += '<div><div class="stat-v2-value">' + (data.best ? data.best.score : '--') + '</div><div class="stat-v2-label">Best Score</div></div>';
    html += '</div>';
    html += '<div class="stat-card-v2">';
    html += '<div class="stat-icon amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>';
    html += '<div><div class="stat-v2-value">' + (data.best ? data.best.band : '--') + '</div><div class="stat-v2-label">Current Band</div></div>';
    html += '</div>';
    html += '<div class="stat-card-v2">';
    html += '<div class="stat-icon purple"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>';
    html += '<div><div class="stat-v2-value">' + data.attempts.length + '</div><div class="stat-v2-label">Attempts</div></div>';
    html += '</div>';
    if (data.improvement !== null) {
      html += '<div class="stat-card-v2">';
      html += '<div class="stat-icon teal"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg></div>';
      html += '<div><div class="stat-v2-value">' + (data.improvement >= 0 ? '+' : '') + data.improvement + '</div><div class="stat-v2-label">Improvement</div></div>';
      html += '</div>';
    }
    html += '</div>';
    html += '</div>';

    // ---- My Plan card ----
    if (data.access) {
      const products = (data.access.products || []).filter(p => p !== 'free');
      const topPlan = products.reduce((best, p) => (PLAN_RANK[p] || 0) > (PLAN_RANK[best] || 0) ? p : best, products[0] || 'free');
      const isPaid = products.length > 0;
      const isTopTier = topPlan === 'complete_pack' || topPlan === 'pro' || topPlan === 'university_licence';

      html += '<div class="dash-section">';
      html += '<div class="dash-section-title">My Plan</div>';
      html += '<div class="dash-plan-card">';
      html += '<div class="dash-plan-left">';
      html += '<div class="dash-plan-icon">' + (isPaid ? '&#9733;' : '&#127381;') + '</div>';
      html += '<div>';
      html += '<div class="dash-plan-name">' + (isPaid ? (PLAN_LABELS[topPlan] || topPlan) : 'Free') + '</div>';
      if (products.length > 1) {
        html += '<div class="dash-plan-extra">+ ' + products.slice(1).map(p => PLAN_LABELS[p] || p).join(', ') + '</div>';
      }
      html += '<div class="dash-plan-desc">' + (isPaid ? 'Full access to the courses and tests in your plan.' : 'The first subtopic of every course and the sample test. Single Course Rs 500, Bundle of 5 Rs 1,500, Standard Rs 2,500.') + '</div>';
      html += '</div></div>';
      if (!isTopTier) {
        const nextPlan = 'complete_pack';
        html += '<a href="/nsct#pricing" class="btn btn-primary dash-plan-upgrade">Upgrade to ' + (PLAN_LABELS[nextPlan] || 'Pro') + '</a>';
      } else {
        html += '<span class="dash-plan-badge">&#10003; Top Plan</span>';
      }
      html += '</div>';
      html += '</div>';
    }

    // Continue where you left off
    if (data.open_tests && data.open_tests.length) {
      html += '<div class="dash-section"><div class="dash-section-title">Continue where you left off</div><div class="test-chip-row">';
      data.open_tests.forEach(t => {
        html += '<button class="test-chip in-progress" onclick="startTest(\'' + esc(t.code) + '\')" title="Resume this test">' + esc(t.title) + ' · Resume</button>';
      });
      html += '</div></div>';
    }

    // In-progress alert
    if (data.in_progress) {
      html += '<div class="alert alert-info mb-16">You have a diagnostic in progress. <a href="#" onclick="startDiagnostic(); return false;">Resume it</a></div>';
    }

    // Attempts table
    html += '<div class="dash-section">';
    html += '<div class="dash-section-title">Diagnostic Attempts</div>';
    if (!data.attempts.length) {
      html += '<p style="color:var(--gray-500); font-size:0.9rem;">No attempts yet. <a href="#diagnostic">Take the diagnostic</a></p>';
    } else {
      html += '<div class="nsct-table-wrap"><table class="nsct-table">';
      html += '<thead><tr><th>Date</th><th>Score</th><th>Band</th><th></th></tr></thead><tbody>';
      data.attempts.forEach(a => {
        html += '<tr>';
        html += '<td>' + new Date(a.submitted_at).toLocaleDateString() + '</td>';
        html += '<td><strong>' + a.score + '</strong>/' + a.total + '</td>';
        html += '<td><span class="band-chip">' + esc(a.band) + '</span></td>';
        html += '<td><a href="#results/' + a.id + '" class="review-btn">Review</a></td>';
        html += '</tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</div>';

    // Course progress
    html += '<div class="dash-section">';
    html += '<div class="dash-section-title">Course Progress</div>';
    html += '<div class="bar-chart">';
    data.course_progress.forEach(c => {
      const diagPct = c.diag_total > 0 ? Math.round((c.diag_correct / c.diag_total) * 100) : 0;
      const pracPct = c.practice_done > 0 ? Math.round((c.practice_correct / c.practice_done) * 100) : 0;
      html += '<div class="bar-row">';
      html += '<span class="bar-label">' + esc(c.code) + '</span>';
      html += '<div class="bar-track"><div class="bar-fill" style="width:' + Math.max(diagPct, pracPct) + '%"></div></div>';
      html += '<span class="bar-value">' + c.practice_done + '/20</span>';
      html += '</div>';
    });
    html += '</div>';
    html += '</div>';

    // Recommended
    if (data.recommended) {
      html += '<div class="dash-section">';
      html += '<div class="dash-section-title">Recommended Next Step</div>';
      html += '<div class="recommend-card">';
      html += '<div class="recommend-icon">&#127919;</div>';
      html += '<div><p style="font-weight:600; color:var(--navy); margin-bottom:4px;">Focus on ' + esc(data.recommended.name) + '</p>';
      html += '<p style="color:var(--gray-500); font-size:0.85rem; margin-bottom:12px;">This is your weakest area based on diagnostic results.</p>';
      html += '<a href="#lesson/' + esc(data.recommended.code) + '" class="btn btn-teal btn-sm">Open Sample Lesson</a></div>';
      html += '</div>';
      html += '</div>';
    }

    area.innerHTML = html;
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

// ---- ADMIN ----
async function showAdmin() {
  if (!currentUser || currentUser.role !== 'admin') { location.hash = '#dashboard'; return; }
  showView('admin');
  renderDashSidebar('adminSidebar', 'admin');
  const area = document.getElementById('adminArea');
  area.innerHTML = '<p class="text-center" style="padding:40px;">Loading...</p>';

  try {
    const [leadsData, attemptsData, analyticsData] = await Promise.all([
      api('/admin/leads'),
      api('/admin/attempts'),
      api('/admin/analytics'),
    ]);

    const findCount = (evt) => { const r = analyticsData.events.find(e => e.event === evt); return r ? r.count : 0; };

    let html = '<div class="dash-section">';
    html += '<div class="dash-section-title">Overview</div>';
    html += '<div class="stat-grid-v2">';
    html += '<div class="stat-card-v2"><div class="stat-icon teal"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div><div><div class="stat-v2-value">' + leadsData.leads.length + '</div><div class="stat-v2-label">Total Signups</div></div></div>';
    html += '<div class="stat-card-v2"><div class="stat-icon amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg></div><div><div class="stat-v2-value">' + findCount('diagnostic_submit') + '</div><div class="stat-v2-label">Diagnostics Done</div></div></div>';
    html += '<div class="stat-card-v2"><div class="stat-icon purple"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg></div><div><div class="stat-v2-value">' + findCount('waitlist_join') + '</div><div class="stat-v2-label">Waitlist Joins</div></div></div>';
    html += '<div class="stat-card-v2"><div class="stat-icon teal"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></div><div><div class="stat-v2-value">' + findCount('landing_view') + '</div><div class="stat-v2-label">Landing Views</div></div></div>';
    html += '</div>';
    html += '<div style="margin-top:12px;"><a href="' + API + '/admin/leads.csv" class="btn btn-secondary btn-sm" download>Export Leads CSV</a></div>';
    html += '</div>';

    // Leads table
    html += '<div class="dash-section">';
    html += '<div class="dash-section-title">Signups (' + leadsData.leads.length + ')</div>';
    html += '<div class="nsct-table-wrap"><table class="nsct-table" style="min-width:700px;">';
    html += '<thead><tr><th>Name</th><th>Email</th><th>WhatsApp</th><th>University</th><th>Programme</th><th>Sem</th><th>Attempts</th><th>Best</th><th>Date</th></tr></thead><tbody>';
    leadsData.leads.forEach(l => {
      html += '<tr>';
      html += '<td>' + esc(l.full_name) + '</td>';
      html += '<td>' + esc(l.email) + '</td>';
      html += '<td>' + esc(l.whatsapp || '') + '</td>';
      html += '<td>' + esc(l.university || '') + '</td>';
      html += '<td>' + esc(l.programme || '') + '</td>';
      html += '<td>' + esc(l.semester || '') + '</td>';
      html += '<td>' + (l.attempts || 0) + '</td>';
      html += '<td>' + (l.best_score !== null ? l.best_score : '--') + '</td>';
      html += '<td>' + new Date(l.created_at).toLocaleDateString() + '</td>';
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    html += '</div>';

    // Attempts table
    html += '<div class="dash-section">';
    html += '<div class="dash-section-title">Recent Attempts</div>';
    html += '<div class="nsct-table-wrap"><table class="nsct-table">';
    html += '<thead><tr><th>Name</th><th>Email</th><th>Score</th><th>Band</th><th>Date</th></tr></thead><tbody>';
    attemptsData.attempts.forEach(a => {
      html += '<tr>';
      html += '<td>' + esc(a.full_name) + '</td>';
      html += '<td>' + esc(a.email) + '</td>';
      html += '<td><strong>' + a.score + '</strong>/' + a.total + '</td>';
      html += '<td><span class="band-chip">' + esc(a.band) + '</span></td>';
      html += '<td>' + new Date(a.submitted_at).toLocaleDateString() + '</td>';
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    html += '</div>';

    area.innerHTML = html;
  } catch (ex) {
    area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
  }
}

// ---- BANK QUESTIONS LIST ----
async function showBank(code) {
  showView('study');
  renderStudySidebar(code);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';
  if (!currentUser) { window.location.href = '/login'; return; }

  try {
    const data = await api('/courses/' + code + '/bank');
    const course = data.course;
    let html = '<a href="#lesson/' + code + '" style="font-size:0.85rem;">&larr; ' + esc(course.name) + '</a>';
    html += '<h2 style="color:var(--navy); margin:12px 0 4px;">Question Bank: ' + esc(course.name) + '</h2>';
    html += '<p style="color:var(--gray-500); margin-bottom:16px;">' + data.questions.length + ' bank questions</p>';
    html += '<a href="#bank-practice/' + code + '" class="btn btn-primary mb-16">Start Bank Practice</a>';

    if (data.progress) {
      html += '<p style="color:var(--gray-500); margin-bottom:16px;">' + data.progress.done + ' done, ' + data.progress.correct + ' correct</p>';
    }

    html += '<div class="card mb-24"><h3 style="color:var(--navy); margin-bottom:12px;">Questions</h3>';
    html += '<table style="width:100%; font-size:0.85rem; border-collapse:collapse;">';
    html += '<tr style="text-align:left; border-bottom:2px solid var(--gray-200);"><th style="padding:6px;">Code</th><th>Topic</th><th>Difficulty</th></tr>';
    data.questions.forEach(q => {
      html += '<tr style="border-bottom:1px solid var(--gray-100);">';
      html += '<td style="padding:6px;">' + esc(q.code) + '</td>';
      html += '<td>' + esc(q.topic_name || '') + '</td>';
      html += '<td>' + esc(q.difficulty || '') + '</td>';
      html += '</tr>';
    });
    html += '</table></div>';
    area.innerHTML = html;
  } catch (ex) {
    if (ex.message.includes('Upgrade')) {
      area.innerHTML = '<div class="card text-center" style="padding:40px;">'
        + '<p style="font-size:1.1rem; color:var(--navy); margin-bottom:12px;">Bank questions require a paid plan</p>'
        + '<p style="color:var(--gray-500); margin-bottom:16px;">' + esc(ex.message) + '</p>'
        + '<a href="/nsct#pricing" class="btn btn-primary">View Plans</a>'
        + '</div>';
    } else {
      area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
    }
  }
}

// ---- BANK PRACTICE ----
let bankPracticeState = null;

async function showBankPractice(code) {
  showView('study');
  renderStudySidebar(code);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';
  if (!currentUser) { window.location.href = '/login'; return; }

  try {
    const data = await api('/courses/' + code + '/bank');
    bankPracticeState = {
      code,
      course: data.course,
      questions: data.questions,
      current: 0,
      revealed: {},
    };
    renderBankPracticeQuestion();
  } catch (ex) {
    if (ex.message.includes('Upgrade')) {
      area.innerHTML = '<div class="card text-center" style="padding:40px;">'
        + '<p style="font-size:1.1rem; color:var(--navy); margin-bottom:12px;">Bank questions require a paid plan</p>'
        + '<a href="/nsct#pricing" class="btn btn-primary">View Plans</a></div>';
    } else {
      area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
    }
  }
}

function renderBankPracticeQuestion() {
  const area = document.getElementById('studyMain');
  const ps = bankPracticeState;
  if (!ps || !ps.questions.length) {
    area.innerHTML = '<div class="empty-state"><p>No bank questions available for this course.</p></div>';
    return;
  }
  const q = ps.questions[ps.current];
  const qNum = ps.current + 1;
  const pct = Math.round((qNum / ps.questions.length) * 100);

  let html = '<div class="practice-header">';
  html += '<div class="practice-header-top">';
  html += '<a href="#bank/' + ps.code + '" class="practice-back">&larr; ' + esc(ps.course.name) + ' Bank</a>';
  html += '<span class="practice-counter">Q ' + qNum + ' / ' + ps.questions.length + '</span>';
  html += '</div>';
  html += '<div class="practice-progress-bar"><div class="practice-progress-fill" style="width:' + pct + '%"></div></div>';
  if (q.topic_name) html += '<div class="practice-topic">' + esc(q.topic_name) + '</div>';
  html += '</div>';

  html += '<div class="card question-card">';
  html += '<div class="question-stem">' + esc(q.stem) + '</div>';
  if (q.code_snippet) html += renderCode(q.code_snippet, q.code_lang);

  const revealed = ps.revealed[q.id];

  html += '<ul class="option-list">';
  ['A', 'B', 'C', 'D'].forEach((letter, i) => {
    const text = [q.option_a, q.option_b, q.option_c, q.option_d][i];
    let cls = '';
    if (revealed) {
      if (letter === revealed.answer) cls = 'correct';
      else if (letter === revealed.chosen && !revealed.correct) cls = 'wrong';
    }
    const clickable = !revealed;
    html += '<li class="option-item ' + cls + '" ' + (clickable ? 'onclick="bankPracticeAnswer(\'' + letter + '\')"' : 'style="cursor:default;"') + '>';
    html += '<span class="option-letter">' + letter + '</span>';
    html += '<span>' + esc(text) + '</span>';
    html += '</li>';
  });
  html += '</ul>';

  if (revealed) {
    html += '<div style="margin-top:12px; padding:12px; border-radius:8px; font-size:0.9rem;'
      + (revealed.correct ? ' background:var(--green-50);' : ' background:var(--red-50);') + '">';
    html += '<strong>' + (revealed.correct ? 'Correct!' : 'Incorrect.') + ' Answer: ' + esc(revealed.answer) + '</strong>';
    html += '<p style="margin:8px 0;">' + esc(revealed.explanation) + '</p>';
    if (revealed.why) {
      ['A', 'B', 'C', 'D'].forEach(l => {
        if (l !== revealed.answer && revealed.why[l]) {
          html += '<p style="margin:2px 0;"><strong>' + l + '.</strong> ' + esc(revealed.why[l]) + '</p>';
        }
      });
    }
    html += '</div>';
  }

  html += renderReportButton(q.id);
  html += '</div>';

  html += '<div class="flex-between mt-16">';
  html += '<button class="btn btn-secondary" ' + (ps.current === 0 ? 'disabled' : '') + ' onclick="bankPracticePrev()">Previous</button>';
  if (ps.current < ps.questions.length - 1) {
    html += '<button class="btn btn-primary" onclick="bankPracticeNext()">Next</button>';
  } else {
    html += '<button class="btn btn-primary" onclick="showBankPracticeSummary()">See Summary</button>';
  }
  html += '</div>';

  area.innerHTML = html;
}

async function bankPracticeAnswer(letter) {
  const q = bankPracticeState.questions[bankPracticeState.current];
  if (bankPracticeState.revealed[q.id]) return;
  try {
    const data = await post('/practice/' + q.id, { chosen: letter });
    bankPracticeState.revealed[q.id] = { chosen: letter, ...data };
    q.answered = { chosen: letter, is_correct: data.correct };
    renderBankPracticeQuestion();
  } catch (ex) {
    alert(ex.message);
  }
}

function bankPracticeNext() {
  if (bankPracticeState.current < bankPracticeState.questions.length - 1) {
    bankPracticeState.current++;
    renderBankPracticeQuestion();
  }
}

function bankPracticePrev() {
  if (bankPracticeState.current > 0) {
    bankPracticeState.current--;
    renderBankPracticeQuestion();
  }
}

function showBankPracticeSummary() {
  const area = document.getElementById('studyMain');
  const ps = bankPracticeState;
  const answered = ps.questions.filter(q => ps.revealed[q.id] || q.answered);
  const correct = answered.filter(q => (ps.revealed[q.id] && ps.revealed[q.id].correct) || (q.answered && q.answered.is_correct));

  let html = '<div class="card text-center">';
  html += '<h2 style="color:var(--navy); margin-bottom:8px;">Bank Practice Complete</h2>';
  html += '<div class="score-big" style="color:var(--teal);">' + correct.length + ' / ' + answered.length + '</div>';
  html += '<p style="color:var(--gray-500); margin:12px 0;">Score: ' + (answered.length ? Math.round((correct.length / answered.length) * 100) : 0) + '%</p>';
  html += '<div class="flex-gap" style="justify-content:center; margin-top:16px;">';
  html += '<a href="#bank/' + ps.code + '" class="btn btn-secondary">Back to Bank</a>';
  html += '<a href="#lessons" class="btn btn-teal">All Courses</a>';
  html += '</div></div>';
  area.innerHTML = html;
}

// ---- PAID NOTES ----
async function showNotes(code) {
  showView('study');
  renderStudySidebar(code);
  const area = document.getElementById('studyMain');
  area.innerHTML = '<p class="text-center">Loading...</p>';
  if (!currentUser) { window.location.href = '/login'; return; }

  try {
    const data = await api('/courses/' + code + '/notes');
    const course = data.course;
    const meta = courseMeta(code);

    let html = '<div class="lesson-layout">';
    html += '<div class="lesson-body">';
    html += '<a class="lesson-back" href="#lesson/' + code + '">'
      + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>'
      + ' ' + esc(course.name) + ' overview</a>';

    html += '<div class="lesson-hero" style="background:linear-gradient(135deg,' + meta.color + 'ee,' + meta.color + '99);">';
    html += '<div class="lesson-hero-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + meta.icon + '</svg></div>';
    html += '<div class="lesson-hero-text">';
    html += '<div class="lesson-hero-label">Full Course Notes</div>';
    html += '<h1 class="lesson-hero-title">' + esc(course.name) + '</h1>';
    html += '<p class="lesson-hero-topic">' + data.topics.length + ' topic' + (data.topics.length !== 1 ? 's' : '') + '</p>';
    html += '</div></div>';

    if (!data.topics.length) {
      html += '<div class="empty-state"><p>No notes available for this course yet.</p></div>';
    }

    data.topics.forEach((t, idx) => {
      html += '<div class="notes-topic-section">';
      html += '<div class="notes-topic-header"><span class="notes-topic-num">' + (idx + 1) + '</span>' + esc(t.title) + '</div>';
      html += '<div class="lesson-notes-wrap">' + renderRichMarkdown(t.notes_md) + '</div>';
      html += '</div>';
    });

    html += '</div>'; // .lesson-body

    // Right panel: table of contents
    html += '<aside class="lesson-aside">';
    html += '<div class="quick-panel">';
    html += '<div class="quick-panel-header" style="background:' + meta.color + ';">';
    html += '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h8"/></svg>';
    html += '<span>Contents</span></div>';
    html += '<div class="quick-panel-topics" style="padding:12px 0;">';
    data.topics.forEach((t, idx) => {
      html += '<div class="quick-topic-item free" style="cursor:pointer;" onclick="document.querySelectorAll(\'.notes-topic-section\')[' + idx + '].scrollIntoView({behavior:\'smooth\'})">'
        + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg> '
        + esc(t.title) + '</div>';
    });
    html += '</div>';
    html += '<div style="padding:12px 16px; border-top:1px solid var(--gray-100);">';
    html += '<a href="#practice/' + code + '" class="btn btn-primary" style="width:100%;justify-content:center;">Practice Questions</a>';
    html += '</div>';
    html += '</div></aside>';

    html += '</div>'; // .lesson-layout
    area.innerHTML = html;
  } catch (ex) {
    if (ex.message.includes('Upgrade')) {
      area.innerHTML = '<div class="card text-center" style="padding:40px;">'
        + '<p style="font-size:1.1rem; color:var(--navy); margin-bottom:12px;">Full notes require a paid plan</p>'
        + '<p style="color:var(--gray-500); margin-bottom:16px;">' + esc(ex.message) + '</p>'
        + '<a href="/nsct#pricing" class="btn btn-primary">View Plans</a></div>';
    } else {
      area.innerHTML = '<div class="alert alert-error">' + esc(ex.message) + '</div>';
    }
  }
}

// ---- ERROR REPORT ----
function renderReportButton(questionId) {
  return '<div style="margin-top:12px; text-align:right;">'
    + '<button class="btn btn-sm btn-ghost" style="font-size:0.8rem; color:var(--gray-500);" onclick="showReportForm(' + questionId + ')">Report an error</button>'
    + '</div>';
}

function showReportForm(questionId) {
  const existing = document.getElementById('reportForm-' + questionId);
  if (existing) { existing.remove(); return; }

  const container = document.createElement('div');
  container.id = 'reportForm-' + questionId;
  container.innerHTML = '<div class="card" style="margin-top:8px; padding:12px;">'
    + '<textarea id="reportText-' + questionId + '" placeholder="Describe the error (at least 10 characters)..." style="width:100%; min-height:60px; padding:8px; border:1px solid var(--gray-300); border-radius:6px; font-size:0.85rem; resize:vertical; margin-bottom:8px;"></textarea>'
    + '<div style="display:flex; gap:8px; justify-content:flex-end;">'
    + '<button class="btn btn-sm btn-ghost" onclick="document.getElementById(\'reportForm-' + questionId + '\').remove()">Cancel</button>'
    + '<button class="btn btn-sm btn-primary" onclick="submitReport(' + questionId + ')">Submit Report</button>'
    + '</div></div>';

  event.target.closest('.card, .question-card').appendChild(container);
}

async function submitReport(questionId) {
  const textEl = document.getElementById('reportText-' + questionId);
  if (!textEl) return;
  const text = textEl.value.trim();
  if (text.length < 10) { alert('Please describe the error in at least 10 characters.'); return; }
  try {
    await post('/questions/' + questionId + '/report', { text });
    const form = document.getElementById('reportForm-' + questionId);
    if (form) form.innerHTML = '<p style="color:var(--green-500); font-size:0.85rem; padding:8px;">Report submitted. Thank you.</p>';
  } catch (ex) {
    alert(ex.message);
  }
}

// ---- HELPERS ----
function esc(s) {
  if (!s) return '';
  const d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function renderCode(code, lang) {
  const lines = code.split('\n');
  let html = '<div class="code-block">';
  lines.forEach(line => {
    html += '<span class="line">' + esc(line) + '</span>';
  });
  html += '</div>';
  return html;
}

// Study guide notes carry the guide's own chapter numbers ("# 4. Divide and Conquer",
// "## 4.1 The Big Idea"). The page already shows the topic title and its position,
// so drop a leading numbered chapter heading and strip numeric prefixes from headings to
// avoid "Topic 5 of 16" sitting above "4.1".
function normaliseNotesMd(md) {
  return md
    .replace(/^\s*#\s+\d{1,2}\.\s[^\n]*\n+/, '')  // only a numbered guide chapter heading
    .replace(/^(#{1,4})\s+\d{1,2}(?:\.\d{1,2})*\.?\s+(?=\S)/gm, '$1 ')
    .replace(/^#\s+/gm, '## ');
}

function renderRichMarkdown(md) {
  if (!md) return '';

  // Extract fenced code blocks first (replace with placeholders to protect them)
  const codeBlocks = [];
  let safe = md.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const id = codeBlocks.length;
    const langLabel = lang || 'code';
    const escaped = code.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const uid = 'cb' + id + '_' + Math.random().toString(36).slice(2, 6);
    codeBlocks.push(
      '<div class="rich-code-block">'
      + '<div class="rich-code-header">'
      + '<span class="rich-code-lang">' + esc(langLabel) + '</span>'
      + '<button class="rich-code-copy" onclick="(function(b){var pre=b.closest(\'.rich-code-block\').querySelector(\'pre\');navigator.clipboard.writeText(pre.innerText).then(function(){b.textContent=\'Copied!\';setTimeout(function(){b.textContent=\'Copy\'},1500)});})(this)">Copy</button>'
      + '</div>'
      + '<pre id="' + uid + '"><code>' + escaped + '</code></pre>'
      + '</div>'
    );
    return '\x00CODE' + id + '\x00';
  });

  // Normalise headings only outside code blocks (Python comments start with "# ")
  safe = normaliseNotesMd(safe);

  // HTML-escape non-code content
  safe = safe.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Callout boxes: > **Label:** text  (must come before blockquote)
  safe = safe.replace(/^&gt;\s*\*\*([^*]+)\*\*:?\s*(.*)$/gm, (_, label, text) => {
    const lc = label.toLowerCase();
    let type = 'info';
    if (/tip|hint/.test(lc)) type = 'tip';
    else if (/important|key/.test(lc)) type = 'important';
    else if (/warn|caution|danger/.test(lc)) type = 'warning';
    else if (/exam/.test(lc)) type = 'exam';
    return '<div class="callout callout-' + type + '"><strong class="callout-label">' + esc(label) + ':</strong> ' + text + '</div>';
  });

  // Plain blockquote
  safe = safe.replace(/^&gt;\s?(.+)$/gm, '<blockquote>$1</blockquote>');

  // Headings
  safe = safe
    .replace(/^####\s+(.+)$/gm, '<h4>$1</h4>')
    .replace(/^###\s+(.+)$/gm, '<h3>$1</h3>')
    .replace(/^##\s+(.+)$/gm, '<h2>$1</h2>');

  // Inline formatting
  safe = safe
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');

  // Tables
  safe = safe.replace(/((?:^\|.+\|$\n?)+)/gm, (block) => {
    const rows = block.trim().split('\n').filter(r => r.trim());
    if (rows.length < 2) return block;
    let table = '<div class="rich-table-wrap"><table class="rich-table">';
    rows.forEach((row, i) => {
      if (row.match(/^\|[\s\-:|]+\|$/)) return;
      const cells = row.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      const tag = i === 0 ? 'th' : 'td';
      table += '<tr>' + cells.map(c => '<' + tag + '>' + c.trim() + '</' + tag + '>').join('') + '</tr>';
    });
    table += '</table></div>';
    return table;
  });

  // Numbered lists
  safe = safe.replace(/^(\d+)\.\s+(.+)$/gm, '<li data-n="$1">$2</li>');
  safe = safe.replace(/((?:<li data-n[^>]*>.*<\/li>\n?)+)/g, '<ol>$1</ol>');
  safe = safe.replace(/ data-n="\d+"/g, '');

  // Bullet lists
  safe = safe.replace(/^[-*]\s+(.+)$/gm, '<li>$1</li>');
  safe = safe.replace(/((?:<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>');

  // Horizontal rule
  safe = safe.replace(/^---+$/gm, '<hr>');

  // Paragraphs
  safe = safe.replace(/\n\n+/g, '</p><p>');
  safe = '<p>' + safe + '</p>';
  safe = safe.replace(/<p>\s*(<h[2-4]|<pre|<table|<ul|<ol|<div|<blockquote|<hr)/g, '$1');
  safe = safe.replace(/(<\/h[2-4]>|<\/pre>|<\/table>|<\/ul>|<\/ol>|<\/div>|<\/blockquote>|<hr>)\s*<\/p>/g, '$1');

  // Restore code blocks
  safe = safe.replace(/\x00CODE(\d+)\x00/g, (_, i) => codeBlocks[i]);

  return safe;
}

function renderMarkdown(md) { return renderRichMarkdown(md); }

function renderPricingBlock() {
  let h = '<div class="card mt-24" style="text-align:center; padding:24px; background:linear-gradient(135deg, rgba(14,52,87,0.03), rgba(2,128,144,0.06));">';
  h += '<h3 style="color:var(--navy); margin-bottom:8px;">Ready for the full NSCT prep?</h3>';
  h += '<p style="color:var(--gray-500); margin-bottom:16px;">Complete practice banks, full mocks, and Part B grading.</p>';
  h += '<a href="/nsct#pricing" class="btn btn-primary">View Plans</a>';
  h += '</div>';
  return h;
}

// ---- LEADERBOARD ----
async function showLeaderboard() {
  showView('leaderboard');
  const box = document.getElementById('leaderboardArea');
  box.innerHTML = '<p class="text-center">Loading leaderboard&hellip;</p>';
  try {
    const d = await api('/leaderboard');
    const rows = d.leaderboard.map((b) => `<tr class="${currentUser && b.user_id === currentUser.id ? 'lb-me' : ''}">
      <td>${b.rank}</td><td>${esc(b.name)}</td><td>${b.tests_taken}</td><td>${b.pct}%</td></tr>`).join('');
    box.innerHTML = `
      <div class="card">
        <h2 style="color:var(--navy);margin-bottom:4px;">NSCT Leaderboard</h2>
        <p style="color:var(--gray-500);margin-bottom:16px;">Ranked by average score across all submitted mock and diagnostic tests.</p>
        ${d.me ? `<div class="alert alert-info" style="margin-bottom:16px;">Your rank: <strong>#${d.me.rank}</strong> &middot; ${d.me.pct}% average across ${d.me.tests_taken} test(s)</div>` : ''}
        <div style="overflow-x:auto"><table class="lb-table">
          <tr><th>Rank</th><th>Student</th><th>Tests</th><th>Average</th></tr>
          ${rows || '<tr><td colspan="4" style="text-align:center;color:var(--gray-500);padding:20px;">No submitted tests yet.</td></tr>'}
        </table></div>
      </div>`;
  } catch (ex) {
    box.innerHTML = `<p class="text-center" style="color:var(--red-500)">${esc(ex.message)}</p>`;
  }
}

// ---- DISCUSSION FORUM ----
async function showDiscuss(code) {
  showView('discuss');
  await renderStudySidebar(code);
  const box = document.getElementById('discussArea');
  box.innerHTML = '<p class="text-center">Loading discussion&hellip;</p>';
  try {
    const courses = await getCoursesCached();
    const course = courses.find((c) => c.code === code);
    const d = await api('/discussions?course_code=' + encodeURIComponent(code));
    box.innerHTML = `
      <div class="card">
        <h2 style="color:var(--navy);margin-bottom:4px;">${esc(course ? course.name : code)} - Discussion</h2>
        <p style="color:var(--gray-500);margin-bottom:16px;">Ask a question or discuss a topic with other NSCT students.</p>
        <form id="discussForm" style="margin-bottom:20px;">
          <textarea id="discussBody" class="form-control" rows="3" placeholder="Ask a question or share something about ${esc(course ? course.name : code)}&hellip;" style="width:100%;padding:10px;border:1px solid var(--gray-300);border-radius:8px;font:inherit;"></textarea>
          <button class="btn btn-primary mt-16" type="submit">Post</button>
        </form>
        <div id="discussPosts"></div>
      </div>`;
    renderDiscussPosts(d.posts, code);
    document.getElementById('discussForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = document.getElementById('discussBody').value.trim();
      if (!body) return;
      try {
        await post('/discussions', { course_code: code, body });
        document.getElementById('discussBody').value = '';
        const refreshed = await api('/discussions?course_code=' + encodeURIComponent(code));
        renderDiscussPosts(refreshed.posts, code);
      } catch (ex) { alert(ex.message); }
    });
  } catch (ex) {
    box.innerHTML = `<p class="text-center" style="color:var(--red-500)">${esc(ex.message)}</p>`;
  }
}
function renderDiscussPosts(posts, code) {
  const el = document.getElementById('discussPosts');
  if (!posts.length) { el.innerHTML = '<p style="color:var(--gray-500);text-align:center;padding:20px;">No posts yet - be the first to ask something.</p>'; return; }
  el.innerHTML = posts.slice().reverse().map((p) => `
    <div class="card" style="margin-bottom:10px;padding:14px 16px;" id="post-${p.id}">
      <div style="display:flex;justify-content:space-between;gap:10px;">
        <strong>${esc(p.user_name)}</strong>
        <span style="font-size:0.75rem;color:var(--gray-500);">${new Date(p.created_at).toLocaleString()}${p.edited_at ? ' (edited)' : ''}</span>
      </div>
      <p id="post-body-${p.id}" style="margin:6px 0 0;white-space:pre-wrap;">${esc(p.body)}</p>
      ${p.is_own ? `<div style="margin-top:8px;"><button class="btn btn-ghost btn-sm" onclick="editDiscussPost(${p.id})">Edit</button>
        <button class="btn btn-ghost btn-sm" onclick="deleteDiscussPost(${p.id},'${esc(code)}')">Delete</button></div>` : ''}
    </div>`).join('');
}
function editDiscussPost(id) {
  const el = document.getElementById('post-body-' + id);
  const current = el.textContent;
  el.innerHTML = `<textarea id="edit-${id}" style="width:100%;padding:8px;border:1px solid var(--gray-300);border-radius:8px;font:inherit;" rows="3">${esc(current)}</textarea>
    <button class="btn btn-primary btn-sm mt-16" onclick="saveDiscussPost(${id})">Save</button>`;
}
async function saveDiscussPost(id) {
  const body = document.getElementById('edit-' + id).value.trim();
  if (!body) return;
  try {
    await api(`/discussions/${id}`, { method: 'PATCH', body: JSON.stringify({ body }) });
    document.getElementById('post-body-' + id).textContent = body;
  } catch (ex) { alert(ex.message); }
}
async function deleteDiscussPost(id, code) {
  if (!confirm('Delete this post?')) return;
  try {
    await api(`/discussions/${id}`, { method: 'DELETE' });
    const refreshed = await api('/discussions?course_code=' + encodeURIComponent(code));
    renderDiscussPosts(refreshed.posts, code);
  } catch (ex) { alert(ex.message); }
}
