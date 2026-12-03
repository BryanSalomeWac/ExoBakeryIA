import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { database } from '../database/database.js';

const scryptAsync = promisify(scrypt);
const sessionDurationMs = 8 * 60 * 60 * 1000;

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = (await scryptAsync(password, salt, 64)).toString('hex');
  return `${salt}:${hash}`;
}

async function verifyPassword(password, encoded) {
  const [salt, storedHash] = encoded.split(':');
  if (!salt || !storedHash) return false;
  const derived = await scryptAsync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  return expected.length === derived.length && timingSafeEqual(expected, derived);
}

export async function ensureInitialEmployee() {
  const username = process.env.EMPLOYEE_USERNAME;
  const password = process.env.EMPLOYEE_PASSWORD;
  if (!username || !password) return null;
  const existing = database.prepare('SELECT id FROM employees WHERE username = ?').get(username);
  if (existing) return existing;
  const employee = { id: randomUUID(), username, password_hash: await hashPassword(password) };
  database.prepare(`
    INSERT INTO employees (id, username, password_hash, created_at)
    VALUES (?, ?, ?, ?)
  `).run(employee.id, employee.username, employee.password_hash, new Date().toISOString());
  return employee;
}

export async function login(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') return null;
  const employee = database.prepare(`
    SELECT id, username, password_hash FROM employees WHERE username = ?
  `).get(username.trim());
  if (!employee || !(await verifyPassword(password, employee.password_hash))) return null;
  const sessionId = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + sessionDurationMs).toISOString();
  database.prepare(`
    INSERT INTO sessions (id, employee_id, expires_at) VALUES (?, ?, ?)
  `).run(sessionId, employee.id, expiresAt);
  return { sessionId, employee: { id: employee.id, username: employee.username } };
}

export function getSessionEmployee(sessionId) {
  if (typeof sessionId !== 'string' || !sessionId) return null;
  database.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(new Date().toISOString());
  const row = database.prepare(`
    SELECT employees.id, employees.username
    FROM sessions
    JOIN employees ON employees.id = sessions.employee_id
    WHERE sessions.id = ? AND sessions.expires_at > ?
  `).get(sessionId, new Date().toISOString());
  return row ? { id: row.id, username: row.username } : null;
}

export function logout(sessionId) {
  if (typeof sessionId === 'string') {
    database.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
  }
}
