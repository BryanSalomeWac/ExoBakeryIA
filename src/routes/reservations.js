import { Router } from 'express';
import { createReservation, listWeeklyReservations } from '../services/reservationService.js';
import { getWeekInfo, parseWeekStart } from '../services/calendarDates.js';

const router = Router();
const productIds = new Set(['pain-au-chocolat', 'croissant']);
const reservationFields = new Set(['items', 'customer', 'pickupDate', 'pickupTime', 'comment']);
const customerFields = new Set(['firstName', 'lastName', 'phone', 'email']);
const phonePattern = /^0[1-9](?:[ .-]?\d{2}){4}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function todayAsString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function validateReservation(body) {
  const errors = [];

  if (!isObject(body)) {
    return ['Le corps de la requête doit être un objet JSON.'];
  }

  for (const field of Object.keys(body)) {
    if (!reservationFields.has(field)) {
      errors.push(`Champ inattendu : ${field}.`);
    }
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    errors.push('Ajoutez au moins un produit à la réservation.');
  } else {
    const seenProductIds = new Set();
    let totalItems = 0;

    body.items.forEach((item, index) => {
      const prefix = `Produit ${index + 1}`;

      if (!isObject(item)) {
        errors.push(`${prefix} doit être un objet.`);
        return;
      }

      for (const field of Object.keys(item)) {
        if (field !== 'productId' && field !== 'quantity') {
          errors.push(`${prefix} contient un champ inattendu : ${field}.`);
        }
      }

      if (typeof item.productId !== 'string' || !productIds.has(item.productId)) {
        errors.push(`${prefix} : identifiant de produit invalide.`);
      } else if (seenProductIds.has(item.productId)) {
        errors.push(`${prefix} : ce produit est indiqué plusieurs fois.`);
      } else {
        seenProductIds.add(item.productId);
      }

      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        errors.push(`${prefix} : la quantité doit être un entier supérieur à zéro.`);
      } else {
        totalItems += item.quantity;
      }
    });

    if (totalItems === 0) {
      errors.push('La réservation doit contenir au moins un produit.');
    }
  }

  if (!isObject(body.customer)) {
    errors.push('Les coordonnées du client sont obligatoires.');
  } else {
    for (const field of Object.keys(body.customer)) {
      if (!customerFields.has(field)) {
        errors.push(`Champ client inattendu : ${field}.`);
      }
    }

    for (const field of ['firstName', 'lastName']) {
      if (typeof body.customer[field] !== 'string' || !body.customer[field].trim()) {
        errors.push(`Le champ ${field} est obligatoire.`);
      }
    }

    if (typeof body.customer.phone !== 'string' || !phonePattern.test(body.customer.phone.trim())) {
      errors.push('Le numéro de téléphone doit être un numéro français valide.');
    }

    if (body.customer.email !== undefined
      && body.customer.email !== ''
      && (typeof body.customer.email !== 'string' || !emailPattern.test(body.customer.email.trim()))) {
      errors.push('L’adresse e-mail n’est pas valide.');
    }
  }

  if (!isCalendarDate(body.pickupDate)) {
    errors.push('La date de retrait doit être une date valide.');
  } else if (body.pickupDate < todayAsString()) {
    errors.push('La date de retrait ne peut pas être dans le passé.');
  }

  if (typeof body.pickupTime !== 'string'
    || !/^(?:0[7-9]|1[0-8]):[0-5]\d$|^19:00$/.test(body.pickupTime)) {
    errors.push('L’heure de retrait doit être comprise entre 07:00 et 19:00.');
  }

  if (body.comment !== undefined && typeof body.comment !== 'string') {
    errors.push('Le commentaire doit être un texte.');
  }

  return errors;
}

router.get('/', (request, response) => {
  response.set('Cache-Control', 'no-store');
  const params = new URL(request.originalUrl, 'http://localhost').searchParams;
  const requested = params.getAll('weekStart');
  if ([...params.keys()].some((key) => key !== 'weekStart') || requested.length > 1
    || (requested.length === 1 && !parseWeekStart(requested[0]))) {
    return response.status(400).json({ errors: ['La semaine demandée est invalide.'] });
  }

  const week = getWeekInfo(new Date(), requested[0]);
  if (week.weekStart < week.currentWeekStart) {
    return response.status(400).json({
      errors: ['Les semaines passées ne peuvent pas être consultées.'],
      currentWeekStart: week.currentWeekStart
    });
  }
  return response.json({
    ...week,
    reservations: listWeeklyReservations(week.weekStart, week.weekEnd)
  });
});

router.post('/', (request, response) => {
  const errors = validateReservation(request.body);

  if (errors.length > 0) {
    return response.status(400).json({ errors });
  }

  const reservation = createReservation({
    items: request.body.items,
    customer: {
      firstName: request.body.customer.firstName.trim(),
      lastName: request.body.customer.lastName.trim(),
      phone: request.body.customer.phone.trim(),
      ...(request.body.customer.email?.trim()
        ? { email: request.body.customer.email.trim() }
        : {})
    },
    pickupDate: request.body.pickupDate,
    pickupTime: request.body.pickupTime,
    comment: request.body.comment?.trim() ?? ''
  });

  return response.status(201).json(reservation);
});

export default router;
