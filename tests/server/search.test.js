import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/server/src/app.js'
import { UpstreamError } from '../../src/server/src/services/tmdb.js'
import { signToken } from '../../src/server/src/auth/token.js'

const secret = 'test-gizli-anahtar'
const auth = { Authorization: `Bearer ${signToken('u1', { secret })}` }

const sample = [{ externalId: '603', title: 'Matrix', year: '1999', posterUrl: null }]
const bookSample = [
  {
    externalId: 'OL4768878W',
    title: 'Tutunamayanlar',
    year: '1971',
    posterUrl: null,
    author: 'Oğuz Atay',
  },
]

// Oturum açmış kullanıcı olarak arama yapar
function search(services, query) {
  return request(createApp({ ...services, jwtSecret: secret }))
    .get(`/api/search?${query}`)
    .set(auth)
}

describe('GET /api/search', () => {
  it('film aramasında sonuçları döner ve servisi doğru çağırır', async () => {
    const searchTmdb = vi.fn().mockResolvedValue(sample)
    const res = await search({ searchTmdb }, 'type=movie&q=matrix')

    expect(res.status).toBe(200)
    expect(res.body).toEqual(sample)
    expect(searchTmdb).toHaveBeenCalledWith('movie', 'matrix')
  })

  it('dizi aramasında tv türüyle çağırır', async () => {
    const searchTmdb = vi.fn().mockResolvedValue([])
    const res = await search({ searchTmdb }, 'type=tv&q=breaking')

    expect(res.status).toBe(200)
    expect(searchTmdb).toHaveBeenCalledWith('tv', 'breaking')
  })

  it('kitap aramasında Open Library servisini çağırır, TMDB servisine gitmez', async () => {
    const searchTmdb = vi.fn()
    const searchOpenLibrary = vi.fn().mockResolvedValue(bookSample)
    const res = await search({ searchTmdb, searchOpenLibrary }, 'type=book&q=tutunamayanlar')

    expect(res.status).toBe(200)
    expect(res.body).toEqual(bookSample)
    expect(searchOpenLibrary).toHaveBeenCalledWith('tutunamayanlar')
    expect(searchTmdb).not.toHaveBeenCalled()
  })

  it('geçersiz tür ve kısa sorguda 422 ve alan hataları döner', async () => {
    const searchTmdb = vi.fn()
    const res = await search({ searchTmdb }, 'type=oyun&q=a')

    expect(res.status).toBe(422)
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['q', 'type'])
    expect(searchTmdb).not.toHaveBeenCalled()
  })

  it('TMDB ulaşılamazsa 502 döner', async () => {
    const searchTmdb = vi
      .fn()
      .mockRejectedValue(new UpstreamError('TMDB 500 durum kodu döndü'))
    const res = await search({ searchTmdb }, 'type=movie&q=matrix')

    expect(res.status).toBe(502)
    expect(res.body.error.message).toBe('Arama servisine şu an ulaşılamıyor.')
  })

  it('Open Library ulaşılamazsa 502 döner', async () => {
    const searchOpenLibrary = vi
      .fn()
      .mockRejectedValue(new UpstreamError('Open Library 503 durum kodu döndü'))
    const res = await search({ searchOpenLibrary }, 'type=book&q=tutunamayanlar')

    expect(res.status).toBe(502)
    expect(res.body.error.message).toBe('Arama servisine şu an ulaşılamıyor.')
  })
})

describe('GET /api/search oturum denetimi', () => {
  it('oturum olmadan 401 döner ve dış servisleri çağırmaz', async () => {
    const searchTmdb = vi.fn()
    const searchOpenLibrary = vi.fn()
    const res = await request(createApp({ searchTmdb, searchOpenLibrary, jwtSecret: secret })).get(
      '/api/search?type=movie&q=matrix',
    )

    expect(res.status).toBe(401)
    expect(searchTmdb).not.toHaveBeenCalled()
    expect(searchOpenLibrary).not.toHaveBeenCalled()
  })

  it('geçersiz token ile 401 döner', async () => {
    const searchTmdb = vi.fn()
    const res = await request(createApp({ searchTmdb, jwtSecret: secret }))
      .get('/api/search?type=movie&q=matrix')
      .set('Authorization', 'Bearer bozuk.token.degeri')

    expect(res.status).toBe(401)
    expect(searchTmdb).not.toHaveBeenCalled()
  })
})