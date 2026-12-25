# Sistem Mimarisi ve Tasarım

## Sistem Mimarisi
```mermaid
graph LR
    User["Kullanıcı (Tarayıcı)"] --> Client["React Arayüzü (Vite)"]
    Client -->|"/api istekleri, JWT Bearer"| API["Express API (Node.js)"]
    API -->|Prisma| DB[("PostgreSQL")]
    API --> TMDB["TMDB API (film, dizi)"]
    API --> OL["Open Library API (kitap)"]
    subgraph Render
        API
        DB
    end
```

Canlıda Express, derlenmiş React dosyalarını (`src/client/dist`) aynı adresten sunar. Böylece arayüz ve API tek bir Render servisinde çalışır, CORS ayarı gerekmez.

### Arayüz Mimarisi
```mermaid
graph TD
    Main["main.jsx"] --> Router["BrowserRouter"]
    Router --> Auth["AuthProvider (oturum durumu)"]
    Auth --> App["App.jsx (yönlendirmeler)"]
    App --> Layout["Layout (üst menü)"]
    Layout --> Public["Giriş, Kayıt"]
    Layout --> Protected["ProtectedRoute"]
    Protected --> Pages["Günlüğüm, Ara, İstatistik"]
    Pages --> ApiClient["api/client.js"]
    Auth --> ApiClient
    ApiClient -->|fetch| Server["/api/..."]

```

- **Sayfalar (`src/client/src/pages`):** Giriş (`/giris`), Kayıt (`/kayit`), Günlüğüm (`/`), Ara (`/ara`), İstatistik (`/istatistik`). Giriş gerektiren sayfalar `ProtectedRoute` ile korunur. Giriş yapılmamışsa kullanıcı giriş ekranına yönlendirilir.
- **Oturum (`src/client/src/auth`):** `AuthProvider` giriş, kayıt ve çıkış işlemlerini yönetir. Token tarayıcıda saklanır, sayfa yenilenince `GET /api/auth/me` ile oturum geri yüklenir. Sunucu 401 dönerse oturum kapatılır.
- **API katmanı (`src/client/src/api/client.js`):** Tüm sunucu istekleri bu dosyadan geçer. Token `Authorization: Bearer` başlığıyla eklenir. Sunucu hataları (`409`, `422`, `403`, `401`) Türkçe mesajlara çevrilir, alan hataları (`fields`) form alanlarının altında gösterilir.
- **Bileşenler (`src/client/src/components`):** Ekleme ve düzenleme formu (`EntryForm`), 1–5 puan seçimi (`RatingInput`), pencere (`Modal`), afiş görseli (`Poster`).
- **İstatistik:** `utils/stats.js`, kayıt listesinden seçilen ay için bitirilen film, dizi ve kitap sayısını, durum dağılımını ve ortalama puanı hesaplar.

## Veritabanı Şeması (ERD)
```mermaid
erDiagram
    User ||--o{ MediaEntry : owns

    User {
        String id PK
        String email UK
        String name
        String passwordHash
        DateTime createdAt
        DateTime updatedAt
    }

    MediaEntry {
        String id PK
        String userId FK
        MediaType mediaType
        String externalId
        String title
        String posterUrl
        WatchStatus status
        Int rating
        Date entryDate
        String notes
        DateTime createdAt
        DateTime updatedAt
    }
```

