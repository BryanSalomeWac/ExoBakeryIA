import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';

class Element {
  constructor(tagName = '') {
    this.tagName = tagName;
    this.children = [];
    this.listeners = {};
    this.classList = { add() {}, remove() {} };
    this.attributes = {};
    this.textContent = '';
    this.disabled = false;
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(type, handler) { this.listeners[type] = handler; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  scrollIntoView() { this.scrolledIntoView = true; }
  click() { if (!this.disabled) this.listeners.click?.(); }
}

function response(data, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => data };
}

function week(start, current = '2026-12-07') {
  return {
    weekStart: start,
    weekEnd: start === '2026-12-07' ? '2026-12-13' : '2026-12-20',
    currentWeekStart: current,
    serverTime: '2026-12-07T08:00:00.000Z',
    nextWeekChangeAt: '2026-12-13T23:00:00.000Z',
    reservations: []
  };
}

function setup(mobile = false) {
  const elements = Object.fromEntries(['calendar-days', 'calendar-week', 'calendar-status', 'previous-week', 'next-week', 'retry-week', 'weekly-reservations', 'weekly-items', 'reservation-detail', 'employee-login', 'employee-connected', 'employee-name', 'employee-login-status', 'employee-logout']
    .map((id) => [id, new Element()]));
  const listeners = {};
  const requests = [];
  const timers = new Map();
  let timerId = 0;
  const document = {
    visibilityState: 'visible',
    querySelector: (selector) => elements[selector.slice(1)],
    createElement: (tagName) => new Element(tagName),
    addEventListener: (type, handler) => { listeners[type] = handler; }
  };
  const fetch = (url) => {
    if (url === '/api/auth/me') {
      return Promise.resolve(response({ errors: ['Authentification requise.'] }, 401));
    }
    return new Promise((resolve) => requests.push({ url, resolve }));
  };
  runInNewContext(readFileSync(new URL('../public/calendar.js', import.meta.url), 'utf8'), {
    document, fetch, Date, Intl, console, window: { matchMedia: () => ({ matches: mobile }) },
    setTimeout: (callback) => { timers.set(++timerId, callback); return timerId; },
    clearTimeout: (id) => timers.delete(id)
  });
  return { elements, requests, timers, listeners, document };
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

test('navigates future weeks and cannot navigate before the current week', async () => {
  const app = setup();
  app.requests[0].resolve(response(week('2026-12-07')));
  await flush();
  assert.equal(app.elements['previous-week'].disabled, true);
  app.elements['next-week'].click();
  assert.match(app.requests[1].url, /weekStart=2026-12-14/);
  app.requests[1].resolve(response(week('2026-12-14')));
  await flush();
  assert.equal(app.elements['previous-week'].disabled, false);
  app.elements['previous-week'].click();
  assert.match(app.requests[2].url, /weekStart=2026-12-07/);
});

test('resynchronizes at the week boundary and on visibility, recovering a past week', async () => {
  const app = setup();
  app.requests[0].resolve(response(week('2026-12-07')));
  await flush();
  assert.equal(app.timers.size, 1);
  [...app.timers.values()][0]();
  assert.match(app.requests[1].url, /weekStart=2026-12-07/);
  app.requests[1].resolve(response({ errors: ['Semaine passée'], currentWeekStart: '2026-12-14' }, 400));
  await flush();
  assert.equal(app.requests[2].url, '/api/reservations');
  app.requests[2].resolve(response(week('2026-12-14', '2026-12-14')));
  await flush();
  app.listeners.visibilitychange();
  assert.match(app.requests[3].url, /weekStart=2026-12-14/);
});

test('ignores a stale response after rapid navigation', async () => {
  const app = setup();
  app.requests[0].resolve(response(week('2026-12-07')));
  await flush();
  app.elements['next-week'].click();
  app.elements['previous-week'].click();
  app.requests[2].resolve(response(week('2026-12-07')));
  await flush();
  app.requests[1].resolve(response(week('2026-12-14')));
  await flush();
  assert.match(app.elements['calendar-week'].attributes['aria-label'], /7 décembre 2026/);
  assert.equal(app.elements['previous-week'].disabled, true);
});

test('shows same-hour reservations separately and opens only the selected details', async () => {
  const app = setup(true);
  const data = week('2026-12-07');
  data.reservations = [
    { pickupDate: '2026-12-07', pickupTime: '08:30', customer: { firstName: 'Alice', lastName: 'Martin' }, items: [{ productId: 'croissant', quantity: 2 }] },
    { pickupDate: '2026-12-07', pickupTime: '08:30', customer: { firstName: 'Bob', lastName: 'Bernard' }, items: [{ productId: 'pain-au-chocolat', quantity: 3 }] }
  ];
  app.requests[0].resolve(response(data));
  await flush();
  const walk = (element) => [element, ...element.children.flatMap(walk)];
  const cards = walk(app.elements['calendar-days']).filter((element) => element.className === 'calendar-reservation');
  assert.equal(cards.length, 2);
  assert.equal(app.elements['weekly-reservations'].textContent, '2');
  assert.equal(app.elements['weekly-items'].textContent, '5');
  cards[1].click();
  assert.equal(app.elements['reservation-detail'].scrolledIntoView, true);
  assert.ok(walk(app.elements['reservation-detail']).some((element) => element.textContent === 'Bob Bernard'));
  assert.ok(walk(app.elements['reservation-detail']).some((element) => element.textContent === 'Pain au chocolat : 3'));
  assert.equal(cards[1].attributes['aria-pressed'], 'true');
  cards[0].click();
  assert.equal(cards[1].attributes['aria-pressed'], 'false');
  assert.ok(walk(app.elements['reservation-detail']).some((element) => element.textContent === 'Alice Martin'));
  app.elements['next-week'].click();
  assert.ok(!walk(app.elements['reservation-detail']).some((element) => element.textContent === 'Alice Martin'));
});
