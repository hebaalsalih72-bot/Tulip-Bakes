import { api, normalize } from './common.js';
import { icon } from './icons.js';
import { setupStore } from './store.js';
import { setupCheckout } from './cart.js';

setupStore();
const toggle = document.querySelector('#toggle-nav');
const nav = document.querySelector('#nav');
function toggleNav(open) {
  toggle.setAttribute('aria-expanded', open);
  toggle.innerHTML = icon(open ? 'close' : 'menu');
  nav.classList.toggle('open', open);
}
toggle.onclick = () => toggleNav(!nav.classList.contains('open'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleNav(false); });
document.addEventListener('click', e => {
  if (nav.classList.contains('open') && !e.composedPath().includes(toggle)) toggleNav(false);
});
document.querySelector('#search-open').onclick = () => {
  toggleNav(false);
  document.querySelector('#search-dialog').showModal();
};
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

function setupFilters() {
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.card')];
  const search = document.querySelector('.search input');
  const params = new URLSearchParams(location.search);
  let category = filters.find(btn => btn.dataset.filter === params.get('kategori'))?.dataset.filter || '0';
  search.value = (params.get('q') || '').slice(0, 80);
  function update() {
    const q = normalize(search.value);
    filters.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.filter === category));
    cards.forEach(card => {
      const text = [card.querySelector('h3'),card.querySelector('p'),card.closest('.menu-group').querySelector('h2')].map(n => n.textContent).join(' ');
      card.hidden = (category !== '0' && card.dataset.category !== category) || !normalize(text).includes(q);
    });
    document.querySelectorAll('.menu-group').forEach(group => { group.hidden = !group.querySelector('.card:not([hidden])'); });
    document.querySelector('.empty').hidden = cards.some(card => !card.hidden);
    const url = new URL('/menu', location.origin);
    if (q) url.searchParams.set('q', search.value);
    if (category !== '0') url.searchParams.set('kategori', category);
    history.replaceState(null, '', url);
  }
  filters.forEach(btn => { btn.onclick = () => { category = btn.dataset.filter; update(); }; });
  search.oninput = update;
  document.querySelector('#reset').onclick = () => { search.value = ''; category = '0'; update(); };
  update();
}
function setupGallery() {
  const dialog = document.querySelector('#lightbox');
  const photos = [...document.querySelectorAll('.gallery-item img')];
  let current = 0;
  function show(index) {
    current = (index + photos.length) % photos.length;
    const { src, alt } = photos[current];
    Object.assign(dialog.querySelector('img'), { src, alt });
    dialog.querySelector('span').textContent = alt;
  }
  photos.forEach((photo,i) => {
    photo.parentElement.onclick = () => { show(i); dialog.showModal(); };
  });
  dialog.querySelectorAll('[data-step]').forEach(btn => {
    btn.onclick = () => show(current + Number(btn.dataset.step));
  });
  dialog.onkeydown = e => {
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  };
}
if (document.querySelector('#menu')) setupFilters();
if (document.querySelector('#lightbox')) setupGallery();
if (document.querySelector('#cart')) setupCheckout();

const contact = document.querySelector('#contact');
if (contact) contact.onsubmit = async event => {
  event.preventDefault();
  const button = contact.querySelector('button');
  const status = contact.querySelector('.status');
  button.disabled = true;
  try {
    await api('/api/contact', { method: 'POST', body: Object.fromEntries(new FormData(contact)) });
    contact.reset();
    status.classList.remove('error');
    status.textContent = 'Teşekkürler. Mesajınız Tulip Bakes’e ulaştı.';
  } catch (error) {
    status.classList.add('error');
    status.textContent = error.message;
  } finally { button.disabled = false; }
};
