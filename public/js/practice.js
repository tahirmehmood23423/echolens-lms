'use strict';
(() => {
  const out = document.getElementById('out');
  const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k === 'class') n.className = v; else if (v != null) n.setAttribute(k, v); }
    for (const k of kids.flat()) if (k != null) n.append(k.nodeType ? k : document.createTextNode(String(k))); return n; };
  const pct = (a, b) => (b > 0 ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
  const bar = (p) => el('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': p, 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('i', { style: 'width:' + p + '%' }));
  const card = (key, title, desc, body) => el('section', { class: 'card', 'data-k': key }, el('div', { class: 'card-head' }, el('div', {}, el('h2', {}, title), el('p', { class: 'desc' }, desc))), el('div', { class: 'card-body' }, body));
  const get = async (p) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), 8000);
    try { const r = await fetch(p, { credentials: 'same-origin', signal: c.signal }); if (r.status === 401) return { _401: true }; return r.ok ? await r.json() : { _error: true }; }
    catch { return { _error: true }; } finally { clearTimeout(t); } };
  (async () => {
    const d = await get('/api/open/enrollments');
    if (d._401) { location.replace('/login?returnTo=' + encodeURIComponent('/practice')); return; }
    const cards = [];
    if (d._error) {
      cards.push(card('practice', 'Your courses', '', [el('div', { class: 'empty' }, 'We could not load your courses right now. Your progress is safe.'), el('p', {}, el('a', { class: 'btn ghost', href: '/practice' }, 'Try again'))]));
    } else {
      const cs = d.courses || [];
      const passed = cs.reduce((n, c) => n + (c.required_passed || 0), 0), total = cs.reduce((n, c) => n + (c.required_total || 0), 0);
      document.getElementById('stats').replaceChildren(...[[cs.length, 'Courses'], [passed + ' / ' + total, 'Levels passed'], [cs.filter((c) => c.completed).length, 'Completed']]
        .map(([b, l]) => el('div', { class: 'acct-stat' }, el('b', {}, b), el('span', {}, l))));
      if (!cs.length) cards.push(card('practice', 'Your practice', 'Problems unlock inside each free course.', [el('div', { class: 'empty' }, 'Enrol in a free certified course to start practising.'), el('p', {}, el('a', { class: 'btn ghost', href: '/open#free' }, 'Browse free courses'))]));
      for (const c of cs) {
        const p = c.completed ? 100 : pct(c.required_passed || 0, c.required_total || 0);
        const sum = [(c.required_passed || 0) + ' of ' + (c.required_total || 0) + ' levels passed'];
        if (c.weighted_score != null) sum.push('Score ' + Math.round(c.weighted_score) + '%');
        if (c.completed) sum.push('Completed');
        cards.push(card('practice', c.title, 'Free certified course', [el('div', { class: 'sum' }, sum.map((x) => el('span', {}, x))), bar(p),
          el('div', { class: 'row' }, el('div', { class: 'grow m' }, c.completed ? 'Review your solutions anytime.' : 'Pick up at your next practice problem.'),
            el('a', { class: 'btn', href: '/open#course/' + encodeURIComponent(c.track_key) }, c.completed ? 'Review' : 'Continue practice'))]));
      }
    }
    cards.push(card('practice', 'Browser compiler', 'Run code without installing anything.', [el('div', { class: 'row' }, el('div', { class: 'grow m' }, 'Python and more, right in your browser.'), el('a', { class: 'btn', href: '/compiler' }, 'Open compiler'))]));
    out.replaceChildren(...cards);
  })();
})();
