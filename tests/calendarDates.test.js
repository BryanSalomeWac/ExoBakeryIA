import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getWeekInfo, parseWeekStart } from '../src/services/calendarDates.js';

process.env.TZ = 'Europe/Paris';

test('uses local Monday and Sunday across the new year', () => {
  const week = getWeekInfo(new Date('2026-12-31T12:00:00Z'));
  assert.equal(week.currentWeekStart, '2026-12-28');
  assert.equal(week.weekStart, '2026-12-28');
  assert.equal(week.weekEnd, '2027-01-03');
  assert.equal(week.nextWeekChangeAt, '2027-01-03T23:00:00.000Z');
});

test('computes the next local Monday across daylight saving time', () => {
  const week = getWeekInfo(new Date('2026-03-28T12:00:00Z'));
  assert.equal(week.weekStart, '2026-03-23');
  assert.equal(week.weekEnd, '2026-03-29');
  assert.equal(week.nextWeekChangeAt, '2026-03-29T22:00:00.000Z');
});

test('validates Monday dates and produces an extended year at the upper boundary', () => {
  assert.equal(parseWeekStart('2026-02-30'), null);
  assert.equal(parseWeekStart('2026-12-08'), null);
  assert.equal(parseWeekStart('2026-12-07'), '2026-12-07');
  const week = getWeekInfo(new Date('2026-12-02T10:00:00Z'), '9999-12-27');
  assert.equal(week.weekStart, '9999-12-27');
  assert.equal(week.weekEnd, '+010000-01-02');
});
