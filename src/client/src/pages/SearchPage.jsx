import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { MEDIA_TYPES } from '../utils/constants.js'
import { EntryForm } from '../components/EntryForm.jsx'
import { Modal } from '../components/Modal.jsx'
import { Poster } from '../components/Poster.jsx'
import { BackButton } from '../components/BackButton.jsx'

export function SearchPage() {
  const [type, setType] = useState('movie')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(null)
  const [added, setAdded] = useState('')

  async function handleSearch(event) {
    event.preventDefault()
    const q = query.trim()
    if (q.length < 2) {
      setError('En az 2 karakter yaz.')
      return
    }
    setError('')
    setAdded('')
    setLoading(true)
    try {
      const data = await api.search(type, q)
      setResults(Array.isArray(data) ? data : (data?.results ?? []))
    } catch (err) {
      setError(err.message)
      setResults(null)
    } finally {
      setLoading(false)
    }
  }

  async function handleAdd(values) {
    await api.createEntry({
      mediaType: selected.mediaType ?? type,
      externalId: String(selected.externalId),
      title: selected.title,
      posterUrl: selected.posterUrl ?? null,
      ...values,
    })
    setAdded(selected.title)
    setSelected(null)
  }

  return (
    <section>
            <div className="page-head">
        <h1>Ara</h1>
        <BackButton />
      </div>
      <form className="search-form" onSubmit={handleSearch}>
        <div className="tabs" role="tablist" aria-label="Tür">
          {MEDIA_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={type === t.value}
               className={`tab tab-${t.value}${type === t.value ? ' active' : ''}`}
              onClick={() => {
                setType(t.value)
                setResults(null)
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="search-row">
          <input
            type="search"
            aria-label="Aranacak eser"
            placeholder="Eser adı yaz…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Aranıyor…' : 'Ara'}
          </button>
        </div>
      </form>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {added && (
        <p className="form-success">
          “{added}” günlüğüne eklendi. <Link to="/">Günlüğe git</Link>
        </p>
      )}

      {results && results.length === 0 && <p className="muted">Sonuç bulunamadı.</p>}
      {results && results.length > 0 && (
        <ul className="card-grid">
          {results.map((r) => (
                        <li key={`${r.mediaType ?? type}-${r.externalId}`} className={`card card-${type}`}>
              <Poster url={r.posterUrl} title={r.title} />
              <div className="card-body">
                <h3>{r.title}</h3>
                {r.year && <p className="muted">{r.year}</p>}
                {r.author && <p className="muted">{r.author}</p>}
                <button
                  type="button"
                  onClick={() => {
                    setAdded('')
                    setSelected({ ...r, mediaType: r.mediaType ?? type })
                  }}
                >
                  Günlüğe ekle
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <Modal onClose={() => setSelected(null)}>
          <EntryForm item={selected} onSubmit={handleAdd} onCancel={() => setSelected(null)} />
        </Modal>
      )}
    </section>
  )
}