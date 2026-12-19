const BASE_URL = 'https://api.themoviedb.org/3'
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w342'
const MAX_RESULTS = 20

const SEARCH_CONFIG = {
  movie: { path: '/search/movie', titleKey: 'title', dateKey: 'release_date' },
  tv: { path: '/search/tv', titleKey: 'name', dateKey: 'first_air_date' },
}

// TMDB'ye ulaşılamadığında ya da TMDB hata döndüğünde fırlatılır.
// Mesajda anahtar ya da adres bulunmaz.
export class UpstreamError extends Error {
  constructor(message) {
    super(message)
    this.name = 'UpstreamError'
    this.status = 502
  }
}

export function mapResult(item, type) {
  const { titleKey, dateKey } = SEARCH_CONFIG[type]
  const date = item[dateKey]
  return {
    externalId: String(item.id),
    title: item[titleKey],
    year: date ? date.slice(0, 4) : null,
    posterUrl: item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : null,
  }
}

export async function searchTmdb(
  type,
  query,
  { apiKey = process.env.TMDB_API_KEY, fetchFn = fetch } = {},
) {
  const config = SEARCH_CONFIG[type]
  if (!config) throw new Error(`Desteklenmeyen tür: ${type}`)
  if (!apiKey) throw new UpstreamError('TMDB anahtarı tanımlı değil')

  const url = new URL(`${BASE_URL}${config.path}`)
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('query', query)
  url.searchParams.set('language', 'tr-TR')
  url.searchParams.set('include_adult', 'false')

  let response
  try {
    response = await fetchFn(url)
  } catch {
    throw new UpstreamError('TMDB servisine ulaşılamadı')
  }
  if (!response.ok) {
    throw new UpstreamError(`TMDB ${response.status} durum kodu döndü`)
  }

  const data = await response.json()
  return (data.results ?? []).slice(0, MAX_RESULTS).map((item) => mapResult(item, type))
}