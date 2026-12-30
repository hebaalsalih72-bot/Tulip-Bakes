import { readFileSync } from 'node:fs';
import { icon } from '../public/js/icons.js';
import { money, esc } from '../public/js/common.js';

const template = readFileSync(new URL('./layout.html', import.meta.url), 'utf8');
const nav = [['/', 'Ana Sayfa'], ['/menu', 'Menü'], ['/hakkimizda', 'Hakkımızda'], ['/galeri', 'Galeri'], ['/iletisim', 'İletişim']];
const logo = '<a class="brand" href="/" aria-label="Tulip Bakes ana sayfa"><img src="/images/logo.webp" alt="Tulip Bakes" width="80" height="80"></a>';

function header(path) {
  return `<a href="#icerik" class="skip">İçeriğe geç</a>
  <header class="top"><div class="wrap navbar">
    <button id="toggle-nav" class="icon-btn" aria-label="Gezinme menüsü" aria-controls="nav" aria-expanded="false">${icon('menu')}</button>
    ${logo}
    <nav id="nav" aria-label="Ana menü">${nav.map(([url, title]) =>
      `<a href="${url}" ${path === url || (url === '/menu' && path.startsWith('/urun/')) ? 'aria-current="page"' : ''}>${title}</a>`).join('')}</nav>
    <div class="actions">
      <button class="icon-btn" id="search-open" aria-label="Kurabiye ara">${icon('search')}</button>
      <a href="/favorilerim" class="icon-btn hearts" aria-label="Favorilerim">${icon('heart')}</a>
      <a href="/sepetim" class="btn bag">${icon('bag')}<span>Sepetim</span><b id="count">0</b></a>
    </div>
  </div></header>
  <dialog id="search-dialog" aria-label="Menüde ara">
    <form action="/menu" class="inline">
      ${icon('search')}<input name="q" placeholder="Kurabiye ara…" aria-label="Kurabiye ara" maxlength="80" autofocus>
      <button class="btn">Ara</button>
      <button type="button" class="icon-btn" data-close aria-label="Kapat">${icon('close')}</button>
    </form>
  </dialog>`;
}

function footer(wa) {
  return `<footer><div class="wrap">
    <div class="footgrid">
      <div>${logo}<p>El yapımı kurabiyeler<br>Başakşehir, İstanbul</p></div>
      <div><h3>Keşfet</h3>${nav.slice(1).map(([url,title]) => `<a href="${url}">${title}</a>`).join('')}</div>
      <div><h3>Sipariş</h3><a href="/favorilerim">Favorilerim</a><a href="/sepetim">Sepetim</a><a href="/iletisim#teslimat">Teslimat ve teslim alma</a></div>
      <div><h3>Bize ulaşın</h3>${whatsapp(wa, wa.label)}<p>Ürünler ve siparişler için<br>WhatsApp’tan bize yazın.</p></div>
    </div>
    <div class="copyright">© ${new Date().getFullYear()} Tulip Bakes</div>
  </div></footer>`;
}

export function layout(path, wa, title, content, admin = false) {
  const parts = {
    title: esc(title), content,
    head: admin ? '<meta name="robots" content="noindex"><link rel="stylesheet" href="/css/admin.css">' : '',
    header: admin ? '' : header(path), footer: admin ? '' : footer(wa), script: admin ? 'admin' : 'main'
  };
  return template.replace(/{{(\w+)}}/g, (_, key) => parts[key]);
}

export function whatsapp(wa, label = 'WhatsApp’tan Sipariş') {
  return `<a class="btn outline" href="https://wa.me/${wa.number}?text=${encodeURIComponent('Merhaba Tulip Bakes! 🌷 Kurabiye siparişi vermek istiyorum.')}" target="_blank" rel="noopener noreferrer">${icon('whatsapp')} ${label}</a>`;
}
export const menuLink = `<a class="btn" href="/menu">Menüyü Keşfet ${icon('arrow')}</a>`;
export const overline = text => `<span class="overline">${icon('tulip')}${esc(text)}</span>`;
export const intro = (title, text = '') => `<div class="intro wrap">${overline('Tulip Bakes')}<h1>${esc(title)}</h1>${text ? `<p>${esc(text)}</p>` : ''}</div>`;
export const fav = id => `<button class="fav icon-btn" data-fav="${id}" aria-label="Favorilere ekle" aria-pressed="false">${icon('heart')}</button>`;
export const stock = p => `<span class="stock ${p.available ? '' : 'sold'}">${p.available ? 'Siparişe açık' : 'Tükendi'}</span>`;
export const addButton = p => `<button class="btn add" data-add="${p.id}" ${p.available ? '' : 'disabled'}>${icon('bag')} ${p.available ? 'Sepete Ekle' : 'Tükendi'}</button>`;

export function sizeOptions(p) {
  if (!p.xl_price) return '';
  return `<div class="sizes" role="group" aria-label="Boy seçimi">
    <button data-size="standard" aria-pressed="true" data-label="${money(p.price)}">Standart</button>
    <button data-size="xl" aria-pressed="false" data-label="${money(p.xl_price)}">X-Large</button>
  </div>`;
}

export function cards(products, full = false, menu = false) {
  return `<div class="cards">${products.map(p => `<article class="card" data-id="${p.id}" data-category="${p.category_id}">
    <a class="card-img ${p.image.startsWith('/images/menu/') ? 'cutout' : ''}" href="/urun/${p.id}" tabindex="-1" aria-hidden="true"><img loading="lazy" alt="${esc(p.name)}" src="${esc(p.image)}" width="560" height="520"></a>
    ${fav(p.id)}
    <div class="card-info">
      ${full && !menu ? stock(p) : ''}
      <h3><a href="/urun/${p.id}">${esc(p.name)}</a></h3>
      ${full ? `<p>${esc(p.description)}</p>` : ''}
      ${sizeOptions(p)}
      <div class="price-row"><b data-amount>${money(p.price)}</b>${addButton(p)}</div>
    </div>
  </article>`).join('')}</div>`;
}

export function galleryGrid(images, preview = false) {
  return `<div class="gallery ${preview ? 'preview' : ''}">${images.map(({ image, alt }) =>
    `<button class="gallery-item" aria-label="Büyüt · ${esc(alt)}"><img alt="${esc(alt)}" src="${esc(image)}" loading="lazy">${icon('expand')}</button>`
  ).join('')}</div>
  <dialog id="lightbox" aria-label="Fotoğraf görüntüleyici">
    <button data-close class="icon-btn" aria-label="Kapat">${icon('close')}</button>
    <img alt="">
    <div class="inline"><button class="icon-btn" data-step="-1" aria-label="Önceki fotoğraf">${icon('back')}</button>
      <span aria-live="polite"></span><button class="icon-btn" data-step="1" aria-label="Sonraki fotoğraf">${icon('arrow')}</button></div>
  </dialog>`;
}

export function delivery() {
  return `<div class="delivery" id="teslimat">
    <div>${icon('truck')}<h3>Adrese Teslimat</h3><p>İstanbul Avrupa Yakası’nın tüm ilçelerine teslimat yapıyoruz. Teslimat ücreti WhatsApp üzerinden belirlenecektir.</p></div>
    <div>${icon('pin')}<h3>Mağazadan Teslim Alma</h3><p>Siparişinizi Başakşehir, İstanbul’dan teslim alabilirsiniz. Konumu ve teslim saatini WhatsApp’tan netleştirelim.</p></div>
  </div>`;
}
