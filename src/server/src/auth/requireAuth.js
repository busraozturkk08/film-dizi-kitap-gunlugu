import { verifyToken } from './token.js'

// Geçerli bir Bearer anahtarı yoksa 401 döner, varsa req.userId'yi doldurur
export function createRequireAuth({ secret } = {}) {
  return function requireAuth(req, res, next) {
    const header = req.get('Authorization') ?? ''
    const [scheme, token] = header.split(' ')
    const userId = scheme === 'Bearer' ? verifyToken(token, { secret }) : null

    if (!userId) {
      return res
        .status(401)
        .json({ error: { message: 'Oturum gerekli ya da süresi dolmuş.' } })
    }
    req.userId = userId
    next()
  }
}