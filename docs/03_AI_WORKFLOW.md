# Yapay Zeka Kullanım ve Hata Günlüğü

## Kullanılan YZ Araçları

### Arayüz (React)
- **Claude (claude.ai sohbet arayüzü):** Arayüzün tamamı Claude ile adım adım geliştirildi. Kullanım amaçları:
  - Gereksinim dokümanından arayüz kapsamını, sayfa listesini ve sunucuyla API sözleşmesini çıkarmak
  - Vite + React iskeleti, npm workspaces, Vitest ve ESLint kurulumu
  - Sayfa, bileşen ve test kodunun yazılması
  - Terminal ve editör ekran görüntülerinden hata ayıklama
- Çalışma biçimi: Claude her seferinde küçük bir adım verdi (birkaç dosya ya da birkaç komut). Her adımdan sonra `npm test` ve `npm run lint` yerelde çalıştırıldı, sonuç ekran görüntüsüyle Claude'a geri bildirildi. Kod, testler ve lint geçmeden commit edilmedi.

## Başarılı Prompt Örnekleri

### Arayüz (React)
1. **Gereksinim dokümanından plan çıkarma**
   - Prompt: Gereksinim dokümanı (PDF) yüklenerek *"Bu projeyi yapacağız, ben arayüz kısmını yapacağım."*
   - Sonuç: Sayfa listesi, arayüzün beklediği uç nokta tablosu ve takvime göre dal planı çıktı. Claude ayrıca TMDB API anahtarının `VITE_` ön ekiyle tarayıcıya gömülmemesi gerektiği, aramanın sunucu üzerinden yapılması gerektiği uyarısını verdi. Bu uyarı ekiple paylaşıldı ve mimariye işlendi.

2. **Ekran görüntüsüyle hata ayıklama**
   - Prompt: Başarısız test çıktısının ekran görüntüsü, ek açıklama olmadan.
   - Sonuç: Claude, `No test suite found` hatasının sebebinin test dosyasının boş ya da kaydedilmemiş olması olduğunu tespit etti. Başka bir denemede sekmedeki "kaydedilmemiş" noktasından `App.jsx` dosyasının kaydedilmediğini fark etti. İki sorun da tek adımda çözüldü.

3. **Hata durumlarını test eden arayüz testleri**
   - Prompt: *"Ödevin istediği 409, 422 ve 403 durumlarını arayüzde göster ve test et."*
   - Sonuç: Sunucu henüz hazır değilken MSW ile sahte API kuruldu. 17 test yazıldı: giriş, kayıt, çıkış, arama, ekleme, aynı eser uyarısı (409), geçersiz puan alan hatası (422), başkasının kaydı (403), filtreleme ve istatistik hesabı. Tüm istekler `src/client/src/api/client.js` dosyasında toplandığı için gerçek API'ye geçişte yalnızca bu dosya değişecek.

## YZ Hataları ve İnsan Müdahalesi

### Arayüz (React)
1. **Kurulamayan paket sürümü**
   - Hata: Claude, ESLint için `eslint-plugin-react-hooks` paketinin en son sürümünü ve ona uygun ayarı (`reactHooks.configs.flat.recommended`) önerdi. Kurulum `ETARGET: No matching version found for @babel/helpers` hatasıyla başarısız oldu.
   - Tespit: `npm install` çıktısı.
   - Müdahale: Önce npm önbelleği temizlendi, hata sürdü. Babel bağımlılığı olmayan 5. sürüm kuruldu (`eslint-plugin-react-hooks@5`) ve ayar satırı `reactHooks.configs['recommended-latest']` olarak değiştirildi. Lint ve testler bu sürümle geçti.

2. **Şablonun yanlış lint aracıyla gelmesi**
   - Hata: Vite'ın güncel React şablonu ESLint yerine Oxlint ile geldi. Claude ilk kurulum adımlarında bunu fark etmedi. Doküman ise açıkça ESLint istiyor.
   - Tespit: Editörde `.oxlintrc.json` dosyası ve `package.json` içindeki `"lint": "oxlint"` satırı görüldü.
   - Müdahale: Oxlint kaldırıldı, ESLint ve `eslint.config.js` kuruldu, `lint` komutu `eslint .` yapıldı.

3. **Testlerin kökteki `tests/` klasöründe paketleri bulamaması**
   - Hata: İlk kurulumda paketler `src/client/node_modules` içine kuruldu. Doküman testleri kökteki `tests/` klasöründe istediği için oradaki test dosyaları test kütüphanelerini bulamayacaktı.
   - Tespit: Kod yazılmadan önce, klasör yapısı ödev kurallarıyla karşılaştırılırken fark edildi.
   - Müdahale: Kökte `package.json` ile npm workspaces (`src/*`) kuruldu, paketler köke taşındı. Vitest'e `test.dir` ile `tests/client` klasörü gösterildi. Bu yapı sonra sunucu ve CI için de ortak düzen oldu.

4. **Kararlaştırılan çalışma biçiminin bozulması**
   - Hata: "Bugün bitsin" isteği üzerine Claude, adım adım ilerleme anlaşmasının dışına çıkıp tüm arayüzü tek seferde bir zip dosyası ve uzun bir mesajla verdi. Kodun gözden geçirilmesi ve Git geçmişinin anlamlı olması zorlaştı.
   - Tespit: Geliştirici yaklaşıma itiraz etti.
   - Müdahale: Zip kullanılmadı. Aynı kod küçük parçalar hâlinde yeniden verildi, her parçadan sonra test ve lint çalıştırıldı. Değişiklikler çalışan üç ayrı commit'e bölündü: giriş ve kayıt; arama ve ekleme; günlük ve istatistik.

5. **CI'ın gerçekte test çalıştırmadığının fark edilmesi** (YZ'nin yakaladığı sorun)
   - Durum: İlk PR'da CI kontrolü yeşil geçti ama 4 saniyede bitti.
   - Tespit: Claude, bu kadar kısa sürenin `npm ci`, lint ve test adımlarının çalışmadığını gösterdiğini belirtti.
   - Müdahale: Durum ekiple paylaşıldı. CI sorumlusu `ci.yml` dosyasını gerçek adımlarla güncelledi, CI artık her push ve PR'da yaklaşık 20 saniyede lint ve testleri çalıştırıyor.