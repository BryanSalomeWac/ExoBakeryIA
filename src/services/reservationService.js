import { randomUUID } from 'node:crypto';
import { database } from '../database/database.js';

export function createReservation(data) {
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  const insertReservation = database.prepare(`
    INSERT INTO reservations (
      id, first_name, last_name, phone, email, pickup_date, pickup_time, comment, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'À préparer', ?)
  `);
  const insertItem = database.prepare(`
    INSERT INTO reservation_items (reservation_id, product_id, quantity)
    VALUES (?, ?, ?)
  `);
  const transaction = database.transaction(() => {
    insertReservation.run(id, data.customer.firstName, data.customer.lastName, data.customer.phone,
      data.customer.email ?? null, data.pickupDate, data.pickupTime, data.comment, createdAt);
    for (const item of data.items) insertItem.run(id, item.productId, item.quantity);
  });
  transaction();
  return getReservationById(id);
}

export function getReservationById(id) {
  const row = database.prepare(`
    SELECT id, first_name, last_name, phone, email, pickup_date, pickup_time, comment, status, created_at
    FROM reservations WHERE id = ?
  `).get(id);
  if (!row) return null;
  const items = database.prepare(`
    SELECT product_id, quantity FROM reservation_items
    WHERE reservation_id = ?
    ORDER BY CASE product_id WHEN 'pain-au-chocolat' THEN 1 WHEN 'croissant' THEN 2 ELSE 3 END
  `).all(id);
  return {
    id: row.id,
    items: items.map((item) => ({ productId: item.product_id, quantity: item.quantity })),
    customer: {
      firstName: row.first_name,
      lastName: row.last_name,
      phone: row.phone,
      ...(row.email ? { email: row.email } : {})
    },
    pickupDate: row.pickup_date,
    pickupTime: row.pickup_time,
    comment: row.comment ?? '',
    status: row.status,
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
    createdAt: row.created_at
  };
}

export function listWeeklyReservations(weekStart, weekEnd) {
  const rows = database.prepare(`
    SELECT id, first_name, last_name, pickup_date, pickup_time, status
    FROM reservations
    WHERE pickup_date >= ? AND (? = '1' OR pickup_date <= ?)
    ORDER BY pickup_date, pickup_time
  `).all(weekStart, weekEnd.startsWith('+') ? '1' : '0', weekEnd);
  return rows.map((row) => ({
    id: row.id,
    pickupDate: row.pickup_date,
    pickupTime: row.pickup_time,
    status: row.status,
    customer: { firstName: row.first_name, lastName: row.last_name },
    items: database.prepare(`
      SELECT product_id, quantity FROM reservation_items
      WHERE reservation_id = ?
      ORDER BY CASE product_id WHEN 'pain-au-chocolat' THEN 1 WHEN 'croissant' THEN 2 ELSE 3 END
    `).all(row.id).map((item) => ({ productId: item.product_id, quantity: item.quantity }))
  }));
}

export const allowedStatuses = ['À préparer', 'En préparation', 'Prête', 'Retirée', 'Annulée'];

export function updateReservationStatus(id, status) {
  if (!allowedStatuses.includes(status)) return { error: 'invalid-status' };
  if (!getReservationById(id)) return { error: 'not-found' };
  database.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(status, id);
  return { reservation: getReservationById(id) };
}
