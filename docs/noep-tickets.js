(() => {
  const section = document.querySelector('.noep-tickets');
  if (!section) return;

  const rail = section.querySelector('.noep-tickets__rail');
  const controls = section.querySelector('.noep-tickets__controls');
  const previous = section.querySelector('[data-ticket-prev]');
  const next = section.querySelector('[data-ticket-next]');
  const cards = [...section.querySelectorAll('.noep-ticket')];
  if (!rail || !controls || !previous || !next || cards.length < 2) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const edgeTolerance = 2;
  const scrollLimit = () => rail.scrollWidth - rail.clientWidth;

  function updateControls() {
    const limit = scrollLimit();
    controls.hidden = limit <= edgeTolerance;
    previous.setAttribute('aria-disabled', rail.scrollLeft < edgeTolerance);
    next.setAttribute('aria-disabled', rail.scrollLeft > limit - edgeTolerance);
  }

  function move(direction) {
    const limit = scrollLimit();
    const current = rail.scrollLeft;
    const start = cards[0].offsetLeft;
    const stops = cards.map(card => Math.min(card.offsetLeft - start, limit));
    const target = direction > 0
      ? stops.find(stop => stop > current + edgeTolerance)
      : stops.reverse().find(stop => stop < current - edgeTolerance);

    if (target === undefined) return;
    rail.scrollTo({
      left: target,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }

  section.classList.add('noep-tickets--enhanced');
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls);
  updateControls();
})();
