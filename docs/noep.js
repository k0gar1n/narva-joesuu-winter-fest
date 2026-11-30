(() => {
  const hero = document.querySelector('.noep-hero');
  const trigger = document.querySelector('[data-noep-video]');
  const dialog = document.querySelector('.noep-video');

  if (trigger && dialog && typeof dialog.showModal === 'function') {
    const frame = dialog.querySelector('.noep-video__frame');
    const close = dialog.querySelector('.noep-video__close');
    let restoreOverflow = '';

    trigger.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) return;
      event.preventDefault();
      const video = document.createElement('iframe');
      video.src = trigger.dataset.noepVideo;
      video.title = dialog.querySelector('h2').textContent;
      video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      video.allowFullscreen = true;
      video.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.replaceChildren(video);
      restoreOverflow = document.body.style.overflow;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      close.focus();
    });

    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    });

    dialog.addEventListener('close', () => {
      frame.replaceChildren();
      document.body.style.overflow = restoreOverflow;
      trigger.focus({ preventScroll: true });
    });
  }

  if (!hero) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let scrollFrame = 0;

  function updateScroll() {
    scrollFrame = 0;
    const { top, height } = hero.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -top / height));
    hero.style.setProperty('--noep-scroll', `${progress * 38}px`);
    hero.style.setProperty('--noep-zoom', 1.055 + progress * .11);
  }

  window.addEventListener('scroll', () => {
    if (!motion.matches && !scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }, { passive: true });

  hero.addEventListener('pointermove', (event) => {
    if (motion.matches || !finePointer.matches) return;
    const { left, top, width, height } = hero.getBoundingClientRect();
    hero.style.setProperty('--noep-x', `${((event.clientX - left) / width - .5) * 22}px`);
    hero.style.setProperty('--noep-y', `${((event.clientY - top) / height - .5) * 16}px`);
  });

  hero.addEventListener('pointerleave', () => {
    hero.style.removeProperty('--noep-x');
    hero.style.removeProperty('--noep-y');
  });
})();
