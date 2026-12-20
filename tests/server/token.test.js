import { describe, it, expect } from 'vitest'
import express from 'express'
import request from 'supertest'
import { signToken, verifyToken } from '../../src/server/src/auth/token.js'
import { createRequireAuth } from '../../src/server/src/auth/requireAuth.js'

const secret = 'test-gizli-anahtar'

describe('Oturum anahtarı', () => {
  it('imzalar ve doğrularken kullanıcı kimliğini geri verir', () => {
    const token = signToken('kullanici-1', { secret })

    expect(verifyToken(token, { secret })).toBe('kullanici-1')
  })

  it('farklı anahtarla imzalanmış token reddedilir', () => {
    const token = signToken('kullanici-1', { secret: 'baska-anahtar' })

    expect(verifyToken(token, { secret })).toBeNull()
  })

  it('süresi dolmuş token reddedilir', () => {
    const token = signToken('kullanici-1', { secret, expiresIn: -10 })

    expect(verifyToken(token, { secret })).toBeNull()
  })

  it('bozuk token reddedilir', () => {
    expect(verifyToken('bozuk.token.degeri', { secret })).toBeNull()
  })

  it('anahtar tanımlı değilse imzalama hata verir', () => {
    expect(() => signToken('kullanici-1', { secret: '' })).toThrow('JWT_SECRET')
  })
})

describe('requireAuth', () => {
  function createTestApp() {
    const app = express()
    app.get('/korumali', createRequireAuth({ secret }), (req, res) => {
      res.json({ userId: req.userId })
    })
    return app
  }

  it('başlık yoksa 401 döner', async () => {
    const res = await request(createTestApp()).get('/korumali')

    expect(res.status).toBe(401)
    expect(res.body.error.message).toBeTruthy()
  })

  it('geçerli token ile geçer ve kullanıcı kimliğini taşır', async () => {
    const token = signToken('kullanici-42', { secret })
    const res = await request(createTestApp())
      .get('/korumali')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ userId: 'kullanici-42' })
  })

  it('Bearer olmayan başlıkta 401 döner', async () => {
    const token = signToken('kullanici-42', { secret })
    const res = await request(createTestApp())
      .get('/korumali')
      .set('Authorization', `Basic ${token}`)

    expect(res.status).toBe(401)
  })

  it('geçersiz token ile 401 döner', async () => {
    const res = await request(createTestApp())
      .get('/korumali')
      .set('Authorization', 'Bearer bozuk.token.degeri')

    expect(res.status).toBe(401)
  })
})