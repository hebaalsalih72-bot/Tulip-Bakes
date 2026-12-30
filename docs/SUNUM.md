# Tulip Bakes · Beş dakikalık sunum

## 0:00–0:35 | Problem

“Amaç, müşterinin kurabiyeleri ve fiyatlarını görmesi, seçtiği ürünleri tek bir WhatsApp mesajına dönüştürmesi. İşletme sahibi de fiyatları kod değiştirmeden güncelleyebiliyor.”

Ana sayfayı açın. Markanın orijinal logosunu ve telefona uyum sağlayan menüyü gösterin.

## 0:35–1:15 | Teknoloji

“HTML ve CSS ile görünümü, sade JavaScript ile etkileşimleri hazırladım. Node.js üzerinde Express çalışıyor. Sayfa isteğinde sunucu SQLite’tan ürünleri getirip HTML’e yerleştiriyor. Arama ve filtreleme tarayıcıda yapılıyor.”

Menüde “Lotus” arayın. Aramayı temizleyip bir kutu ve buket gösterin. İlk fiyat listesinin yönetimde gizli tutulduğunu belirtin.

## 1:15–2:15 | Sepet

Classic ürününü önce Standart, sonra X-Large olarak birer defa ekleyin. İki satır ve **229 TL** görünür. Bir Mini Kutu daha eklediğinizde toplam **679 TL** olur.

“Tarayıcıda ürün kimliği, boy ve adet saklanır. Sepet sayfası fiyatları sunucudan alır. Kullanıcı ürünü seçtikten sonra fiyat değişirse sunucu işlemi durdurup sepeti yenilemesini ister.”

## 2:15–3:05 | WhatsApp ve sunucu

Adrese teslimatı seçip ilçe listesini gösterin. Mağazadan teslim almaya geçince adresin kalktığını gösterin. Deneme için yalnızca test bilgileri kullanın. WhatsApp’ta mesajı göndermeden durun.

“Teslimat ücretini işletme belirler. Sunucu önce fiyatları doğrular, ardından talebi ve tüm satırlarını tek bir SQLite işlemiyle kaydeder. İşlem başarıyla tamamlandığında WhatsApp metni açılır. Müşterinin ayrıca göndermesi gerekir.”

## 3:05–4:15 | İlişkiler ve yönetim

Önceden açtığınız yönetim sekmesinde Yenile’ye basın. Deneme talebini ve ürünleri gösterin. Sunumdan sonra talebi iptal edin.

“Bir kategoride birden fazla ürün var. Bir sipariş de birden fazla sipariş kalemine sahip. Her satıra o andaki fiyat, ad ve boy yazılıyor. Sonradan fiyat değiştirmek eski siparişleri etkilemiyor. Yönetici WhatsApp üzerinden görüşüp durumu güncelliyor.”

Ürün düzenleme penceresinden iki fiyat alanını, görünürlük, stok, fotoğraf ve öne çıkan seçeneklerini gösterin. Canlı fiyatları değiştirmeden kapatın.

## 4:15–5:00 | Güvenlik ve test

“Yönetici ilk kez terminalden oluşturuluyor. Parolaların tuzlu scrypt özeti ve oturum belirteçlerinin özeti saklanıyor. SQL parametreli, dosyalar doğrulanıp WebP olarak yeniden kodlanıyor. Testler kendi geçici veritabanlarını oluşturuyor. Tarayıcı testinde WhatsApp’a veri iletmeden mesajın içeriğini kontrol ediyorum.”

Son olarak iki test komutunun çıktılarını ve paylaşılabilir PNG menüsünü gösterin.
