const menu = document.getElementById('burgerBtn');
const nav = document.getElementById('mainNav');
if (menu && nav) {
  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') === 'false'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggleMenu(false);
      menu.focus();
    }
  });
  const page = location.pathname.split('/').pop() || 'index.html';
  for (const link of nav.querySelectorAll('a')) {
    if (link.getAttribute('href') === page) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  }
}

const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('[data-tags]')];
const status = document.getElementById('catalog-status');
if (status) {
  function updateCatalog() {
    const current = filters.filter(button => button.classList.contains('on') && button.dataset.filter !== 'all');
    let count = 0;
    for (const card of cards) {
      const tags = card.dataset.tags.split(' ');
      const areas = current.filter(button => button.dataset.filter !== 'f2');
      const areaMatches = !areas.length || areas.some(button => tags.includes(button.dataset.filter));
      const floorsMatch = !current.some(button => button.dataset.filter === 'f2') || tags.includes('f2');
      card.hidden = !areaMatches || !floorsMatch;
      if (!card.hidden) count++;
    }
    filters[0].classList.toggle('on', current.length === 0);
    for (const button of filters) button.setAttribute('aria-pressed', String(button.classList.contains('on')));
    status.textContent = count ? 'Проектов найдено: ' + count : 'Подходящих проектов нет. Измените фильтры.';
  }
  for (const button of filters) {
    button.addEventListener('click', () => {
      if (button.dataset.filter === 'all') filters.forEach(item => item.classList.remove('on'));
      else button.classList.toggle('on');
      updateCatalog();
    });
  }
  updateCatalog();
}

const dialog = document.getElementById('lightbox');
if (dialog) {
  const image = dialog.querySelector('img');
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  for (const control of document.querySelectorAll('[data-zoom]')) {
    control.addEventListener('click', () => {
      image.src = control.dataset.zoom;
      image.alt = control.querySelector('img').alt;
      dialog.showModal();
    });
  }
}

for (const form of document.querySelectorAll('form[action^="/api/"]')) {
  const submit = form.querySelector('button[type="submit"]');
  const error = form.querySelector('.form-error');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    error.hidden = true;
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new URLSearchParams(new FormData(form)),
        headers: { Accept: 'application/json' }
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      location.assign(result.redirect);
    } catch (failure) {
      error.textContent = failure instanceof TypeError ? 'Связь с сервером недоступна. Попробуйте ещё раз.' : failure.message;
      error.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });
}
