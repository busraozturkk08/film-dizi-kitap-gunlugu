import express from 'express'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { createSearchRouter } from './routes/search.js'
import { createAuthRouter } from './routes/auth.js'
import { createEntriesRouter } from './routes/entries.js'
import { createRequireAuth } from './auth/requireAuth.js'

export function createApp({ searchTmdb, searchOpenLibrary, db, jwtSecret, clientDist } = {}) {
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

  // Giriş ve günlük uç noktaları (veritabanı verilmişse)
  if (db) {
    app.use('/api/auth', createAuthRouter({ db, secret: jwtSecret }))
    app.use('/api/entries', createEntriesRouter({ db, secret: jwtSecret }))
  }

  // Film, dizi (TMDB) ve kitap (Open Library) arama; oturum gerektirir
  app.use(
    '/api/search',
    createRequireAuth({ secret: jwtSecret }),
    createSearchRouter({ searchTmdb, searchOpenLibrary }),
  )

  // Derlenmiş React arayüzü (canlıda arayüz ve API aynı adresten sunulur)
  if (clientDist && existsSync(join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist))
    // React Router sayfaları (/giris, /istatistik...) yenilendiğinde index.html döner.
    // /api altındaki tanımsız adresler bu kurala girmez, aşağıda JSON 404 alır.
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api') || !req.accepts('html')) {
        return next()
      }
      res.sendFile(join(clientDist, 'index.html'))
    })
  }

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