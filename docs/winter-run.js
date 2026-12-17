(() => {
  const redirect = document.querySelector('a.run-redirect[href]');
  if (redirect) {
    const target = new URL(redirect.href);
    if (location.search) target.search = location.search;
    if (location.hash === '#fees' || location.hash === '#prices') target.hash = 'prices';
    if (target.href !== location.href) location.replace(target.href);
    return;
  }

  const priceTier = document.querySelector('[data-run-price-deadline]');
  if (priceTier) {
    const daysLeft = Math.ceil((Date.parse(priceTier.dataset.runPriceDeadline) - Date.now()) / 86400000);
    if (daysLeft <= 0) {
      priceTier.classList.add('is-sold');
    } else if (daysLeft <= 7) {
      const language = document.documentElement.lang;
      const priceIncrease = {
        ru: 'Цена вырастет',
        et: 'Hind tõuseb',
        en: 'Price goes up'
      }[language];
      const timeLeft = new Intl.RelativeTimeFormat(language).format(daysLeft, 'day');
      const notice = document.createElement('small');
      notice.textContent = `${priceIncrease} ${timeLeft}`;
      priceTier.querySelector('th').append(notice);
    }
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
