import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from './renderApp.jsx'
import { QUOTES, randomQuote } from '../../src/client/src/utils/quotes.js'

describe('Gezinme ve söz', () => {
  it('Geri düğmesi, önceki sayfa yoksa günlüğe döner', async () => {
    renderApp('/istatistik', { loggedIn: true })
    await userEvent.click(await screen.findByRole('button', { name: '← Geri' }))
    expect(await screen.findByRole('heading', { name: 'Günlüğüm' })).toBeInTheDocument()
  })

  it('Günlüğüm sayfasının başında bir söz gösterir', async () => {
    renderApp('/', { loggedIn: true })
    expect(await screen.findByRole('figure')).toBeInTheDocument()
  })

  it('randomQuote listedeki sözlerden birini seçer', () => {
    expect(randomQuote(() => 0)).toBe(QUOTES[0])
    expect(randomQuote(() => 0.999)).toBe(QUOTES[QUOTES.length - 1])
  })
})