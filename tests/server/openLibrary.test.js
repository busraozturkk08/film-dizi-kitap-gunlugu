import { describe, it, expect, vi } from 'vitest'
import { searchOpenLibrary } from '../../src/server/src/services/openLibrary.js'
import { UpstreamError } from '../../src/server/src/services/tmdb.js'

function fakeFetch(body, { ok = true, status = 200 } = {}) {
  return vi.fn().mockResolvedValue({ ok, status, json: async () => body })
}

describe('Open Library arama servisi', () => {
  it('kitap sonuçlarını API biçimine çevirir ve doğru istek atar', async () => {
    const fetchFn = fakeFetch({
      docs: [
        {
          key: '/works/OL4768878W',
          title: 'Tutunamayanlar',
          author_name: ['Oğuz Atay', 'Başka Yazar'],
          first_publish_year: 1971,
          cover_i: 7242419,
        },
      ],
    })
    const results = await searchOpenLibrary('tutunamayanlar', { fetchFn })

    expect(results).toEqual([
      {
        externalId: 'OL4768878W',
        title: 'Tutunamayanlar',
        year: '1971',
        posterUrl: 'https://covers.openlibrary.org/b/id/7242419-M.jpg',
        author: 'Oğuz Atay',
      },
    ])
    const calledUrl = new URL(fetchFn.mock.calls[0][0])
    expect(calledUrl.pathname).toBe('/search.json')
    expect(calledUrl.searchParams.get('q')).toBe('tutunamayanlar')
    expect(calledUrl.searchParams.get('limit')).toBe('20')
    expect(fetchFn.mock.calls[0][1].headers['User-Agent']).toContain('MedyaGunlugu')
  })

  it('eksik bilgileri null yapar, anahtarı ya da başlığı olmayan kaydı atlar', async () => {
    const fetchFn = fakeFetch({
      docs: [
        { key: '/works/OL1W', title: 'Kapaksız' },
        { title: 'Anahtarsız' },
        { key: '/works/OL2W' },
      ],
    })
    const results = await searchOpenLibrary('x', { fetchFn })

    expect(results).toEqual([
      { externalId: 'OL1W', title: 'Kapaksız', year: null, posterUrl: null, author: null },
    ])
  })

  it('docs alanı yoksa boş dizi döner', async () => {
    const results = await searchOpenLibrary('x', { fetchFn: fakeFetch({}) })
    expect(results).toEqual([])
  })

  it('Open Library hata döndürürse UpstreamError fırlatır', async () => {
    const fetchFn = fakeFetch({}, { ok: false, status: 503 })
    await expect(searchOpenLibrary('x', { fetchFn })).rejects.toBeInstanceOf(UpstreamError)
  })

  it('ağ hatasında UpstreamError fırlatır', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('ağ yok'))
    await expect(searchOpenLibrary('x', { fetchFn })).rejects.toBeInstanceOf(UpstreamError)
  })
})