# Ücretsiz barındırma ve SQLite kalıcılığı

Proje yerel kullanım için hazırlandı. Herhangi bir sunucuya yayımlanmadı.

## Kalıcı diskli sanal makine

[Oracle Cloud Always Free kaynakları](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) arasında bir sanal makine ve kalıcı disk değerlendirilebilir. Kapasite, bölge ve hesap koşullarına göre kaynak bulunamayabilir. Oracle boşta kalan makineleri geri alabilir. Kaynak oluştururken Always Free etiketini, tahmini maliyeti ve bölgeyi kontrol edin. Ücretsiz katman, kesintisiz ticari kullanım garantisi sağlamaz.

1. Hesabın ana bölgesinde ücretsiz kotaya uyan bir Ubuntu makinesi seçin. SSH erişimini kendi IP’nizle sınırlayın. HTTP ve HTTPS için 80 ve 443 numaralı bağlantı noktalarını açın. Uygulama yalnızca 127.0.0.1 üzerinde çalışsın.
2. Node.js 24 LTS, npm ve HTTPS sunabilen bir ters vekil kurun. Örnekte Caddy ve sistem çapında `/usr/bin/node` kullanılır. Konumu `command -v node` ile doğrulayın.
3. Uygulama için ayrı bir `tulip` sistem kullanıcısı oluşturun. Proje kaynaklarını `/opt/tulip-bakes` altına kopyalayın. Yerel `node_modules`, test çıktıları, `.env` ve örnek `data` dizinini canlı bir kurulumun üzerine kopyalamayın. Proje dizininde `npm ci --omit=dev` çalıştırın. Hazır WebP görselleri ve yazı tipleri depoda mevcuttur.
4. Kalıcı diskte `/var/lib/tulip-bakes` klasörünü oluşturun. Yalnızca hizmet hesabının buraya yazmasına izin verin. Yeni kurulum için bu dizin boş olmalıdır. Mevcut kayıtları taşıyorsanız aşağıdaki yedekleme adımlarını uygulayın.
5. Aşağıdaki ayarları `/opt/tulip-bakes/.env` içine kaydedin. `TRUST_PROXY=1` örneği yalnızca bir güvenilir ters vekil ve dışarıya kapalı uygulama portu içindir.

```ini
NODE_ENV=production
HOST=127.0.0.1
PORT=3000
TRUST_PROXY=1
WHATSAPP_NUMBER=905822031809
DATA_DIR=/var/lib/tulip-bakes
```

6. Proje klasöründe `sudo -u tulip npm run admin` ile yönetici oluşturun. Aşağıdaki örneği `/etc/systemd/system/tulip-bakes.service` dosyasına kaydedin.

```ini
[Unit]
Description=Tulip Bakes
After=network.target

[Service]
Type=simple
User=tulip
WorkingDirectory=/opt/tulip-bakes
ExecStart=/usr/bin/node --env-file=.env server.js
Restart=on-failure
UMask=0077
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

7. `sudo systemctl daemon-reload` ve `sudo systemctl enable --now tulip-bakes` ile servisi başlatın. `curl -I http://127.0.0.1:3000/menu` ile 200 yanıtını kontrol edin. DNS kaydını sunucunuza yöneltin. [Caddy ters vekil örneğindeki](https://caddyserver.com/docs/quick-starts/reverse-proxy) gibi alan adınızı kullanın. Aşağıdaki `site.example` gerçek alan adınızla değiştirilmelidir.

```text
site.example {
    reverse_proxy 127.0.0.1:3000
}
```

8. HTTPS üzerinden paneli, ürün yüklemeyi ve bir deneme talebini doğrulayın. Uygulamayı yeniden başlattıktan sonra kayıtların korunduğunu kontrol edin. Menü fotoğrafları ve fiyatlar işletme tarafından doğrulanmadan ticari siparişe açmayın.

## Veriler ve yedekleme

Tek sunucu ve tek Node süreci kullanın. SQLite dosyasını geçici dizinde, eşitlenen bir ağ klasöründe veya yeniden dağıtımda silinen uygulama dizininde tutmayın. Yüklenen WebP verileri de SQLite içindedir. Önceden paketlenen görseller için kaynak kodun yedeğini ayrıca saklayın.

Canlı yedek için SQLite komut satırı aracının `.backup` komutunu kullanın. Hedef dizin özel, kalıcı ve yazılabilir olmalıdır. Yedeği makinenin dışında erişimi kısıtlanmış, şifreli bir konuma da kaydedin.

```sh
sqlite3 /var/lib/tulip-bakes/tulip.sqlite ".backup '/guvenli-yedek/tulip-yedek.sqlite'"
sqlite3 /guvenli-yedek/tulip-yedek.sqlite "PRAGMA integrity_check"
```

Alternatif olarak uygulamayı düzgünce durdurup tüm veri dizinini yedekleyin. Çalışan uygulamada tek başına ana dosyayı kopyalamak son işlemleri atlayabilir. Geri yüklemede servisi durdurun, mevcut dizini yedekleyin, temiz bir veri dizininde geri yüklenen dosyayı `tulip.sqlite` olarak açın ve erişim izinlerini kontrol edin. Hizmeti başlatıp panel kayıtlarını doğrulayın.

## Kısa süreli demo

[Render ücretsiz web hizmeti](https://render.com/docs/free) depolamayı kalıcı tutmaz. Uygulama uykuya girdiğinde, yeniden başladığında veya yeniden dağıtıldığında yerel kayıtlar ve yüklemeler kaybolabilir. Bu seçenekte yalnızca sahte verilerle geçici mağaza demosu yapın. Kurulum komutu `npm ci --omit=dev`, başlatma komutu `npm start` ve dinleme adresi `HOST=0.0.0.0` olur. Kalıcı yönetici ve gerçek müşteri kayıtları için yukarıdaki kalıcı diskli düzeni kullanın.
