import express from 'express'
import { createSearchRouter } from './routes/search.js'

export function createApp({ searchTmdb, searchOpenLibrary } = {}) {
  const app = express()

  // Temel istek loglaması: yöntem, adres, durum kodu, süre
  app.use((req, res, next) => {
    const start = Date.now()
    res.on('finish', () => {
      console.log(
        `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`,
      )
    })
    next()
  })

  app.use(express.json())

  // Servisin ayakta olduğunu gösterir (Render ve CI için)
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  // Film, dizi (TMDB) ve kitap (Open Library) arama. Giriş sistemi eklenince korumaya alınacak.
  app.use('/api/search', createSearchRouter({ searchTmdb, searchOpenLibrary }))

  // Tanımsız adresler
  app.use((_req, res) => {
    res.status(404).json({ error: { message: 'Bulunamadı' } })
  })

  // Hata yönetimi: beklenmeyen hatalar loglanır, kullanıcıya ayrıntı verilmez
  app.use((err, req, res, _next) => {
    const status = err.status && err.status < 500 ? err.status : 500
    if (status === 500) {
      console.error(`HATA ${req.method} ${req.originalUrl}`, err)
    }
    res.status(status).json({
      error: { message: status === 500 ? 'Sunucu hatası' : 'Geçersiz istek' },
    })
  })

  return app
}