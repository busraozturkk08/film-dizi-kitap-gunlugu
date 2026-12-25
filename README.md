# Medya Günlüğü — Film, Dizi ve Kitap Takip Uygulaması

## Proje Özeti
Kullanıcıların film, dizi ve kitapları arayabildiği, kişisel izleme/okuma günlüğüne ekleyip puanlayabildiği ve durumlarına göre takip edebildiği tam yığın web uygulamasıdır. Arka uç Node.js/Express + Prisma/PostgreSQL, ön yüz React + Vite ile geliştirilmiştir.

## Canlı Erişim
- **Canlı Uygulama:** https://film-dizi-kitap-gunlugu.onrender.com
- **Health Check:** https://film-dizi-kitap-gunlugu.onrender.com/health

## Kurulum ve Çalıştırma
```bash
cp .env.example .env
docker compose up --build -d
```

`.env` dosyasında `JWT_SECRET`, veritabanı bilgileri ve film/dizi araması için `TMDB_API_KEY` doldurulmalıdır. Uygulama varsayılan olarak http://localhost:3000 adresinde açılır. Kapatmak için:

```bash
docker compose down
```

## Test ve Lint
Node.js 22 ile, kök dizinden:

```bash
npm ci
npm run lint
npm test
```

## Dokümanlar
- [Ürün gereksinimleri](docs/01_PRD.md)
- [Mimari](docs/02_ARCHITECTURE.md)
- [YZ kullanım günlüğü](docs/03_AI_WORKFLOW.md)
- [Test raporu](docs/04_TEST_REPORT.md)

## Demo Video

Projenin canlı kullanımını, kimlik doğrulama, arama (TMDB / Open Library), günlük CRUD işlemleri ve yayın/CI akışını gösteren kısa demo videosu:

- [Medya Günlüğü - Proje Demo](https://youtu.be/M5QdIh15zQk)

