import { useState } from 'react'
import { randomQuote } from '../utils/quotes.js'

export function Quote() {
  // Sayfa her açıldığında bir kez seçilir, yeniden çizimlerde değişmez.
  const [quote] = useState(() => randomQuote())

  return (
    <figure className="quote">
      <blockquote>“{quote.text}”</blockquote>
      {quote.author && <figcaption>— {quote.author}</figcaption>}
    </figure>
  )
}