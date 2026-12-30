// Export the live, public menu as a shareable PNG. No customer data is loaded.
import { once } from 'node:events';
import { chromium } from 'playwright';
import { openDatabase } from '../database/database.js';
import { createApp } from '../server.js';
import { whatsapp } from '../config.js';

const db = openDatabase();
const server = createApp(db).listen(0,'127.0.0.1');
await once(server,'listening');
let browser;
try {
  browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
  const page = await browser.newPage({viewport:{width:1120,height:1800}, deviceScaleFactor:1.5});
  await page.goto('http://127.0.0.1:' + server.address().port + '/menu');
  await page.evaluate(async phone => {
    document.body.classList.add('poster');
    const top = document.querySelector('.menu-intro');
    top.replaceChildren(document.querySelector('.brand'));
    const title = document.createElement('h1');
    title.textContent = 'Tulip Bakes';
    const subtitle = document.createElement('div');
    subtitle.textContent = 'BAŞAKŞEHİR  ·  İSTANBUL';
    top.append(title, subtitle);
    const line = document.createElement('div');
    line.className = 'poster-foot';
    line.textContent = 'WhatsApp   ·   ' + phone;
    document.querySelector('main').append(line);
    for (const group of document.querySelectorAll('.menu-group')) {
      const cards = Array.from(group.querySelectorAll('.card'));
      const dual = cards.every(c => c.querySelector('.sizes') && !c.querySelector('.add').disabled);
      const labels = cards.map(c => Array.from(c.querySelectorAll('[data-size]')).map(b=>b.dataset.label).join('|'));
      if (dual && new Set(labels).size === 1) {
        group.classList.add('shared-price');
        const bar = document.createElement('div');
        bar.className = 'price-band';
        for (const btn of cards[0].querySelectorAll('[data-size]')) {
          const label = document.createElement('span');
          label.textContent = btn.textContent + '  ';
          const price = document.createElement('b');
          price.textContent = btn.dataset.label;
          label.append(price);
          bar.append(label);
        }
        group.append(bar);
      } else {
        for (const card of cards) {
          const amount = card.querySelector('[data-amount]');
          if (card.querySelector('.add').disabled) amount.textContent = 'Tükendi';
          else if (card.querySelector('.sizes')) amount.textContent = Array.from(card.querySelectorAll('[data-size]')).map(b=> b.textContent + ' ' + b.dataset.label).join(' · ');
        }
      }
    }
    await Promise.all(Array.from(document.images, img => { img.loading = 'eager'; return img.decode(); }));
    await document.fonts.ready;
  }, whatsapp.label);
  await page.locator('main').screenshot({path:'Tulip-Bakes-Menu.png'});
  console.log('Tulip-Bakes-Menu.png hazır.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
  db.close();
}
