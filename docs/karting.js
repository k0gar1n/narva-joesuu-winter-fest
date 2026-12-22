(() => {
  const link = document.querySelector('[data-poster-open]');
  const dialog = document.querySelector('[data-poster-dialog]');
  const poster = dialog?.querySelector('[data-poster-image]');
  if (!link || !poster || typeof dialog.showModal !== 'function') return;

  // Keep the original image URL usable when JavaScript is unavailable.
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    poster.src = poster.dataset.src;
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (
      event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom
    )) dialog.close();
  });
  dialog.addEventListener('close', () => link.focus({ preventScroll: true }));
})();
