const daysContainer = document.querySelector('#calendar-days');
const weekLabel = document.querySelector('#calendar-week');
const status = document.querySelector('#calendar-status');
const previousButton = document.querySelector('#previous-week');
const nextButton = document.querySelector('#next-week');
const retryButton = document.querySelector('#retry-week');
const weeklyReservations = document.querySelector('#weekly-reservations');
const weeklyItems = document.querySelector('#weekly-items');
const detail = document.querySelector('#reservation-detail');
let selectedWeek = null;
let currentWeek = null;
let requestId = 0;
let refreshTimer;
let selectedCard;
const productNames = {
  'pain-au-chocolat': 'Pain au chocolat',
  croissant: 'Croissant'
};
const allowedStatuses = ['À préparer', 'En préparation', 'Prête', 'Retirée', 'Annulée'];
let employee = null;

async function refreshEmployee() {
  try {
    const response = await fetch('/api/auth/me');
    employee = response.ok ? await response.json() : null;
  } catch {
    employee = null;
  }
  const loginForm = document.querySelector('#employee-login');
  const connected = document.querySelector('#employee-connected');
  loginForm.hidden = Boolean(employee);
  connected.hidden = !employee;
  if (employee) document.querySelector('#employee-name').textContent = employee.username;
  // Pas de rechargement automatique ici : loadWeek reste maître des réponses calendrier.
}

document.querySelector('#employee-login').addEventListener('submit', async (event) => {
  event.preventEvent?.();
  event.preventDefault();
  const statusElement = document.querySelector('#employee-login-status');
  const form = event.currentTarget;
  const formData = new FormData(form);
  statusElement.textContent = '';
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: formData.get('username'),
      password: formData.get('password')
    })
  });
  if (!response.ok) {
    statusElement.textContent = 'Identifiants invalides.';
    return;
  }
  form.reset();
  await refreshEmployee();
  loadWeek(selectedWeek);
});

document.querySelector('#employee-logout').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  await refreshEmployee();
  loadWeek(selectedWeek);
});
const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
});
const weekdayFormatter = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', timeZone: 'UTC' });
const shortDateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function civilDate(value) {
  return new Date(`${value}T00:00:00.000Z`);
}

function dateString(date) {
  return date.toISOString().split('T')[0];
}

function shiftWeek(week, amount) {
  const date = civilDate(week);
  date.setUTCDate(date.getUTCDate() + amount * 7);
  return dateString(date);
}

function updateButtons() {
  const previousDisabled = !selectedWeek || !currentWeek || selectedWeek <= currentWeek;
  const nextDisabled = !selectedWeek || shiftWeek(selectedWeek, 1).startsWith('+');
  if (previousDisabled && document.activeElement === previousButton && !nextDisabled) {
    nextButton.focus();
  } else if (nextDisabled && document.activeElement === nextButton && !previousDisabled) {
    previousButton.focus();
  }
  previousButton.disabled = previousDisabled;
  nextButton.disabled = nextDisabled;
}

function clearDetail() {
  selectedCard = null;
  const placeholder = document.createElement('p');
  placeholder.className = 'calendar-detail-placeholder';
  placeholder.textContent = 'Sélectionnez une réservation dans le planning pour consulter son détail.';
  detail.replaceChildren(placeholder);
}

