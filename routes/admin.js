import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { authentication } from './auth.js';
import { catalog, categories, transaction } from '../database/database.js';
import { id, stringField, FormError, requireValue, limiter } from './validation.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fileSize: 5 * 1024 * 1024, fields: 8, fieldSize: 5000 }
}).single('photo');

async function convertPhoto(file) {
  if (!file) return null;
  try {
    const photo = sharp(file.buffer, { limitInputPixels: 24000000, failOn: 'error' });
    const info = await photo.metadata();
    if (!['jpeg', 'png', 'webp'].includes(info.format) || info.pages > 1) throw new Error();
    return await photo.rotate().resize(1280,1280,{ fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 }).toBuffer();
  } catch {
    throw new FormError('Geçerli bir JPG, PNG veya WebP fotoğrafı seçin (en fazla 24 megapiksel).');
  }
}

function productFields(data) {
  const name = stringField(data.name, 'Ürün adı', 2, 90);
  requireValue(!/[\r\n]/.test(name), 'Ürün adını tek satırda girin.');
  const description = stringField(data.description, 'Açıklama', 5, 900);
  const category = id(data.category_id);
  requireValue(typeof data.price === 'string' && /^\d{1,6}([.,]\d{1,2})?$/.test(data.price), 'Geçerli bir fiyat girin.');
  const price = Math.round(Number(data.price.replace(',', '.')) * 100);
  requireValue(price > 0, 'Fiyat sıfırdan büyük olmalı.');
  for (const flag of [data.available, data.featured]) {
    requireValue(['0','1'].includes(flag), 'Ürün durumunu kontrol edin.');
  }
  requireValue(['0','1'].includes(data.published), 'Menü görünürlüğünü kontrol edin.');
  requireValue(data.xl_price === undefined || typeof data.xl_price === 'string', 'X-Large fiyatını kontrol edin.');
  const xl = data.xl_price ? Math.round(Number(data.xl_price.replace(',', '.')) * 100) : null;
  requireValue(xl === null || (/^\d{1,6}([.,]\d{1,2})?$/.test(data.xl_price) && xl > 0), 'Geçerli bir büyük boy fiyatı girin.');
  return [category, name, description, price, Number(data.available), Number(data.featured), Number(data.published), xl];
}

function orderList(db, page) {
  const orders = db.prepare('SELECT id,name,phone,method,district,address,notes,subtotal,status,created_at FROM orders ORDER BY id DESC LIMIT 30 OFFSET ?').all(page * 30);
  const items = db.prepare('SELECT name,quantity,price FROM order_items WHERE order_id=? ORDER BY id');
  return orders.map(order => ({ ...order, items: items.all(order.id) }));
}

export function admin(db) {
  const router = Router();
  authentication(router, db);
  router.get('/dashboard', (req,res) => {
    const stats = db.prepare(`SELECT COUNT(*) AS total,
      COUNT(*) FILTER(WHERE status='pending') AS pending,
      COUNT(*) FILTER(WHERE status IN ('confirmed','preparing','completed')) AS approved,
      COALESCE(SUM(subtotal) FILTER(WHERE status='completed'),0) AS completed
      FROM orders`).get();
    const page = Number(req.query.page || 0);
    requireValue(Number.isInteger(page) && page >= 0 && page < 10000000, 'Geçersiz sayfa.');
    const messages = db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 30 OFFSET ?').all(page * 30);
    res.json({ products: catalog(db,true), categories: categories(db,true), stats, orders: orderList(db, page),
      messages, messageCount: db.prepare('SELECT COUNT(*) AS n FROM messages').get().n });
  });

  const saveProduct = async (req,res) => {
    const itemId = req.params.id ? id(req.params.id) : null;
    const fields = productFields(req.body || {});
    const webp = await convertPhoto(req.file);
    const result = transaction(db, () => {
      const current = itemId ? db.prepare('SELECT image FROM products WHERE id=?').get(itemId) : null;
      requireValue(!itemId || current, 'Ürün bulunamadı.', 404);
      requireValue(current || webp, 'Yeni ürün için fotoğraf yükleyin.');
      requireValue(db.prepare('SELECT id FROM categories WHERE id=?').get(fields[0]), 'Kategori bulunamadı.');
      let image = current?.image;
      if (webp) {
        const key = randomUUID();
        db.prepare('INSERT INTO uploads(id,webp) VALUES(?,?)').run(key, webp);
        image = '/uploads/' + key + '.webp';
      }
      if (current) {
        db.prepare(`UPDATE products SET category_id=?, name=?, description=?, price=?, available=?, featured=?, published=?, xl_price=?, image=? WHERE id=?`)
          .run(...fields, image, itemId);
        return itemId;
      }
      return db.prepare(`INSERT INTO products(category_id,name,description,price,available,featured,published,xl_price,image) VALUES(?,?,?,?,?,?,?,?,?)`)
        .run(...fields, image).lastInsertRowid;
    });
    res.status(itemId ? 200 : 201).json({ id: result });
  };
  const uploadLimit = limiter(100);
  router.post('/products', uploadLimit, upload, saveProduct);
  router.put('/products/:id', uploadLimit, upload, saveProduct);
  router.delete('/products/:id', (req,res) => {
    requireValue(db.prepare('DELETE FROM products WHERE id=?').run(id(req.params.id)).changes, 'Ürün bulunamadı.', 404);
    res.json({ ok: true });
  });

  function saveCategory(req,res) {
    const name = stringField(req.body?.name, 'Kategori adı', 2, 40);
    const itemId = req.params.id ? id(req.params.id) : null;
    requireValue(!categories(db,true).some(c => c.id !== itemId && c.name.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr')),
      'Bu kategori zaten var.', 409);
    if (itemId) {
      requireValue(db.prepare('UPDATE categories SET name=? WHERE id=?').run(name, itemId).changes, 'Kategori bulunamadı.', 404);
      return res.json({id: itemId});
    }
    res.status(201).json({id: db.prepare('INSERT INTO categories(name) VALUES(?)').run(name).lastInsertRowid});
  }
  router.post('/categories', saveCategory);
  router.put('/categories/:id', saveCategory);
  router.delete('/categories/:id', (req,res) => {
    const itemId = id(req.params.id);
    requireValue(!db.prepare('SELECT id FROM products WHERE category_id=?').get(itemId), 'Önce bu kategorideki ürünleri başka bir kategoriye taşıyın.', 409);
    requireValue(db.prepare('DELETE FROM categories WHERE id=?').run(itemId).changes, 'Kategori bulunamadı.', 404);
    res.json({ok:true});
  });
  router.patch('/orders/:id', (req,res) => {
    const status = req.body?.status;
    requireValue(['pending','confirmed','preparing','completed','cancelled'].includes(status), 'Geçersiz durum.');
    requireValue(db.prepare('UPDATE orders SET status=? WHERE id=?').run(status,id(req.params.id)).changes, 'Talep bulunamadı.', 404);
    res.json({ok:true});
  });
  return router;
}
