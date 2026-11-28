/* ЛР №10. Інтеграція Swiper 11, Fancybox 5 і Typed.js (Vanilla JS). */
document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof Swiper !== 'undefined' && document.querySelector('.reviews-swiper')) {
    const swiper = new Swiper('.reviews-swiper', {
      loop: true,
      speed: reducedMotion ? 0 : 550,
      spaceBetween: 20,
      slidesPerView: 1,
      autoplay: reducedMotion ? false : {
        delay: 3500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      pagination: { el: '.reviews-pagination, .reviews-swiper .swiper-pagination', clickable: true },
      navigation: { nextEl: '.reviews-next', prevEl: '.reviews-prev' },
      breakpoints: {
        320: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      },
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: { enabled: true }
    });
    // Keep swiper referenced for easier investigation in DevTools.
    window.lapkaReviewsSwiper = swiper;
  }

  if (typeof Fancybox !== 'undefined') {
    Fancybox.bind('[data-fancybox="lapka-gallery"]', {
      Carousel: { transition: 'fade' },
      Images: { Panzoom: { maxScale: 3 } }
    });
  }

  const typedTarget = document.querySelector('#typed-text');
  if (typedTarget) {
    const phrases = [
      'Любов і турбота щодня.',
      'Комфорт для собак і котів.',
      'Спокій для їхніх власників.'
    ];
    if (reducedMotion || typeof Typed === 'undefined') {
      typedTarget.textContent = phrases[0];
    } else {
      new Typed('#typed-text', {
        strings: phrases,
        typeSpeed: 48,
        backSpeed: 27,
        backDelay: 1600,
        loop: true,
        showCursor: true
      });
    }
  }
});
