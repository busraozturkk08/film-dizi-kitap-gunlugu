import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/server/src/app.js'
import { UpstreamError } from '../../src/server/src/services/tmdb.js'

const sample = [{ externalId: '603', title: 'Matrix', year: '1999', posterUrl: null }]

describe('GET /api/search', () => {
  it('film aramasında sonuçları döner ve servisi doğru çağırır', async () => {
    const searchTmdb = vi.fn().mockResolvedValue(sample)
    const res = await request(createApp({ searchTmdb })).get(
      '/api/search?type=movie&q=matrix',
    )

    expect(res.status).toBe(200)
    expect(res.body).toEqual(sample)
    expect(searchTmdb).toHaveBeenCalledWith('movie', 'matrix')
  })

  it('dizi aramasında tv türüyle çağırır', async () => {
    const searchTmdb = vi.fn().mockResolvedValue([])
    const res = await request(createApp({ searchTmdb })).get(
      '/api/search?type=tv&q=breaking',
    )

    expect(res.status).toBe(200)
    expect(searchTmdb).toHaveBeenCalledWith('tv', 'breaking')
  })

  it('geçersiz tür ve kısa sorguda 422 ve alan hataları döner', async () => {
    const searchTmdb = vi.fn()
    const res = await request(createApp({ searchTmdb })).get('/api/search?type=oyun&q=a')

    expect(res.status).toBe(422)
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['q', 'type'])
    expect(searchTmdb).not.toHaveBeenCalled()
  })

  it('TMDB ulaşılamazsa 502 döner', async () => {
    const searchTmdb = vi
      .fn()
      .mockRejectedValue(new UpstreamError('TMDB 500 durum kodu döndü'))
    const res = await request(createApp({ searchTmdb })).get(
      '/api/search?type=movie&q=matrix',
    )

    expect(res.status).toBe(502)
    expect(res.body.error.message).toBe('Arama servisine şu an ulaşılamıyor.')
  })

  it('kitap araması henüz hazır değil, 501 döner', async () => {
    const searchTmdb = vi.fn()
    const res = await request(createApp({ searchTmdb })).get('/api/search?type=book&q=tutunamayanlar')

    expect(res.status).toBe(501)
    expect(searchTmdb).not.toHaveBeenCalled()
  })
})