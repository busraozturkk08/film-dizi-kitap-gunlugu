import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/server/src/app.js'

describe('Sağlık ve hata yönetimi', () => {
  const app = createApp()

  it('GET /health 200 ve status ok döner', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })

  it('tanımsız adres 404 döner', async () => {
    const res = await request(app).get('/yok-boyle-bir-adres')
    expect(res.status).toBe(404)
        expect(res.body).toEqual({ error: { message: 'Bulunamadı' } })
  })

  it('bozuk JSON gövdesi 400 döner', async () => {
    const res = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{bozuk')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: { message: 'Geçersiz istek' } })
  })
})