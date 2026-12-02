import { randomUUID } from 'node:crypto';

const reservations = [];

export function createReservation(data) {
  const reservation = {
    id: randomUUID(),
    ...data,
    totalItems: data.items.reduce((total, item) => total + item.quantity, 0),
    createdAt: new Date().toISOString()
  };

  reservations.push(reservation);
  return reservation;
}

export function listWeeklyReservations(weekStart, weekEnd) {
  return reservations
    .filter((reservation) => reservation.pickupDate >= weekStart
      && (weekEnd.startsWith('+') || reservation.pickupDate <= weekEnd))
    .sort((a, b) => a.pickupDate.localeCompare(b.pickupDate) || a.pickupTime.localeCompare(b.pickupTime))
    .map((reservation) => ({
      pickupDate: reservation.pickupDate,
      pickupTime: reservation.pickupTime,
      customer: {
        firstName: reservation.customer.firstName,
        lastName: reservation.customer.lastName
      },
      items: reservation.items.map(({ productId, quantity }) => ({ productId, quantity }))
    }));
}
