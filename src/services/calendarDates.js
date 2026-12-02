function localDate(year, month, day) {
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatLocalDate(date) {
  const year = date.getFullYear();
  const formattedYear = year > 9999 ? `+${String(year).padStart(6, '0')}` : String(year).padStart(4, '0');
  return `${formattedYear}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function addDays(date, days) {
  return localDate(date.getFullYear(), date.getMonth() + 1, date.getDate() + days);
}

export function parseWeekStart(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = localDate(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day || date.getDay() !== 1) {
    return null;
  }
  return value;
}

export function getWeekInfo(now = new Date(), requestedWeek) {
  const today = localDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const currentMonday = addDays(today, -((today.getDay() + 6) % 7));
  const start = requestedWeek
    ? localDate(...requestedWeek.split('-').map(Number))
    : currentMonday;
  return {
    weekStart: formatLocalDate(start),
    weekEnd: formatLocalDate(addDays(start, 6)),
    currentWeekStart: formatLocalDate(currentMonday),
    serverTime: now.toISOString(),
    nextWeekChangeAt: addDays(currentMonday, 7).toISOString()
  };
}
