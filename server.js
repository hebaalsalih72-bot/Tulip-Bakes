import express from 'express';
import helmet from 'helmet';
import multer from 'multer';
import { join } from 'node:path';
import { openDatabase, catalog, categories, gallery } from './database/database.js';
import { districts, whatsapp } from './config.js';
import { orders } from './routes/orders.js';
import { session } from './routes/auth.js';
import { admin } from './routes/admin.js';
import { FormError } from './routes/validation.js';
import { layout } from './views/shared.js';
import * as pages from './views/pages.js';
import { loginPage, dashboardPage } from './views/admin.js';

export function createApp(db) {
  const app = express();
  const production = process.env.NODE_ENV === 'production';
  app.set('trust proxy', Number(process.env.TRUST_PROXY || 0));
  app.disable('x-powered-by');
  app.use(helmet({
    contentSecurityPolicy: { directives: {
      'upgrade-insecure-requests': production ? [] : null,
      'style-src': ["'self'"], 'img-src': ["'self'"], 'frame-ancestors': ["'none'"]
    } },
    strictTransportSecurity: production ? undefined : false,
    referrerPolicy: { policy: 'no-referrer' }
  }));
  app.use(express.static(join(import.meta.dirname, 'public'), { maxAge: '1h', index: false }));
  app.get('/uploads/:key.webp', (req,res,next) => {
    const file = db.prepare('SELECT webp FROM uploads WHERE id=?').get(req.params.key);
    if (!file) return next();
    res.type('webp').set('Cache-Control','public, max-age=31536000, immutable').send(Buffer.from(file.webp));
  });

  app.use((req,res,next) => {
    res.set('Cache-Control','no-store');
    next();
  });
  // Mutation requests must originate in this application. CORS is not enabled.
  app.use('/api', (req,res,next) => {
    if (!['GET','HEAD'].includes(req.method) &&
        (req.get('x-tulip') !== '1' || (req.get('sec-fetch-site') && req.get('sec-fetch-site') !== 'same-origin'))) {
      throw new FormError('Geçersiz istek kaynağı.', 403);
    }
    next();
  }, express.json({ limit: '32kb' }));
  app.get('/api/products', (req,res) => res.json(catalog(db)));
  app.use('/api', orders(db));
  app.use('/api/admin', admin(db));
  app.use('/api', (req,res) => res.status(404).json({ error: 'Kayıt bulunamadı.' }));

  app.get('/admin/giris', (req,res) => session(db,req) ? res.redirect('/admin') : res.send(loginPage()));
  app.get('/admin', (req,res) => session(db,req) ? res.send(dashboardPage()) : res.redirect('/admin/giris'));

  function page(path, title, render) {
    app.get(path, (req,res) => res.send(layout(req.path, whatsapp, title, render())));
  }
  page('/', 'El Yapımı Kurabiyeler', () => pages.home(catalog(db), categories(db), gallery(db), whatsapp));
  page('/menu', 'Menü', () => pages.menu(catalog(db), categories(db)));
  page('/favorilerim', 'Favorilerim', () => pages.favorites(catalog(db)));
  page('/hakkimizda', 'Hakkımızda', pages.about);
  page('/galeri', 'Galeri', () => pages.gallery(gallery(db)));
  page('/iletisim', 'İletişim ve Sipariş', () => pages.contact(whatsapp));
  page('/sepetim', 'Sepetim', () => pages.cart(districts));
  app.get('/urun/:id', (req,res,next) => {
    const products = catalog(db);
    const p = products.find(p => String(p.id) === req.params.id);
    if (!p) return next();
    res.send(layout(req.path, whatsapp, p.name, pages.detail(p, products)));
  });
  app.use((req,res) => res.status(404).send(layout(req.path, whatsapp, 'Sayfa bulunamadı', pages.missing)));
  app.use((err,req,res,next) => {
    if (res.headersSent) return next(err);
    if (err instanceof FormError) return res.status(err.status).json({ error: err.message });
    if (err instanceof multer.MulterError) return res.status(400).json({ error: 'Dosya veya alan sınırı aşıldı. Fotoğraf en fazla 5 MB olabilir.' });
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'Geçersiz istek.' });
    console.error('Sunucu hatası', err.code || err.name);
    res.status(500).json({ error: 'İşlem tamamlanamadı. Lütfen tekrar deneyin.' });
  });
  return app;
}

if (import.meta.main) {
  const db = openDatabase();
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 3000);
  const server = createApp(db).listen(port, host, () => {
    console.log(`Tulip Bakes · http://${host}:${port}`);
  });
  for (const signal of ['SIGINT','SIGTERM']) {
    process.once(signal, () => server.close(() => db.close()));
  }
}
