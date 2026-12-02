import { getSessionEmployee } from '../services/authService.js';

export function readSessionCookie(cookieHeader) {
  if (typeof cookieHeader !== 'string') return null;
  const cookie = cookieHeader.split(';').map((value) => value.trim())
    .find((value) => value.startsWith('employee_session='));
  return cookie ? decodeURIComponent(cookie.slice('employee_session='.length)) : null;
}

export function requireEmployee(request, response, next) {
  const employee = getSessionEmployee(readSessionCookie(request.headers.cookie));
  if (!employee) return response.status(401).json({ errors: ['Authentification requise.'] });
  request.employee = employee;
  return next();
}
