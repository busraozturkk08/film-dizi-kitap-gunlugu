// Tüm sunucu istekleri bu dosyadan geçer.
// Uç nokta adları değişirse yalnızca bu dosya güncellenir.

const TOKEN_KEY = 'medya-gunlugu-token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // tarayıcı depolaması kapalıysa sessizce geç
  }
}

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message)
    this.status = status
    this.fields = fields || {}
  }
}

const DEFAULT_MESSAGES = {
  400: 'Gönderilen bilgiler hatalı.',
  401: 'Oturumun sona erdi, lütfen tekrar giriş yap.',
  403: 'Bu kayda erişim yetkin yok.',
  404: 'Kayıt bulunamadı.',
  409: 'Bu eser zaten günlüğünde.',
  422: 'Girilen değerler geçersiz.',
  500: 'Sunucuda bir hata oluştu, biraz sonra tekrar dene.',
}

let onUnauthorized = () => {}
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

export async function request(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(new URL(path, window.location.origin), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.')
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const err = data?.error ?? data ?? {}
    const message =
      (typeof err === 'string' ? err : err.message) ||
      DEFAULT_MESSAGES[response.status] ||
      'Beklenmeyen bir hata oluştu.'
    const fields = typeof err === 'object' ? err.fields : undefined
    if (response.status === 401 && token) onUnauthorized()
    throw new ApiError(response.status, message, fields)
  }

  return data
}

export const api = {
  register: (data) => request('/api/auth/register', { method: 'POST', body: data }),
  login: (data) => request('/api/auth/login', { method: 'POST', body: data }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),

  search: (type, q) =>
    request(`/api/search?type=${encodeURIComponent(type)}&q=${encodeURIComponent(q)}`),

  listEntries: () => request('/api/entries'),
  createEntry: (data) => request('/api/entries', { method: 'POST', body: data }),
  updateEntry: (id, data) => request(`/api/entries/${id}`, { method: 'PUT', body: data }),
  deleteEntry: (id) => request(`/api/entries/${id}`, { method: 'DELETE' }),
}