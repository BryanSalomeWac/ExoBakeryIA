import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import reservationsRouter from './routes/reservations.js';

const app = express();
const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));

app.use(express.json({ limit: '10kb' }));
app.use('/api/reservations', reservationsRouter);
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