function showDetail(reservation, card) {
  if (selectedCard) {
    selectedCard.classList.remove('is-selected');
    selectedCard.setAttribute('aria-pressed', 'false');
  }
  selectedCard = card;
  card.classList.add('is-selected');
  card.setAttribute('aria-pressed', 'true');

  const content = document.createElement('div');
  content.className = 'calendar-detail-content';
  const name = document.createElement('h3');
  name.textContent = `${reservation.customer.firstName} ${reservation.customer.lastName}`;
  const date = document.createElement('p');
  date.textContent = `Date de retrait : ${dateFormatter.format(civilDate(reservation.pickupDate))}`;
  const time = document.createElement('p');
  time.textContent = `Heure de retrait : ${reservation.pickupTime}`;
  const title = document.createElement('h4');
  title.textContent = 'Produits à préparer';
  const products = document.createElement('ul');
  for (const product of reservation.items) {
    const item = document.createElement('li');
    item.textContent = `${productNames[product.productId]} : ${product.quantity}`;
    products.append(item);
  }
  content.append(name, date, time, title, products);
  if (employee) {
    const statusLabel = document.createElement('label');
    statusLabel.textContent = 'Statut de la commande';
    const statusSelect = document.createElement('select');
    for (const value of allowedStatuses) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      option.selected = value === (reservation.status || 'À préparer');
      statusSelect.append(option);
    }
    statusSelect.addEventListener('change', async () => {
      const response = await fetch(`/api/reservations/${encodeURIComponent(reservation.id)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusSelect.value })
      });
      if (!response.ok) {
        statusSelect.setCustomValidity('Modification du statut impossible.');
        return;
      }
      const updated = await response.json();
      reservation.status = updated.status;
      loadWeek(selectedWeek);
    });
    content.append(statusLabel, statusSelect);
  } else {
    const state = document.createElement('p');
    state.textContent = `Statut : ${reservation.status || 'À préparer'}`;
    content.append(state);
  }
  detail.replaceChildren(content);
  if (window.matchMedia('(max-width: 700px)').matches) {
    detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function reservationCard(reservation) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'calendar-reservation';
  card.setAttribute('aria-pressed', 'false');
  const time = document.createElement('span');
  time.className = 'calendar-reservation-time';
  time.textContent = reservation.pickupTime;
  const name = document.createElement('strong');
  name.textContent = `${reservation.customer.firstName} ${reservation.customer.lastName}`;
  card.append(time, name);
  for (const product of reservation.items) {
    const item = document.createElement('span');
    item.textContent = `${product.quantity} ${productNames[product.productId]}`;
    card.append(item);
  }
  card.addEventListener('click', () => showDetail(reservation, card));
  return card;
}

function renderWeek(data) {
  const start = civilDate(data.weekStart);
  const end = civilDate(data.weekEnd);
  const startYear = start.getUTCFullYear();
  const endYear = end.getUTCFullYear();
  weekLabel.textContent = `${shortDateFormatter.format(start)}${startYear === endYear ? '' : ` ${startYear}`} – ${shortDateFormatter.format(end)} ${endYear}`;
  weekLabel.setAttribute('aria-label', `Semaine du ${dateFormatter.format(start)} au ${dateFormatter.format(end)}`);
  weeklyReservations.textContent = String(data.reservations.length);
  weeklyItems.textContent = String(data.reservations.reduce(
    (total, reservation) => total + reservation.items.reduce((sum, item) => sum + item.quantity, 0), 0
  ));
  clearDetail();
  const days = [];
  const date = civilDate(data.weekStart);
  for (let index = 0; index < 7; index += 1) {
    days.push({ date: new Date(date), value: dateString(date) });
    date.setUTCDate(date.getUTCDate() + 1);
  }

  const table = document.createElement('table');
  table.className = 'calendar-table';
  const head = document.createElement('thead');
  const headerRow = document.createElement('tr');
  const hourHeader = document.createElement('th');
  hourHeader.scope = 'col';
  hourHeader.textContent = 'Heure';
  headerRow.append(hourHeader);
  for (const day of days) {
    const header = document.createElement('th');
    header.scope = 'col';
    const name = document.createElement('strong');
    name.textContent = weekdayFormatter.format(day.date);
    const label = document.createElement('span');
    label.textContent = shortDateFormatter.format(day.date);
    header.append(name, label);
    if (!data.reservations.some((reservation) => reservation.pickupDate === day.value)) {
      const empty = document.createElement('span');
      empty.className = 'calendar-empty';
      empty.textContent = 'Aucun retrait prévu';
      header.append(empty);
    }
    headerRow.append(header);
  }
  head.append(headerRow);
  const body = document.createElement('tbody');
  for (let hour = 7; hour <= 19; hour += 1) {
    const row = document.createElement('tr');
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = `${String(hour).padStart(2, '0')}h`;
    row.append(label);
    for (const day of days) {
      const cell = document.createElement('td');
      for (const reservation of data.reservations) {
        if (reservation.pickupDate === day.value && Number(reservation.pickupTime.slice(0, 2)) === hour) {
          cell.append(reservationCard(reservation));
        }
      }
      row.append(cell);
    }
    body.append(row);
  }
  table.append(head, body);
  daysContainer.replaceChildren(table);
}

async function loadWeek(week = null) {
  const thisRequest = ++requestId;
  clearTimeout(refreshTimer);
  selectedWeek = week;
  updateButtons();
  status.classList.remove('error');
  status.textContent = 'Chargement des réservations…';
  retryButton.hidden = true;
  weekLabel.textContent = '';
  weekLabel.removeAttribute('aria-label');
  weeklyReservations.textContent = '—';
  weeklyItems.textContent = '—';
  clearDetail();
  daysContainer.replaceChildren();
  try {
    const url = week ? `/api/reservations?weekStart=${encodeURIComponent(week)}` : '/api/reservations';
    const response = await fetch(url);
    const data = await response.json();
    if (thisRequest !== requestId) return;
    if (!response.ok) {
      if (response.status === 400 && week && typeof data.currentWeekStart === 'string'
        && week < data.currentWeekStart) {
        return loadWeek();
      }
      throw new Error('Échec du chargement des réservations.');
    }
    selectedWeek = data.weekStart;
    currentWeek = data.currentWeekStart;
    renderWeek(data);
    updateButtons();
    status.textContent = '';
    const delay = Math.max(0, Date.parse(data.nextWeekChangeAt) - Date.parse(data.serverTime));
    if (!Number.isFinite(delay)) throw new Error('Référence temporelle invalide.');
    refreshTimer = setTimeout(() => loadWeek(selectedWeek), delay);
  } catch (error) {
    if (thisRequest !== requestId) return;
    console.error(error);
    daysContainer.replaceChildren();
    weekLabel.textContent = '';
    status.classList.add('error');
    status.textContent = 'Impossible de charger les réservations. Réessayez plus tard.';
    retryButton.hidden = false;
  }
}

previousButton.addEventListener('click', () => loadWeek(shiftWeek(selectedWeek, -1)));
nextButton.addEventListener('click', () => loadWeek(shiftWeek(selectedWeek, 1)));
retryButton.addEventListener('click', () => loadWeek(selectedWeek));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') loadWeek(selectedWeek);
});

loadWeek();
refreshEmployee();
