import { api, esc, money, notify } from './common.js';
import { icon } from './icons.js';

const $ = selector => document.querySelector(selector);
const endpoint = '/api/admin';
const login = $('#login');
const editor = $('#editor');
const titles = { ozet: 'Genel bakış', urunler: 'Ürünler', kategoriler: 'Kategoriler', siparisler: 'Siparişler', mesajlar: 'Mesajlar' };
const statuses = { pending: 'WhatsApp onayı bekleniyor', confirmed: 'Onaylandı', preparing: 'Hazırlanıyor', completed: 'Teslim edildi', cancelled: 'İptal edildi' };
let data, page = 0;
const tab = () => Object.hasOwn(titles, location.hash.slice(1)) ? location.hash.slice(1) : 'ozet';
const date = value => new Date(value.replace(' ', 'T') + 'Z').toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' });

if (login) {
  login.onsubmit = async event => {
    event.preventDefault();
    login.querySelector('button').disabled = true;
    try {
      await api(endpoint + '/login', { method: 'POST', body: Object.fromEntries(new FormData(login)) });
      location.replace('/admin');
    } catch (error) {
      login.querySelector('.error').textContent = error.message;
      login.querySelector('button').disabled = false;
    }
  };
} else {
  $('#logout').onclick = async () => {
    try {
      await api(endpoint + '/logout', { method: 'POST' });
      location.replace('/admin/giris');
    } catch (error) { notify(error.message); }
  };
  addEventListener('hashchange', () => { page = 0; refresh(); });
  addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  $('#refresh').onclick = () => refresh();
  $('#dashboard').onclick = handleAction;
  $('#dashboard').onsubmit = updateStatus;
  refresh();
}

async function refresh() {
  try {
    data = await api(endpoint + '/dashboard?page=' + page);
    $('.admin-title h1').textContent = titles[tab()];
    document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('active', a.hash === '#' + tab()));
    const views = {
      ozet: overview, urunler: () => catalog(true), kategoriler: () => catalog(false),
      siparisler: () => orderList(data.orders) + pages(data.stats.total),
      mesajlar: () => (data.messages.map(m => `<article class="panel"><small>${date(m.created_at)}</small>
        <h3>${esc(m.name)} · ${esc(m.phone)}</h3><p class="message">${esc(m.message)}</p></article>`).join('') ||
        '<p>Henüz mesaj yok.</p>') + pages(data.messageCount)
    };
    $('#dashboard').innerHTML = views[tab()]();
  } catch (error) { $('#dashboard').textContent = error.message; }
}

function pages(total) {
  if (total <= 30) return '';
  return `<div class="inline">
    <button class="chip" data-page="-1" ${page ? '' : 'disabled'}>Önceki</button>
    ${page + 1} / ${Math.ceil(total/30)}
    <button class="chip" data-page="1" ${(page+1)*30 >= total ? 'disabled' : ''}>Sonraki</button></div>`;
}

