import { Router } from 'express'
import { createRequireAuth } from '../auth/requireAuth.js'

const API_TO_DB_TYPE = new Map([
  ['movie', 'MOVIE'],
  ['tv', 'SERIES'],
  ['book', 'BOOK'],
])
const DB_TO_API_TYPE = new Map([
  ['MOVIE', 'movie'],
  ['SERIES', 'tv'],
  ['BOOK', 'book'],
])
const STATUSES = ['PLANNED', 'IN_PROGRESS', 'COMPLETED']
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const URL_PATTERN = /^https?:\/\//
const MAX_NOTE_LENGTH = 1000
const MAX_TITLE_LENGTH = 300
const MAX_ID_LENGTH = 100
const MAX_URL_LENGTH = 1000

function readBody(req) {
  return req.body && typeof req.body === 'object' ? req.body : {}
}

function validationError(res, fields) {
  return res
    .status(422)
    .json({ error: { message: 'Girilen değerler geçersiz.', fields } })
}

function isRealDate(value) {
  if (!DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

// Veritabanı kaydını API Özeti'ndeki biçime çevirir
function toApi(entry) {
  return {
    id: entry.id,
    mediaType: DB_TO_API_TYPE.get(entry.mediaType),
    externalId: entry.externalId,
    title: entry.title,
    posterUrl: entry.posterUrl ?? null,
    status: entry.status,
    date: entry.entryDate ? entry.entryDate.toISOString().slice(0, 10) : null,
    rating: entry.rating ?? null,
    note: entry.notes ?? '',
  }
}

// Gövdeyi doğrular. Yalnızca gönderilen alanları data'ya koyar, hataları fields'a yazar.
function parseFields(body, { creating }) {
  const data = {}
  const fields = {}

  if (creating) {
    const mediaType = API_TO_DB_TYPE.get(body.mediaType)
    if (mediaType) data.mediaType = mediaType
    else fields.mediaType = 'Tür movie, tv veya book olmalı.'

    const rawId = typeof body.externalId === 'number' ? String(body.externalId) : body.externalId
    const externalId = typeof rawId === 'string' ? rawId.trim() : ''
    if (externalId && externalId.length <= MAX_ID_LENGTH) data.externalId = externalId
    else fields.externalId = 'Dış kaynak kimliği zorunlu.'

    const title = typeof body.title === 'string' ? body.title.trim() : ''
    if (title && title.length <= MAX_TITLE_LENGTH) data.title = title
    else fields.title = 'Başlık zorunlu ve en fazla 300 karakter olmalı.'

    if (body.posterUrl !== undefined) {
      const url = body.posterUrl
      if (url === null) data.posterUrl = null
      else if (typeof url === 'string' && URL_PATTERN.test(url) && url.length <= MAX_URL_LENGTH) {
        data.posterUrl = url
      } else fields.posterUrl = 'Kapak adresi http ile başlamalı.'
    }
  }

  if (body.status !== undefined) {
    if (STATUSES.includes(body.status)) data.status = body.status
    else fields.status = 'Durum PLANNED, IN_PROGRESS veya COMPLETED olmalı.'
  }

  if (body.date !== undefined) {
    if (body.date === null || body.date === '') data.entryDate = null
    else if (typeof body.date === 'string' && isRealDate(body.date)) {
      data.entryDate = new Date(`${body.date}T00:00:00.000Z`)
    } else fields.date = 'Tarih YYYY-AA-GG biçiminde olmalı.'
  }

  if (body.rating !== undefined) {
    if (body.rating === null) data.rating = null
    else if (Number.isInteger(body.rating) && body.rating >= 1 && body.rating <= 5) {
      data.rating = body.rating
    } else fields.rating = 'Puan 1 ile 5 arasında olmalı.'
  }

  if (body.note !== undefined) {
    if (body.note === null) data.notes = null
    else if (typeof body.note === 'string' && body.note.trim().length <= MAX_NOTE_LENGTH) {
      data.notes = body.note.trim()
    } else fields.note = 'Not en fazla 1000 karakter olmalı.'
  }

  return { data, fields }
}

export function createEntriesRouter({ db, secret }) {
  const router = Router()
  router.use(createRequireAuth({ secret }))

  // Kaydı bulur; yoksa 404, başkasınınsa 403 cevabını yazıp null döner
  async function findOwned(req, res) {
    const entry = await db.mediaEntry.findUnique({ where: { id: req.params.id } })
    if (!entry) {
      res.status(404).json({ error: { message: 'Kayıt bulunamadı.' } })
      return null
    }
    if (entry.userId !== req.userId) {
      res.status(403).json({ error: { message: 'Bu kayda erişim yetkin yok.' } })
      return null
    }
    return entry
  }

  router.get('/', async (req, res) => {
    const entries = await db.mediaEntry.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    })
    res.json(entries.map(toApi))
  })

  router.post('/', async (req, res) => {
    const { data, fields } = parseFields(readBody(req), { creating: true })
    if (Object.keys(fields).length > 0) return validationError(res, fields)

    try {
      const entry = await db.mediaEntry.create({ data: { ...data, userId: req.userId } })
      res.status(201).json(toApi(entry))
    } catch (err) {
      // (kullanıcı, tür, dış kimlik) üçlüsü veritabanında tekildir
      if (err?.code === 'P2002') {
        return res.status(409).json({ error: { message: 'Bu eser zaten günlüğünde.' } })
      }
      throw err
    }
  })

  router.put('/:id', async (req, res) => {
    const entry = await findOwned(req, res)
    if (!entry) return

    const { data, fields } = parseFields(readBody(req), { creating: false })
    if (Object.keys(fields).length > 0) return validationError(res, fields)

    const updated = await db.mediaEntry.update({ where: { id: entry.id }, data })
    res.json(toApi(updated))
  })

  router.delete('/:id', async (req, res) => {
    const entry = await findOwned(req, res)
    if (!entry) return

    await db.mediaEntry.delete({ where: { id: entry.id } })
    res.status(204).end()
  })

  return router
}