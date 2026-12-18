export function Poster({ url, title }) {
  if (!url) return <div className="poster poster-empty" aria-hidden="true">{title?.[0] ?? '?'}</div>
  return <img className="poster" src={url} alt="" loading="lazy" />
}