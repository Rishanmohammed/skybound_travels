const params = new URLSearchParams(location.search);
let enquiryStorage;
try {
  enquiryStorage = window.sessionStorage;
} catch {
  // Some browsers restrict storage for local files.
}
const finder = document.querySelector('.finder');
const status = document.querySelector('#package-status');
const reset = document.querySelector('#reset-filters');
const filters = document.querySelector('.filters');

if (finder && status && reset && filters) {
  const cards = [...document.querySelectorAll('.trip-card')];
  const buttons = [...filters.querySelectorAll('button')];
  const destination = finder.elements.destination;
  const season = finder.elements.season;
  const nationality = document.querySelector('#finder-nationality');
  const names = ['destination', 'season'];

  const apply = () => {
    let count = 0;
    cards.forEach(card => {
      card.hidden = Boolean(
        (destination.value && card.dataset.country !== destination.value) ||
        (season.value && card.dataset.season !== season.value)
      );
      if (!card.hidden) count++;
    });
    const filtered = Boolean(destination.value || season.value);
    status.hidden = !filtered;
    status.textContent = count ? `${count} ${count === 1 ? 'getaway' : 'getaways'} shown` : 'No getaways match these filters.';
    reset.hidden = !filtered;
    buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.destination === destination.value));
  };

  const sync = () => {
    const query = new URLSearchParams();
    names.forEach(name => {
      const value = finder.elements[name].value;
      if (value) query.set(name, value);
    });
    history.replaceState(null, '', `${location.pathname}${query.size ? '?' + query : ''}#packages`);
    apply();
  };

  names.forEach(name => {
    const select = finder.elements[name];
    if ([...select.options].some(option => option.value === params.get(name))) {
      select.value = params.get(name);
    }
  });
  filters.hidden = false;
  finder.addEventListener('submit', event => {
    event.preventDefault();
    if (nationality.value.trim()) enquiryStorage?.setItem('skybound-nationality', nationality.value.trim());
    else enquiryStorage?.removeItem('skybound-nationality');
    sync();
    document.querySelector('#packages').scrollIntoView();
  });
  buttons.forEach(button => button.addEventListener('click', () => {
    destination.value = button.dataset.destination;
    sync();
  }));
  reset.addEventListener('click', () => {
    destination.value = '';
    season.value = '';
    sync();
  });
  apply();
}

document.querySelectorAll('[data-enquiry]').forEach(form => {
  const fields = form.elements;
  const output = form.querySelector('.enquiry-output');
  const summary = output.querySelector('textarea');
  const status = form.querySelector('.form-status');
  const prepare = form.querySelector('[data-prepare]');
  const send = form.querySelector('[data-send]');
  const email = form.querySelector('[data-email]');
  const trip = params.get('trip');
  if (fields.package.options && [...fields.package.options].some(option => option.value === trip)) {
    fields.package.value = trip;
  }
  fields.nationality.value = enquiryStorage?.getItem('skybound-nationality') || '';
  form.addEventListener('submit', event => {
    event.preventDefault();
    prepare.click();
  });
  prepare.disabled = false;
  form.addEventListener('input', () => {
    output.hidden = true;
    status.textContent = '';
  });
  prepare.addEventListener('click', () => {
    if (!form.reportValidity()) return;
    summary.value = [
      `Skybound Travels enquiry · ${fields.package.value}`,
      `Travel dates: ${fields.dates.value.trim()}`,
      `Travellers: ${fields.travellers.value.trim()}`,
      `Passport nationality: ${fields.nationality.value.trim()}`,
      fields.phone.value.trim() && `WhatsApp: ${fields.phone.value.trim()}`,
      fields.notes.value.trim() && `Budget or requests: ${fields.notes.value.trim()}`,
      fields.flights.checked && 'Please quote flights too.'
    ].filter(Boolean).join('\n');
    output.hidden = false;
    const subject = encodeURIComponent(`Skybound Travels enquiry · ${fields.package.value}`);
    email.href = `mailto:info@skyboundtravels.ae?subject=${subject}&body=${encodeURIComponent(summary.value)}`;
    email.hidden = false;
    const number = form.dataset.whatsapp;
    send.hidden = !number;
    if (number) send.href = `https://wa.me/${number}?text=${encodeURIComponent(summary.value)}`;
    status.textContent = number ? 'Your enquiry is ready.' : 'Your draft is ready. Copy it or open it in your email app.';
    summary.focus();
  });
  output.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(summary.value);
      status.textContent = 'Enquiry copied.';
    } catch {
      summary.select();
      status.textContent = 'Select and copy the enquiry from the text box.';
    }
  });
});

document.querySelectorAll('[data-booking]').forEach(link => {
  link.addEventListener('click', () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'partner_booking_click', package_slug: link.dataset.booking });
  });
});
