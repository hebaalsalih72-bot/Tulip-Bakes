import { layout } from './shared.js';
import { icon } from '../public/js/icons.js';

const logo = '<a class="brand" href="/"><img src="/images/logo.webp" width="74" height="74" alt="Tulip Bakes"></a>';
export function loginPage() {
  return layout(null, null, 'Yönetici girişi', `<div class="login">
    <form class="panel stack" id="login" method="post">
      ${logo}<h1>Yönetici girişi</h1>
      <label>Kullanıcı adı<input name="username" autocomplete="username" maxlength="40" required autofocus></label>
      <label>Parola<input type="password" name="password" autocomplete="current-password" maxlength="128" required></label>
      <div role="alert" class="error"></div><button class="btn">Giriş Yap ${icon('arrow')}</button>
      <a href="/" class="more">Siteye dön</a>
    </form>
  </div>`, true);
}

export function dashboardPage() {
  return layout(null, null, 'Yönetim paneli', `<div class="admin-shell">
    <aside class="sidebar">
      ${logo}<h2>Yönetim</h2>
      <div class="tabs">
        <a href="#ozet">Genel bakış</a><a href="#urunler">Ürünler</a><a href="#kategoriler">Kategoriler</a>
        <a href="#siparisler">Siparişler</a><a href="#mesajlar">Mesajlar</a>
      </div>
      <a href="/" class="more">Siteyi Gör ${icon('arrow')}</a><button class="btn outline" id="logout">Çıkış Yap</button>
    </aside>
    <div class="workspace">
      <div class="admin-title"><h1>Yönetim paneli</h1><button class="chip" id="refresh">Yenile</button></div>
      <section id="dashboard" aria-live="polite">Yükleniyor…</section>
    </div>
  </div>
  <dialog id="editor" aria-label="Kayıt düzenleme"></dialog>`, true);
}
