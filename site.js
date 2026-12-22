(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const appear = new IntersectionObserver(entries => entries.forEach(({target, isIntersecting}) => {
      if (isIntersecting) { target.classList.add('enter'); appear.unobserve(target); }
    }), {rootMargin: '0px 0px 25px 0px', threshold: .06});
    document.querySelectorAll('.reveal').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('armed'); appear.observe(el); }
    });
    const counterObserver = new IntersectionObserver(entries => entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      counterObserver.unobserve(target);
      const end = Number(target.dataset.count);
      const start = performance.now();
      const update = time => {
        const ratio = Math.min(1, (time - start)/800);
        target.textContent = Math.round(end * (1 - (1-ratio)**3)).toLocaleString('en-US');
        if (ratio < 1 && !reduceMotion.matches) requestAnimationFrame(update);
        else target.textContent = end.toLocaleString('en-US');
      };
      requestAnimationFrame(update);
    }), {threshold: .4});
    document.querySelectorAll('[data-count]').forEach(node => counterObserver.observe(node));
  }
  const search = document.querySelector('[data-search]');
  if (search) {
    search.closest('.search-box').hidden = false;
    const cards = [...document.querySelectorAll('.skill-card')];
    const filter = () => {
      const query = search.value.toLowerCase().trim();
      let visible = 0;
      cards.forEach(card => {
        const heading = card.querySelector('h2').textContent.toLowerCase();
        const all = !query || heading.includes(query);
        const tags = [...card.querySelectorAll('li')];
        tags.forEach(tag => { tag.hidden = !all && !tag.textContent.toLowerCase().includes(query); });
        card.hidden = !tags.some(tag => !tag.hidden);
        for (const tag of tags) if (!tag.hidden) visible++;
      });
      document.querySelector('[data-status]').textContent = query ? `${visible} ${visible === 1 ? 'skill' : 'skills'} found` : 'Showing all skills';
      document.querySelector('[data-empty]').hidden = visible !== 0;
    };
    search.addEventListener('input', filter);
    filter();
  }
  const copy = document.querySelector('[data-copy]');
  if (copy && navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      const status = document.querySelector('[data-copy-status]');
      try { await navigator.clipboard.writeText(copy.dataset.copy); status.textContent = 'Email address copied.'; }
      catch { status.textContent = 'Could not copy automatically. The email address is shown above.'; }
    });
  }
})();
