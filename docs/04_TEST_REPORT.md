# Test Raporu

## Test Stratejisi

### Arayüz (React)
- **Araçlar:** Vitest (test çalıştırıcı), React Testing Library (bileşenleri kullanıcı gibi test etme), user-event (tıklama ve yazma), MSW (sahte API), jsdom (tarayıcı ortamı).
- **Yaklaşım:** Testler bileşenlerin iç yapısına değil, kullanıcının gördüğüne bakar: ekrandaki başlık, buton ve hata mesajları. Uygulama gerçek yönlendirme (React Router) ve oturum yönetimiyle birlikte render edilir, böylece sayfalar arası geçiş de test edilir.
- **Sahte API:** Sunucu ve dış servisler (TMDB, Open Library) testlerde çağrılmaz. MSW, `/api/...` isteklerini yakalayıp sabit cevaplar döner (`tests/client/mocks/server.js`). Her test kendi senaryosu için cevabı değiştirebilir, örneğin 409 ya da 422 döndürmek.
- **Kapsam:** Ödevin zorunlu hata durumlarının arayüzde doğru gösterilmesi ayrıca test edilir: aynı eser (409), başkasının kaydı (403), geçersiz puan (422), giriş yapılmamış kullanıcı (401 ve yönlendirme).
- **Birim testleri:** İstatistik hesabı (`computeStats`) arayüzden bağımsız, saf bir fonksiyon olarak test edilir.
- **Testlerin yeri:** `tests/client/`. Vitest, `src/client/vite.config.js` içindeki `test.dir` ayarıyla bu klasörü tarar.

### Sunucu (Express API)

- **Araçlar:** Vitest ve Supertest. Testler `tests/server` altındadır. Kökteki `npm test` ve `npm run lint` hem arayüzü hem sunucuyu çalıştırır, CI de aynı komutları kullanır.
- **Dış bağımlılıklar sahte:** TMDB ve Open Library istekleri sahte `fetch` ile, veritabanı ise bellekte çalışan sahte tablolarla değiştirilir (`createApp` bağımlılıkları dışarıdan alır). Böylece testler gerçek ağ, API anahtarı ya da PostgreSQL gerektirmez ve CI'da kararlı çalışır.
- **Neye odaklanıldı (iş kuralları):** aynı eserin ikinci kez eklenememesi (409), başkasının kaydına erişim (403), geçersiz puan ve alanlar (422), oturumsuz ya da geçersiz token ile erişim (401), şifrenin hash'lenerek saklanması, JWT üretimi ve doğrulaması, dış servis hatalarında 502, hata cevabı biçimi.
- **Elle (canlı) doğrulama:** Otomatik testlerin sahte veritabanı kullandığı noktalar, gerçek PostgreSQL ve gerçek TMDB ile Open Library üzerinde elle denendi. Sonuçlar "Test Sonuçları" bölümündedir.

## Çalıştırma Komutları

Kök dizinden:

```powershell
npm ci        # bağımlılıkları kur
npm test      # tüm testleri çalıştır (arayüz + sunucu)
npm run lint  # ESLint kontrolü
```

Yalnızca arayüz testleri:

```powershell
npm test -w src/client
```

CI (GitHub Actions) her push ve Pull Request'te `npm ci`, `npm run lint` ve `npm test` adımlarını çalıştırır.

## Test Sonuçları

### Arayüz (React)
Son çalıştırma: **6 test dosyası, 21 test, hepsi geçti.** Lint hatasız.

