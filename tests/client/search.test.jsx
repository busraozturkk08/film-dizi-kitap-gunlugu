import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from './mocks/server.js'
import { renderApp } from './renderApp.jsx'

const results = [{ externalId: 603, title: 'Matrix', year: '1999', posterUrl: null }]

async function searchAndOpenForm() {
  server.use(http.get('*/api/search', () => HttpResponse.json(results)))
  renderApp('/ara', { loggedIn: true })
  await userEvent.type(await screen.findByLabelText('Aranacak eser'), 'matrix')
  await userEvent.click(screen.getByRole('button', { name: 'Ara' }))
  await userEvent.click(await screen.findByRole('button', { name: 'Günlüğe ekle' }))
}

describe('Arama ve günlüğe ekleme', () => {
  it('arama sonuçlarını listeler', async () => {
    await searchAndOpenForm()
    expect(screen.getByRole('dialog')).toHaveTextContent('Matrix')
  })

  it('eseri ekleyince başarı mesajı gösterir ve doğru veriyi gönderir', async () => {
    let sent
    server.use(
      http.post('*/api/entries', async ({ request }) => {
        sent = await request.json()
        return HttpResponse.json({ id: 10, ...sent }, { status: 201 })
      }),
    )
    await searchAndOpenForm()
    await userEvent.click(screen.getByLabelText('4'))
    await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }))

    expect(await screen.findByText(/günlüğüne eklendi/)).toBeInTheDocument()
    expect(sent).toMatchObject({
      mediaType: 'movie',
      externalId: '603',
      title: 'Matrix',
      status: 'COMPLETED',
      rating: 4,
    })
  })

  it('aynı eser ikinci kez eklenirse (409) uyarı gösterir', async () => {
    server.use(
      http.post('*/api/entries', () =>
        HttpResponse.json({ error: { message: 'Bu eser zaten günlüğünde.' } }, { status: 409 }),
      ),
    )
    await searchAndOpenForm()
    await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Bu eser zaten günlüğünde.')
  })

  it('geçersiz puanda (422) alan hatasını gösterir', async () => {
    server.use(
      http.post('*/api/entries', () =>
        HttpResponse.json(
          {
            error: {
              message: 'Girilen değerler geçersiz.',
              fields: { rating: 'Puan 1 ile 5 arasında olmalı.' },
            },
          },
          { status: 422 },
        ),
      ),
    )
    await searchAndOpenForm()
    await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }))

    expect(await screen.findByText('Puan 1 ile 5 arasında olmalı.')).toBeInTheDocument()
  })
})