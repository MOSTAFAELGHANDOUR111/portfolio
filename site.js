(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  const numbers = Array.from(document.querySelectorAll('[data-count]'));
  const format = value => value.toLocaleString('en-US');

  if (reduce.matches) {
    numbers.forEach(el => { el.textContent = format(Number(el.dataset.count)); });
    return;
  }

  // Hide only when this script is running, so content is never lost to a failed load.
  document.documentElement.classList.add('anim');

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
  window.addEventListener('scroll', queue, {passive: true});
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
})();
