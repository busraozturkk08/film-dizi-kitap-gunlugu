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
