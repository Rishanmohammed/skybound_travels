const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
  const buttons = filters.querySelectorAll('button');
  const cards = document.querySelectorAll('.card');
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const category = button.dataset.filter;
    buttons.forEach((option) => option.setAttribute('aria-pressed', option === button));
    let visible = 0;
    cards.forEach((card) => {
      card.hidden = category !== 'All' && card.dataset.category !== category;
      if (!card.hidden) visible++;
    });
    document.querySelector('#filter-status').textContent = `${visible} experiences shown`;
  });
}
document.querySelectorAll('[data-booking]').forEach((link) => {
  link.addEventListener('click', () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'partner_booking_click', package_slug: link.dataset.booking });
  });
});
