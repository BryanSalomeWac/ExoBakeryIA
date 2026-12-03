import { Router } from 'express';
import { login, logout, getSessionEmployee } from '../services/authService.js';
import { readSessionCookie, requireEmployee } from '../middleware/requireEmployee.js';

const router = Router();

router.post('/login', async (request, response) => {
  const result = await login(request.body?.username, request.body?.password);
  if (!result) return response.status(401).json({ errors: ['Identifiants invalides.'] });
  const secure = process.env.NODE_ENV === 'production' ? ' Secure;' : '';
  response.setHeader('Set-Cookie',
    `employee_session=${encodeURIComponent(result.sessionId)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${secure}`);
  return response.json(result.employee);
});

router.post('/logout', (request, response) => {
  logout(readSessionCookie(request.headers.cookie));
  response.setHeader('Set-Cookie',
    'employee_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
  return response.status(204).send();
});

router.get('/me', requireEmployee, (request, response) => {
  return response.json(request.employee);
});

export { router as default, getSessionEmployee };
