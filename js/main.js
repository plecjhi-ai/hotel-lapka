"use strict";
// Progressive enhancement: no JS is required to read or navigate the page.
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-nav');
menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Відкрити меню' : 'Закрити меню');
  mobileMenu.hidden = expanded;
});
mobileMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mobileMenu.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Відкрити меню');
}));
// LAB 11: defensive booking calculator is isolated in js/widget.js.

// LAB 9: contact form validation and demonstration modal live in js/validation.js.

// LAB 7: third-party dynamic weather widget; network failure is handled gracefully.
const weatherTemp = document.querySelector('#weather-temp');
const weatherInfo = document.querySelector('#weather-info');
async function refreshWeather() {
  if (!weatherTemp || !weatherInfo) return;
  weatherTemp.textContent = 'Завантаження…';
  weatherInfo.textContent = 'Отримання даних Open-Meteo';
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=49.8419&longitude=24.0315&current=temperature_2m,wind_speed_10m&timezone=Europe%2FKyiv';
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (typeof data.current?.temperature_2m !== 'number') throw new Error('No weather data');
    weatherTemp.textContent = Math.round(data.current.temperature_2m) + ' °C';
    weatherInfo.textContent = 'Вітер: ' + Math.round(data.current.wind_speed_10m) + ' км/год · Дані на ' + data.current.time.replace('T',' ');
  } catch(error) {
    weatherTemp.textContent = 'Немає даних';
    weatherInfo.textContent = 'Не вдалося завантажити погоду. Перевірте інтернет і спробуйте знову.';
  }
}
document.querySelector('#weather-refresh')?.addEventListener('click', refreshWeather);
refreshWeather();
