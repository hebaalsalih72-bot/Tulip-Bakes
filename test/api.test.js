import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fixture } from './fixture.js';
import { openDatabase } from '../database/database.js';
import { districts } from '../config.js';
import { setupAdmin } from '../routes/auth.js';

let app, cookie;
before(async () => { app = await fixture(); });
after(async () => { await app?.close(); });
async function call(path, method='GET', body, status=200, session=cookie) {
  const headers = { 'x-tulip': '1' };
  if (session) headers.cookie = session;
  if (body && !(body instanceof FormData)) {
    headers['content-type']='application/json';
    body = JSON.stringify(body);
  }
  const res = await fetch(app.base + '/api/' + path, { headers, body, method });
  const result = await res.json();
  assert.equal(res.status, status, path + ' ' + JSON.stringify(result).slice(0,100));
  if (path === 'admin/login' && res.ok) {
    const header = res.headers.get('set-cookie');
    assert.match(header,/HttpOnly/);
    assert.match(header,/SameSite=Strict/);
    cookie = header.split(';')[0];
  }
  return result;
}
const key = () => randomBytes(16).toString('hex');
const customer = { name:'Test Müşteri', phone:'05550000000' };
const order = {
  ...customer, method:'delivery', district:'Başakşehir', address:'Örnek teslimat adresi', notes:'Çikolata & fıstık',
  items:[{id:13,size:'standard',price:9900,quantity:2},{id:13,size:'xl',price:13000,quantity:1},{id:25,size:'single',price:139900,quantity:1}]
};
const orderCount = () => app.db.prepare('SELECT COUNT(*) AS n FROM orders').get().n;
const submit = (body, status=201) => call('orders','POST',{ ...order, key:key(), ...body },status);

test('13 ürün, 18 seçenek, tüm detaylar, fotoğraflar ve sayfalar', async () => {
  const products = await call('products');
  assert.deepEqual(products.map(p => p.price / 100),[99,99,99,99,99,470,990,1399,450,850,550,840,1399]);
  assert.deepEqual(products.filter(p=>p.xl_price).map(p=>p.xl_price/100),[130,130,130,130,130]);
  assert.equal((await fetch(app.base+'/urun/1')).status,404);
  await submit({items:[{id:1,size:'single',price:16000,quantity:1}]},409);
  for (const path of ['/', '/menu','/hakkimizda','/galeri','/sepetim','/iletisim','/favorilerim',...products.map(p=>'/urun/'+p.id)]) {
    const res = await fetch(app.base + path);
    assert.equal(res.status,200);
    assert.match(await res.text(),/lang="tr"/);
  }
  for (const p of products) {
    const res = await fetch(app.base + p.image);
    assert.equal(res.headers.get('content-type'),'image/webp');
    assert.ok((await res.arrayBuffer()).byteLength > 1000);
  }
  assert.equal((await fetch(app.base+'/urun/0')).status,404);
  assert.equal((await fetch(app.base+'/data/tulip.sqlite')).status,404);
  assert.equal(districts.length,25);
});

test('Oturum koruması, yanlış giriş, parola özeti ve istek kaynağı', async () => {
  await call('admin/dashboard','GET',undefined,401);
  await call('admin/products/1','DELETE',undefined,401);
  const result = await fetch(app.base+'/admin', {redirect:'manual'});
  assert.equal(result.headers.get('location'),'/admin/giris');
  assert.equal((await fetch(app.base+'/api/contact',{method:'POST'})).status,403);
  await call('admin/login','POST',{ ...app.user,password:'yanlış' },401);
  await call('admin/login','POST',app.user);
  const admin = app.db.prepare('SELECT * FROM admins').get();
  assert.ok(!admin.password_hash.includes(app.user.password));
  const all = (await call('admin/dashboard')).products;
  assert.equal(all.length,25);
  assert.deepEqual(all.filter(p=>!p.published).map(p=>p.price/100),[160,175,180,185,190,190,195,195,190,200,195,230]);
});

test('Avrupa Yakası teslimatı, doğru WhatsApp mesajı, yinelenen talep kontrolü', async () => {
  const idempotent = key();
  const result = await submit({ key:idempotent, subtotal:1, status:'confirmed' });
  assert.equal(result.status,'pending');
  assert.equal(result.id,(await submit({key:idempotent})).id);
  assert.equal(orderCount(),1);
  const link = new URL(result.url);
  assert.equal(link.origin + link.pathname,'https://wa.me/905822031809');
  const text = link.searchParams.get('text');
  for (const expected of ['2x Classic · Standart','99 TL','198 TL','1x Classic · X-Large','130 TL','1x Büyük Buket',
    'Ürün Toplamı: 1.727 TL',order.name,order.phone,order.notes,order.district,order.address,'Adrese Teslimat']) {
    assert.ok(text.includes(expected),expected);
  }
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM order_items').get().n,3);
  await submit({key:idempotent,name:'Diğer'},409);
});

