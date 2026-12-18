export const MEDIA_TYPES = [
  { value: 'movie', label: 'Film' },
  { value: 'tv', label: 'Dizi' },
  { value: 'book', label: 'Kitap' },
]

export const STATUSES = ['PLANNED', 'IN_PROGRESS', 'COMPLETED']

export function mediaTypeLabel(type) {
  return MEDIA_TYPES.find((t) => t.value === type)?.label ?? type
}

export function statusLabel(status, mediaType) {
  if (status === 'PLANNED') {
    if (!mediaType) return 'İzleyeceğim / Okuyacağım'
    return mediaType === 'book' ? 'Okuyacağım' : 'İzleyeceğim'
  }
  if (status === 'IN_PROGRESS') return 'Devam ediyor'
  if (status === 'COMPLETED') return 'Bitirdim'
  return status
}