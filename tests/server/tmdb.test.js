import { describe, it, expect, vi } from 'vitest'
import { searchTmdb, UpstreamError } from '../../src/server/src/services/tmdb.js'

function fakeFetch(body, { ok = true, status = 200 } = {}) {
  return vi.fn().mockResolvedValue({ ok, status, json: async () => body })
}

describe('TMDB arama servisi', () => {
  it('film sonuçlarını API biçimine çevirir', async () => {
    const fetchFn = fakeFetch({
      results: [
        { id: 603, title: 'Matrix', release_date: '1999-03-30', poster_path: '/abc.jpg' },
      ],
    })
    const results = await searchTmdb('movie', 'matrix', { apiKey: 'test-key', fetchFn })

    expect(results).toEqual([
      {
        externalId: '603',
        title: 'Matrix',
        year: '1999',
        posterUrl: 'https://image.tmdb.org/t/p/w342/abc.jpg',
      },
    ])
    const calledUrl = new URL(fetchFn.mock.calls[0][0])
    expect(calledUrl.pathname).toBe('/3/search/movie')
    expect(calledUrl.searchParams.get('query')).toBe('matrix')
  })

  it('dizilerde name ve first_air_date alanlarını kullanır, eksik bilgiyi null yapar', async () => {
    const fetchFn = fakeFetch({ results: [{ id: 1396, name: 'Breaking Bad' }] })
    const results = await searchTmdb('tv', 'breaking', { apiKey: 'test-key', fetchFn })

    expect(results).toEqual([
      { externalId: '1396', title: 'Breaking Bad', year: null, posterUrl: null },
    ])
    expect(new URL(fetchFn.mock.calls[0][0]).pathname).toBe('/3/search/tv')
  })

  it('TMDB hata döndürürse UpstreamError fırlatır ve anahtarı sızdırmaz', async () => {
    const fetchFn = fakeFetch({}, { ok: false, status: 401 })
    const error = await searchTmdb('movie', 'x', { apiKey: 'gizli-anahtar', fetchFn }).catch(
      (e) => e,
    )

    expect(error).toBeInstanceOf(UpstreamError)
    expect(error.message).not.toContain('gizli-anahtar')
  })

  it('ağ hatasında UpstreamError fırlatır', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('ağ yok'))
    await expect(
      searchTmdb('movie', 'x', { apiKey: 'test-key', fetchFn }),
    ).rejects.toBeInstanceOf(UpstreamError)
  })

  it('anahtar yoksa istek atmadan hata verir', async () => {
    const fetchFn = fakeFetch({ results: [] })
    await expect(searchTmdb('movie', 'x', { apiKey: '', fetchFn })).rejects.toBeInstanceOf(
      UpstreamError,
    )
    expect(fetchFn).not.toHaveBeenCalled()
  })
})