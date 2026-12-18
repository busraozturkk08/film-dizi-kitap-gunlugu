import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from './mocks/server.js'
import { renderApp } from './renderApp.jsx'

describe('Giriş ve kayıt', () => {
  it('giriş yapmamış kullanıcı korumalı sayfada giriş ekranına yönlendirilir', async () => {
    renderApp('/')
    expect(await screen.findByRole('heading', { name: 'Giriş yap' })).toBeInTheDocument()
  })

  it('doğru bilgilerle giriş yapınca günlük açılır ve token saklanır', async () => {
    server.use(
      http.post('*/api/auth/login', () =>
        HttpResponse.json({ token: 'abc', user: { id: 1, name: 'Deneme' } }),
      ),
    )
    renderApp('/giris')
    await userEvent.type(screen.getByLabelText('E-posta'), 'a@b.com')
    await userEvent.type(screen.getByLabelText('Şifre'), 'gizli1234')
    await userEvent.click(screen.getByRole('button', { name: 'Giriş yap' }))

    expect(await screen.findByRole('heading', { name: 'Günlüğüm' })).toBeInTheDocument()
    expect(localStorage.getItem('medya-gunlugu-token')).toBe('abc')
  })

  it('yanlış şifrede hata mesajı gösterir', async () => {
    server.use(
      http.post('*/api/auth/login', () =>
        HttpResponse.json({ error: { message: 'Geçersiz' } }, { status: 401 }),
      ),
    )
    renderApp('/giris')
    await userEvent.type(screen.getByLabelText('E-posta'), 'a@b.com')
    await userEvent.type(screen.getByLabelText('Şifre'), 'yanlis')
    await userEvent.click(screen.getByRole('button', { name: 'Giriş yap' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('E-posta ya da şifre hatalı.')
  })

  it('kayıtta şifreler uyuşmazsa sunucuya gitmeden uyarır', async () => {
    renderApp('/kayit')
    await userEvent.type(screen.getByLabelText('Ad'), 'Deneme')
    await userEvent.type(screen.getByLabelText('E-posta'), 'a@b.com')
    await userEvent.type(screen.getByLabelText('Şifre'), 'gizli1234')
    await userEvent.type(screen.getByLabelText('Şifre (tekrar)'), 'baska1234')
    await userEvent.click(screen.getByRole('button', { name: 'Kayıt ol' }))

    expect(screen.getByText('Şifreler aynı değil.')).toBeInTheDocument()
  })

  it('çıkış yapınca giriş ekranına döner', async () => {
    renderApp('/', { loggedIn: true })
    await userEvent.click(await screen.findByRole('button', { name: 'Çıkış' }))
    expect(await screen.findByRole('heading', { name: 'Giriş yap' })).toBeInTheDocument()
    expect(localStorage.getItem('medya-gunlugu-token')).toBeNull()
  })
})