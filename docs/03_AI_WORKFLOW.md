# Yapay Zeka Kullanım ve Hata Günlüğü

## Kullanılan YZ Araçları

### Arayüz (React)
- **Claude (claude.ai sohbet arayüzü):** Arayüzün tamamı Claude ile adım adım geliştirildi. Kullanım amaçları:
  - Gereksinim dokümanından arayüz kapsamını, sayfa listesini ve sunucuyla API sözleşmesini çıkarmak
  - Vite + React iskeleti, npm workspaces, Vitest ve ESLint kurulumu
  - Sayfa, bileşen ve test kodunun yazılması
  - Terminal ve editör ekran görüntülerinden hata ayıklama
- Çalışma biçimi: Claude her seferinde küçük bir adım verdi (birkaç dosya ya da birkaç komut). Her adımdan sonra `npm test` ve `npm run lint` yerelde çalıştırıldı, sonuç ekran görüntüsüyle Claude'a geri bildirildi. Kod, testler ve lint geçmeden commit edilmedi.

### Sunucu (Express API)
- **Claude (claude.ai sohbet arayüzü, ücretsiz plan):** Sunucu tarafında planlama, kod üretimi, hata ayıklama ve belge taslakları için kullanıldı. Kodlar sohbetten elle VS Code'a kopyalandı. Her adımdan sonra `npm test` ve `npm run lint` çıktısı sohbete geri verilip doğrulandı.
- **Claude Code ve GitHub Copilot:** Claude Code kuruldu ancak ücretsiz plan kullanıldığı için çalışma sohbet arayüzüyle yürütüldü. Copilot kullanılmadı.
- **Çalışma düzeni:** Soru-cevap şeklinde ilerlendi, her adım onaylanmadan sonrakine geçilmedi. Bir şeyin çalıştığı söylenmeden önce terminal çıktısı ya da ekran görüntüsü istendi. Kurallar proje talimatı olarak sohbete yüklendi, ilerleme `ILERLEME.md` dosyasında tutuldu.

### Veritabanı / Yayın
- **Araçlar ve iş akışı:** Çok adımlı Node.js 22/Prisma/React `Dockerfile` ve PostgreSQL 16 (`db`) + `app` servisli `docker-compose.yml` kurgusu (`PR #24`), Render üzerinde `medya-gunlugu-db` PostgreSQL ve `film-dizi-kitap-gunlugu` Web Service dağıtımı; migration ve Prisma Studio ile canlı kayıt kontrolü sırasında Gemini desteği alındı.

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

### Sunucu (Express API)

1. **Çalışma kurallarını tek talimatta vermek.** Prompt (özet): Türkçe, sade ve kısa yaz; adım adım ve soru-cevap şeklinde ilerle; ben onaylamadan sonraki adıma geçme; her cevapta tek iş ver; kodları dosya yoluyla ver; çalıştığını söylemeden önce terminal çıktısı iste. Sonuç: Adımlar küçük kaldı, her kod testle doğrulandı ve hatalar erken fark edildi.

2. **Belgeleri önce özetletmek.** Prompt (özet): Belgeleri incele, anladıklarını anlat, ben onaylayınca diğer adıma geçelim. Sonuç: Rol dağılımı ve teknoloji seçimi koda geçmeden netleşti, Copilot yerine Claude kullanımı gibi değişiklikler baştan belgelere işlendi.

3. **Hazır arayüzden API sözleşmesi çıkarttırmak.** Arayüzün `client.js`, sahte sunucu ve test dosyalarının içeriği sohbete yapıştırıldı. Sonuç: Tahmin yerine arayüzün gerçekten beklediği uç noktalar, istek ve cevap biçimleri çıkarıldı, `02_ARCHITECTURE.md` içindeki API Özeti buna göre yazıldı.

4. **Dış API'nin gerçek cevabını görüp sonra kod yazmak.** TMDB ve Open Library için önce gerçek cevap bir komutla alınıp sohbete yapıştırıldı. Sonuç: Alan adları (`key`, `cover_i`, `author_name`) ve eksik kapak durumu koda baştan yansıdı.

### Veritabanı / Yayın
1. **Docker ve Prisma kurgusunu mevcut şemaya uyarlama**
   - Prompt: *"Elimdeki Node.js/Prisma/React projesi için çok adımlı Dockerfile ve PostgreSQL 16 (`db`) + `app` servisli `docker-compose.yml` hazırlayalım; ama `src/server/package.json` ve `src/server/prisma` dosyalarına hiç dokunmayalım."*
   - Sonuç: Tek komutla ayağa kalkan yerel kapsayıcı düzeni kuruldu, `db` sağlık kontrolü eklendi ve değişiklik `PR #24` ile `main`'e alındı.