- `MediaType`: `MOVIE`, `SERIES`, `BOOK` (API'de `movie`, `tv`, `book`).
- `WatchStatus`: `PLANNED`, `IN_PROGRESS`, `COMPLETED`, `DROPPED`. API şu an `DROPPED` değerini kabul etmez.
- `(userId, mediaType, externalId)` üçlüsü tekildir.

## API Özeti
Tüm uç noktalar `/api` altındadır, yalnızca `GET /health` kökte durur. İstek ve cevaplar JSON'dur. Giriş yapmış kullanıcı `Authorization: Bearer <token>` başlığıyla istek atar. Hata cevabı `{ "error": { "message": "...", "fields": { "alan": "mesaj" } } }` biçimindedir; `fields` yalnızca alan hatalarında bulunur.

| Yöntem | Adres | Giriş | Açıklama |
|---|---|---|---|
| GET | `/health` | Hayır | Servis durumu. Cevap: `{ "status": "ok" }` |
| POST | `/api/auth/register` | Hayır | Kayıt. İstek: `{ name, email, password }`. Başarıda `201` ve `{ token, user }`. E-posta kayıtlıysa `409`, geçersiz alanda `422` |
| POST | `/api/auth/login` | Hayır | Giriş. İstek: `{ email, password }`. Cevap: `{ token, user: { id, name } }`. Hatalı bilgide `401` |
| POST | `/api/auth/logout` | Evet | Çıkış. `204` |
| GET | `/api/auth/me` | Evet | Oturumdaki kullanıcı: `{ id, name, email }`. Geçersiz token'da `401` |
| GET | `/api/search?type=movie\|tv\|book&q=...` | Evet | Arama (film ve dizi: TMDB, kitap: Open Library). `q` en az 2 karakter. Cevap: `[ { externalId, title, year, posterUrl, author? } ]` |
| GET | `/api/entries` | Evet | Kullanıcının tüm günlük kayıtları (dizi). Filtreleme ve istatistik arayüzde yapılır |
| POST | `/api/entries` | Evet | Kayıt ekler (alanlar aşağıda). Başarıda `201` ve kayıt. Aynı eser ikinci kez eklenirse `409`, geçersiz değerde `422` |
| PUT | `/api/entries/:id` | Evet | Günceller: `{ status, date, rating, note }`. Başkasının kaydında `403`, kayıt yoksa `404`, geçersiz değerde `422` |
| DELETE | `/api/entries/:id` | Evet | Siler, `204`. Başkasının kaydında `403`, kayıt yoksa `404` |

### Günlük kaydı alanları

| Alan | Tür | Açıklama |
|---|---|---|
| `id` | metin | Sunucu verir (cuid) |
| `mediaType` | `movie`, `tv`, `book` | Eser türü |
| `externalId` | metin | TMDB kimliği ya da Open Library çalışma kimliği (örnek: `603`, `OL1W`) |
| `title` | metin | Eser adı |
| `posterUrl` | metin ya da `null` | Kapak görseli |
| `status` | `PLANNED`, `IN_PROGRESS`, `COMPLETED` | Durum |
| `date` | `YYYY-AA-GG` | İzleme veya okuma tarihi |
| `rating` | 1-5 tam sayı ya da `null` | Aralık dışı değer `422`, `fields.rating` |
| `note` | metin (en fazla 1000 karakter) | Boş olabilir |

### Kurallar

- Aynı kullanıcı için `mediaType` ve `externalId` ikilisi tekildir, ikinci ekleme `409` döner.
- Kullanıcı yalnızca kendi kayıtlarını görür ve değiştirir, başkasının kaydına erişim `403` döner.
- Şifre en az 8 karakterdir ve veritabanında hash'lenerek saklanır.

## Mimari Kararlar (ADR)
### ADR-01: Prisma ORM ve İlişkisel Şema
- **Bağlam:** PostgreSQL veritabanı üzerinde tip güvenli sorgular, tutarlı veri modeli ve izlenebilir şema değişiklikleri (migration) gerekiyor.
- **Karar:** `User` ve `MediaEntry` modelleri ile `MediaType` ve `WatchStatus` enum'ları `src/server/prisma/schema.prisma` altında Prisma ORM ile tanımlanacak.
- **Gerekçe:** Node.js/Express tarafında tip güvenliği ve hızlı geliştirme sağlar. İlişkisel kısıtlar ve kademeli silme (`onDelete: Cascade`) kuralları tek bir şema dosyasından yönetilir; ekip içi kod incelemesi kolaylaşır.

### ADR-02: Yerel PostgreSQL Portu ve Ortam Değişkenleri
- **Bağlam:** Ekip üyelerinin bilgisayarlarında farklı PostgreSQL kurulumları olabileceğinden varsayılan `5432` portunda çakışma yaşanabilir ve gizli anahtarların repoya girmemesi gerekir.
- **Karar:** `docker-compose.yml` içindeki yerel PostgreSQL servisi `5433` portundan yayın yapacak; kimlik bilgileri ve `JWT_SECRET` değeri `.env` dosyasında tutulacak (`.env.example` şablon olarak paylaşılacak).
- **Gerekçe:** Yerel geliştirme ortamlarında port çakışmaları önlenir ve tüm ekip aynı ortam değişkeni adlarıyla (`JWT_SECRET` dahil) çalışarak entegrasyon hatalarını en aza indirir.

### ADR-03: Tek repoda npm workspaces
- **Bağlam:** Arayüz (`src/client`) ve sunucu (`src/server`) aynı repoda duruyor. Ödev, testlerin kökteki `tests/` klasöründe olmasını istiyor. Ayrı kurulumlarda `tests/client` içindeki testler `src/client/node_modules` içindeki paketleri bulamıyordu.
- **Karar:** Kökte `package.json` ile npm workspaces (`src/*`) kullanıldı. Paketler kökteki `node_modules` klasörüne kurulur. Kökteki `npm test` ve `npm run lint` tüm workspace'leri çalıştırır.
- **Gerekçe:** Tek `npm ci` ile tüm proje kurulur, CI ve Docker tek komut dizisiyle çalışır, `tests/` klasöründeki testler tüm paketlere erişir. Alternatif olarak iki ayrı repo ya da her klasörde ayrı kurulum düşünüldü. Bu seçenekler CI'ı ve teslim dosyasını karmaşıklaştırdığı için seçilmedi.

### ADR-04: API çağrılarının tek dosyada toplanması ve sahte API ile test
- **Bağlam:** Arayüz ve sunucu aynı anda, farklı kişiler tarafından geliştiriliyor. Arayüz yazılırken sunucu henüz hazır değildi, uç nokta adları da değişebilirdi.
- **Karar:** Tüm istekler `src/client/src/api/client.js` dosyasında toplandı. Arayüz testlerinde gerçek sunucu yerine MSW ile sahte API kullanıldı (`tests/client/mocks/server.js`).
- **Gerekçe:** Sunucu beklenmeden arayüz geliştirilip test edilebildi. Uç nokta adı ya da cevap biçimi değişirse yalnızca bu iki dosya güncellenir. Testler ağa ve dış servislere bağlı olmadığı için CI'da hızlı ve kararlı çalışır.
