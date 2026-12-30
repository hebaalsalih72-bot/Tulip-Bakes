import { icon } from '../public/js/icons.js';
import { money, esc } from '../public/js/common.js';
import { intro, overline, menuLink, whatsapp, cards, stock, fav, addButton, galleryGrid, delivery, sizeOptions } from './shared.js';

const heading = (title, url, label) => `<div class="heading">
  <h2>${title}</h2>${url ? `<a class="more" href="${url}">${label} ${icon('arrow')}</a>` : ''}</div>`;

export function home(products, categories, photos, wa) {
  const featured = products.filter(p => p.featured);
  return `<section class="hero">
    <picture><source media="(max-width: 1024px)" srcset="/images/hero-small.webp">
      <img src="/images/hero.webp" alt="Bol çikolatalı, yumuşak Tulip Bakes kurabiyeleri" fetchpriority="high"></picture>
    <div class="wrap">
      <div class="hero-copy">
        ${overline('El Yapımı Kurabiyeler')}
        <h1>Mutluluğun<br><em>En Tatlı Hali!</em></h1>
        <p>Her lokmada taze, yumuşacık ve bol çikolatalı kurabiye keyfi.</p>
        <div class="hero-links">${menuLink}${whatsapp(wa)}</div>
      </div>
    </div>
  </section>
  <div class="wrap">
    ${featured.length ? `<section class="featured">${heading('Çok Sevilenler', '/menu', 'Tüm Menüyü Gör')}${cards(featured)}</section>` : ''}
    <section class="categories"><h2>Hangi lezzet?</h2><div class="filters">
      ${categories.map(c => `<a class="chip" href="/menu?kategori=${c.id}">${esc(c.name)}</a>`).join('')}
    </div></section>
    <section class="story">
      <img src="/images/kitchen.webp" loading="lazy" alt="Tepside çikolata parçalı kurabiye hamurlarının hazırlanışı">
      <div>${overline('Hakkımızda')}<h2>Tulip Bakes mutfağı</h2>
      <p>Başakşehir’deki mutfağımızda tek bir lezzete odaklanıyoruz. Kenarları hafif kıtır, ortası yumuşacık kurabiyeler…</p>
      <a href="/hakkimizda" class="more">Bizi Tanıyın ${icon('arrow')}</a></div>
    </section>
    <section class="gallery-section">${heading('Galeriden', '/galeri', 'Tüm Galeriyi Gör')}${galleryGrid(photos.slice(0, 4), true)}</section>
    ${delivery()}
  </div>`;
}

export function menu(products, categories) {
  return `<div class="menu-intro intro wrap">${overline('Tulip Bakes')}<h1>Menümüz</h1></div>
    <div class="wrap section" id="menu">
      <div class="catalog-tools">
        <div class="filters">
          <button class="chip" data-filter="0" aria-pressed="true">Tümü</button>
          ${categories.map(c => `<button class="chip" data-filter="${c.id}" aria-pressed="false">${esc(c.name)}</button>`).join('')}
        </div>
        <label class="search">${icon('search')}<input type="search" maxlength="80" aria-label="Menüde ara" placeholder="Menüde ara…"></label>
      </div>
      <div class="menu-board">
        ${categories.map(c => {
          const group = products.filter(p => p.category_id === c.id);
          const kind = c.id === 6 ? 'boxes' : c.id === 7 ? 'minis' : c.id === 8 ? 'bouquets' : 'flavors';
          return `<section class="menu-group ${kind}"><h2>${icon('tulip')}${esc(c.name)}${icon('tulip')}</h2>
            ${cards(group,true,true)}</section>`;
        }).join('')}
      </div>
      <div class="empty" hidden><h2>Ürün bulunamadı</h2><button class="btn" id="reset">Filtreleri temizle</button></div>
    </div>`;
}

export function favorites(products) {
  return `${intro('Favorilerim')}<div id="favorites" class="wrap section">
    <div hidden id="saved">${cards(products, true)}</div>
    <div class="empty" hidden>${icon('heart')}<h2>Henüz bir favoriniz yok</h2>
    <p>Beğendiğiniz kurabiyeleri kalp simgesine dokunarak kaydedin.</p>${menuLink}</div></div>`;
}

export function detail(p, products) {
  const related = products.filter(other => other.id !== p.id && other.available)
    .sort((a,b) => Number(b.category_id === p.category_id) - Number(a.category_id === p.category_id)).slice(0, 4);
  return `<div class="wrap section">
    <a href="/menu" class="more return">${icon('back')} Menüye Dön</a>
    <section class="product">
      <img class="${p.image.startsWith('/images/menu/') ? 'cutout' : ''}" src="${esc(p.image)}" alt="${esc(p.name)}">
      <div>${overline(p.category)}<h1>${esc(p.name)}</h1>
        ${stock(p)}
        <p>${esc(p.description)}</p>
        ${sizeOptions(p)}
        <strong class="amount" data-amount>${money(p.price)}</strong>
        <div class="buy">
          <div class="qty"><button data-delta="-1" aria-label="Adedi azalt" disabled>${icon('minus')}</button>
          <output id="quantity">1</output><button data-delta="1" aria-label="Adedi artır">${icon('plus')}</button></div>
          ${addButton(p)}${fav(p.id)}
        </div>
        <small>İçerik ve alerjen bilgisi için sipariş vermeden önce <a href="/iletisim">bize ulaşın</a>.</small>
      </div>
    </section>
    ${related.length ? `${heading('Bunları da Sevebilirsiniz')}${cards(related)}` : ''}
  </div>`;
}

