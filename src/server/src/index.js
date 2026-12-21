import { fileURLToPath } from 'node:url'
import { PrismaClient } from '@prisma/client'
import { createApp } from './app.js'

const port = Number(process.env.PORT) || 3000
const jwtSecret = process.env.JWT_SECRET

// Derlenmiş arayüz: src/client/dist (Docker imajında da aynı yerde)
const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url))

if (!jwtSecret) {
  console.error('JWT_SECRET tanımlı değil, sunucu başlatılmadı.')
  process.exit(1)
}

const db = new PrismaClient()

createApp({ db, jwtSecret, clientDist }).listen(port, (err) => {
  // Express 5'te port doluysa geri çağrı hata ile çalışır
  if (err) {
    console.error(`Sunucu ${port} portunda başlatılamadı: ${err.message}`)
    process.exit(1)
  }
  console.log(`Sunucu ${port} portunda çalışıyor`)
})