# ЛР №12 — оптимізована версія «Готель Лапка»

## Зроблено
- Замінено runtime Tailwind CDN на **готовий `css/tailwind-built.css`** (не потребує npm для запуску).
- Некритичні стилі Google Fonts, Font Awesome, Swiper, Fancybox завантажуються неблокувально.
- Swiper та Fancybox JS завантажуються при наближенні відповідних секцій до екрана; Typed.js — після початкового завантаження сторінки.
- Додано SVG favicon, `fetchpriority=high` до hero зображення.
- Збережено функції ЛР №9–11, включно з калькулятором та валідацією форми.

## Установлення
1. Зробіть резервну копію робочої папки та/або окрему гілку `git switch -c performance-audit`.
2. Скопіюйте **вміст** цієї папки в уже існуючий проєкт VS Code; **не видаляйте `.git`**.
3. Відкрийте `index.html` через Live Server. Наявності npm не потрібно.
4. Перевірте на широкому та вузькому екранах hero, меню, калькулятор, форму, Swiper, Fancybox, Typed.
5. Після перевірки: `git add .`, `git commit -m "perf: optimize static assets and lazy-load media plugins"`, `git push origin main` (спершу злийте гілку в `main`, якщо працювали в `performance-audit`).
6. У Vercel → Deployments перевірте статус Ready. Повторіть Lighthouse **Mobile / Navigation**, порівняйте з 77 / 91 / 96 / 100.

## Важливі зауваження
- CSS уже згенерований локально, це готовий файл. Він зібраний Tailwind **v4**, тому зовнішній вигляд деяких елементів може трохи відрізнятися від runtime Tailwind v3.
- Залежності Swiper/Fancybox/Typed та Font Awesome/Google Fonts усе ще використовують CDN (але не блокують початкове відображення). Для повністю офлайн-роботи потрібне їх локальне розміщення.
- Повторний Lighthouse-аудит у браузері та на Vercel ще не проведено — **90+ балів не гарантовано**.
- `js/lr10-plugins.js` залишено як документ попередньої лабораторної, але в `index.html` тепер підключається `js/lr12-media-loader.js` замість нього.