2. **Render üzerinde canlı veritabanı ve servis ayağa kaldırma**
   - Prompt: *"Render'da `medya-gunlugu-db` PostgreSQL ve `film-dizi-kitap-gunlugu` Web Service kurulumunda `DATABASE_URL`, `JWT_SECRET` ve geçici `TMDB_API_KEY` ayarlarını adım adım kontrol edelim; migration uygulandıktan sonra canlı akışı test edelim."*
   - Sonuç: Canlı dağıtım tamamlandı; `/health`, JWT ile `GET /api/search?q=dune&type=book` ve `POST`/`GET /api/entries` uçları doğrulandı.

3. **Canlı PostgreSQL içeriğini Prisma Studio ile inceleme ve test kaydı temizliği**
   - Prompt: *"Render'daki veritabanında kaç tablo olduğunu ve deneme `Dune` kaydının silinip silinmediğini görmek istiyorum; Cmd ile bağlantıyı açıp ekran görüntüsüne göre yorumlayalım."*
   - Sonuç: PowerShell yerine Cmd'de `set "DATABASE_URL=..."` sözdizimiyle canlı bağlantıya geçildi, `User` ve `MediaEntry` kayıtları kontrol edildi ve bağlantı dizesindeki şifre için rotasyon notu alındı.

4. **Dokümanları çakışmasız güncelleme ve canlı URL'leri işleme**
   - Prompt: *"Arkadaşlarımın `04_TEST_REPORT.md` ve `SUBMISSION.json` içindeki satırlarına dokunmadan yalnızca Render canlı URL'sini, sağlık uç noktasını ve Free plan bekleme süresi notunu ekleyelim."*
   - Sonuç: `README.md`, `SUBMISSION.json` ve `docs/04_TEST_REPORT.md` kendi kapsamıma göre güncellendi, değişiklikler ayrı daldan `PR #27` ile `main`'e birleştirildi.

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


6. **İstenmeden kodu kendisinin çalıştırması**
   - Hata: Tema değişikliği sırasında Claude, kodu adım adım vermek yerine kendi ortamında dosyaları yazıp test etmeye başladı. Ekipte kararlaştırılan çalışma biçimi, kodu geliştiricinin kendisinin yazıp incelemesiydi.
   - Tespit: Geliştirici işlemi yarıda durdurdu.
   - Müdahale: Claude kendi çalıştırdığı işlemleri bıraktı ve kodu yeniden geliştiricinin kopyalayıp yapıştıracağı biçimde verdi. Her adımdan sonra testler ve lint geliştiricinin bilgisayarında çalıştırıldı.

7. **"Bul ve değiştir" talimatlarının hataya açık olması**
   - Hata: Claude değişiklikleri "şu satırı bul, şununla değiştir" biçiminde verdi. Birkaç dosyada birden fazla küçük değişiklik olunca takip zorlaştı ve hata riski arttı.
   - Tespit: Geliştirici yöntemi değiştirmesini istedi.
   - Müdahale: Bundan sonra kod dosyaları için dosyanın son hâli tam olarak verildi, geliştirici dosyanın tamamını değiştirdi. Başkalarının da yazdığı ortak belgelerde ise yalnızca ilgili bölüm değiştirildi, böylece diğer ekip üyelerinin yazdıkları silinmedi.

8. **TMDB kullanım şartının gözden kaçması**
   - Hata: Claude arayüzü tasarlarken TMDB'nin ücretsiz kullanım şartını (logo ve "This product uses the TMDB API but is not endorsed or certified by TMDB." notu) hesaba katmadı.
   - Tespit: Sunucu sorumlusu ekip arkadaşı hatırlattı.
   - Müdahale: TMDB'nin resmî logo sayfasından logo indirildi. Logo ve not her sayfanın alt bilgisine eklendi, görünür olduğu bir testle doğrulandı (`tests/client/layout.test.jsx`).


### Sunucu (Express API)

1. **Doğrulanmadan "tamam" denmesi (Git).** Claude, sürüm çıktısını görmeden Git'in hazır olduğunu söyledi; terminal `git` komutunu tanımıyordu. Çıktı istenince hata görüldü, VS Code yeniden başlatılıp PATH yenilenince düzeldi. Ders: durum komut çıktısıyla doğrulanmalı.

2. **Yanlış varsayımlar (repo ve roller).** Claude "kimse commit atmadı" bilgisini repoyu kontrol etmeden kullandı, repoyu açan hesabın kullanıcıya ait olduğunu varsaydı ve ilk görev dağılımına göre plan yaptı. Repo linki ve commit geçmişi incelenince 7 commit olduğu, repo sahibinin ekip arkadaşı olduğu ve rollerin değiştiği görüldü. Plan ve ilerleme dosyası güncellendi.

3. **Ara katman sırası.** Claude `express.json()` satırını istek loglamasından önce yazdı, bozuk JSON isteği loglanmıyordu. Test çıktısında 400 logunun eksikliğinden fark edildi, sıra düzeltildi.

