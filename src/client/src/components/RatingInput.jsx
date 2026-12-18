export function RatingInput({ value, onChange, error }) {
  return (
    <fieldset className="rating">
      <legend>Puan</legend>
      <div className="rating-options">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={value === n ? 'selected' : ''}>
            <input
              type="radio"
              name="rating"
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
            />
            {n}
          </label>
        ))}
        <button
          type="button"
          className="link-button"
          onClick={() => onChange(null)}
          disabled={value == null}
        >
          Temizle
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  )
}