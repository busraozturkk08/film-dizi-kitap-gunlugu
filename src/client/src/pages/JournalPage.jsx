import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { MEDIA_TYPES, STATUSES, mediaTypeLabel, statusLabel } from '../utils/constants.js'
import { filterEntries } from '../utils/filterEntries.js'
import { EntryForm } from '../components/EntryForm.jsx'
import { Modal } from '../components/Modal.jsx'
import { Poster } from '../components/Poster.jsx'
import { Quote } from '../components/Quote.jsx'

export function JournalPage() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ type: '', status: '', text: '' })
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    api
      .listEntries()
      .then((data) => setEntries(Array.isArray(data) ? data : (data?.entries ?? [])))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const visible = useMemo(() => filterEntries(entries, filters), [entries, filters])

  async function handleUpdate(values) {
    const updated = await api.updateEntry(editing.id, values)
    setEntries((list) =>
      list.map((e) => (e.id === editing.id ? { ...e, ...values, ...(updated ?? {}) } : e)),
    )
    setEditing(null)
  }

  async function handleDelete(entry) {
    if (!window.confirm(`“${entry.title}” günlüğünden silinsin mi?`)) return
    setError('')
    try {
      await api.deleteEntry(entry.id)
      setEntries((list) => list.filter((e) => e.id !== entry.id))
    } catch (err) {
      setError(err.message)
    }
  }

  function setFilter(key, value) {
    setFilters((f) => ({ ...f, [key]: value }))
  }

  return (
    <section>
      <div className="page-head">
        <h1>Günlüğüm</h1>
        <Link className="button" to="/ara">
          + Eser ekle
        </Link>
      </div>

      <Quote />

      <div className="filters">
        <label>
          Tür
          <select value={filters.type} onChange={(e) => setFilter('type', e.target.value)}>
            <option value="">Hepsi</option>
            {MEDIA_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Durum
          <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">Hepsi</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </label>
        <label className="grow">
          Başlıkta ara
          <input
            type="search"
            value={filters.text}
            onChange={(e) => setFilter('text', e.target.value)}
          />
        </label>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {loading && <p className="muted">Yükleniyor…</p>}
      {!loading && entries.length === 0 && !error && (
        <p className="muted">
          Günlüğün boş. <Link to="/ara">İlk eserini ekle</Link>.
        </p>
      )}
      {!loading && entries.length > 0 && visible.length === 0 && (
        <p className="muted">Bu filtrelere uyan kayıt yok.</p>
      )}

      <ul className="entry-list">
        {visible.map((entry) => (
          <li key={entry.id} className={`entry entry-${entry.mediaType}`}>
            <Poster url={entry.posterUrl} title={entry.title} />
            <div className="entry-body">
              <h3>{entry.title}</h3>
              <p className="meta">
                <span className={`badge badge-${entry.mediaType}`}>
                  {mediaTypeLabel(entry.mediaType)}
                </span>
                <span className={`status status-${entry.status}`}>
                  {statusLabel(entry.status, entry.mediaType)}
                </span>
                {entry.date && <span>{new Date(entry.date).toLocaleDateString('tr-TR')}</span>}
                {entry.rating != null && (
                  <span aria-label={`Puan ${entry.rating}`}>
                    {'★'.repeat(entry.rating)}
                    {'☆'.repeat(5 - entry.rating)}
                  </span>
                )}
              </p>
              {entry.note && <p className="note">{entry.note}</p>}
            </div>
            <div className="entry-actions">
              <button type="button" className="secondary" onClick={() => setEditing(entry)}>
                Düzenle
              </button>
              <button type="button" className="danger" onClick={() => handleDelete(entry)}>
                Sil
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <Modal onClose={() => setEditing(null)}>
          <EntryForm
            item={editing}
            initial={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </section>
  )
}