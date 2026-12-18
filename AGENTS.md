# Yapay Zeka Kodlama Asistanı Kuralları

Bu dosya, projede çalışan tüm YZ araçlarının (Claude, GitHub Copilot, Claude Code vb.) uyması gereken kuralları içerir.

## Proje
Medya Günlüğü: film, dizi ve kitap kaydı tutulan web günlüğü.
- Arayüz: React (Vite)
- Sunucu: Node.js + Express
- Veritabanı: PostgreSQL + Prisma
- Dış veri: TMDB (film, dizi), Open Library (kitap)
- Yayın: Docker + Render, CI: GitHub Actions

## Klasör düzeni
- `src/client`: React arayüzü
- `src/server`: Express sunucusu
- `tests/client`, `tests/server`: otomatik testler
- `docs/`: dört doküman; dosya adları ve başlıklar değiştirilmez
- Kök `package.json` npm workspaces kullanır: `src/*`

## Komutlar
Kök dizinden çalıştırılır:

```powershell
npm ci            # bağımlılıkları kur
npm run dev:client
npm run lint
npm test
```

## Kodlama kuralları
- JavaScript (ES modules). ESLint hatasız geçmeli.
- Küçük ve okunabilir fonksiyonlar yaz; gereksiz bağımlılık ekleme.
- API hata kodları: aynı eser ikinci kez eklenirse `409`, başkasının kaydına erişim `403`, geçersiz puan `422`.
- Sunucuda `GET /health` uç noktası ve temel hata loglaması bulunur.
- Arayüzün çağırdığı uç noktalar `src/client/src/api/client.js` içinde tanımlıdır. Bir uç noktayı değiştirirsen arayüz ve `tests/client/mocks/server.js` ile uyumunu koru, arayüz sahibine haber ver.

## Test kuralları
- Her yeni özellik veya uç nokta için `tests/` altında en az bir test yaz.
- Testlerde gerçek TMDB veya Open Library isteği atma; dış servisleri sahte (mock) kullan.
- Değişiklikten sonra `npm run lint` ve `npm test` çalıştır.

## Güvenlik
- API anahtarı, şifre ve gizli değerleri koda gömme; `.env` üzerinden oku.
- `.env` Git'e eklenmez. Yeni ortam değişkeni eklenirse `.env.example` dosyasına sahte değerle yaz.
- Şifreler hash'lenerek saklanır. Şifre ve anahtarlar loglara yazılmaz.

## Git süreci
- `main` dalına doğrudan push yok. Her iş `feature/...` dalında yapılır, Pull Request ile birleşir.
- Commit mesajları `tür(kapsam): açıklama` biçimindedir. Örnek: `feat(server): TMDB arama uç noktası`.
- Her kişi kendi GitHub hesabından commit atar.
- YZ çıktısı insan tarafından gözden geçirilmeden commit edilmez. YZ hataları ve düzeltmeler `docs/03_AI_WORKFLOW.md` dosyasına yazılır.