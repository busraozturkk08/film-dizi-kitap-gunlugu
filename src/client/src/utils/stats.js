// Kayıtlardan istatistik hesaplar. month: "2026-12" biçiminde.
export function computeStats(entries, month) {
  const byType = { movie: 0, tv: 0, book: 0 }
  const byStatus = { PLANNED: 0, IN_PROGRESS: 0, COMPLETED: 0 }
  let ratingSum = 0
  let ratingCount = 0
  let completedThisMonth = 0
  const completedThisMonthByType = { movie: 0, tv: 0, book: 0 }

  for (const entry of entries) {
    if (entry.mediaType in byType) byType[entry.mediaType] += 1
    if (entry.status in byStatus) byStatus[entry.status] += 1
    if (typeof entry.rating === 'number') {
      ratingSum += entry.rating
      ratingCount += 1
    }
    if (entry.status === 'COMPLETED' && entry.date?.startsWith(month)) {
      completedThisMonth += 1
      if (entry.mediaType in completedThisMonthByType) {
        completedThisMonthByType[entry.mediaType] += 1
      }
    }
  }

  return {
    total: entries.length,
    byType,
    byStatus,
    completedThisMonth,
    completedThisMonthByType,
    averageRating: ratingCount ? Math.round((ratingSum / ratingCount) * 10) / 10 : null,
  }
}

export function currentMonth(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}