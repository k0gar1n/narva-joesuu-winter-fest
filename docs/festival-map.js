(() => {
  const map = document.querySelector('.festival-map');
  if (!map) return;
  const viewport = map.querySelector('.map-viewport');
  const art = map.querySelector('.map-art');
  const index = map.querySelector('.map-index');
  const points = [...art.querySelectorAll('button')];
  const buttons = [...map.querySelectorAll('[data-zone]')];
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)');
  const standalone = !map.classList.contains('map-home');
  const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
  let active, trigger, pinned = false, hideTimer, hoverTimer;

  index.hidden = art.querySelector('.map-points').hidden = false;

  function positionCard() {
    if (!active || compact.matches || pinned) return;
    const frame = viewport.getBoundingClientRect();
    const zone = art.querySelector('[aria-expanded="true"]').getBoundingClientRect();
    const card = active.getBoundingClientRect();
    const center = zone.left + zone.width / 2 - frame.left;
    const left = center < frame.width / 2 ? zone.right - frame.left + 9 : zone.left - frame.left - card.width - 9;
    let top = zone.top - frame.top + (zone.height - card.height) / 2;
    if (left < 0 || left + card.width > frame.width) {
      top = zone.top - frame.top < frame.height / 2 ? zone.bottom - frame.top + 10 : zone.top - frame.top - card.height - 10;
    }
    active.style.left = clamp(left, 8, frame.width - card.width - 8) + 'px';
    active.style.top = clamp(top, 8, frame.height - card.height - 8) + 'px';
  }

  function mark(id) {
    for (const button of buttons) button.setAttribute('aria-expanded', String(button.dataset.zone === id));
  }

  function setZoneLink(id) {
    const hash = id ? '#zone-' + id : '';
    history.replaceState(history.state, '', location.pathname + location.search + hash);
    for (const link of document.querySelectorAll('a[data-language]')) link.hash = hash;
  }

  function dismiss(restore = false) {
    clearTimeout(hideTimer);
    clearTimeout(hoverTimer);
    if (!active) return;
    active.hidden = true;
    map.classList.remove('is-pinned');
    active = null;
    pinned = false;
    mark(null);
    if (restore) trigger?.focus({ preventScroll: true });
    if (standalone && location.hash.startsWith('#zone-')) setZoneLink(null);
  }

  function show(button, lock) {
    clearTimeout(hideTimer);
    clearTimeout(hoverTimer);
    const id = button.dataset.zone;
    const card = document.getElementById('map-card-' + id);
    if (active && active !== card) active.hidden = true;
    active = card;
    pinned = lock;
    trigger = button;
    mark(id);
    map.classList.toggle('is-pinned', lock);
    card.hidden = false;
    if (lock) {
      if (standalone) setZoneLink(id);
      const zone = points.find(point => point.dataset.zone === id);
      if (compact.matches) {
        if (index.contains(button)) viewport.scrollIntoView({ block: 'center', behavior: 'instant' });
        const overlap = zone.getBoundingClientRect().bottom + 14 - (innerHeight - card.offsetHeight);
        if (overlap > 0) window.scrollBy({ top: overlap, behavior: 'instant' });
      } else if (card.getBoundingClientRect().top < 90 || card.getBoundingClientRect().bottom > innerHeight) {
        card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
      if (compact.matches || button.matches(':focus-visible')) {
        (card.querySelector('a') || card.querySelector('button')).focus({ preventScroll: true });
      }
    }
    positionCard();
  }

  function fromHash() {
    const target = points.find(point => location.hash === '#zone-' + point.dataset.zone);
    if (target) show(target, true);
    else dismiss();
  }
  if (standalone) {
    addEventListener('hashchange', fromHash);
    fromHash();
  }

  function delayDismiss(event) {
    clearTimeout(hoverTimer);
    clearTimeout(hideTimer);
    if (event.pointerType === 'mouse' && active && !pinned) {
      hideTimer = setTimeout(() => { if (!pinned) dismiss(); }, 320);
    }
  }
  for (const button of buttons) {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || compact.matches || pinned || event.buttons) return;
      clearTimeout(hideTimer);
      clearTimeout(hoverTimer);
      if (active) hoverTimer = setTimeout(() => show(button, false), 90);
      else show(button, false);
    });
    button.addEventListener('pointerleave', delayDismiss);
    button.addEventListener('click', () => show(button, true));
  }
  for (const card of map.querySelectorAll('.map-card')) {
    card.addEventListener('pointerenter', () => {
      clearTimeout(hoverTimer);
      clearTimeout(hideTimer);
    });
    card.addEventListener('pointerleave', delayDismiss);
    card.addEventListener('focusin', () => {
      clearTimeout(hideTimer);
      clearTimeout(hoverTimer);
      pinned = true;
    });
    card.querySelector('.map-close').addEventListener('click', () => dismiss(true));
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) dismiss(true);
  });
  document.addEventListener('pointerdown', event => {
    if (active && !event.target.closest('.map-card, [data-zone]')) dismiss();
  });
  document.addEventListener('focusin', event => {
    if (active && !event.target.closest('.map-card, [data-zone]')) dismiss();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && active && compact.matches) dismiss();
  }).observe(map);

  new ResizeObserver(positionCard).observe(viewport);
})();
