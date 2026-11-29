"use strict";
/**
 * ЛР №11 — стійкий калькулятор вартості проживання.
 * Чиста функція calculateStay() відокремлена від DOM для QA.
 * Усі тарифи — демонстраційні, у гривнях за добу.
 */
(() => {
  const ROOM_RATES = Object.freeze({ standard: 600, comfort: 800, premium: 1100 });
  const CARE_RATES = Object.freeze({ none: 0, walk: 150, play: 200 });
  const MAX_NIGHTS = 60;
  const MAX_TOTAL = 100_000;
  const ONE_DAY = 86400000;
  const formatUAH = amount => `${new Intl.NumberFormat('uk-UA').format(amount)} грн`;
  const fail = (message, field) => ({ok:false, message, field});

  function parseDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split('-').map(Number);
    const timestamp = Date.UTC(year, month - 1, day);
    const result = new Date(timestamp);
    if (!Number.isFinite(timestamp) || result.getUTCFullYear() !== year ||
        result.getUTCMonth() !== month - 1 || result.getUTCDate() !== day) return null;
    return timestamp;
  }
  function currentISODate() {
    const d = new Date();
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }
  function nextISODate(value) {
    const timestamp = parseDate(value);
    return timestamp === null ? '' : new Date(timestamp + ONE_DAY).toISOString().slice(0, 10);
  }
  function calculateStay(data, today = currentISODate()) {
    if (!data || typeof data !== 'object') return fail('Неможливо прочитати параметри.', 'form');
    const from = parseDate(data.arrival);
    const to = parseDate(data.departure);
    const todayTimestamp = parseDate(today);
    if (from === null) return fail('Вкажіть правильну дату заїзду.', 'arrival');
    if (to === null) return fail('Вкажіть правильну дату виїзду.', 'departure');
    if (todayTimestamp === null) return fail('Помилка поточної дати.', 'form');
    if (from < todayTimestamp) return fail('Дата заїзду не може бути в минулому.', 'arrival');
    const nights = (to - from) / ONE_DAY;
    if (!Number.isInteger(nights) || nights <= 0) return fail('Дата виїзду має бути пізнішою за дату заїзду.', 'departure');
    if (nights > MAX_NIGHTS) return fail(`Максимальна тривалість — ${MAX_NIGHTS} діб.`, 'departure');
    if (!Object.hasOwn(ROOM_RATES, data.room)) return fail('Оберіть доступний тип номера.', 'room');
    if (!Object.hasOwn(CARE_RATES, data.care)) return fail('Оберіть доступну послугу догляду.', 'walks');
    if (typeof data.photo !== 'boolean') return fail('Некоректний параметр фотозвіту.', 'photo');
    if (!['dog','cat'].includes(data.pet)) return fail('Оберіть котика або собаку.', 'pet');
    const nightlyRoom = ROOM_RATES[data.room];
    const nightlyExtras = CARE_RATES[data.care] + (data.photo ? 100 : 0);
    const total = (nightlyRoom + nightlyExtras) * nights;
    if (!Number.isFinite(total) || total < 0 || total > MAX_TOTAL) return fail('Розрахунок перевищує допустиму суму.', 'form');
    return { ok:true, nights, nightlyRoom, nightlyExtras, total, arrival:data.arrival, departure:data.departure };
  }

  // Чиста функція може перевірятися окремими автоматичними тестами Node.js.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {calculateStay, parseDate, nextISODate};
  }
  if (typeof document === 'undefined') return;
  const form = document.querySelector('#stay-form');
  if (!form) return; // відсутній DOM-елемент не руйнує інші компоненти сайту
  const requiredIDs = ['arrival','departure','room','walks','photo','calculator-error','days-result','room-result','extras-result','total-result','summary-period','calc-notice'];
  const fields = Object.fromEntries(requiredIDs.map(id => [id,document.getElementById(id)]));
  if (Object.values(fields).some(el => !el)) {
    console.warn('[LR11] Не знайдені елементи калькулятора');
    return;
  }
  const get = id => fields[id];
  const careMapping = { '0':'none', '150':'walk', '200':'play' };
  get('arrival').min = currentISODate();
  get('arrival').value = currentISODate();
  get('departure').min = nextISODate(get('arrival').value);
  get('departure').value = get('departure').min;
  const readData = () => ({
    arrival: get('arrival').value,
    departure: get('departure').value,
    room: get('room').value,
    care: careMapping[get('walks').value] ?? 'INVALID',
    photo: get('photo').checked,
    pet: form.querySelector('input[name="pet"]:checked')?.value ?? 'INVALID',
  });
  function setError(result) {
    const message = get('calculator-error');
    message.textContent = result.ok ? '' : result.message;
    message.classList.toggle('hidden', result.ok);
    for (const id of ['arrival','departure','room','walks','photo']) {
      get(id).setAttribute('aria-invalid', String(!result.ok && result.field === id));
      get(id).classList.toggle('border-red-600', !result.ok && result.field === id);
    }
  }
  function update() {
    const r = calculateStay(readData());
    setError(r);
    get('days-result').textContent = r.ok ? String(r.nights) : '—';
    get('room-result').textContent = r.ok ? formatUAH(r.nightlyRoom) : '—';
    get('extras-result').textContent = r.ok ? `${formatUAH(r.nightlyExtras)} / доба` : '—';
    get('total-result').textContent = r.ok ? formatUAH(r.total) : '—';
    get('summary-period').textContent = r.ok ? `${r.arrival} — ${r.departure}` : 'Виправте параметри розрахунку';
    get('calc-notice').textContent = r.ok ? 'Навчальний попередній розрахунок, без бронювання.' : 'Змініть некоректні значення, щоб побачити ціну.';
  }
  get('arrival').addEventListener('input', () => {
    const next = nextISODate(get('arrival').value);
    get('departure').min = next;
    // Не виправляємо некоректний ввід мовчки: користувач має побачити помилку.
    update();
  });
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', event => event.preventDefault());
  update();
})();
