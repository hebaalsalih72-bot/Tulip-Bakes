// All external requests, including wa.me, are intercepted before they leave Chrome.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fixture } from './fixture.js';

const { base, user, db, close } = await fixture();
const issues = [];
const links = new Set();
const whatsapp = [];
let browser;
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });
  const context = await browser.newContext({ baseURL: base, reducedMotion: 'reduce' });
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === base) return route.continue();
    if (url.origin === 'https://wa.me') {
      whatsapp.push(url);
      return route.fulfill({ status:200, contentType:'text/html', body:'<p>WhatsApp test</p>' });
    }
    issues.push(url.href);
    await route.abort();
  });
  const p = await context.newPage();
  p.setDefaultTimeout(5500);
  p.on('pageerror', error => issues.push(error.message));
  p.on('console', msg => { if (msg.type() === 'error') issues.push(msg.text()); });
  p.on('response', res => { if (res.status() >= 400) issues.push(res.status() + ' ' + res.url()); });
  const el = s => p.locator(s);
  const click = s => el(s).first().click();
  const input = (name, value) => el(`form [name="${name}"]`).fill(value);
  const visible = s => el(s).first().waitFor({state:'visible'});
  const text = s => el(s).first().innerText();
  const shot = name => p.screenshot({path:'test-results/'+name+'.png'});
  mkdirSync('test-results',{recursive:true});
  const fit = async label => {
    const extra = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(extra <= 1, label + ' overflow ' + extra);
  };
  for (const width of [1440, 1024, 768, 390, 320]) {
    await p.setViewportSize({ width, height:900 });
    for (const path of ['/','/menu','/urun/13','/galeri','/hakkimizda','/sepetim','/iletisim','/favorilerim']) {
      const response = await p.goto(path);
      assert.equal(response.status(),200);
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.querySelectorAll('img[src]'), img => {
          img.loading='eager';
          return img.decode();
        }));
      });
      for (const href of await el('a[href]').evaluateAll(a => a.map(n=>n.getAttribute('href')))) links.add(href);
      await fit(width + ' ' + path);
      if (path === '/' && [1440,390,1024].includes(width)) await shot('home-'+width);
    }
  }
  for (const href of links) {
    if (href.startsWith('https://wa.me/')) {
      assert.equal(new URL(href).pathname,'/905822031809');
      continue;
    }
    if (!href.startsWith('/')) continue;
    const response = await context.request.get(href);
    assert.equal(response.status(),200,href);
  }
  console.log('Sayfalar, fotoğraflar, bağlantılar ve 5 ekran boyutu geçti.');
  await p.setViewportSize({width:390,height:844});
  await p.goto('/');
  await click('#toggle-nav');
  await click('nav a[href="/menu"]');
  await visible('#menu');
  await click('[data-filter="7"]');
  assert.equal(await el('.card:visible').count(),2);
  await el('.search input').fill('buyuk');
  assert.equal(await el('.card:visible').count(),1);
  await el('.search input').fill('zzzz');
  await click('#reset');
  assert.equal(await el('.card:visible').count(),13);
  await click('#search-open');
  await input('q','Lotus');
  await click('#search-dialog .btn');
  await p.waitForURL('**/menu?q=Lotus');
  await visible('.card:visible');
  assert.equal(await el('.card:visible').count(),1);
  await click('.card:visible .fav');
  await click('.hearts');
  await visible('#saved');
  assert.equal(await el('.card:visible').count(),1);
  await click('.card:visible h3 a');
  await visible('#quantity');
  await click('.product [data-size=xl]');
  assert.equal(await text('.amount'),'130 TL');
  await click('[data-delta="1"]');
  await click('.product .add');
  assert.equal(await text('#count'),'2');
  await click('.bag');
  await visible('.item');
  assert.equal(await text('#subtotal'),'260 TL');
  await click('[data-change="-1"]');
  assert.equal(await text('#subtotal'),'130 TL');
  await click('[data-change="1"]');
  await click('[data-change="0"]');
  await visible('.empty');
  await click('.empty .btn');
  await click('[data-add="13"]');
  await click('[data-id="13"] [data-size=xl]');
  await click('[data-add="13"]');
  await click('[data-add="21"]');
  await click('.bag');
  await visible('.item');
  await p.reload();
  await visible('.item');
  assert.equal(await text('#subtotal'),'679 TL');
  assert.equal(await el('.item').count(),3);
  await fit('mobile cart');
  await shot('cart-mobile');
  console.log('Mobil gezinme, kategori, arama, favoriler, adet ve sepet geçti.');

  for (const method of ['pickup','delivery']) {
    await p.goto('/sepetim');
    await visible('.item');
    await click(`[value="${method}"]`);
    await input('name','Test Müşteri');
    await input('phone','05550000000');
    await input('notes','Test notu');
    if (method === 'delivery') {
      await el('[name=district]').selectOption('Başakşehir');
      await input('address','Örnek teslimat adresi');
      assert.ok(await el('#fee').isVisible());
      await p.setViewportSize({ width:1280, height:1024 });
      await shot('cart');
    } else {
      assert.ok(!await el('#address').isVisible() && !await el('#fee').isVisible());
    }
    await click('[form=order]');
    await p.waitForURL('https://wa.me/**');
    const url = whatsapp.at(-1);
    assert.equal(url.pathname,'/905822031809');
    const message = url.searchParams.get('text');
    assert.ok(message.includes('679 TL') && message.includes('Test notu'));
    for (const value of ['Classic · Standart','Classic · X-Large','Mini Kutu']) assert.ok(message.includes(value));
    assert.equal(message.includes('Örnek teslimat adresi'),method==='delivery');
  }
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM orders WHERE status='pending'").get().n,2);
  await p.goto('/galeri');
  await click('.gallery-item');
  await visible('#lightbox');
  await p.keyboard.press('ArrowRight');
  assert.match(await text('#lightbox span'),/kutusu/);
  await click('[data-step="-1"]');
  await click('#lightbox [data-close]');
  await p.goto('/iletisim');
  await input('name','Test Müşteri');
  await input('phone','05550000000');
  await input('message','Merhaba Tulip Bakes');
  await click('#contact button');
  await visible('.status:not(:empty)');
  assert.match(await text('.status'),/ulaştı/);
  console.log('İki WhatsApp yönlendirmesi, galeri ve iletişim formu geçti.');

  await p.goto('/admin');
  await input('username',user.username);
  await input('password',user.password);
  await click('#login button');
  await visible('.stats');
  await shot('dashboard');
  await click('[href="#siparisler"]');
  await visible('.order');
  await el('[name=status]').first().selectOption('confirmed');
  await click('.order button');
  await p.waitForFunction(() => document.querySelector('option[selected]')?.value === 'confirmed');
  await click('[href="#mesajlar"]');
  await visible('.message');
  assert.equal(await text('.message'),'Merhaba Tulip Bakes');
  const save = async () => {
    await click('#editor [type=submit]');
    await el('#editor').waitFor({state:'hidden'});
  };
  await click('[href="#kategoriler"]');
  await click('[data-edit="0"]');
  await input('name','Deneme kategori');
  await save();
  await visible('[data-edit="9"]');
  await click('[href="#urunler"]');
  await visible('.row img');
  await click('[data-edit="0"]');
  await input('name','Yeni ürün');
  await el('[name=category_id]').selectOption('9');
  await input('price','150,75');
  await input('description','Deneme ürün açıklaması');
  await el('[name=photo]').setInputFiles('public/images/classic.webp');
  await click('[name=featured]');
  await save();
  await visible('[data-edit="26"]');
  const row = el('.row:has([data-edit="26"])');
  assert.match(await row.innerText(),/150,75 TL/);
  await row.locator('img').evaluate(img=>img.decode());
  await click('[data-edit="26"]');
  await input('price','180');
  await click('[name=available]');
  await save();
  await p.waitForFunction(()=>document.body.textContent.includes('Tükendi'));
  await p.setViewportSize({width:375,height:812});
  await fit('admin products');
  await shot('admin-mobile');
  await click('[data-delete="26"]');
  await save();
  await el('[data-edit="26"]').waitFor({ state:'detached' });
  await click('[href="#kategoriler"]');
  await el('.row img').first().waitFor({state:'detached'});
  await click('[data-delete="9"]');
  await save();
  await el('[data-edit="9"]').waitFor({ state:'detached' });
  await click('[href="#ozet"]');
  await visible('.stats');
  await fit('admin home');
  await click('#logout');
  await visible('#login');
  console.log('Yönetici girişi, sipariş durumu, mesajlar, fotoğraf, ürün ve kategori işlemleri ile çıkış geçti.');
  assert.deepEqual(issues,[]);
  console.log('Tarayıcı hatası yok. WhatsApp istekleri test içinde yakalandı, mesaj gönderilmedi.');
} finally {
  await browser?.close();
  await close();
}