export function about() {
  return `${intro('Hakkımızda')}<div class="wrap section">
    <section class="story">
      <img src="/images/kitchen.webp" alt="Fırına girmeden önce çikolatalı hamurlar">
      <div>${overline('Başakşehir, İstanbul')}<h2>Bizim işimiz kurabiye</h2>
      <p>Tulip Bakes’te bir fincan kahvenin yanına, uzun bir sohbetin ortasına ya da sevdiğiniz birine götüreceğiniz kutuya yakışacak kurabiyeler hazırlıyoruz.</p>
      <p>Tek bir ürüne odaklanmak bize hamurun dokusuyla, çikolatanın yoğunluğuyla ve farklı lezzetlerin uyumuyla oynama fırsatı veriyor.</p></div>
    </section>
    <section class="story reverse">
      <img loading="lazy" src="/images/box.webp" alt="Farklı lezzetlerden oluşan kurabiye kutusu">
      <div>${overline('Neye önem veriyoruz?')}<h2>Dokusu, tadı, paylaşması</h2>
      <p>Elimizle şekillendirdiğimiz her kurabiyede hafifçe kızarmış bir kenar ve yumuşak bir orta arıyoruz. Sütlü, bitter ya da beyaz çikolata… Her çeşidin kendine özgü tadı ön planda.</p>
      <p>Bir kutuyu paylaşmanın en güzel yanı, herkesin kendine göre bir lezzet bulabilmesi.</p>${menuLink}</div>
    </section>
  </div>`;
}
export const gallery = photos => `${intro('Galeri', 'Fırından çıkan kurabiyelerimize yakından bakın.')}<div class="wrap section">${galleryGrid(photos)}</div>`;

const identityFields = `<label>Adınız ve soyadınız<input name="name" autocomplete="name" required minlength="2" maxlength="80"></label>
<label>Telefon numaranız<input name="phone" type="tel" placeholder="05XX XXX XX XX" autocomplete="tel" required maxlength="24"></label>`;

export function cart(districts) {
  return `${intro('Sepetim')}
  <div class="wrap section" id="cart">
    <div class="empty" hidden>${icon('bag')}<h2>Sepetiniz boş</h2><p>Menümüzden dilediğiniz kurabiyeyi seçin.</p>${menuLink}</div>
    <p id="loading" role="status">Sepetiniz hazırlanıyor…</p>
    <div class="two-col" hidden>
      <section>
        <div id="items"></div>
        <a class="more return" href="/menu">${icon('back')} Alışverişe Devam Et</a>
        <form id="order" method="post" class="panel stack">
          <h2>Teslimat bilgileri</h2>
          <fieldset><legend>Teslimat yöntemi</legend>
            <label><input type="radio" name="method" value="delivery" checked>Adrese Teslimat</label>
            <label><input type="radio" name="method" value="pickup">Mağazadan Teslim Alma</label>
          </fieldset>
          ${identityFields}
          <div id="address" class="stack">
            <label>İlçe · İstanbul Avrupa Yakası<select name="district" required>
              <option value="">İlçenizi seçin</option>${districts.map(d => `<option>${d}</option>`).join('')}
            </select></label>
            <label>Açık adres<textarea name="address" required minlength="10" maxlength="350" autocomplete="street-address"></textarea></label>
          </div>
          <p id="pickup" hidden>Başakşehir, İstanbul. Tam konumu ve teslim saatini WhatsApp’tan netleştirelim.</p>
          <label>Sipariş notu (isteğe bağlı)<textarea name="notes" maxlength="300"></textarea></label>
        </form>
      </section>
      <aside class="panel stack summary">
        <h2>Sipariş özeti</h2>
        <div id="lines"></div>
        <div class="total">Ürün toplamı <strong id="subtotal"></strong></div>
        <p id="fee">Teslimat ücreti WhatsApp üzerinden belirlenecektir.</p>
        <p class="small">Talebiniz kaydedilir ve WhatsApp açılır. Mesajı sizin göndermeniz gerekir. Siparişiniz ancak işletme onayladığında kesinleşir.</p>
        <button class="btn" type="submit" form="order">${icon('whatsapp')} WhatsApp’tan Sipariş Ver</button>
        <div class="status" role="status"></div>
      </aside>
    </div>
  </div>`;
}

export function contact(wa) {
  return `${intro('İletişim ve Sipariş')}
  <div class="wrap"><div class="two-col">
    <section class="contact-info">${overline('Başakşehir, İstanbul')}<h2>Nasıl sipariş veririm?</h2>
      <ol>
        <li><a href="/menu">Menüden</a> kurabiyelerinizi seçin ve sepetinize ekleyin.</li>
        <li><a href="/sepetim">Sepetinizde</a> teslimat yöntemini seçip iletişim bilgilerinizi girin.</li>
        <li>Hazırlanan mesajı WhatsApp’tan gönderin. Teslimat ayrıntılarını konuşup siparişinizi birlikte onaylayalım.</li>
      </ol>${whatsapp(wa, wa.label)}
    </section>
    <form class="panel stack" method="post" id="contact">
      <h2>Bize yazın</h2>${identityFields}
      <label>Mesajınız<textarea name="message" required minlength="5" maxlength="1000"></textarea></label>
      <button class="btn">Mesajı Gönder ${icon('arrow')}</button>
      <div class="status" role="status"></div>
    </form>
  </div>${delivery()}</div>`;
}

export const missing = `<div class="empty">${icon('tulip')}<h1>Sayfa bulunamadı</h1>${menuLink}</div>`;
