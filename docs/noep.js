(() => {
  const player = document.querySelector('.noep-listen__embed[data-src]');
  if (player) {
    const loadPlayer = () => { player.src = player.dataset.src; };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        loadPlayer();
        observer.disconnect();
      }, { rootMargin: '100px' });
      observer.observe(player);
    } else loadPlayer();
  }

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
})();
