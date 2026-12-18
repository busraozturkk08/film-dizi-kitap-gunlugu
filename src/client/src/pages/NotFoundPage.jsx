import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="center">
      <h1>Sayfa bulunamadı</h1>
      <Link to="/">Ana sayfaya dön</Link>
    </section>
  )
}