# Doğrulama kaydı

Windows üzerinde Node.js 24.24.0, yerleşik SQLite, Express ve başsız Google Chrome ile çalıştırıldı. Gerçek müşteri verisi kullanılmadı.

## Sunucu ve SQLite

`npm test` ile 9 test geçti.

- 13 görünür ürün, 18 fiyat seçeneği, sayfa yanıtları, ürün detayları ve görseller
- Yönetici oturumu, geçersiz giriş, yetki ve istek kaynağı
- Avrupa Yakası, kodlanmış WhatsApp içeriği, aynı anahtarla tekrar gönderme
- Mağazadan teslim almada adres ve teslimat ücretinin atlanması
- Geçersiz ilçe, tutar, adet, boy ve ürünlerde kayıt oluşmaması
- Kategori oluşturma ve düzenleme, fotoğraf doğrulama, ürün ekleme, stok, silme ve tarihsel sipariş bilgileri
- İki boyun fiyatını değiştirme, gizli ürüne doğrudan bağlantı ve sipariş engeli
- İletişim mesajları, veritabanının tekrar açılması, yabancı anahtar ve bütünlük kontrolü
- Çıkış, parola sıfırlama ve önceki oturumun sonlandırılması

## Tarayıcı

`npm run test:browser` ile mağaza, yönetim ve ödeme gerektirmeyen sipariş akışı geçti. Chrome’da 320, 390, 768, 1024 ve 1440 piksel genişliklerde yedi temel sayfa ve favoriler açıldı. Görsellerin yüklenmesi, yatay taşma, yerel bağlantılar, mobil menü, arama, filtreler, favoriler, galeri ve sepet denetlendi.

Her iki teslimat yönteminde de Classic Standart + Classic X-Large + Mini Kutu toplamı 679 TL çıktı. Test WhatsApp’a giden isteği tarayıcı içinde yakaladı. İki kayıt da yönetici işlemine kadar onay bekliyordu. Yönetici girişi, talep durumu, mesaj görüntüleme, resim yükleme, kategori ve ürün düzenleme ile silme ve çıkış denetlendi.

Bu akışlarda tarayıcı hatası veya başarısız HTTP yanıtı görülmedi. Chrome dışındaki tarayıcılar, fiziksel telefon, gerçek WhatsApp alıcısı, canlı sunucu ve yük testi kapsam dışındadır. Canlıya geçmeden önce işletmenin deneme siparişiyle doğru alıcıyı doğrulaması gerekir.