| Dosya | Test | Sonuç |
|---|---|---|
| `auth.test.jsx` | Giriş yapmamış kullanıcı korumalı sayfada giriş ekranına yönlendirilir | ✅ |
| `auth.test.jsx` | Doğru bilgilerle giriş yapınca günlük açılır ve token saklanır | ✅ |
| `auth.test.jsx` | Yanlış şifrede (401) hata mesajı gösterir | ✅ |
| `auth.test.jsx` | Kayıtta şifreler uyuşmazsa sunucuya gitmeden uyarır | ✅ |
| `auth.test.jsx` | Çıkış yapınca giriş ekranına döner ve token silinir | ✅ |
| `search.test.jsx` | Arama sonuçlarını listeler ve ekleme formunu açar | ✅ |
| `search.test.jsx` | Eseri ekleyince başarı mesajı gösterir ve doğru veriyi gönderir | ✅ |
| `search.test.jsx` | Aynı eser ikinci kez eklenirse (409) uyarı gösterir | ✅ |
| `search.test.jsx` | Geçersiz puanda (422) alan hatasını gösterir | ✅ |
| `journal.test.jsx` | Kayıtları listeler | ✅ |
| `journal.test.jsx` | Türe göre filtreler | ✅ |
| `journal.test.jsx` | Başkasının kaydını silmeye çalışınca (403) hata gösterir | ✅ |
| `journal.test.jsx` | Silinen kayıt listeden kalkar | ✅ |
| `stats.test.js` | Seçilen ayda bitirilen eserleri türe göre sayar | ✅ |
| `stats.test.js` | Toplamları ve ortalama puanı hesaplar | ✅ |
| `stats.test.js` | Kayıt yoksa ortalama puan boş döner | ✅ |
| `stats.test.js` | Ayı YYYY-AA biçiminde verir | ✅ |
| `layout.test.jsx` | TMDB logosu ve kullanım notu her sayfada görünür | ✅ |
| `navigation.test.jsx` | Geri düğmesi, önceki sayfa yoksa günlüğe döner | ✅ |
| `navigation.test.jsx` | Günlüğüm sayfasının başında bir söz gösterir | ✅ |
| `navigation.test.jsx` | Söz seçimi listedeki sözlerden birini döndürür | ✅ |

**Elle yapılan entegrasyon testi (21.12.2026):** Arayüz, yerelde gerçek Express sunucusu ve PostgreSQL ile denendi. Kayıt, giriş, kitap araması (Open Library), günlüğe ekleme, aynı eseri ikinci kez eklemede 409 uyarısı, listeleme, düzenleme, silme, istatistik ve çıkış beklendiği gibi çalıştı. Film ve dizi araması TMDB anahtarı olmadığı için yerelde denenemedi; sunucu bu durumda anlaşılır bir hata mesajı döndürdü ve arayüz bu mesajı gösterdi.

### Sunucu (Express API)

**Otomatik testler:** 9 test dosyasında toplam **65 test**, hepsi geçti. Lint hatasız. Sunucu PR'larının hepsinde CI yeşil geçti.

| Dosya | Test sayısı | Kapsam |
|---|---|---|
| `health.test.js` | 3 | `/health`, 404 cevabı, bozuk JSON (400) |
| `password.test.js` | 4 | scrypt hash, yanlış şifre, her seferinde farklı hash, bozuk kayıt |
| `token.test.js` | 9 | JWT imzalama ve doğrulama, süresi dolmuş ve bozuk token, `requireAuth` (401) |
| `auth.test.js` | 12 | kayıt (201, 409, 422), giriş (200, 401), `me`, çıkış |
| `entries.test.js` | 15 | günlük listele, ekle, güncelle, sil; 401, 403, 404, 409, 422 |
| `search.test.js` | 8 | film, dizi, kitap araması; 422; 502; oturumsuz 401 |
| `tmdb.test.js` | 5 | TMDB cevabını API biçimine çevirme, hata ve anahtar yönetimi |
| `openLibrary.test.js` | 5 | Open Library cevabını çevirme, eksik alanlar, hata durumları |
| `static.test.js` | 4 | derlenmiş arayüzün sunulması, sayfa yenileme, tanımsız API adresinde JSON 404 |

**Elle doğrulama (gerçek PostgreSQL, yerel sunucu):**

