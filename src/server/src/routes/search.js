import { Router } from 'express'
import { searchTmdb as defaultSearchTmdb, UpstreamError } from '../services/tmdb.js'
import { searchOpenLibrary as defaultSearchOpenLibrary } from '../services/openLibrary.js'

const TYPES = ['movie', 'tv', 'book']

export function createSearchRouter({
  searchTmdb = defaultSearchTmdb,
  searchOpenLibrary = defaultSearchOpenLibrary,
} = {}) {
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

    try {
      const results =
        type === 'book' ? await searchOpenLibrary(q) : await searchTmdb(type, q)
      res.json(results)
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