(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------- theme ---------------- */
  const STORE = 'theme';
  const toggle = $('[data-theme-toggle]');

  const readTheme = () => {
    try { return localStorage.getItem(STORE); } catch (e) { return null; }
  };
  const saveTheme = value => { try { localStorage.setItem(STORE, value); } catch (e) {} };

  const applyTheme = value => {
    if (value === 'light') root.dataset.theme = 'light';
    else root.removeAttribute('data-theme');
    if (toggle) {
      const light = value === 'light';
      toggle.setAttribute('aria-pressed', String(light));
      toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    }
  };

  applyTheme(readTheme() === 'light' ? 'light' : 'dark');

  const flipTheme = () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    saveTheme(next);
  };

  if (toggle) toggle.addEventListener('click', flipTheme);

  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = (event.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.target.isContentEditable) return;
    if (event.key === 't' || event.key === 'T') flipTheme();
  });

  /* ---------------- scroll progress ---------------- */
  const progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  const bar = document.createElement('i');
  progress.appendChild(bar);
  document.body.appendChild(progress);

  let ticking = false;
  const paint = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.width = (ratio * 100).toFixed(2) + '%';
  };
  const requestPaint = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint);
  paint();

  /* ---------------- project filter ---------------- */
  const filterBar = $('[data-filter-bar]');
  if (filterBar) {
    const buttons = $$('button[data-filter]', filterBar);
    const items = $$('.work[data-cat]');
    const counter = $('[data-filter-count]', filterBar);

    const apply = value => {
      let shown = 0;
      items.forEach(item => {
        const match = value === 'all' || item.dataset.cat === value;
        item.hidden = !match;
        if (match) shown += 1;
      });
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === value)));
      if (counter) counter.textContent = shown + ' of ' + items.length;
    };

    buttons.forEach(button => {
      button.addEventListener('click', () => apply(button.dataset.filter));
    });
  }

  /* ---------------- copy to clipboard ---------------- */
  $$('[data-copy]').forEach(button => {
    const label = button.textContent;
    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      let ok = false;
      try {
        await navigator.clipboard.writeText(value);
        ok = true;
      } catch (e) {
        const field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        field.remove();
      }
      button.classList.toggle('done', ok);
      button.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy';
      window.setTimeout(() => {
        button.classList.remove('done');
        button.textContent = label;
      }, 1900);
    });
  });

  /* ---------------- reveals and counters ---------------- */
  const reveals = $$('.reveal');
  const numbers = $$('[data-count]');
  const format = value => value.toLocaleString('en-US');

  if (reduce.matches) {
    numbers.forEach(el => { el.textContent = format(Number(el.dataset.count)); });
    return;
  }

  // Hide only while this script is running, so content is never lost to a failed load.
  root.classList.add('anim');

  let queued = false;
  const inView = el => {
    const box = el.getBoundingClientRect();
    return box.top < window.innerHeight * 0.94 && box.bottom > 0;
  };
  const show = el => el.classList.add('in');
  const sweep = () => {
    queued = false;
    reveals.forEach(el => { if (!el.classList.contains('in') && inView(el)) show(el); });
    numbers.forEach(el => {
      if (el.dataset.done) return;
      if (!inView(el)) return;
      el.dataset.done = '1';
      const end = Number(el.dataset.count);
      const start = performance.now();
      const step = now => {
        const t = Math.min(1, (now - start) / 900);
        el.textContent = format(Math.round(end * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(sweep); } };

  // Stagger siblings that enter together.
  const seen = new Map();
  reveals.forEach(el => {
    const parent = el.parentElement;
    const index = seen.get(parent) || 0;
    el.style.setProperty('--d', Math.min(index, 6) * 70 + 'ms');
    seen.set(parent, index + 1);
  });

  sweep();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
})();
