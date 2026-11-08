(() => {
  'use strict';

  const track = document.querySelector('.retro-track');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      track.classList.add('retro-moving');
      observer.disconnect();
    }, {threshold: .5});
    observer.observe(track);
  }
})();
