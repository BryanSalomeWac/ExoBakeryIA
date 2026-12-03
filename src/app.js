import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import reservationsRouter from './routes/reservations.js';
import authRouter from './routes/auth.js';
import { ensureInitialEmployee } from './services/authService.js';
import { requireEmployee } from './middleware/requireEmployee.js';
import { updateReservationStatus } from './services/reservationService.js';

const app = express();
const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));

app.use(express.json({ limit: '10kb' }));
await ensureInitialEmployee();
app.use('/api/auth', authRouter);
app.use('/api/reservations', reservationsRouter);

app.patch('/api/reservations/:id/status', requireEmployee, (request, response) => {
  const status = request.body?.status;
  const result = updateReservationStatus(request.params.id, status);
  if (result.error === 'invalid-status') {
    return response.status(400).json({ errors: ['Statut de réservation invalide.'] });
  }
  if (result.error === 'not-found') {
    return response.status(404).json({ errors: ['Réservation introuvable.'] });
  }
  return response.json(result.reservation);
});

app.use(express.static(publicDirectory));

app.use((error, request, response, next) => {
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ errors: ['Le corps de la requête doit contenir un JSON valide.'] });
  }

  if (error.type === 'entity.too.large') {
    return response.status(413).json({ errors: ['La requête est trop volumineuse.'] });
  }

  console.error(error);
  return response.status(500).json({ error: 'Une erreur interne est survenue.' });
});

export default app;
