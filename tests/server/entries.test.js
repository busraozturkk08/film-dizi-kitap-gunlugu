import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/server/src/app.js'
import { signToken } from '../../src/server/src/auth/token.js'

const secret = 'test-gizli-anahtar'
const matrix = {
  mediaType: 'movie',
  externalId: '603',
  title: 'Matrix',
  posterUrl: null,
  status: 'COMPLETED',
  date: '2026-12-10',
  rating: 4,
  note: 'Klasik',
}

// Gerçek veritabanı yerine bellekte çalışan sahte günlük tablosu
function createFakeDb() {
  const entries = []
  let nextId = 1
  return {
    entries,
    mediaEntry: {
      findMany: async ({ where }) => entries.filter((e) => e.userId === where.userId).reverse(),
      findUnique: async ({ where }) => entries.find((e) => e.id === where.id) ?? null,
      create: async ({ data }) => {
        const duplicate = entries.some(
          (e) =>
            e.userId === data.userId &&
            e.mediaType === data.mediaType &&
            e.externalId === data.externalId,
        )
        if (duplicate) throw Object.assign(new Error('unique'), { code: 'P2002' })
        const entry = {
          id: `e${nextId++}`,
          status: 'PLANNED',
          rating: null,
          entryDate: null,
          notes: null,
          posterUrl: null,
          ...data,
        }
        entries.push(entry)
        return entry
      },
      update: async ({ where, data }) => {
        const entry = entries.find((e) => e.id === where.id)
        Object.assign(entry, data)
        return entry
      },
      delete: async ({ where }) => {
        const index = entries.findIndex((e) => e.id === where.id)
        return entries.splice(index, 1)[0]
      },
    },
  }
}

function setup() {
  const db = createFakeDb()
  return { db, app: createApp({ db, jwtSecret: secret }) }
}

const as = (userId) => ({ Authorization: `Bearer ${signToken(userId, { secret })}` })
const add = (app, userId, body = matrix) =>
  request(app).post('/api/entries').set(as(userId)).send(body)

