import { UpstreamError } from './tmdb.js'

const BASE_URL = 'https://openlibrary.org/search.json'
const COVER_BASE_URL = 'https://covers.openlibrary.org/b/id'
const FIELDS = 'key,title,author_name,first_publish_year,cover_i'
const MAX_RESULTS = 20
const TIMEOUT_MS = 8000
const USER_AGENT =
  'MedyaGunlugu/0.1 (ders projesi; https://github.com/busraozturkk08/film-dizi-kitap-gunlugu)'

export function mapDoc(doc) {
  return {
    externalId: String(doc.key).replace('/works/', ''),
    title: doc.title,
    year: doc.first_publish_year ? String(doc.first_publish_year) : null,
    posterUrl: doc.cover_i ? `${COVER_BASE_URL}/${doc.cover_i}-M.jpg` : null,
    author: doc.author_name?.[0] ?? null,
  }
}

export async function searchOpenLibrary(query, { fetchFn = fetch } = {}) {
  const url = new URL(BASE_URL)
  url.searchParams.set('q', query)
  url.searchParams.set('limit', String(MAX_RESULTS))
  url.searchParams.set('fields', FIELDS)

  let response
  try {
    response = await fetchFn(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    throw new UpstreamError('Open Library servisine ulaşılamadı')
  }
  if (!response.ok) {
    throw new UpstreamError(`Open Library ${response.status} durum kodu döndü`)
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new UpstreamError('Open Library geçersiz cevap döndürdü')
  }

  return (data.docs ?? [])
    .filter((doc) => doc.key && doc.title)
    .slice(0, MAX_RESULTS)
    .map(mapDoc)
}