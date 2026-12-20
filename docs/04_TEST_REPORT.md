# Test Raporu

## Test Stratejisi

### Arayüz (React)
- **Araçlar:** Vitest (test çalıştırıcı), React Testing Library (bileşenleri kullanıcı gibi test etme), user-event (tıklama ve yazma), MSW (sahte API), jsdom (tarayıcı ortamı).
- **Yaklaşım:** Testler bileşenlerin iç yapısına değil, kullanıcının gördüğüne bakar: ekrandaki başlık, buton ve hata mesajları. Uygulama gerçek yönlendirme (React Router) ve oturum yönetimiyle birlikte render edilir, böylece sayfalar arası geçiş de test edilir.
- **Sahte API:** Sunucu ve dış servisler (TMDB, Open Library) testlerde çağrılmaz. MSW, `/api/...` isteklerini yakalayıp sabit cevaplar döner (`tests/client/mocks/server.js`). Her test kendi senaryosu için cevabı değiştirebilir, örneğin 409 ya da 422 döndürmek.
- **Kapsam:** Ödevin zorunlu hata durumlarının arayüzde doğru gösterilmesi ayrıca test edilir: aynı eser (409), başkasının kaydı (403), geçersiz puan (422), giriş yapılmamış kullanıcı (401 ve yönlendirme).
- **Birim testleri:** İstatistik hesabı (`computeStats`) arayüzden bağımsız, saf bir fonksiyon olarak test edilir.
- **Testlerin yeri:** `tests/client/`. Vitest, `src/client/vite.config.js` içindeki `test.dir` ayarıyla bu klasörü tarar.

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
Son çalıştırma: **5 test dosyası, 18 test, hepsi geçti.** Lint hatasız.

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

## Bilinen Kısıtlar

### Arayüz (React)
- Arayüz testleri sahte API ile çalışır. Gerçek sunucuyla uyum ayrıca, entegrasyon sırasında elle kontrol edilmelidir. Uç nokta adları ya da cevap biçimi değişirse `tests/client/mocks/server.js` de güncellenmelidir.
- Testler jsdom ortamında çalışır. Gerçek tarayıcıda görünüm, CSS ve mobil yerleşim otomatik test edilmez, elle kontrol edilir.
- Uçtan uca (E2E) tarayıcı testi yoktur. Kapsam dışı bırakıldı.
- Silme onayında tarayıcının `window.confirm` penceresi testte sahte olarak "evet" döner.
| `layout.test.jsx` | TMDB logosu ve kullanım notu her sayfada görünür | ✅ |
