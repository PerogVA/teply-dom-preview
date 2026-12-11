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
  function updateCatalog(animate = false) {
    const current = filters.filter(button => button.classList.contains('on') && button.dataset.filter !== 'all');
    const showMotion = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let count = 0;
    let enteringCount = 0;
    for (const card of cards) {
      const tags = card.dataset.tags.split(' ');
      const areas = current.filter(button => button.dataset.filter !== 'f2');
      const areaMatches = !areas.length || areas.some(button => tags.includes(button.dataset.filter));
      const floorsMatch = !current.some(button => button.dataset.filter === 'f2') || tags.includes('f2');
      const wasHidden = card.hidden;
      card.hidden = !areaMatches || !floorsMatch;
      if (showMotion && wasHidden && !card.hidden) {
        card.animate(
          [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}],
          {duration: 260, delay: enteringCount++ * 55, easing: 'ease-out', fill: 'backwards'}
        );
      }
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
      updateCatalog(true);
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

for (const form of document.querySelectorAll('form[data-email-form]')) {
  const button = form.querySelector('button[type="submit"]');
  const message = form.querySelector('.form-error');
  const label = button.textContent;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = 'Отправляем…';
    message.hidden = true;
    try {
      const endpoint = new URL(form.action);
      endpoint.pathname = '/ajax' + endpoint.pathname;
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams(new FormData(form)),
        headers: {Accept: 'application/json'}
      });
      const result = await response.json();
      if (!response.ok || (result.success !== true && result.success !== 'true')) {
        throw new Error('FormSubmit did not confirm submission');
      }
      location.assign(new URL('thankyou.html', location.href).href);
    } catch {
      message.hidden = false;
      message.textContent = 'Не удалось подтвердить отправку. Можно повторить попытку или позвонить нам.';
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}


const sectionsToReveal = document.querySelectorAll('[data-scroll-reveal] > .container, [data-scroll-cards], [data-scroll-gallery] > .gitem');
if (sectionsToReveal.length && 'IntersectionObserver' in window) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (reducedMotion.matches || entry.target.contains(document.activeElement)) continue;
      const cards = entry.target.hasAttribute('data-scroll-cards')
        ? [...entry.target.children]
        : [entry.target];
      cards.forEach((card, index) => {
        card.animate(
          [{opacity: .45, transform: 'translateY(16px)'}, {opacity: 1, transform: 'translateY(0)'}],
          {duration: 480, delay: index * 75, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards'}
        );
      });
    }
  }, {rootMargin: '0px 0px -24px'});
  for (const section of sectionsToReveal) {
    if (section.getBoundingClientRect().top >= window.innerHeight) reveal.observe(section);
  }
}
