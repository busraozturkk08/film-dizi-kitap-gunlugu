import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from './mocks/server.js'
import { renderApp } from './renderApp.jsx'

describe('Günlük listesi', () => {
  it('kayıtları listeler', async () => {
    renderApp('/', { loggedIn: true })
    expect(await screen.findByText('Matrix')).toBeInTheDocument()
    expect(screen.getByText('Tutunamayanlar')).toBeInTheDocument()
    expect(screen.getByText('Breaking Bad')).toBeInTheDocument()
  })

  it('türe göre filtreler', async () => {
    renderApp('/', { loggedIn: true })
    await screen.findByText('Matrix')
    await userEvent.selectOptions(screen.getByLabelText('Tür'), 'book')

    expect(screen.getByText('Tutunamayanlar')).toBeInTheDocument()
    expect(screen.queryByText('Matrix')).not.toBeInTheDocument()
  })

  it('başkasının kaydını silmeye çalışınca (403) hata gösterir', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    server.use(
      http.delete('*/api/entries/:id', () =>
        HttpResponse.json({ error: { message: 'Bu kayda erişim yetkin yok.' } }, { status: 403 }),
      ),
    )
    renderApp('/', { loggedIn: true })
    const item = (await screen.findByText('Matrix')).closest('li')
    await userEvent.click(within(item).getByRole('button', { name: 'Sil' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Bu kayda erişim yetkin yok.')
    expect(screen.getByText('Matrix')).toBeInTheDocument()
  })

  it('silinen kayıt listeden kalkar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    server.use(http.delete('*/api/entries/:id', () => new HttpResponse(null, { status: 204 })))
    renderApp('/', { loggedIn: true })
    const item = (await screen.findByText('Matrix')).closest('li')
    await userEvent.click(within(item).getByRole('button', { name: 'Sil' }))

    await screen.findByText('Tutunamayanlar')
    expect(screen.queryByText('Matrix')).not.toBeInTheDocument()
  })
})