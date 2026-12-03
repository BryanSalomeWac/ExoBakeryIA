import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { getWeekInfo } from '../src/services/calendarDates.js';

process.env.DATABASE_PATH = ':memory:';
const { default: app } = await import('../src/app.js');
const { database } = await import('../src/database/database.js');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(() => {
  database.exec('DELETE FROM reservation_items; DELETE FROM reservations;');
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

function validPayload() {
  return {
    items: [
      { productId: 'pain-au-chocolat', quantity: 10 },
      { productId: 'croissant', quantity: 10 }
    ],
    customer: {
      firstName: 'Jean',
      lastName: 'Dupont',
      phone: '06 12 34 56 78',
      email: 'jean.dupont@email.fr'
    },
    pickupDate: dateOffset(1),
    pickupTime: '08:30',
    comment: 'Pour mon pot d’arrivée'
  };
}

async function postReservation(payload) {
  return fetch(`${baseUrl}/api/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

test('creates a reservation for 10 pains au chocolat and 10 croissants', async () => {
  const response = await postReservation(validPayload());
  const reservation = await response.json();

  assert.equal(response.status, 201);
  assert.ok(reservation.id);
  assert.equal(reservation.totalItems, 20);
  assert.equal(reservation.items.length, 2);
});

test('rejects a product quantity of zero', async () => {
  const payload = validPayload();
  payload.items[0].quantity = 0;

  const response = await postReservation(payload);
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.ok(result.errors.some((error) => error.includes('supérieur à zéro')));
});

test('rejects a missing required customer field', async () => {
  const payload = validPayload();
  delete payload.customer.firstName;

  const response = await postReservation(payload);
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.ok(result.errors.some((error) => error.includes('firstName')));
});

test('rejects a pickup date in the past', async () => {
  const payload = validPayload();
  payload.pickupDate = dateOffset(-1);

  const response = await postReservation(payload);
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.ok(result.errors.some((error) => error.includes('passé')));
});

test('rejects unexpected fields and string quantities', async () => {
  const payload = validPayload();
  payload.items[0].quantity = '10';
  payload.extra = true;

  const response = await postReservation(payload);
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.ok(result.errors.some((error) => error.includes('entier supérieur à zéro')));
  assert.ok(result.errors.some((error) => error.includes('inattendu')));
});

test('lists the current week with separate, sorted minimal pickup details', async () => {
  const first = validPayload();
  first.pickupDate = dateOffset(0);
  first.pickupTime = '10:00';
  first.customer.firstName = 'CalendrierAlice';
  const second = structuredClone(first);
  second.customer.firstName = 'CalendrierBob';
  const earlier = structuredClone(first);
  earlier.customer.firstName = 'CalendrierClaire';
  earlier.pickupTime = '07:00';
  for (const payload of [first, second, earlier]) {
    assert.equal((await postReservation(payload)).status, 201);
  }

  const response = await fetch(`${baseUrl}/api/reservations`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const result = await response.json();
  const week = getWeekInfo();
  assert.equal(result.weekStart, week.weekStart);
  assert.equal(result.weekEnd, week.weekEnd);
  const entries = result.reservations.filter((entry) => entry.customer.firstName.startsWith('Calendrier'));
  assert.deepEqual(entries.map((entry) => entry.customer.firstName), ['CalendrierClaire', 'CalendrierAlice', 'CalendrierBob']);
  assert.deepEqual(entries[1], {
    id: entries[1].id,
    pickupDate: first.pickupDate,
    pickupTime: first.pickupTime,
    status: 'À préparer',
    customer: { firstName: 'CalendrierAlice', lastName: first.customer.lastName },
    items: first.items
  });
  assert.ok(result.reservations.every((entry) => entry.pickupDate >= result.weekStart && entry.pickupDate <= result.weekEnd));
});

test('rejects invalid weekly query parameters and returns an empty distant week', async () => {
  for (const query of ['weekStart=2026-02-30', 'weekStart=2026-12-08', 'weekStart=hello', 'unknown=1', 'weekStart=x&weekStart=y']) {
    const response = await fetch(`${baseUrl}/api/reservations?${query}`);
    assert.equal(response.status, 400, query);
    assert.ok(Array.isArray((await response.json()).errors));
  }
  const response = await fetch(`${baseUrl}/api/reservations?weekStart=9999-12-27`);
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.weekEnd, '+010000-01-02');
  assert.deepEqual(result.reservations, []);
});

test('lists a future week and rejects a past week with the current week reference', async () => {
  const future = validPayload();
  future.pickupDate = dateOffset(15);
  future.customer.firstName = 'CalendrierFutur';
  assert.equal((await postReservation(future)).status, 201);
  const futureStart = getWeekInfo(new Date(`${future.pickupDate}T12:00:00`)).weekStart;
  const result = await (await fetch(`${baseUrl}/api/reservations?weekStart=${futureStart}`)).json();
  assert.ok(result.reservations.some((entry) => entry.customer.firstName === 'CalendrierFutur'));
  assert.ok(result.reservations.every((entry) => entry.pickupDate >= result.weekStart && entry.pickupDate <= result.weekEnd));

  const previous = getWeekInfo(new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)).weekStart;
  const past = await fetch(`${baseUrl}/api/reservations?weekStart=${previous}`);
  assert.equal(past.status, 400);
  assert.equal((await past.json()).currentWeekStart, getWeekInfo().currentWeekStart);
});

test('includes year 9999 reservations when the week ends in year 10000', async () => {
  const payload = validPayload();
  payload.pickupDate = '9999-12-31';
  payload.customer.firstName = 'DerniereAnnee';
  assert.equal((await postReservation(payload)).status, 201);
  const response = await fetch(`${baseUrl}/api/reservations?weekStart=9999-12-27`);
  const result = await response.json();
  assert.ok(result.reservations.some((entry) => entry.customer.firstName === 'DerniereAnnee'));
});

test('places every reservation in the correct week across its inclusive boundaries', async () => {
  const weekStart = getWeekInfo(new Date(`${dateOffset(30)}T12:00:00`)).weekStart;
  const addDays = (date, offset) => {
    const result = new Date(`${date}T12:00:00Z`);
    result.setUTCDate(result.getUTCDate() + offset);
    return result.toISOString().slice(0, 10);
  };
  const dates = [addDays(weekStart, -1), weekStart, addDays(weekStart, 6), addDays(weekStart, 7)];
  for (const [index, pickupDate] of dates.entries()) {
    const payload = validPayload();
    payload.pickupDate = pickupDate;
    payload.customer.firstName = `Frontiere${index}`;
    assert.equal((await postReservation(payload)).status, 201);
  }

  const response = await fetch(`${baseUrl}/api/reservations?weekStart=${weekStart}`);
  const result = await response.json();
  const entries = result.reservations.filter((entry) => entry.customer.firstName.startsWith('Frontiere'));
  assert.deepEqual(entries.map((entry) => entry.customer.firstName), ['Frontiere1', 'Frontiere2']);
  assert.deepEqual(entries.map((entry) => entry.pickupDate), [dates[1], dates[2]]);
  assert.ok(entries.every((entry) => entry.items[0].quantity === 10 && entry.items[1].quantity === 10));
});
