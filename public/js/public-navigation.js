(() => {
  const nav = document.querySelector('.public-navigation');
  if (!nav) return;

  /* ── Active-link highlighting ─────────────────────────── */
  function update() {
    const page = location.pathname.split('/').filter(Boolean).filter(p => p !== 'demo');
    const route = location.hash.slice(1).split('?')[0];
    nav.querySelectorAll('.nlink').forEach(link => {
      const url = new URL(link.href, location.href);
      const active = url.pathname === location.pathname && url.hash === location.hash ||
        page[0] === 'open' && link.dataset.tab === (route.startsWith('course/') ? '' : route || 'home') ||
        page[0] === 'courses' && link.dataset.catnav === 'paid';
      link.classList.toggle('active', Boolean(active));
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-public-login]').forEach(link => {
      const target = new URL(link.href, location.href);
      if (target.pathname.split('/').at(-1) === 'login' && !['login', 'reset-password'].includes(page[0]))
        link.href = target.pathname + '?returnTo=' + encodeURIComponent(location.pathname + location.search + location.hash);
    });
  }
  update();
  window.addEventListener('popstate', update);
  window.addEventListener('hashchange', update);

  /* ── Signed-in visitors: the Login button becomes "My Account" ── */
  const login = nav.querySelector('[data-public-login]');
  const accountLink = (me) => {
    if (!me || !me.id) return;
    nav.querySelectorAll('[data-public-login]').forEach(a => { a.textContent = 'My Account'; a.href = '/home'; a.dataset.account = '1'; });
    nav.querySelectorAll('.public-nav-account a[href$="#signup"]').forEach(a => { a.hidden = true; a.style.display = 'none'; });
    if (!login) {
      const a = document.createElement('a');
      a.className = 'nlink'; a.href = '/home'; a.textContent = 'My Account';
      const slot = nav.querySelector('.public-nav-account');
      if (slot) nav.insertBefore(a, slot); else nav.appendChild(a);
    }
  };
  fetch('/api/auth/me', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(accountLink).catch(() => {});

  /* ── Hamburger menu ───────────────────────────────────── */
  const burger = document.createElement('button');
  burger.className = 'nav-burger';
  burger.setAttribute('aria-label', 'Toggle navigation');
  burger.setAttribute('aria-expanded', 'false');
  burger.innerHTML = '&#9776;'; // ☰
  nav.appendChild(burger);

  function openMenu() {
    nav.classList.add('nav-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.innerHTML = '&#10005;'; // ✕
  }
  function closeMenu() {
    nav.classList.remove('nav-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.innerHTML = '&#9776;';
  }

  burger.addEventListener('click', e => {
    e.stopPropagation();
    nav.classList.contains('nav-open') ? closeMenu() : openMenu();
  });

  // Close when a nav link is clicked
  nav.querySelectorAll('.nlink').forEach(link => {
    link.addEventListener('click', () => closeMenu());
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!nav.contains(e.target)) closeMenu();
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
})();
