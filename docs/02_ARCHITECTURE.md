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
    USERS ||--o{ ITEMS : creates
```

## API Özeti
- `GET /health` - Sistem durumu kontrolü
- (Diğer temel uç noktalarınızı listeleyin)

## Mimari Kararlar (ADR)
### ADR-01: Karar Başlığı
- **Bağlam:** ...
- **Karar:** ...
- **Gerekçe:** ...

### ADR-02: Karar Başlığı
- **Bağlam:** ...
- **Karar:** ...
- **Gerekçe:** ...

### ADR-03: Tek repoda npm workspaces
- **Bağlam:** Arayüz (`src/client`) ve sunucu (`src/server`) aynı repoda duruyor. Ödev, testlerin kökteki `tests/` klasöründe olmasını istiyor. Ayrı kurulumlarda `tests/client` içindeki testler `src/client/node_modules` içindeki paketleri bulamıyordu.
- **Karar:** Kökte `package.json` ile npm workspaces (`src/*`) kullanıldı. Paketler kökteki `node_modules` klasörüne kurulur. Kökteki `npm test` ve `npm run lint` tüm workspace'leri çalıştırır.
- **Gerekçe:** Tek `npm ci` ile tüm proje kurulur, CI ve Docker tek komut dizisiyle çalışır, `tests/` klasöründeki testler tüm paketlere erişir. Alternatif olarak iki ayrı repo ya da her klasörde ayrı kurulum düşünüldü. Bu seçenekler CI'ı ve teslim dosyasını karmaşıklaştırdığı için seçilmedi.

### ADR-04: API çağrılarının tek dosyada toplanması ve sahte API ile test
- **Bağlam:** Arayüz ve sunucu aynı anda, farklı kişiler tarafından geliştiriliyor. Arayüz yazılırken sunucu henüz hazır değildi, uç nokta adları da değişebilirdi.
- **Karar:** Tüm istekler `src/client/src/api/client.js` dosyasında toplandı. Arayüz testlerinde gerçek sunucu yerine MSW ile sahte API kullanıldı (`tests/client/mocks/server.js`).
- **Gerekçe:** Sunucu beklenmeden arayüz geliştirilip test edilebildi. Uç nokta adı ya da cevap biçimi değişirse yalnızca bu iki dosya güncellenir. Testler ağa ve dış servislere bağlı olmadığı için CI'da hızlı ve kararlı çalışır.