test('Mağazadan teslim almada adres gerekmiyor ve kaydedilmiyor', async () => {
  const {url} = await submit({ method:'pickup' });
  const text = new URL(url).searchParams.get('text');
  assert.match(text,/Mağazadan Teslim Alma/);
  assert.ok(!text.includes(order.address) && !text.includes('ücret'));
  assert.equal(app.db.prepare('SELECT address FROM orders WHERE method=?').get('pickup').address,null);
});

test('Geçersiz alan, fiyat, adet ve ürünlerde hiçbir kısmi kayıt kalmıyor', async () => {
  for (const invalid of [{phone:'555'},{method:'other'},{district:'Kadıköy'},{address:''},{items:[]},
    {items:[order.items[0], order.items[0]]},{items:[{id:1,quantity:0}]},{items:[{id:1,quantity:1.3}]}]) {
    await submit(invalid,400);
  }
  await submit({items:[{id:13,size:'standard',price:1,quantity:1}]},409);
  await submit({items:[{id:199,size:'single',quantity:1}]},409);
  await submit({items:[{id:13,size:'xl',price:9900,quantity:1}]},409);
  assert.equal(orderCount(),2);
});

function form(category, file, available = true, price='99,50') {
  const data = new FormData();
  const fields = { name:'Deneme <özel>', category_id: category, price, description:'Çikolata ve fıstık', featured:'1', published:'1', available:available?'1':'0' };
  for (const [k,v] of Object.entries(fields)) data.append(k,v);
  if (file) data.append('photo',new Blob([file],{type:'image/png'}),'test.png');
  return data;
}

test('Kategori ve ürün işlemleri, gerçek fotoğraf dönüşümü, stok ve sipariş geçmişi', async () => {
  const categories = 'admin/categories';
  const {id} = await call(categories,'POST',{name:'Denemeler'},201);
  await call(categories+'/'+id,'PUT',{name:'Yeni kategori'});
  await call('admin/products','POST',form(id,'fake'),400);
  const photo = readFileSync('public/images/tulip-bakes.png');
  const created = await call('admin/products','POST',form(id,photo),201);
  const path = 'admin/products/' + created.id;
  const product = (await call('products')).find(p => p.id === created.id);
  assert.equal(product.price,9950);
  assert.equal(product.category,'Yeni kategori');
  assert.equal(product.featured,1);
  assert.match(await (await fetch(app.base+'/urun/'+product.id)).text(),/Deneme &lt;özel&gt;/);
  const res = await fetch(app.base+product.image);
  assert.equal(res.headers.get('content-type'),'image/webp');
  assert.equal(Buffer.from(await res.arrayBuffer()).toString('ascii',8,12),'WEBP');
  await call(categories+'/'+id,'DELETE',undefined,409);
  const items = [{id:product.id,quantity:2,size:'single',price:9950}];
  const saved = await submit({items});
  await call(path,'PUT',form(id,null,false,'109'));
  await submit({items:[{ ...items[0],price:10900 }]},409);
  await call(path,'DELETE');
  await call(categories+'/'+id,'DELETE');
  await call('admin/orders/'+saved.id,'PATCH',{status:'confirmed'});
  const dashboard = await call('admin/dashboard');
  assert.equal(dashboard.orders[0].items[0].price,9950);
  assert.equal(dashboard.stats.approved,1);
  assert.equal(dashboard.stats.pending,2);
  assert.equal(dashboard.stats.completed,0);
  assert.equal(dashboard.products.length,25);
});

test('Yönetici iki boyun fiyatlarını değiştirebilir ve ürünü menüden gizleyebilir', async () => {
  const data = form(5,null,true,'105');
  data.set('xl_price','144,50');
  await call('admin/products/13','PUT',data);
  let p = (await call('products')).find(item => item.id === 13);
  assert.equal(p.price,10500);
  assert.equal(p.xl_price,14450);
  await submit({},409);
  data.set('published','0');
  await call('admin/products/13','PUT',data);
  assert.ok(!(await call('products')).some(item=>item.id===13));
  assert.equal((await fetch(app.base+'/urun/13')).status,404);
  await submit({items:[{id:13,price:14450,size:'xl',quantity:1}]},409);
  assert.equal((await call('admin/dashboard')).products.find(item=>item.id===13).xl_price,14450);
});

test('Mesajlar panelde görünür, SQLite tekrar açıldığında kayıtlar korunur', async () => {
  await call('contact','POST',{...customer,message:'Deneme mesajı'},201);
  assert.equal((await call('admin/dashboard')).messages[0].message,'Deneme mesajı');
  const reopened = openDatabase(app.dir);
  assert.equal(reopened.prepare('SELECT COUNT(*) n FROM orders').get().n,3);
  assert.equal(reopened.prepare('SELECT COUNT(*) n FROM products').get().n,25);
  assert.deepEqual(reopened.prepare('PRAGMA foreign_key_check').all(),[]);
  assert.equal(reopened.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
  reopened.close();
});

test('Çıkış, parola sıfırlama ve eski oturumun geçersiz kılınması', async () => {
  await call('admin/logout','POST');
  await call('admin/dashboard','GET',undefined,401);
  await call('admin/login','POST',app.user);
  await setupAdmin(app.db, app.user.username, key(), true);
  await call('admin/dashboard','GET',undefined,401);
});
