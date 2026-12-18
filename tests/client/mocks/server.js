import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'

export const sampleEntries = [
  {
    id: 1,
    mediaType: 'movie',
    externalId: '603',
    title: 'Matrix',
    posterUrl: null,
    status: 'COMPLETED',
    date: '2026-12-10',
    rating: 5,
    note: 'Klasik',
  },
  {
    id: 2,
    mediaType: 'book',
    externalId: 'OL1W',
    title: 'Tutunamayanlar',
    posterUrl: null,
    status: 'IN_PROGRESS',
    date: '2026-12-01',
    rating: null,
    note: '',
  },
  {
    id: 3,
    mediaType: 'tv',
    externalId: '1396',
    title: 'Breaking Bad',
    posterUrl: null,
    status: 'PLANNED',
    date: '2026-11-20',
    rating: null,
    note: '',
  },
]

// Varsayılan cevaplar: oturum açık kullanıcı ve örnek kayıtlar
export const handlers = [
  http.get('*/api/auth/me', () => HttpResponse.json({ id: 1, name: 'Deneme', email: 'a@b.com' })),
  http.get('*/api/entries', () => HttpResponse.json(sampleEntries)),
  http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })),
]

export const server = setupServer(...handlers)