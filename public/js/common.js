export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}
export const money = value => (value / 100).toLocaleString('tr-TR', {
  minimumFractionDigits: value % 100 ? 2 : 0
}) + ' TL';

export function variant(product, size) {
  if (!product) return null;
  if (product.xl_price == null) return size === 'single' ? product : null;
  if (!['standard','xl'].includes(size)) return null;
  const xl = size === 'xl';
  return { ...product, name: product.name + (xl ? ' · X-Large' : ' · Standart'),
    price: xl ? product.xl_price : product.price };
}

export function normalize(text) {
  return text.toLocaleLowerCase('tr-TR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replaceAll('ı', 'i').trim();
}

export async function api(url, { method = 'GET', body } = {}) {
  const headers = { 'X-Tulip': '1' };
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(url, { method, headers, body });
  } catch {
    throw new Error('Bağlantınızı kontrol edip tekrar deneyin.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && location.pathname === '/admin') location.replace('/admin/giris');
    throw new Error(data.error || 'İşlem tamamlanamadı. Lütfen tekrar deneyin.');
  }
  return data;
}

let timer;
export function notify(text, cartLink = false) {
  const toast = document.querySelector('#toast');
  toast.textContent = text;
  if (cartLink) {
    const link = document.createElement('a');
    link.href = '/sepetim';
    link.textContent = 'Sepete git';
    toast.append(' ', link);
  }
  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { toast.hidden = true; }, 3500);
}
