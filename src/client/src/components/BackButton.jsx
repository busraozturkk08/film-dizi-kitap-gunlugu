import { useNavigate } from 'react-router-dom'

export function BackButton() {
  const navigate = useNavigate()

  function goBack() {
    // Uygulama içinde önceki bir sayfa varsa oraya, yoksa günlüğe dön.
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/')
  }

  return (
    <button type="button" className="back-button" onClick={goBack}>
      ← Geri
    </button>
  )
}