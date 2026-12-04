(() => {
  const redirect = document.querySelector('a.run-redirect[href]');
  if (redirect) {
    const target = new URL(redirect.href);
    if (location.search) target.search = location.search;
    if (location.hash === '#fees' || location.hash === '#prices') target.hash = 'prices';
    if (target.href !== location.href) location.replace(target.href);
    return;
  }

  let printState;
  window.addEventListener('beforeprint', () => {
    if (printState) return;
    printState = [...document.querySelectorAll('.run-rules-panel details')].map(detail => [detail, detail.open]);
    printState.forEach(([detail]) => { detail.open = true; });
  });
  window.addEventListener('afterprint', () => {
    if (!printState) return;
    printState.forEach(([detail, open]) => { detail.open = open; });
    printState = undefined;
  });
  document.querySelectorAll('[data-run-print]').forEach(control => {
    control.addEventListener('click', event => {
      event.preventDefault();
      window.print();
    });
  });
})();
