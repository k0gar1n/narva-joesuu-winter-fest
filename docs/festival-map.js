(() => {
  const map = document.querySelector('.festival-map');
  if (!map) return;
  const viewport = map.querySelector('.map-viewport');
  const art = map.querySelector('.map-art');
  const outline = map.querySelector('.map-outline');
  const index = map.querySelector('.map-index');
  const tools = map.querySelector('.map-zoom');
  const mapLink = map.querySelector('.map-open');
  const points = [...art.querySelectorAll('button')];
  const buttons = [...map.querySelectorAll('[data-zone]')];
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)');
  const standalone = !map.classList.contains('map-home');
  const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
  const maxScale = 3;
  let scale = 1, x = 0, y = 0;
  let active, trigger, pinned = false, hideTimer, hoverTimer;

  for (const element of [index, tools, art.querySelector('.map-points')]) element.hidden = false;

  function positionCard() {
    if (!active || compact.matches) return;
    const frame = viewport.getBoundingClientRect();
    const label = outline.getBoundingClientRect();
    const card = active.getBoundingClientRect();
    const center = label.left + label.width / 2 - frame.left;
    const left = center < frame.width / 2 ? label.right - frame.left + 9 : label.left - frame.left - card.width - 9;
    let top = label.top - frame.top + label.height / 2 - card.height / 2;
    if (frame.width < card.width * 2 + label.width) {
      top = label.top - frame.top < frame.height / 2 ? label.bottom - frame.top + 10 : label.top - frame.top - card.height - 10;
    }
    active.style.left = clamp(left, 8, frame.width - card.width - 8) + 'px';
    active.style.top = clamp(top, 8, frame.height - card.height - 8) + 'px';
  }

  function transform(next, left, top) {
    scale = clamp(next, 1, maxScale);
    x = clamp(left, (1 - scale) * viewport.clientWidth, 0);
    y = clamp(top, (1 - scale) * viewport.clientHeight, 0);
    art.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    viewport.classList.toggle('is-zoomed', scale > 1);
    tools.querySelector('[data-zoom="out"]').disabled = scale === 1;
    tools.querySelector('[data-zoom="in"]').disabled = scale === maxScale;
    tools.querySelector('[data-zoom="reset"]').textContent = Number(scale.toFixed(1)) + '×';
    positionCard();
  }

  function zoom(next, cx = viewport.clientWidth / 2, cy = viewport.clientHeight / 2) {
    const ratio = clamp(next, 1, maxScale) / scale;
    transform(next, cx - (cx - x) * ratio, cy - (cy - y) * ratio);
  }

  function centerCaption() {
    const cx = outline.offsetLeft + outline.offsetWidth / 2;
    const cy = outline.offsetTop + outline.offsetHeight / 2;
    transform(scale, viewport.clientWidth / 2 - cx * scale, viewport.clientHeight / 2 - cy * scale);
  }

  function mark(id) {
    for (const button of buttons) button.setAttribute('aria-expanded', String(button.dataset.zone === id));
  }

  function setZoneLink(id) {
    const hash = id ? '#zone-' + id : '';
    if (standalone) {
      history.replaceState(history.state, '', location.pathname + location.search + hash);
      for (const link of document.querySelectorAll('a[data-language]')) link.hash = hash;
    } else {
      mapLink.hash = hash;
    }
  }

  function dismiss(restore = false) {
    clearTimeout(hideTimer);
    clearTimeout(hoverTimer);
    if (!active) return;
    active.hidden = outline.hidden = true;
    active = null;
    pinned = false;
    mark(null);
    if (restore) trigger?.focus({ preventScroll: true });
    if (!standalone || location.hash.startsWith('#zone-')) setZoneLink(null);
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
    const [left, top, width, height] = card.dataset.caption.split(',').map(Number);
    Object.assign(outline.style, {
      left: left / 10.8 + '%', top: top / 13.5 + '%',
      width: width / 10.8 + '%', height: height / 13.5 + '%',
    });
    outline.hidden = false;
    card.hidden = false;
    if (lock) {
      setZoneLink(id);
      if (scale > 1) centerCaption();
      if (compact.matches) {
        if (index.contains(button)) viewport.scrollIntoView({ block: 'center', behavior: 'instant' });
        const overlap = outline.getBoundingClientRect().bottom + 14 - (innerHeight - card.offsetHeight);
        if (overlap > 0) window.scrollBy({ top: overlap, behavior: 'instant' });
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
    button.addEventListener('keydown', event => {
      if (!art.contains(button) || !event.key.startsWith('Arrow') || scale === 1) return;
      event.preventDefault();
      const dx = event.key === 'ArrowRight' ? -60 : event.key === 'ArrowLeft' ? 60 : 0;
      const dy = event.key === 'ArrowDown' ? -60 : event.key === 'ArrowUp' ? 60 : 0;
      transform(scale, x + dx, y + dy);
    });
    if (art.contains(button)) button.addEventListener('focus', () => {
      if (scale > 1 && button.matches(':focus-visible')) {
        transform(scale, viewport.clientWidth / 2 - (button.offsetLeft + button.offsetWidth / 2) * scale,
          viewport.clientHeight / 2 - (button.offsetTop + button.offsetHeight / 2) * scale);
      }
    });
  }
  for (const card of map.querySelectorAll('.map-card')) {
    card.addEventListener('pointerenter', () => {
      clearTimeout(hoverTimer);
      clearTimeout(hideTimer);
    });
    card.addEventListener('pointerleave', delayDismiss);
    card.addEventListener('focusin', () => { pinned = true; clearTimeout(hideTimer); });
    card.querySelector('.map-close').addEventListener('click', () => dismiss(true));
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) dismiss(true);
  });
  document.addEventListener('pointerdown', event => {
    if (active && !event.target.closest('.map-card, [data-zone], .map-zoom')) dismiss();
  });
  document.addEventListener('focusin', event => {
    if (active && !event.target.closest('.map-card, [data-zone], .map-zoom')) dismiss();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && active && compact.matches) dismiss();
  }).observe(map);

  tools.addEventListener('click', event => {
    const action = event.target.dataset.zoom;
    if (!action) return;
    const next = action === 'reset' ? 1 : scale + (action === 'in' ? .5 : -.5);
    zoom(next);
    if (active) centerCaption();
  });

  // One finger scrolls the page at 1×. At higher magnification it pans the artwork.
  const pointers = new Map();
  let gesture;
  function midpoint() {
    const [a, b = a] = pointers.values();
    const frame = viewport.getBoundingClientRect();
    return {
      x: (a.clientX + b.clientX) / 2 - frame.left,
      y: (a.clientY + b.clientY) / 2 - frame.top,
      distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    };
  }
  function startGesture() {
    gesture = { ...midpoint(), scale, left: x, top: y, dragging: pointers.size === 2 };
  }
  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size >= 2) return;
    pointers.set(event.pointerId, event);
    startGesture();
    if (gesture.dragging) dismiss();
  });
  viewport.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, event);
    const pos = midpoint();
    if (!gesture.dragging) {
      if (scale === 1 || Math.hypot(pos.x - gesture.x, pos.y - gesture.y) < 6) return;
      gesture.dragging = true;
      dismiss();
    }
    for (const id of pointers.keys()) {
      if (!viewport.hasPointerCapture(id)) viewport.setPointerCapture(id);
    }
    const ratio = gesture.distance ? pos.distance / gesture.distance : 1;
    const next = clamp(gesture.scale * ratio, 1, maxScale);
    const factor = next / gesture.scale;
    transform(next, pos.x - (gesture.x - gesture.left) * factor, pos.y - (gesture.y - gesture.top) * factor);
  });
  function finish(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) {
      startGesture();
      gesture.dragging = true;
    }
  }
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
  viewport.addEventListener('click', event => {
    if (gesture?.dragging && event.detail) event.stopImmediatePropagation();
  }, true);
  new ResizeObserver(() => {
    if (active && scale !== 1) centerCaption();
    else transform(scale, x, y);
  }).observe(viewport);
})();
