import { Router } from 'express';
import { transaction } from '../database/database.js';
import { money, variant } from '../public/js/common.js';
import { districts, whatsapp } from '../config.js';
import { requireValue, stringField, identity, limiter } from './validation.js';

function message(order, items) {
  const delivery = order.method === 'delivery';
  return [
    'Merhaba Tulip Bakes! 🌷', '', 'Yeni bir sipariş vermek istiyorum.',
    `Talep no: #${order.id}`, `Ad soyad: ${order.name}`, `Telefon: ${order.phone}`,
    '', 'Sipariş Detayları:',
    ...items.map(p => `- ${p.quantity}x ${p.name} (birim ${money(p.price)}) = ${money(p.price * p.quantity)}`),
    '', `Ürün Toplamı: ${money(order.subtotal)}`,
    `Teslimat Yöntemi: ${delivery ? 'Adrese Teslimat' : 'Mağazadan Teslim Alma'}`,
    ...(delivery ? [`İlçe: ${order.district}`, `Adres: ${order.address}`] : ['Teslim yeri: Başakşehir, İstanbul']),
    ...(order.notes ? [`Sipariş notu: ${order.notes}`] : []),
    '', delivery ? 'Teslimat ücretini öğrenmek ve siparişimi onaylamak istiyorum.'
      : 'Teslim alma konumunu ve saatini öğrenmek, siparişimi onaylamak istiyorum.',
    '', 'Teşekkürler!'
  ].join('\n');
}

function saveOrder(db, body) {
  const { name, phone } = identity(body);
  const { method, items, key } = body;
  requireValue(['pickup', 'delivery'].includes(method), 'Teslimat yöntemini seçin.');
  const district = method === 'delivery' ? body.district : null;
  if (method === 'delivery') requireValue(districts.includes(district), 'Avrupa Yakası’ndan bir ilçe seçin.');
  const address = method === 'delivery' ? stringField(body.address, 'Açık adres', 10, 350) : null;
  const notes = stringField(body.notes ?? '', 'Sipariş notu', 0, 300);
  requireValue(typeof key === 'string' && /^[a-f0-9]{32}$/.test(key), 'Geçersiz talep kodu.');
  requireValue(Array.isArray(items) && items.length && items.length <= 60, 'Sepetinize 1–60 farklı çeşit ekleyebilirsiniz.');
  const seen = new Set();
  const lookup = db.prepare('SELECT id,name,price,xl_price,available FROM products WHERE id=? AND published=1');
  const rows = items.map(item => {
    requireValue(Number.isSafeInteger(item?.id) && typeof item.size === 'string', 'Ürün veya boy seçimi geçersiz.');
    const code = item.id + ':' + item.size;
    requireValue(!seen.has(code) &&
      Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 99, 'Sepetteki adetleri kontrol edin.');
    seen.add(code);
    const p = variant(lookup.get(item.id), item.size);
    requireValue(p?.available && p.price === item.price,
      'Bir ürünün fiyatı veya stok durumu değişti. Lütfen sepeti yenileyin.', 409);
    return { ...p, quantity: item.quantity };
  });
  const subtotal = rows.reduce((sum, p) => sum + p.price * p.quantity, 0);
  // Repeat requests do not insert a second order. Never return saved customer data.
  const inserted = db.prepare(`INSERT INTO orders
    (request_key,name,phone,method,district,address,notes,subtotal)
    VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(request_key) DO NOTHING`)
    .run(key, name, phone, method, district, address, notes, subtotal);
  const order = db.prepare('SELECT * FROM orders WHERE request_key=?').get(key);
  if (inserted.changes) {
    const insert = db.prepare('INSERT INTO order_items (order_id,product_id,name,price,quantity) VALUES (?,?,?,?,?)');
    for (const p of rows) insert.run(order.id, p.id, p.name, p.price, p.quantity);
  } else {
    const saved = db.prepare('SELECT product_id AS id,name,price,quantity FROM order_items WHERE order_id=? ORDER BY id').all(order.id);
    requireValue(order.status === 'pending' && order.name === name && order.phone === phone &&
      order.method === method && order.district === district && order.address === address &&
      order.notes === notes && saved.length === rows.length &&
      saved.every((p,i) => Object.keys(p).every(k => p[k] === rows[i][k])),
      'Bu talep zaten işlendi. Lütfen sepeti yenileyin.', 409);
  }
  return { id: order.id, status: order.status,
    url: `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(message(order, rows))}` };
}

export function orders(db) {
  const api = Router();
  api.post('/orders', limiter(20), (req,res) => {
    const result = transaction(db, () => saveOrder(db, req.body || {}));
    res.status(201).json(result);
  });
  api.post('/contact', limiter(10), (req,res) => {
    const { name, phone } = identity(req.body || {});
    const text = stringField(req.body.message, 'Mesaj', 5, 1000);
    db.prepare('INSERT INTO messages(name, phone, message) VALUES (?,?,?)').run(name, phone, text);
    res.status(201).json({ ok: true });
  });
  return api;
}
