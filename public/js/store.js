import { notify } from './common.js';

export function read(key) {
  try {
    const data = JSON.parse(localStorage.getItem('tulip.' + key));
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch { return {}; }
}

export function write(key, value) {
  try {
    localStorage.setItem('tulip.' + key, JSON.stringify(value));
    sync();
    return true;
  } catch {
    notify('Lütfen tarayıcınızda site verilerinin kaydedilmesine izin verin.');
    return false;
  }
}
export function sync() {
  const cart = read('cart');
  const favorites = read('favorites');
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  document.querySelector('#count').textContent = count;
  document.querySelector('.bag').setAttribute('aria-label', `Sepetim, ${count} ürün`);
  document.querySelector('.hearts').classList.toggle('marked', Object.keys(favorites).length > 0);
  document.querySelectorAll('[data-fav]').forEach(btn => {
    const active = !!favorites[btn.dataset.fav];
    btn.setAttribute('aria-pressed', active);
    btn.setAttribute('aria-label', active ? 'Favorilerden çıkar' : 'Favorilere ekle');
  });
  if (document.querySelector('#favorites')) {
    const cards = [...document.querySelectorAll('.card')];
    cards.forEach(card => { card.hidden = !favorites[card.dataset.id]; });
    const empty = !cards.some(card => !card.hidden);
    document.querySelector('#saved').hidden = empty;
    document.querySelector('.empty').hidden = !empty;
  }
}
export function setupStore() {
  sync();
  addEventListener('pageshow', sync);
  addEventListener('storage', sync);
  const quantity = document.querySelector('#quantity');
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { add, fav, delta, size } = button.dataset;
    if (size) {
      const container = button.closest('.card,.product');
      container.querySelectorAll('[data-size]').forEach(btn => btn.setAttribute('aria-pressed', btn === button));
      container.querySelector('[data-amount]').textContent = button.dataset.label;
    }
    if (fav) {
      const favorites = read('favorites');
      if (favorites[fav]) delete favorites[fav];
      else favorites[fav] = true;
      if (write('favorites', favorites)) notify(favorites[fav] ? 'Favorilerinize eklendi.' : 'Favorilerinizden çıkarıldı.');
    }
    if (delta && quantity) {
      const n = Math.max(1, Math.min(99, Number(quantity.value) + Number(delta)));
      quantity.value = n;
      document.querySelector('[data-delta="-1"]').disabled = n <= 1;
      document.querySelector('[data-delta="1"]').disabled = n >= 99;
    }
    if (add) {
      const cart = read('cart');
      const selected = button.closest('.card,.product').querySelector('[data-size][aria-pressed=true]');
      const code = add + ':' + (selected?.dataset.size || 'single');
      cart[code] = (cart[code] || 0) + Number(quantity?.value || 1);
      if (cart[code] > 99) return notify('Bir çeşitten en fazla 99 adet ekleyebilirsiniz.');
      if (Object.keys(cart).length > 60) return notify('Bir talebe en fazla 60 çeşit ekleyebilirsiniz.');
      if (write('cart', cart)) notify('Ürün sepetinize eklendi.', true);
    }
  });
}
