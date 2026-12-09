'use strict';
(() => {
  const out = document.getElementById('out');
  // Resolves to the JSON, { _401: true } for an expired session, or { _error: true } on failure or a 8s timeout.
  const get = async (p) => {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(p, { credentials: 'same-origin', signal: ctl.signal });
      if (r.status === 401) return { _401: true };
      return r.ok ? await r.json() : { _error: true };
    } catch { return { _error: true }; } finally { clearTimeout(timer); }
  };
  const bad = (d) => !d || d._401 || d._error;
  const errorCard = (title) => el('section', { class: 'card' }, el('h2', {}, title),
    el('p', { class: 'empty' }, 'We could not load this right now. Your progress is safe. '), el('a', { class: 'btn ghost', href: '/home' }, 'Try again'));
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k === 'class') n.className = v; else if (v != null) n.setAttribute(k, v); }
    for (const k of kids.flat()) if (k != null) n.append(k.nodeType ? k : document.createTextNode(String(k)));
    return n;
  };
  const pct = (a, b) => (b > 0 ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
  const bar = (p) => el('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': p, 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('i', { style: 'width:' + p + '%' }));
  const item = (title, meta, p, href, label) => el('div', { class: 'row' },
    el('div', { class: 'grow' }, el('div', { class: 't' }, title), meta ? el('div', { class: 'm' }, meta) : null, p == null ? null : bar(p)),
    el('a', { class: 'btn', href }, label || 'Continue'));
  const section = (title, desc, summary, rows, cta) => el('section', { class: 'card' },
    el('h2', {}, title), el('p', { class: 'desc' }, desc),
    summary ? el('div', { class: 'sum' }, summary.map((s) => el('span', {}, s))) : null,
    rows.length ? rows : el('div', { class: 'empty' }, cta.text), 
    rows.length || !cta.href ? null : el('p', {}, el('a', { class: 'btn ghost', href: cta.href }, cta.label)));

  (async () => {
    const me = await get('/api/auth/me');
    if (!me || me._401 || !me.id) { location.replace('/login?returnTo=' + encodeURIComponent('/home')); return; }
    const staff = !['free', 'student'].includes(me.role);
    document.getElementById('hello').textContent = 'Welcome, ' + (me.name || 'learner');
    const slots = {}; const order = ['lms', 'free', 'career', 'nsct'];
    const draw = () => out.replaceChildren(...order.map((k) => slots[k]).filter(Boolean));
    const run = (k, url, build) => { if (!url) return Promise.resolve(); return get(url).then((d) => {
      if (d && d._401) { location.replace('/login?returnTo=' + encodeURIComponent('/home')); return; }
      try { slots[k] = build(d); } catch { slots[k] = errorCard(k); } draw(); }); };
    out.replaceChildren(el('p', { class: 'empty' }, 'Loading your courses…'));
    await Promise.all([
      staff ? run('lms', '/api/auth/me', () => section('LMS portal', 'Your staff workspace.', null,
        [item('Open the LMS dashboard', null, null, '/dashboard', 'Open')], { text: '' })) : null,
      me.role === 'student' ? run('lms', '/api/my/courses', (d) => {
        if (bad(d)) return errorCard('LMS: paid courses');
        const paid = d.courses || []; if (!paid.length) return null;
        const done = paid.filter((c) => c.progress_pct >= 100).length;
        return section('LMS: paid courses', 'Live cohort courses you are enrolled in.', [paid.length + ' enrolled', done + ' completed'],
          paid.map((c) => item(c.title || c.name, c.next_level ? 'Next: ' + c.next_level.title : (c.progress_pct >= 100 ? 'Completed' : null), c.progress_pct || 0, '/dashboard#view=course&batch=' + c.id)), { text: '' });
      }) : null,
      staff ? null : run('free', '/api/open/enrollments', (d) => {
        if (bad(d)) return errorCard('Free certified courses');
        const fc = d.courses || []; const fdone = fc.filter((c) => c.completed).length;
        return section('Free certified courses', 'Free courses with certificates.', fc.length ? [fc.length + ' enrolled', fdone + ' completed'] : null,
          fc.map((c) => item(c.title, (c.required_passed || 0) + ' of ' + (c.required_total || 0) + ' levels passed' + (c.completed ? ' · Completed' : ''),
            c.completed ? 100 : pct(c.required_passed || 0, c.required_total || 0), '/open#course/' + encodeURIComponent(c.track_key))),
          { text: 'You have not enrolled in a free course yet.', href: '/open#free', label: 'Browse free courses' });
      }),
      staff ? null : run('career', '/api/career/me/enrollments', (d) => {
        if (bad(d)) return errorCard('Career paths');
        const ce = (d.enrollments || []).filter((e) => e.status !== 'archived');
        return section('Career paths', 'Roadmaps you are following.', ce.length ? [ce.length + ' roadmap' + (ce.length > 1 ? 's' : '')] : null,
          ce.map((e) => {
            const pr = e.progress; const p = typeof pr === 'number' ? pr : (pr && (pr.completion_pct ?? pr.percent ?? pr.pct));
            return item(e.title, (e.primary ? 'Primary · ' : '') + e.status, typeof p === 'number' ? Math.round(p) : null, '/career#roadmap/' + encodeURIComponent(e.track), 'Open');
          }),
          { text: 'Pick a career path to get a personal roadmap.', href: '/career', label: 'Explore career paths' });
      }),
      run('nsct', '/api/nsct/me/dashboard', (nsct) => {
        if (nsct && nsct._error) return errorCard('NSCT prep');
        const cp = nsct.course_progress || [];
        const started = cp.filter((c) => Number(c.practice_done) > 0 || Number(c.diag_total) > 0).length;
        const products = (nsct.access && nsct.access.products) || [];
        const rows = []; const open = (nsct.open_tests || [])[0];
        if (open) rows.push(item('Resume: ' + open.title, 'Test in progress', null, '/nsct/app', 'Resume'));
        rows.push(item('NSCT practice portal', cp.length ? started + ' of ' + cp.length + ' courses started' : 'Diagnostic test, practice MCQs and mock exams', cp.length ? pct(started, cp.length) : null, '/nsct/app', 'Open NSCT'));
        return section('NSCT prep', 'Practice MCQs, tests and mock exams.',
          [(nsct.attempts || []).length + ' diagnostic attempt' + ((nsct.attempts || []).length === 1 ? '' : 's'), products.length ? 'Plan: ' + products.join(', ').replace(/_/g, ' ') : 'Free plan'], rows, { text: '' });
      }),
    ]);
    if (!out.querySelector('.card')) out.replaceChildren(el('p', { class: 'empty' }, 'Nothing to show yet.'));
  })();
})();
