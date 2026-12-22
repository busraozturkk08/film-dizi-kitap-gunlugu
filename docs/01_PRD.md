# Ürün Gereksinim Dokümanı (PRD)

## Problem
Film, dizi ve kitap tüketen kullanıcıların izledikleri veya okudukları içerikleri tek bir yerde takip etmesi, durumlarını (planlanan, devam eden, tamamlanan) yönetmesi, puan/not eklemesi ve arama sonuçlarından hızlı kayıt oluşturması dağınık notlar veya farklı platformlar nedeniyle zorlaşmaktadır.

## Hedef Kitle
- Film, dizi ve kitap listelerini düzenli tutmak isteyen bireysel kullanıcılar.
- Aylık bitirilen içerik sayısını ve ortalama puanını sade bir arayüzde görmek isteyen okuyucu ve izleyiciler.

## Kullanıcı Hikayeleri
- Bir **kullanıcı** olarak, hesap oluşturup giriş yapmak istiyorum; böylece günlük kayıtlarım bana özel ve güvenli kalır.
- Bir **kullanıcı** olarak, film ve dizileri TMDB üzerinden, kitapları Open Library üzerinden aramak istiyorum; böylece eser bilgilerini elle yazmadan günlüğüme ekleyebilirim.
- Bir **kullanıcı** olarak, aynı eseri ikinci kez eklemeye çalıştığımda uyarı (`409`) almak istiyorum; böylece listemde mükerrer kayıt oluşmaz.
- Bir **kullanıcı** olarak, kayıtlarımın durumunu (`PLANNED`, `IN_PROGRESS`, `COMPLETED`), tarihini, 1–5 puanını ve notunu güncellemek ya da silmek istiyorum; böylece günlüğümü güncel tutabilirim.
- Bir **kullanıcı** olarak, 1–5 aralığı dışında geçersiz bir puan girdiğimde hata (`422`) almak istiyorum; böylece bozuk veri kaydedilmez.
- Bir **kullanıcı** olarak, başka bir kullanıcının kaydını görüntülemeye, değiştirmeye veya silmeye çalıştığımda engellenmek (`403`) istiyorum; böylece verilerim korunur.
- Bir **kullanıcı** olarak, seçtiğim aya göre bitirilen eser sayılarını ve ortalama puanı görüntülemek istiyorum; böylece tüketim alışkanlığımı özetleyebilirim.

## MVP Kapsamı
- E-posta/şifre ile kayıt, giriş, çıkış ve JWT tabanlı oturum doğrulaması (`/api/auth/*`).
- Sunucu üzerinden TMDB (film/dizi) ve Open Library (kitap) arama ucu (`/api/search`) ve TMDB kullanım bildirimi/logosu.
- Kullanıcıya özel günlük CRUD işlemleri (`/api/entries`), tekillik kontrolü (`409`) ve sahiplik denetimi (`403`).
- Arayüzde Giriş, Kayıt, Günlüğüm, Ara ve İstatistik sayfaları ile ay bazlı özet hesaplamaları.
- PostgreSQL + Prisma şeması, çok adımlı Docker/Compose kurgusu, `/health` kontrolü ve Render üzerinde tek servis canlı yayın (`https://film-dizi-kitap-gunlugu.onrender.com`).

## Kapsam Dışı
- Öneri sistemi.
- Tekrar izleme/okuma kaydı.
- Sosyal özellikler (arkadaş ekleme, herkese açık profil, takip/beğeni, yorumlaşma).
- Sunucu tarafında gelişmiş sayfalama, arama filtreleme ve JWT iptal/blacklist mekanizması.
- Giriş denemeleri için hız sınırlaması (rate limiting).
- Otomatik uçtan uca (E2E) tarayıcı testleri ve mobil yerel uygulama (iOS/Android).
