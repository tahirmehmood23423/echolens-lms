/* Live ambassador-code validation shared by the registration forms (open web,
 * NSCT registration, Admissions). Once 4 digits are typed it asks the server
 * and shows whether the code is valid and what it earns the student. The
 * server re-checks on submit, so this is only feedback. */
(function () {
  function attach(input, onState) {
    if (!input || input.dataset.ambCheck) return;
    input.dataset.ambCheck = '1';
    const hint = document.createElement('div');
    hint.className = 's';
    hint.style.cssText = 'margin-top:4px;font-weight:600;min-height:1em';
    hint.setAttribute('aria-live', 'polite');
    input.insertAdjacentElement('afterend', hint);
    let seq = 0;
    async function check() {
      const code = input.value.trim();
      const mine = ++seq;
      hint.textContent = ''; hint.style.color = '';
      input.setCustomValidity('');
      if (!code) { if (onState) onState(null); return; }
      if (!/^\d{4}$/.test(code)) { if (code.length >= 4) { hint.textContent = 'Ambassador codes are 4 digits.'; hint.style.color = '#b42318'; } return; }
      hint.textContent = 'Checking...'; hint.style.color = '#667085';
      try {
        const r = await fetch('/api/public/ambassador-code/' + encodeURIComponent(code));
        const d = await r.json();
        if (mine !== seq) return;
        if (d.valid) { hint.textContent = '✓ Valid code - ' + d.discount_pct + '% off your fee'; hint.style.color = '#067647'; input.setCustomValidity(''); }
        else { hint.textContent = d.error || 'That ambassador code is not recognised.'; hint.style.color = '#b42318'; input.setCustomValidity(d.error || 'Invalid ambassador code'); }
        if (onState) onState(d);
      } catch { if (mine === seq) { hint.textContent = ''; } }
    }
    input.addEventListener('input', check);
    if (input.value) check();
  }
  window.attachAmbassadorCheck = attach;
})();
