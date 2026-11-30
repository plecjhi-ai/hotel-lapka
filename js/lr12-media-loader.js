/* ЛР12: завантажуємо сторонні бібліотеки лише тоді, коли потрібні їхні секції. */
(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inflight = new Map();
  const loadScript = (url) => {
    if (inflight.has(url)) return inflight.get(url);
    const task = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Не вдалося завантажити ${url}`));
      document.head.appendChild(script);
    });
    inflight.set(url, task);
    return task;
  };
  const runOnceNear = (selector, fn) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        fn();
      }
    }, { rootMargin: '450px 0px' });
    observer.observe(target);
  };
  const reportLoadError = (label, error) => {
    console.warn(`Готель Лапка: ${label} недоступний`, error);
  };
  runOnceNear('#reviews', async () => {
    try {
      await loadScript('https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js');
      if (!window.Swiper) return;
      window.lapkaReviewsSwiper = new window.Swiper('.reviews-swiper', {
        loop: true,
        speed: reducedMotion ? 0 : 550,
        spaceBetween: 20,
        slidesPerView: 1,
        autoplay: reducedMotion ? false : { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true },
        pagination: { el: '.reviews-pagination, .reviews-swiper .swiper-pagination', clickable: true },
        navigation: { nextEl: '.reviews-next', prevEl: '.reviews-prev' },
        breakpoints: { 320: {slidesPerView:1}, 768:{slidesPerView:2}, 1024:{slidesPerView:3} },
        keyboard: { enabled:true, onlyInViewport:true },
        a11y: { enabled:true }
      });
    } catch (err) { reportLoadError('Swiper', err); }
  });
  let fancyPromise;
  const initFancybox = () => fancyPromise ||= loadScript('https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js').then(() => {
    if (window.Fancybox) window.Fancybox.bind('[data-fancybox="lapka-gallery"]', {
      Carousel: { transition:'fade' }, Images: { Panzoom: { maxScale:3 } }
    });
  });
  runOnceNear('#gallery', () => { initFancybox().catch(err => reportLoadError('Fancybox', err)); });
  // Якщо користувач натисне на галерею раніше, ніж встиг завантажитись Fancybox,
  // завантажуємо бібліотеку перед відкриттям зображення.
  document.addEventListener('click', async (event) => {
    const link = event.target.closest('a[data-fancybox="lapka-gallery"]');
    if (!link || window.Fancybox) return;
    event.preventDefault();
    try {
      await initFancybox();
      if (window.Fancybox) {
        const links = [...document.querySelectorAll('a[data-fancybox="lapka-gallery"]')];
        const items = links.map(item => ({src:item.href, type:'image', caption:item.dataset.caption || ''}));
        window.Fancybox.show(items, { startIndex:links.indexOf(link) });
      }
    } catch (err) { reportLoadError('Fancybox', err); window.open(link.href, '_blank', 'noopener'); }
  }, true);
  const target = document.getElementById('typed-text');
  if (target) {
    const phrases=['Любов і турбота щодня.', 'Комфорт для собак і котів.', 'Спокій для їхніх власників.'];
    target.textContent=phrases[0];
    if (!reducedMotion) {
      const bootTyped = async () => {
        try {
          await loadScript('https://cdn.jsdelivr.net/npm/typed.js@2.1.0/dist/typed.umd.js');
          if (window.Typed) new window.Typed('#typed-text', {
            strings:phrases, typeSpeed:48, backSpeed:27, backDelay:1600, loop:true, showCursor:true
          });
        } catch (err) { reportLoadError('Typed.js', err); }
      };
      window.addEventListener('load', () => {
        if ('requestIdleCallback' in window) requestIdleCallback(bootTyped, { timeout:2000 });
        else setTimeout(bootTyped, 500);
      }, { once:true });
    }
  }
})();