function overview() {
  const stats = data.stats;
  return `<div class="stats">${[
    ['Toplam talep',stats.total], ['Onay bekleyen',stats.pending], ['Onaylanan ve ilerleyen',stats.approved],
    ['Teslim edilen ürün tutarı', money(stats.completed)]
  ].map(([label,value]) => `<div class="panel"><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>
  <div class="admin-title"><h2>Son talepler</h2><a class="more" href="#siparisler">Tümünü gör ${icon('arrow')}</a></div>
  ${orderList(data.orders.slice(0,4))}`;
}

function orderList(orders) {
  if (!orders.length) return '<p>Henüz sipariş talebi yok.</p>';
  return `<p>WhatsApp’ın açılması siparişi onaylamaz. Mesajı alıp müşteriyle görüştükten sonra durumu güncelleyin.</p>` +
    orders.map(o => `<article class="panel order">
      <div><small>#${o.id} · ${date(o.created_at)}</small>
        <h3>${esc(o.name)}</h3>${esc(o.phone)}
        <p>${o.method === 'pickup' ? 'Mağazadan teslim alma · Başakşehir' : `Adrese teslimat · ${esc(o.district)}<br>${esc(o.address)}`}</p>
        ${o.notes ? `<p class="message">Not · ${esc(o.notes)}</p>` : ''}
      </div>
      <div>${o.items.map(item => `<p>${item.quantity} × ${esc(item.name)} · ${money(item.price)} / adet</p>`).join('')}
        <strong>Ürün toplamı · ${money(o.subtotal)}</strong></div>
      <form data-status="${o.id}" class="stack">
        <label>Sipariş durumu<select name="status">${Object.entries(statuses).map(([value,label]) =>
          `<option value="${value}" ${value === o.status ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        <button class="chip">Durumu Güncelle</button>
      </form>
    </article>`).join('');
}

async function updateStatus(event) {
  event.preventDefault();
  const form = event.target;
  try {
    await api(endpoint + '/orders/' + form.dataset.status, { method: 'PATCH', body: { status: form.elements.status.value } });
    await refresh();
    notify('Sipariş durumu güncellendi.');
  } catch (error) { notify(error.message); }
}

function catalog(product) {
  const list = product ? data.products : data.categories;
  return `<button class="btn" data-edit="0">${icon('plus')} ${product ? 'Ürün' : 'Kategori'} Ekle</button>
    ${product ? `<p>Menüde ${list.filter(p => p.published).length} ürün var. ${list.some(p=>!p.published) ? '<button class="more" id="hidden-link">Gizli ürünlere git</button>' : ''}</p>` : ''}
    <div class="panel list">${list.map(p => `<div class="row">
      ${product ? `<img src="${esc(p.image)}" alt="" width="64" height="64" loading="lazy">` : ''}
      <div><b>${esc(p.name)}</b>
        ${product ? `<p>${esc(p.category)} · ${money(p.price)} ${p.xl_price ? ' / XL ' + money(p.xl_price) : ''} · ${!p.published ? '<strong class="private">Gizli</strong>' : p.available ? 'Siparişe açık' : 'Tükendi'} ${p.featured && p.published ? '· Öne çıkan' : ''}</p>`
          : `<p>${data.products.filter(item => item.category_id === p.id).length} ürün</p>`}</div>
      <button class="chip" data-edit="${p.id}">Düzenle</button>
      <button class="icon-btn" data-delete="${p.id}" aria-label="Sil">${icon('trash')}</button>
    </div>`).join('') || '<p>Henüz kayıt yok.</p>'}</div>`;
}

function productInputs(p) {
  return `<label>Kategori<select name="category_id" required><option value="">Seçin</option>
    ${data.categories.map(c => `<option value="${c.id}" ${p.category_id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    <label>Fiyat (TL)<input name="price" inputmode="decimal" value="${p.id ? p.price/100 : ''}" required maxlength="9"></label>
    <label>X-Large fiyatı (TL) · Tek boy için boş bırakın<input name="xl_price" inputmode="decimal" value="${p.xl_price ? p.xl_price/100 : ''}" maxlength="9"></label>
    <label>Açıklama<textarea name="description" minlength="5" maxlength="900" required>${esc(p.description)}</textarea></label>
    <label>Fotoğraf (JPG, PNG veya WebP · en fazla 5 MB)
      <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" ${p.id ? '' : 'required'}></label>
    ${p.id ? '<small>Yeni fotoğraf seçmezseniz mevcut görsel korunur.</small>' : ''}
    <label class="check"><input type="checkbox" name="published" ${p.published !== 0 ? 'checked' : ''}>Menüde göster</label>
    <div class="inline">
    <label class="check"><input type="checkbox" name="available" ${p.available !== 0 ? 'checked' : ''}>Siparişe açık</label>
    <label class="check"><input type="checkbox" name="featured" ${p.featured ? 'checked' : ''}>Öne çıkan</label></div>`;
}

function handleAction(event) {
  if (event.target.id === 'hidden-link') {
    event.preventDefault();
    $('.private')?.scrollIntoView({block:'center'});
    return;
  }
  const button = event.target.closest('button');
  if (!button || button.closest('form')) return;
  if (button.dataset.page) {
    page += Number(button.dataset.page);
    refresh();
    window.scrollTo(0,0);
    return;
  }
  const remove = !!button.dataset.delete;
  const product = tab() === 'urunler';
  const resource = product ? 'products' : 'categories';
  const id = Number(button.dataset.delete || button.dataset.edit);
  const record = data[resource].find(p => p.id === id) || {};
  const label = product ? 'Ürün' : 'Kategori';
  editor.innerHTML = `<form class="stack">
    <div class="admin-title"><h2>${label} ${remove ? 'Sil' : id ? 'Düzenle' : 'Ekle'}</h2>
    <button class="icon-btn" type="button" aria-label="Kapat">${icon('close')}</button></div>
    ${remove ? `<p>“${esc(record.name)}” kaydını silmek istediğinizden emin misiniz?</p>` :
      `<label>${label} adı<input name="name" minlength="2" maxlength="${product ? 90 : 40}" required value="${esc(record.name)}"></label>
      ${product ? productInputs(record) : ''}`}
    <div role="alert" class="error"></div>
    <button class="btn" type="submit">${remove ? 'Evet, Sil' : 'Kaydet'}</button>
  </form>`;
  editor.querySelector('.icon-btn').onclick = () => editor.close();
  editor.showModal();
  editor.querySelector('form').onsubmit = async event => {
    event.preventDefault();
    const form = event.target;
    const body = new FormData(form);
    if (product && !remove) {
      for (const flag of ['available','featured','published']) body.set(flag, form.elements[flag].checked ? '1' : '0');
      if (!form.elements.photo.files.length) body.delete('photo');
    }
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    try {
      await api(`${endpoint}/${resource}${id ? '/' + id : ''}`, {
        method: remove ? 'DELETE' : id ? 'PUT' : 'POST',
        body: remove ? undefined : product ? body : Object.fromEntries(body)
      });
      editor.close();
      await refresh();
      notify(remove ? 'Kayıt silindi.' : 'Değişiklikler kaydedildi.');
    } catch (error) {
      form.querySelector('.error').textContent = error.message;
      submit.disabled = false;
    }
  };
}