| Senaryo | Beklenen | Sonuç |
|---|---|---|
| Kayıt | 201 ve token | Geçti |
| Giriş ve `GET /api/auth/me` | Kullanıcı bilgisi | Geçti |
| Aynı e-postayla ikinci kayıt | 409 | Geçti |
| Yanlış şifreyle giriş | 401 | Geçti |
| Günlüğe film ekleme (tür, tarih, puan) | 201, alanlar API biçiminde | Geçti |
| Aynı eseri ikinci kez ekleme | 409 | Geçti |
| Geçersiz puan (9) | 422 | Geçti |
| İki kullanıcının listeleri | Her biri yalnızca kendi kaydını görür (1 ve 0 kayıt) | Geçti |
| Başka kullanıcının kaydını silme | 403 | Geçti |
| Kendi kaydını güncelleme ve silme | 200 ve 204 | Geçti |
| Token olmadan günlük listesi | 401 | Geçti |
| Gerçek TMDB ile film ve dizi araması | En fazla 20 sonuç, API biçiminde (örnek: Matrix, 603, 1999) | Geçti |
| Gerçek Open Library ile kitap araması | API biçiminde sonuç, kapak yoksa `null` | Geçti |
| Port doluyken sunucu başlatma | Açık hata mesajı ve çıkış | Geçti |

**Elle doğrulama (Render canlı ortam — PostgreSQL, Docker):**

| Senaryo | Beklenen | Sonuç |
|---|---|---|
| `GET /health` | `{"status":"ok"}` | Geçti |
| JWT ile `GET /api/search?q=dune&type=book` | Open Library sonuçları | Geçti |
| JWT ile `POST /api/entries` ve `GET /api/entries` | Kayıt yazma ve okuma | Geçti |


## Bilinen Kısıtlar

### Arayüz (React)
- Arayüz testleri sahte API ile çalışır. Gerçek sunucuyla uyum ayrıca, entegrasyon sırasında elle kontrol edilmelidir. Uç nokta adları ya da cevap biçimi değişirse `tests/client/mocks/server.js` de güncellenmelidir.
- Testler jsdom ortamında çalışır. Gerçek tarayıcıda görünüm, CSS ve mobil yerleşim otomatik test edilmez, elle kontrol edilir.
- Uçtan uca (E2E) tarayıcı testi yoktur. Kapsam dışı bırakıldı.
- Silme onayında tarayıcının `window.confirm` penceresi testte sahte olarak "evet" döner.

### Sunucu (Express API)

- **Open Library verisi tutarsız:** Aynı yazar farklı yazımlarla kayıtlı olabilir, bazı kitaplarda yıl hatalı (örnek: 1900), bazılarında kapak yok. Veri olduğu gibi aktarılır.
- **Çıkış token'ı geçersiz kılmaz:** Oturum anahtarı (JWT) sunucuda saklanmaz. Çıkışta arayüz anahtarı kendi tarafında siler, anahtar süresi dolana kadar (7 gün) teknik olarak geçerli kalır.
- **Giriş denemesi sınırı yok:** Art arda hatalı giriş denemelerine karşı hız sınırlaması (rate limiting) eklenmedi.
- **Veritabanı testleri sahte tabloyla:** Otomatik testlerde gerçek PostgreSQL kullanılmaz, benzersiz kısıt gibi veritabanı davranışları yalnızca elle doğrulandı. CI'da PostgreSQL servisi tanımlı değil.
- **Arama sınırları:** Sonuçlar en fazla 20 kayıtla sınırlıdır, sayfalama yoktur. Open Library isteği 8 saniyede zaman aşımına uğrar, TMDB isteği için ayrı bir zaman aşımı tanımlı değildir. Dış servis kesintisinde 502 döner.
- **Filtreleme ve istatistik sunucuda yok:** Bu işlevler arayüzde hesaplanır, `GET /api/entries` tüm kayıtları döndürür. Kayıt sayısı çok büyürse yavaşlayabilir.
- **Canlı ortam bekleme süresi:** Render Free planda boşta kalan servis ilk istekte uyanırken gecikebilir.
