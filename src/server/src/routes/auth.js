import { Router } from 'express'
import { hashPassword, verifyPassword } from '../auth/password.js'
import { signToken } from '../auth/token.js'
import { createRequireAuth } from '../auth/requireAuth.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 128
const MAX_NAME_LENGTH = 100

const text = (value) => (typeof value === 'string' ? value : '')

function readBody(req) {
  return req.body && typeof req.body === 'object' ? req.body : {}
}

function validationError(res, fields) {
  return res
    .status(422)
    .json({ error: { message: 'Girilen değerler geçersiz.', fields } })
}

function emailConflict(res) {
  return res
    .status(409)
    .json({ error: { message: 'Bu e-posta ile kayıtlı bir hesap var.' } })
}

export function createAuthRouter({ db, secret }) {
  const router = Router()
  const requireAuth = createRequireAuth({ secret })

  router.post('/register', async (req, res) => {
    const body = readBody(req)
    const name = text(body.name).trim()
    const email = text(body.email).trim().toLowerCase()
    const password = text(body.password)

    const fields = {}
    if (!name || name.length > MAX_NAME_LENGTH) {
      fields.name = 'Ad zorunlu ve en fazla 100 karakter olmalı.'
    }
    if (!EMAIL_PATTERN.test(email)) fields.email = 'Geçerli bir e-posta yaz.'
    if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      fields.password = 'Şifre 8 ile 128 karakter arasında olmalı.'
    }
    if (Object.keys(fields).length > 0) return validationError(res, fields)

    if (await db.user.findUnique({ where: { email } })) return emailConflict(res)

    let user
    try {
      user = await db.user.create({
        data: { name, email, passwordHash: await hashPassword(password) },
      })
    } catch (err) {
      // İki kayıt aynı anda gelirse veritabanının tekillik kısıtı devreye girer
      if (err?.code === 'P2002') return emailConflict(res)
      throw err
    }

    res.status(201).json({
      token: signToken(user.id, { secret }),
      user: { id: user.id, name: user.name },
    })
  })

  router.post('/login', async (req, res) => {
    const body = readBody(req)
    const email = text(body.email).trim().toLowerCase()
    const password = text(body.password)

    if (!email || !password) {
      return validationError(res, {
        ...(email ? {} : { email: 'E-posta zorunlu.' }),
        ...(password ? {} : { password: 'Şifre zorunlu.' }),
      })
    }

    const user = await db.user.findUnique({ where: { email } })
    const valid =
      Boolean(user) &&
      password.length <= MAX_PASSWORD_LENGTH &&
      (await verifyPassword(password, user.passwordHash))

    if (!valid) {
      return res
        .status(401)
        .json({ error: { message: 'E-posta ya da şifre hatalı.' } })
    }

    res.json({
      token: signToken(user.id, { secret }),
      user: { id: user.id, name: user.name },
    })
  })

  // Anahtarlar sunucuda saklanmadığı için çıkışta yapılacak bir şey yok;
  // arayüz anahtarı kendi tarafında siler.
  router.post('/logout', requireAuth, (_req, res) => {
    res.status(204).end()
  })

  router.get('/me', requireAuth, async (req, res) => {
    const user = await db.user.findUnique({ where: { id: req.userId } })
    if (!user) {
      return res
        .status(401)
        .json({ error: { message: 'Oturum gerekli ya da süresi dolmuş.' } })
    }
    res.json({ id: user.id, name: user.name, email: user.email })
  })

  return router
}