const quantities = {
  'pain-au-chocolat': 10,
  croissant: 10
};

const form = document.querySelector('#reservation-form');
const message = document.querySelector('#form-message');
const submitButton = document.querySelector('#submit-button');
const phoneInput = document.querySelector('#phone');
const pickupDateInput = document.querySelector('#pickupDate');

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

pickupDateInput.min = localDateString();

function formatProductCount(quantity) {
  return `${quantity} ${quantity === 1 ? 'produit' : 'produits'}`;
}

function updateSummary() {
  let total = 0;

  for (const [productId, quantity] of Object.entries(quantities)) {
    document.querySelector(`#quantity-${productId}`).textContent = quantity;
    document.querySelector(`#summary-${productId}`).textContent = formatProductCount(quantity);
    total += quantity;
  }

  document.querySelector('#total-items').textContent = total;
}

document.querySelectorAll('.quantity-button').forEach((button) => {
  button.addEventListener('click', () => {
    const productId = button.dataset.product;
    const change = Number(button.dataset.change);
    quantities[productId] = Math.max(0, quantities[productId] + change);
    updateSummary();
  });
});

phoneInput.addEventListener('input', () => {
  phoneInput.setCustomValidity('');
  document.querySelector('#phone-error').textContent = '';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = '';
  message.classList.remove('success', 'error');

  const totalItems = Object.values(quantities).reduce((total, quantity) => total + quantity, 0);
  if (totalItems === 0) {
    message.textContent = 'Choisissez au moins un produit pour continuer.';
    message.classList.add('error');
    return;
  }

  if (!phoneInput.checkValidity()) {
    phoneInput.setCustomValidity('Saisissez un numéro de téléphone français valide, par exemple 06 12 34 56 78.');
    document.querySelector('#phone-error').textContent = phoneInput.validationMessage;
  }

  if (!form.reportValidity()) {
    return;
  }

  const formData = new FormData(form);
  const payload = {
    items: Object.entries(quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([productId, quantity]) => ({ productId, quantity })),
    customer: {
      firstName: formData.get('firstName').trim(),
      lastName: formData.get('lastName').trim(),
      phone: formData.get('phone').trim(),
      ...(formData.get('email').trim() ? { email: formData.get('email').trim() } : {})
    },
    pickupDate: formData.get('pickupDate'),
    pickupTime: formData.get('pickupTime'),
    comment: formData.get('comment').trim()
  };

  submitButton.disabled = true;
  submitButton.textContent = 'Envoi en cours…';
  message.textContent = 'Votre réservation est en cours d’envoi.';

  try {
    const response = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();

    if (!response.ok) {
      const errors = Array.isArray(result.errors) ? result.errors : ['La réservation n’a pas pu être enregistrée.'];
      message.textContent = errors.join(' ');
      message.classList.add('error');
      return;
    }

    message.textContent = `Merci ! Votre réservation n° ${result.id} est confirmée.`;
    message.classList.add('success');
    form.reset();
    quantities['pain-au-chocolat'] = 10;
    quantities.croissant = 10;
    updateSummary();
    pickupDateInput.min = localDateString();
  } catch {
    message.textContent = 'Impossible de contacter la boulangerie. Vérifiez votre connexion et réessayez.';
    message.classList.add('error');
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Réserver <span aria-hidden="true">→</span>';
  }
});

updateSummary();
