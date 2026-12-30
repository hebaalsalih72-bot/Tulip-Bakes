# Tulip Bakes

Başakşehir, İstanbul’daki Tulip Bakes için Türkçe, mobil uyumlu kurabiye mağazası. Sepetteki ürünlerden bir WhatsApp talebi oluşturur. Müşteri mesajı kendisi gönderir. İşletme onayı panelden verir. Ödeme alınmaz.

## İlk çalıştırma

[Node.js 24 LTS](https://nodejs.org/en/download) 24.13 veya daha yeni bir 24.x sürümü ile npm kullanın. Kurulum paketinden çıktıysanız terminali `package.json` bulunan klasörde açın.

```sh
npm ci
npm run admin
npm start
```

- Windows PowerShell betik çalıştırmayı kısıtlıyorsa `npm` yerine `npm.cmd` kullanabilirsiniz. Bu çalışma klasöründe bağımlılıklar hazır. Burada Windows için `Yonetici.cmd` ve `Baslat.cmd` de kullanılabilir. Başlatıcılar önce sistemdeki Node’u, bulunamazsa yerel Codex Node çalışma ortamını arar.
- [Mağazayı açın](http://127.0.0.1:3000/) veya [yönetim paneline girin](http://127.0.0.1:3000/admin). Sunucuyu terminalde Ctrl+C ile durdurabilirsiniz. Port kullanımdaysa çalışan uygulamayı kontrol edin veya `.env` dosyasında PORT değerini değiştirin.
- İlk başlatmada `data/tulip.sqlite` yoksa şema ve ilk veriler otomatik oluşturulur. SQL sunucusu kurmanız gerekmez. Bir sonraki başlatma panelde yaptığınız değişiklikleri korur.
- Varsayılan yönetici hesabı veya herkese açık kayıt yolu yoktur. `npm run admin` ile 3–40 karakterlik kullanıcı adı ve 14–128 karakterlik parolayı iki kez girin. Parola yazılırken ekranda görünmez. Mevcut hesabın parolasını `npm run admin -- --reset` ile değiştirin. Bu işlem o kullanıcının oturumlarını sonlandırır. Sunucu ve kurulum komutu aynı DATA_DIR değerini kullanmalıdır.

## Mağaza ve yönetim

| Adres | İçerik |
|---|---|
| `/` | Ana sayfa, öne çıkanlar, kategoriler ve teslimat bilgileri |
| `/menu` | Türkçe arama, kategori filtreleri, boy ve fiyat seçimi |
| `/urun/13` | Dinamik ürün sayfası örneği, adet ve ilgili ürünler |
| `/galeri` | Yakın planlar, ambalajlar ve klavyeyle gezilen galeri |
| `/hakkimizda` | Marka ve mutfak |
| `/favorilerim` | Bu tarayıcıya kaydedilen seçimler |
| `/sepetim` | Miktarlar, ara toplam ve WhatsApp talebi |
| `/iletisim` | Teslimat yönergeleri ve panelde okunan mesajlar |
| `/admin` | Yönetici girişi, istatistikler ve düzenleme ekranları |

**Ürünler** bölümünde Ekle veya Düzenle ile adı, açıklamayı, kategoriyi, TL cinsinden fiyatları ve fotoğrafı yönetin. Standart fiyatı doldurun. İkinci boy satılıyorsa X-Large fiyatını da girin. Tek boy için bu alanı boş bırakın. Ondalık ayraç için virgül veya nokta kullanılabilir. Yüklemeler en fazla 5 MB ve 24 megapiksel olabilir. JPG, PNG veya WebP kabul edilir. Fotoğrafı değiştirmeden de fiyatı güncelleyebilirsiniz.

- **Menüde göster** kapalıysa ürün mağazada, ürün API’sinde, önerilerde ve siparişlerde kullanılamaz. **Siparişe açık** kapalıysa yayınlanan ürün tükendi olarak görünür. **Öne çıkan** ana sayfayı yönetir.
- **Kategoriler** bölümünde yeni grup oluşturun. Silmek istediğiniz kategorideki ürünleri önce taşıyın.
- **Siparişler** bölümünde WhatsApp mesajını ve teslimat koşullarını kontrol ettikten sonra durumu elle güncelleyin. Genel bakışta onaylı, hazırlanmakta olan ve teslim edilen kayıtlar birlikte sayılır. Teslim edilen ürün tutarı yalnızca teslim edilmiş kayıtları kapsar.
- **Mesajlar** bölümünde iletişim formu kayıtlarını okuyun. Bu form e-posta göndermez.
- **Yenile** en güncel kayıtları getirir. Siparişlerde ve mesajlarda sayfa başına 30 kayıt gösterilir.

## Güncel fiyat listesi

Müşteriye yalnızca `assets/menu-original.png` üzerindeki 13 ürün ve boylarla birlikte 18 seçenek açıldı. İlk örnek listedeki 12 çeşit ve geçici fiyatları yönetimde gizli tutuluyor. Panelden yeniden görünür yapılabilir.

| Ürün | Fiyat |
|---|---|
| Classic, Dark Classic, Red Velvet, Chocolate Noir, Lotus | Her biri Standart 99 TL, X-Large 130 TL |
| 5, 10 ve 15 kurabiyeli kutular | 470, 990 ve 1.399 TL |
| Mini Kutu, Büyük Mini Kutu | 200 g ve bir sos 450 TL, 400 g ve üç sos 850 TL |
| Küçük Buket | 3 lale, 3 kurabiye, 550 TL |
| Orta Buket | 6 lale, 5 kurabiye, 840 TL |
| Büyük Buket | 8 lale, 8 kurabiye, 1.399 TL |

`Tulip-Bakes-Menu.png` paylaşılabilir menü görselidir. Fiyat değişikliklerinden sonra yerel bilgisayarda Chrome ve geliştirme bağımlılıklarıyla `npm run menu` çalıştırarak güncel veritabanından tekrar üretin. Dosya otomatik güncellenmez. Şablon özgün grupların boyutlarına göre düzenlenmiştir. Çok uzun isimler veya yeni gruplar eklerseniz çıktıyı kontrol edin.

## Ayarlar ve sipariş akışı

Varsayılanlar için `.env` oluşturmak gerekmez. Değişiklik gerekiyorsa `.env.example` dosyasını `.env` adıyla kopyalayıp sunucuyu yeniden başlatın. `WHATSAPP_NUMBER=905822031809` ülke kodunu içerir. Artı veya boşluk eklemeyin. Doğrudan WhatsApp iletişim bağlantıları sohbet açar. Sepetle gönderilen siparişler önce veritabanına yazılır.

1. Tarayıcı, ürün kimliğini, boy ve adetleri yerel olarak saklar. Favoriler de aynı tarayıcıya aittir. Form verileri yerel depoya yazılmaz.
2. Sepette iki teslimat yöntemi bulunur. Adrese teslimatta [İstanbul Avrupa Yakası’nın 25 ilçesinden](https://webdosya.csb.gov.tr/db/Istanbul/icerikbelge/icerikbelge43894.pdf#page=9) biri ve açık adres istenir. Mağazadan teslim almada yalnızca Başakşehir, İstanbul bilgisi gösterilir.
3. Express ürünün yayında ve satılabilir olduğunu, boyunu, güncel fiyatını, miktarı ve iletişim alanlarını kontrol eder. Fiyat değiştiyse alışveriş yapan kişiden sepeti yenilemesi istenir. Aynı talep anahtarının tekrarı yeni kayıt açmaz.
4. Bir SQLite işlemi talebi ve fiyatların anlık kopyalarını kaydeder. Sunucu yalnızca ürün toplamını kuruş üzerinden hesaplar. Teslimat ücreti WhatsApp üzerinden belirlenecektir.
5. `wa.me` adresine kodlanmış Türkçe metinle gidilir. Bu işlem ileti gönderildiğinin kanıtı değildir. `pending` kaydı yalnızca yönetici işlemiyle değişir. WhatsApp’a iletilen metinde müşteri bilgileri bulunur. Sipariş URL’lerini paylaşmayın.

## Kod ve veri modeli

Uygulama HTML5, CSS3, sade JavaScript, Node.js, Express ve Node’un yerleşik `node:sqlite` modülünü kullanır. Sunucu HTML üretir. İstemci etkileşimleri ES modülleriyle çalışır. Derleme aşaması yoktur.

| Yol | Sorumluluk |
|---|---|
| `server.js` ve `config.js` | Sunucu, güvenlik başlıkları, sayfa yolları ve WhatsApp ayarları |
| `views/` | Ortak HTML, sayfalar ve panel şablonları |
| `public/css/` ve `public/js/` | Duyarlı görünüm, arama, sepet ve yönetim arayüzü |
| `public/images/`, `public/fonts/` | WebP görselleri, orijinal logo, yerel yazı tipleri ve lisansları |
| `assets/` | Özgün dosyalar, referans menü ve üretim istemleri |
| `routes/` | Sipariş, doğrulama, oturum ve yönetim API’leri |
| `database/` | Şema, ilk katalog ve sürüm 2 menü geçişi |
| `scripts/` | Yönetici oluşturma, görsel optimizasyonu ve menü dışa aktarma |
| `test/` ve `docs/` | Otomatik kontroller, sunum ve barındırma |

`admins` birden fazla `sessions` kaydına sahip olabilir. `categories` birden fazla `products` kaydına bağlıdır. `database/menu.js` yayın durumunu ve ikinci boy fiyatını ekler. `gallery_images` fotoğraflarla açıklamaları tutar. Yüklenen fotoğraflar `uploads` tablosunda WebP olarak saklanır. `orders` ile `order_items` arasında bire çok ilişki vardır. Ürün silinirse ilgili eski sipariş kalemlerinin ürün kimliği boşaltılır, ürün adı, boyu, fiyatı ve miktarı korunur. `messages` iletişim formunu tutar.

Parolalar rastgele tuz ve [OWASP’ın scrypt parametrelerinden](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt) N=32768, r=8, p=3 ile özetlenir. Oturum 8 saattir. Veritabanında yalnızca belirtecin özeti vardır. HttpOnly, SameSite=Strict ve üretimde Secure çerezleri kullanılır. Yazma istekleri özel başlık ve kaynak kontrolünden geçer. Giriş, form ve yükleme istekleri sınırlandırılır. Kullanıcı girdileri SQL parametreleri olarak bağlanır ve HTML’de kaçışlanır.

## Testler ve yayın öncesi kontrol

```sh
npm test
npm run test:browser
```

İkinci komut kurulu Google Chrome kullanır. Edge için `BROWSER_CHANNEL=msedge` ortam değişkenini ayarlayın. Testler ayrı geçici veritabanında çalışır. Tarayıcı testi WhatsApp bağlantısını yerelde yakalar ve gerçek mesaj göndermez. `test-results/` altındaki ekran görüntüleri geliştirme içindir. `npm run assets` medya dosyalarını yeniden optimize eder. Hazır görseller projede bulunur.

- [Test sonuçları](docs/TESTLER.md), [beş dakikalık sunum](docs/SUNUM.md) ve [ücretsiz barındırma](docs/YAYIN.md) için ilgili belgeyi açın.
- Ürün fotoğrafları, paketleme ve buketler yapay zekâ ile hazırlanmış temsili görsellerdir. Bukette görünen çiçek sayısı ile etiketteki adet farklı olabilir. Ticari yayından önce gerçek fotoğrafları ve ürün açıklamalarını işletmeyle doğrulayın. [Görsel kaynakları](assets/README.md) ve [menü istemleri](assets/menu-prompts.md) projededir.
- Sokak adresi, açılış saatleri, sosyal hesaplar veya sabit teslimat ücreti eklenmedi. Teslim alma konumu ve saat müşteriye WhatsApp üzerinden bildirilir. İşletme, yayından önce WhatsApp hesabını, fiyatları, içerik ve alerjen bilgisini, müşteri verilerine ilişkin bilgilendirme ve saklama sürecini kontrol etmelidir.