4. **Kapanış parantezini silen düzenleme.** Claude bir bloğu "şu üç satırı değiştir" diyerek parça parça düzenletti, fonksiyonun kapanış parantezi silindi. Editördeki kırmızı dalga ve hata sayacı fark ettirdi, dosyanın sonu bütün olarak yeniden verildi. Ders: parça yerine bütün blok verilmeli, ardından lint ve test çalıştırılmalı.

5. **Sözdizimi hatası.** Claude bir test başlığında tek tırnaklı metnin içine apostrof yazdı (`TMDB'ye`). Editördeki hata işareti fark ettirdi, apostrofsuz yazıldı.

6. **Yanlış paket komutu.** `npm install express -w src/server` komutu, klasör henüz workspace olarak tanınmadan çalıştı ve express `package.json`'a yazılmadı. npm uyarısı fark edildi, komut tekrarlandı.

7. **Yanlış sunucuya istek ve saklanan hata.** Claude canlı deneme betiğinde 3000 portunun boş olduğunu varsaydı. Port başka bir programdaydı, istekler yanlış sunucuya gitti. Cevaptaki "Cannot POST" (bizim 404 cevabımız değil) ve sürecin hemen kapanması fark ettirdi, komut satırı incelenince başka proje olduğu görüldü, deneme 3001 portunda tekrarlandı. Bu sırada sunucunun port doluyken bile "çalışıyor" yazıp kapandığı da ortaya çıktı (Express 5'te `listen` geri çağrısı hata ile çalışıyor), `index.js` düzeltildi.

8. **Veri hatası sanılan terminal gösterimi.** Open Library yazar adlarındaki bozuk karakterler önce verinin hatası sanıldı. Sunucu çıktısı karşılaştırılınca PowerShell'in karakterleri yanlış gösterdiği anlaşıldı. Verinin kendi tutarsızlığı (aynı yazarın farklı yazımları) ise gerçek bir kısıt olarak `04_TEST_REPORT.md`'ye yazıldı.

9. **Beklenenden uzun çıktı.** Claude'un verdiği PowerShell komutundaki `Select-Object -First 2` sonuçları sınırlamadı. Sunucu doğru çalışıyordu, komut düzeltildi. 

### Veritabanı / Yayın
1. **PowerShell ve Cmd ortam değişkeni sözdizimi farkı**
   - Hata: Render veritabanını Prisma Studio ile incelerken Gemini'nin verdiği `$env:DATABASE_URL=...` komutu Cmd'de sözdizimi hatası verdi ve yerel `.env` okundu.
   - Tespit: Terminal çıktısı ve Prisma Studio'da beklenen kayıtların görünmemesi.
   - Müdahale: Cmd için `set "DATABASE_URL=..."` kullanılarak canlı Render PostgreSQL bağlantısı doğrulandı; bağlantı dizesindeki şifre için rotasyon notu alındı.

2. **Prisma migration ve `src/server/prisma` sınırının korunması**
   - Hata: Canlı dağıtım öncesi şema ve migration kontrolünde Gemini'nin önerdiği adımlarda ekip arkadaşının sorumluluğundaki `src/server/prisma` veya `src/server/package.json` dosyalarını elle düzenleme riski doğdu.
   - Tespit: Değişiklik kapsamı kontrol edilirken sorumluluk sınırının taşabileceği fark edildi.
   - Müdahale: İlgili dosyalara dokunulmadı; dağıtım sürecinde mevcut `20261219223712_align_schema_with_api` migration'ı uygulandı ve uç noktalar doğrulandı.  

3. **Eksik dış servis anahtarı (`TMDB_API_KEY`) ve canlı kapsam notu**
   - Hata: Render Web Service ayağa kalksa da gerçek `TMDB_API_KEY` henüz tanımlanmadığı için film ve dizi araması tam aktif olmadı; Gemini tarafında da bu eksiklik canlı yayın öncesinde ayrıca işaretlendi.
   - Tespit: Canlı sağlık kontrolü ve kitap araması çalışırken film/dizi aramasında anahtar eksikliği görüldü.
   - Müdahale: Servis yayını bekletilmeden kapsam kısıtı olarak `docs/04_TEST_REPORT.md` ve ekip mesajında açıkça not edildi; gerçek anahtar eklenecek şekilde işaretlendi.

4. **Yerel Docker Compose portu ve servis sağlığı uyumu**
   - Hata: Çok adımlı `Dockerfile` ve `docker-compose.yml` içinde `db` ve `app` servisleri birlikte ayağa kaldırılırken Gemini ile kurgulanan ilk taslakta ortam değişkenleri/bağlantı sırası nedeniyle bağlantı hatası ihtimali oluştu.
   - Tespit: Kapsayıcı logları ve sağlık kontrolü çıktısı.
   - Müdahale: PostgreSQL 16 servisi hazırlandıktan sonra `app` bağlantısı doğrulandı ve değişiklik `PR #24` ile `main`'e alındı[cite: 1].


   