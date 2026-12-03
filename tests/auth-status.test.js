import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

process.env.DATABASE_PATH = ':memory:';
process.env.EMPLOYEE_USERNAME = 'atelier';
process.env.EMPLOYEE_PASSWORD = 'secret-test';

const { default: app } = await import('../src/app.js');
const { database } = await import('../src/database/database.js');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  database.exec('DELETE FROM reservation_items; DELETE FROM reservations;');
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

async function login() {
  return fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'atelier', password: 'secret-test' })
  });
}

async function createReservation() {
  const future = new Date();
  future.setDate(future.getDate() + 1);
  const pickupDate = future.toISOString().slice(0, 10);
  const response = await fetch(`${baseUrl}/api/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: [{ productId: 'croissant', quantity: 2 }],
      customer: { firstName: 'Alice', lastName: 'Martin', phone: '06 12 34 56 78' },
      pickupDate,
      pickupTime: '08:30',
      comment: ''
    })
  });
  return { response, reservation: await response.json() };
}

test('employee login succeeds and logout invalidates the session', async () => {
  const loginResponse = await login();
  assert.equal(loginResponse.status, 200);
  const cookie = loginResponse.headers.get('set-cookie').split(';')[0];
  assert.equal((await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } })).status, 200);
  assert.equal((await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST', headers: { Cookie: cookie }
  })).status, 204);
  assert.equal((await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } })).status, 401);
});

test('invalid login and unauthenticated status changes are rejected', async () => {
  const invalid = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'atelier', password: 'wrong' })
  });
  assert.equal(invalid.status, 401);
  const { reservation } = await createReservation();
  const update = await fetch(`${baseUrl}/api/reservations/${reservation.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Prête' })
  });
  assert.equal(update.status, 401);
});

test('authenticated employee changes status and invalid statuses are rejected', async () => {
  const loginResponse = await login();
  const cookie = loginResponse.headers.get('set-cookie').split(';')[0];
  const { reservation } = await createReservation();
  const update = await fetch(`${baseUrl}/api/reservations/${reservation.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ status: 'Prête' })
  });
  assert.equal(update.status, 200);
  assert.equal((await update.json()).status, 'Prête');

  const invalid = await fetch(`${baseUrl}/api/reservations/${reservation.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ status: 'Livre' })
  });
  assert.equal(invalid.status, 400);
});

test('unknown reservation status update returns 404', async () => {
  const loginResponse = await login();
  const cookie = loginResponse.headers.get('set-cookie').split(';')[0];
  const update = await fetch(`${baseUrl}/api/reservations/inconnue/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ status: 'Retirée' })
  });
  assert.equal(update.status, 404);
});
