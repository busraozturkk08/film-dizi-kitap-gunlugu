import { computeStats, currentMonth } from '../../src/client/src/utils/stats.js'
import { sampleEntries } from './mocks/server.js'

describe('computeStats', () => {
  it('seçilen ayda bitirilen eserleri türe göre sayar', () => {
    const stats = computeStats(sampleEntries, '2026-12')
    expect(stats.completedThisMonthByType).toEqual({ movie: 1, tv: 0, book: 0 })
    expect(stats.completedThisMonth).toBe(1)
  })

  it('toplamları ve ortalama puanı hesaplar', () => {
    const stats = computeStats(sampleEntries, '2026-12')
    expect(stats.total).toBe(3)
    expect(stats.byStatus).toEqual({ PLANNED: 1, IN_PROGRESS: 1, COMPLETED: 1 })
    expect(stats.averageRating).toBe(5)
  })

  it('kayıt yoksa ortalama puan boş döner', () => {
    expect(computeStats([], '2026-12').averageRating).toBeNull()
  })

  it('ayı YYYY-AA biçiminde verir', () => {
    expect(currentMonth(new Date(2026, 0, 5))).toBe('2026-01')
  })
})