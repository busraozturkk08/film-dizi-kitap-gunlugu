import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/server/src/app.js'
import { signToken, verifyToken } from '../../src/server/src/auth/token.js'

const secret = 'test-gizli-anahtar'
const validUser = { name: 'Deneme', email: 'deneme@example.com', password: 'gizli1234' }

// Gerçek veritabanı yerine bellekte çalışan sahte kullanıcı listesi
function createFakeDb({ conflictOnCreate = false } = {}) {
  const users = []
  let nextId = 1
  return {
    users,
    user: {
      findUnique: async ({ where }) => {
        if (conflictOnCreate) return null
        return (
          users.find((u) => (where.email ? u.email === where.email : u.id === where.id)) ??
          null
        )
      },
      create: async ({ data }) => {
        if (conflictOnCreate || users.some((u) => u.email === data.email)) {
          throw Object.assign(new Error('unique'), { code: 'P2002' })
        }
        const user = { id: `u${nextId++}`, ...data }
        users.push(user)
        return user
      },
    },
  }
}

function setup(options) {
  const db = createFakeDb(options)
  return { db, app: createApp({ db, jwtSecret: secret }) }
}

const register = (app, body = validUser) =>
  request(app).post('/api/auth/register').send(body)

describe('POST /api/auth/register', () => {
  it('kullanıcıyı oluşturur, token verir ve şifreyi hash olarak saklar', async () => {
    const { app, db } = setup()
    const res = await register(app)

    expect(res.status).toBe(201)
    expect(res.body.user).toEqual({ id: db.users[0].id, name: 'Deneme' })
    expect(verifyToken(res.body.token, { secret })).toBe(db.users[0].id)
    expect(JSON.stringify(res.body)).not.toContain('passwordHash')
    expect(db.users[0].passwordHash).not.toContain('gizli1234')
  })

  it('aynı e-posta ikinci kez kaydedilemez (büyük küçük harf fark etmez), 409 döner', async () => {
    const { app } = setup()
    await register(app)
    const res = await register(app, { ...validUser, email: 'DENEME@example.com' })

    expect(res.status).toBe(409)
    expect(res.body.error.message).toBeTruthy()
  })

  it('iki kayıt aynı anda gelirse veritabanı kısıtı da 409 döndürür', async () => {
    const { app } = setup({ conflictOnCreate: true })
    const res = await register(app)

    expect(res.status).toBe(409)
  })

  it('geçersiz alanlarda 422 ve alan hataları döner', async () => {
    const { app, db } = setup()
    const res = await register(app, { name: '', email: 'gecersiz', password: 'kisa' })

    expect(res.status).toBe(422)
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['email', 'name', 'password'])
    expect(db.users).toHaveLength(0)
  })
})

describe('POST /api/auth/login', () => {
  it('doğru bilgilerle token döner, e-posta büyük küçük harf fark etmez', async () => {
    const { app, db } = setup()
    await register(app)
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'DENEME@example.com', password: 'gizli1234' })

    expect(res.status).toBe(200)
    expect(verifyToken(res.body.token, { secret })).toBe(db.users[0].id)
    expect(res.body.user.name).toBe('Deneme')
  })

  it('yanlış şifrede 401 döner', async () => {
    const { app } = setup()
    await register(app)
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'yanlis1234' })

    expect(res.status).toBe(401)
    expect(res.body.error.message).toBe('E-posta ya da şifre hatalı.')
  })

  it('kayıtsız e-postada aynı 401 cevabını verir', async () => {
    const { app } = setup()
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'yok@example.com', password: 'gizli1234' })

    expect(res.status).toBe(401)
    expect(res.body.error.message).toBe('E-posta ya da şifre hatalı.')
  })
})

describe('GET /api/auth/me ve POST /api/auth/logout', () => {
  it('geçerli token ile kullanıcı bilgisini döner', async () => {
    const { app, db } = setup()
    const { body } = await register(app)
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${body.token}`)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ id: db.users[0].id, name: 'Deneme', email: validUser.email })
  })

  it('token yoksa 401 döner', async () => {
    const { app } = setup()
    const res = await request(app).get('/api/auth/me')

    expect(res.status).toBe(401)
  })

  it('silinmiş kullanıcının eski token ile 401 döner', async () => {
    const { app } = setup()
    const token = signToken('yok-boyle-biri', { secret })
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(401)
  })

  it('çıkış geçerli token ile 204 döner', async () => {
    const { app } = setup()
    const { body } = await register(app)
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${body.token}`)

    expect(res.status).toBe(204)
  })

  it('çıkış token olmadan 401 döner', async () => {
    const { app } = setup()
    const res = await request(app).post('/api/auth/logout')

    expect(res.status).toBe(401)
  })
})