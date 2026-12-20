import jwt from 'jsonwebtoken'

const ALGORITHM = 'HS256'
const DEFAULT_EXPIRES_IN = '7d'

// Kullanıcı kimliğini içeren imzalı oturum anahtarı üretir
export function signToken(
  userId,
  { secret = process.env.JWT_SECRET, expiresIn = DEFAULT_EXPIRES_IN } = {},
) {
  if (!secret) throw new Error('JWT_SECRET tanımlı değil')
  return jwt.sign({ sub: String(userId) }, secret, { algorithm: ALGORITHM, expiresIn })
}

// Geçerliyse kullanıcı kimliğini, değilse null döner
export function verifyToken(token, { secret = process.env.JWT_SECRET } = {}) {
  if (!secret || !token) return null
  try {
    const payload = jwt.verify(token, secret, { algorithms: [ALGORITHM] })
    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}