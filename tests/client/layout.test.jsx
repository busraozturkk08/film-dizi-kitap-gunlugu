import { screen } from '@testing-library/react'
import { renderApp } from './renderApp.jsx'

describe('Alt bilgi', () => {
  it('TMDB logosu ve kullanım notu her sayfada görünür', async () => {
    renderApp('/giris')
    expect(
      await screen.findByText(
        'This product uses the TMDB API but is not endorsed or certified by TMDB.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByAltText('TMDB')).toBeInTheDocument()
  })
})