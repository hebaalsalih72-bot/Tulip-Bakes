import { read, write } from './store.js';
import { api, esc, money, notify, variant } from './common.js';
import { icon } from './icons.js';

const $ = selector => document.querySelector(selector);
const key = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');

export async function setupCheckout() {
  const form = $('#order');
  const status = $('.summary .status');
  const submit = $('[form="order"]');
  let requestKey = key();
  let products;
  let items = [];
  try {
    products = await api('/api/products');
    $('#loading').hidden = true;
  } catch (error) {
    $('#loading').textContent = error.message;
    return;
  }
  function changed() {
    requestKey = key();
    status.replaceChildren();
  }
  function render() {
    const cart = read('cart');
    items = [];
    let removed = false;
    for (const id of Object.keys(cart)) {
      const [productId, size] = id.split(':');
      const product = /^\d+:(single|standard|xl)$/.test(id) && variant(products.find(p => p.id === Number(productId)), size);
      if (!product || !Number.isInteger(cart[id]) || cart[id] < 1 || cart[id] > 99) {
        delete cart[id];
        removed = true;
      } else items.push({ ...product, code:id, size, quantity: cart[id] });
    }
    if (removed && write('cart', cart)) notify('Menüden kaldırılan ürünler sepetinizden çıkarıldı.');
    $('.empty').hidden = items.length > 0;
    $('.two-col').hidden = !items.length;
    $('#items').innerHTML = items.map(p => `<article class="item" data-id="${p.code}">
        <img src="${esc(p.image)}" alt="${esc(p.name)}">
        <div>
          <h3><a href="/urun/${p.id}">${esc(p.name)}</a></h3>
          ${p.available ? `<small>${money(p.price)} / adet</small>` : '<p class="error">Tükendi. Lütfen sepetten çıkarın.</p>'}
          <div><div class="qty">
            <button data-change="-1" aria-label="Adedi azalt" ${p.quantity === 1 ? 'disabled' : ''}>${icon('minus')}</button>
            <output>${p.quantity}</output>
            <button data-change="1" aria-label="Adedi artır" ${p.quantity === 99 ? 'disabled' : ''}>${icon('plus')}</button>
          </div></div>
        </div>
        <div><button class="icon-btn" data-change="0" aria-label="Sepetten çıkar">${icon('trash')}</button>
        <b>${money(p.price * p.quantity)}</b></div>
      </article>`).join('');
    $('#lines').innerHTML = items.map(p => `<div><span>${p.quantity} × ${esc(p.name)}</span><b>${money(p.price * p.quantity)}</b></div>`).join('');
    $('#subtotal').textContent = money(items.reduce((sum,p) => sum + p.price * p.quantity, 0));
    submit.disabled = items.some(p => !p.available);
  }
  $('#items').onclick = e => {
    const button = e.target.closest('[data-change]');
    if (!button) return;
    const id = button.closest('.item').dataset.id;
    const change = Number(button.dataset.change);
    const cart = read('cart');
    if (change) cart[id] += change;
    else delete cart[id];
    if (write('cart', cart)) {
      changed();
      render();
      $(`.item[data-id="${id}"] [data-change="${change}"]`)?.focus({ preventScroll: true });
    }
  };
  function method() {
    const pickup = form.elements.method.value === 'pickup';
    $('#address').hidden = $('#fee').hidden = pickup;
    $('#pickup').hidden = !pickup;
    $('#address').querySelectorAll('select,textarea').forEach(input => { input.disabled = pickup; });
  }
  form.oninput = changed;
  form.onchange = method;
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled || !items.length) return;
    const body = Object.fromEntries(new FormData(form));
    body.items = items.map(({ id, size, quantity, price }) => ({ id, size, quantity, price }));
    body.key = requestKey;
    submit.disabled = true;
    status.classList.remove('error');
    status.textContent = 'Talebiniz kaydediliyor…';
    try {
      const result = await api('/api/orders', { method: 'POST', body });
      if (requestKey !== body.key) return;
      status.innerHTML = `Talep #${result.id} kaydedildi. Siparişiniz henüz onaylanmadı. <a href="${esc(result.url)}" target="_blank" rel="noreferrer">WhatsApp’ı tekrar aç</a>`;
      // Navigate only after the SQLite transaction commits. No automatic sending.
      location.assign(result.url);
    } catch (error) {
      status.classList.add('error');
      status.textContent = error.message;
      status.scrollIntoView({ block: 'nearest' });
    } finally { submit.disabled = items.some(p => !p.available); }
  };
  addEventListener('storage', () => { changed(); render(); });
  addEventListener('pageshow', () => { method(); render(); });
  method();
  render();
}