describe('/api/entries', () => {
  it('token olmadan tüm uç noktalar 401 döner', async () => {
    const { app } = setup()
    const calls = [
      ['get', '/api/entries'],
      ['post', '/api/entries'],
      ['put', '/api/entries/e1'],
      ['delete', '/api/entries/e1'],
    ]
    for (const [method, path] of calls) {
      const res = await request(app)[method](path)
      expect(res.status, `${method} ${path}`).toBe(401)
    }
  })

  it('POST kaydı ekler, API biçiminde döner ve veritabanına doğru değerlerle yazar', async () => {
    const { app, db } = setup()
    const res = await add(app, 'u1')

    expect(res.status).toBe(201)
    expect(res.body).toEqual({
      id: db.entries[0].id,
      mediaType: 'movie',
      externalId: '603',
      title: 'Matrix',
      posterUrl: null,
      status: 'COMPLETED',
      date: '2026-12-10',
      rating: 4,
      note: 'Klasik',
    })
    expect(db.entries[0]).toMatchObject({ userId: 'u1', mediaType: 'MOVIE', notes: 'Klasik' })
    expect(db.entries[0].entryDate).toBeInstanceOf(Date)
  })

  it('POST aynı eser ikinci kez eklenirse 409 döner', async () => {
    const { app, db } = setup()
    await add(app, 'u1')
    const res = await add(app, 'u1')

    expect(res.status).toBe(409)
    expect(res.body.error.message).toBe('Bu eser zaten günlüğünde.')
    expect(db.entries).toHaveLength(1)
  })

  it('POST başka kullanıcı aynı eseri ekleyebilir', async () => {
    const { app, db } = setup()
    await add(app, 'u1')
    const res = await add(app, 'u2')

    expect(res.status).toBe(201)
    expect(db.entries).toHaveLength(2)
  })

  it('POST geçersiz puanda 422 ve alan hatası döner', async () => {
    const { app, db } = setup()
    for (const rating of [0, 6, 3.5, '4']) {
      const res = await add(app, 'u1', { ...matrix, rating })
      expect(res.status).toBe(422)
      expect(res.body.error.fields.rating).toBe('Puan 1 ile 5 arasında olmalı.')
    }
    expect(db.entries).toHaveLength(0)
  })

  it('POST zorunlu alanlar eksikse 422 döner', async () => {
    const { app } = setup()
    const res = await add(app, 'u1', {})

    expect(res.status).toBe(422)
    expect(Object.keys(res.body.error.fields).sort()).toEqual([
      'externalId',
      'mediaType',
      'title',
    ])
  })

  it('GET yalnızca kendi kayıtlarını listeler', async () => {
    const { app } = setup()
    await add(app, 'u1')
    await add(app, 'u1', { ...matrix, mediaType: 'tv', externalId: '1396', title: 'Breaking Bad' })
    await add(app, 'u2', { ...matrix, externalId: '999', title: 'Baskasi' })
    const res = await request(app).get('/api/entries').set(as('u1'))

    expect(res.status).toBe(200)
    expect(res.body.map((e) => e.title).sort()).toEqual(['Breaking Bad', 'Matrix'])
    expect(res.body.find((e) => e.title === 'Breaking Bad').mediaType).toBe('tv')
  })

  it('PUT kaydı günceller', async () => {
    const { app, db } = setup()
    const created = await add(app, 'u1')
    const res = await request(app)
      .put(`/api/entries/${created.body.id}`)
      .set(as('u1'))
      .send({ status: 'IN_PROGRESS', date: '2026-12-15', rating: 5, note: 'Yeniden izledim' })

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      id: created.body.id,
      title: 'Matrix',
      status: 'IN_PROGRESS',
      date: '2026-12-15',
      rating: 5,
      note: 'Yeniden izledim',
    })
    expect(db.entries[0].notes).toBe('Yeniden izledim')
  })

  it('PUT yalnızca gönderilen alanları değiştirir', async () => {
    const { app } = setup()
    const created = await add(app, 'u1')
    const res = await request(app)
      .put(`/api/entries/${created.body.id}`)
      .set(as('u1'))
      .send({ rating: null })

    expect(res.status).toBe(200)
    expect(res.body.rating).toBeNull()
    expect(res.body.status).toBe('COMPLETED')
    expect(res.body.note).toBe('Klasik')
  })

  it('PUT başkasının kaydında 403 döner ve kaydı değiştirmez', async () => {
    const { app, db } = setup()
    const created = await add(app, 'u1')
    const res = await request(app)
      .put(`/api/entries/${created.body.id}`)
      .set(as('u2'))
      .send({ rating: 1 })

    expect(res.status).toBe(403)
    expect(res.body.error.message).toBe('Bu kayda erişim yetkin yok.')
    expect(db.entries[0].rating).toBe(4)
  })

  it('PUT olmayan kayıtta 404 döner', async () => {
    const { app } = setup()
    const res = await request(app).put('/api/entries/yok').set(as('u1')).send({ rating: 3 })

    expect(res.status).toBe(404)
  })

  it('PUT geçersiz puanda 422 döner', async () => {
    const { app, db } = setup()
    const created = await add(app, 'u1')
    const res = await request(app)
      .put(`/api/entries/${created.body.id}`)
      .set(as('u1'))
      .send({ rating: 9 })

    expect(res.status).toBe(422)
    expect(res.body.error.fields.rating).toBe('Puan 1 ile 5 arasında olmalı.')
    expect(db.entries[0].rating).toBe(4)
  })

  it('DELETE kendi kaydını siler, 204 döner', async () => {
    const { app, db } = setup()
    const created = await add(app, 'u1')
    const res = await request(app).delete(`/api/entries/${created.body.id}`).set(as('u1'))

    expect(res.status).toBe(204)
    expect(db.entries).toHaveLength(0)
  })

  it('DELETE başkasının kaydında 403 döner ve kaydı silmez', async () => {
    const { app, db } = setup()
    const created = await add(app, 'u1')
    const res = await request(app).delete(`/api/entries/${created.body.id}`).set(as('u2'))

    expect(res.status).toBe(403)
    expect(db.entries).toHaveLength(1)
  })

  it('DELETE olmayan kayıtta 404 döner', async () => {
    const { app } = setup()
    const res = await request(app).delete('/api/entries/yok').set(as('u1'))

    expect(res.status).toBe(404)
  })
})