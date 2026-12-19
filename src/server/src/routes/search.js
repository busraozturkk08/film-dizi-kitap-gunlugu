import { Router } from 'express'
import { searchTmdb as defaultSearchTmdb, UpstreamError } from '../services/tmdb.js'

const TYPES = ['movie', 'tv', 'book']

export function createSearchRouter({ searchTmdb = defaultSearchTmdb } = {}) {
  const router = Router()

  router.get('/', async (req, res) => {
    const type = String(req.query.type ?? '')
    const q = String(req.query.q ?? '').trim()

    const fields = {}
    if (!TYPES.includes(type)) fields.type = 'Tür movie, tv veya book olmalı.'
    if (q.length < 2) fields.q = 'En az 2 karakter yaz.'
    if (Object.keys(fields).length > 0) {
      return res
        .status(422)
        .json({ error: { message: 'Girilen değerler geçersiz.', fields } })
    }

    if (type === 'book') {
      return res
        .status(501)
        .json({ error: { message: 'Kitap araması henüz hazır değil.' } })
    }

    try {
      res.json(await searchTmdb(type, q))
    } catch (err) {
      if (err instanceof UpstreamError) {
        console.error(`Arama servisi hatası: ${err.message}`)
        return res
          .status(502)
          .json({ error: { message: 'Arama servisine şu an ulaşılamıyor.' } })
      }
      throw err
    }
  })

  return router
}