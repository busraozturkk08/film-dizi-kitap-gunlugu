import { useState } from 'react'
import { STATUSES, mediaTypeLabel, statusLabel } from '../utils/constants.js'
import { RatingInput } from './RatingInput.jsx'

// Yerel saate göre bugünün tarihi (YYYY-AA-GG). toISOString UTC kullandığı için
// Türkiye saatiyle 00:00–03:00 arasında bir önceki günü verirdi.
function today() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// item: { mediaType, externalId, title, posterUrl, year } (yeni kayıt)
// ya da var olan kayıt (düzenleme)
export function EntryForm({ item, initial, onSubmit, onCancel }) {
  const [status, setStatus] = useState(initial?.status ?? 'COMPLETED')
  const [date, setDate] = useState(initial?.date?.slice(0, 10) ?? today())
  const [rating, setRating] = useState(initial?.rating ?? null)
  const [note, setNote] = useState(initial?.note ?? '')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    setSaving(true)
    try {
      await onSubmit({ status, date, rating, note: note.trim() })
    } catch (err) {
      setError(err.message)
      setFieldErrors(err.fields ?? {})
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="entry-form" onSubmit={handleSubmit} noValidate>
      <h2>
        {item.title}{' '}
        <span className={`badge badge-${item.mediaType}`}>{mediaTypeLabel(item.mediaType)}</span>
      </h2>

      <label>
        Durum
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s, item.mediaType)}
            </option>
          ))}
        </select>
      </label>

      <label>
        Tarih
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        {fieldErrors.date && <span className="field-error">{fieldErrors.date}</span>}
      </label>

      <RatingInput value={rating} onChange={setRating} error={fieldErrors.rating} />

      <label>
        Not
        <textarea
          rows={3}
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Nasıl buldun?"
        />
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="button" className="secondary" onClick={onCancel}>
          Vazgeç
        </button>
        <button type="submit" disabled={saving}>
          {saving ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </div>
    </form>
  )
}