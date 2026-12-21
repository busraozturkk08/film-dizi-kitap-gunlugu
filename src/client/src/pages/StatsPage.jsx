import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client.js'
import { computeStats, currentMonth } from '../utils/stats.js'
import { MEDIA_TYPES, STATUSES, statusLabel } from '../utils/constants.js'
import { BackButton } from '../components/BackButton.jsx'

export function StatsPage() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [month, setMonth] = useState(currentMonth())

  useEffect(() => {
    api
      .listEntries()
      .then((data) => setEntries(Array.isArray(data) ? data : (data?.entries ?? [])))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const stats = useMemo(() => computeStats(entries, month), [entries, month])

  if (loading) return <p className="muted">Yükleniyor…</p>

  return (
    <section>
      <div className="page-head">
        <h1>İstatistikler</h1>
        <div className="head-actions">
          <label className="inline">
            Ay
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
          </label>
          <BackButton />
        </div>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <h2>Bu ay bitirdiklerin</h2>
      <div className="stat-grid">
        {MEDIA_TYPES.map((t) => (
          <div key={t.value} className={`stat stat-${t.value}`}>
            <span className="stat-value">{stats.completedThisMonthByType[t.value]}</span>
            <span className="stat-label">{t.label}</span>
          </div>
        ))}
      </div>

      <h2>Tüm günlük</h2>
      <div className="stat-grid">
        <div className="stat">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Toplam kayıt</span>
        </div>
        {STATUSES.map((s) => (
          <div key={s} className="stat">
            <span className="stat-value">{stats.byStatus[s]}</span>
            <span className="stat-label">{statusLabel(s)}</span>
          </div>
        ))}
        <div className="stat">
          <span className="stat-value">{stats.averageRating ?? '–'}</span>
          <span className="stat-label">Ortalama puan</span>
        </div>
      </div>
    </section>
  )
}