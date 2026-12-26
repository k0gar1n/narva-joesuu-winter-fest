const copyButton = document.querySelector('.stay-code button');
const promoCode = document.querySelector('.stay-code strong');
const originalLabel = copyButton.textContent;
let resetLabel;

copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(promoCode.textContent);
    copyButton.textContent = copyButton.dataset.copied;
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(promoCode);
    copyButton.textContent = copyButton.dataset.selected;
  }
  clearTimeout(resetLabel);
  resetLabel = setTimeout(() => { copyButton.textContent = originalLabel; }, 4000);
});
