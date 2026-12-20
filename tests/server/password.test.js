import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword } from '../../src/server/src/auth/password.js'

describe('Şifre hashleme', () => {
  it('doğru şifreyi doğrular ve hash düz şifreyi içermez', async () => {
    const hash = await hashPassword('gizli1234')

    expect(hash).not.toContain('gizli1234')
    expect(await verifyPassword('gizli1234', hash)).toBe(true)
  })

  it('yanlış şifreyi reddeder', async () => {
    const hash = await hashPassword('gizli1234')

    expect(await verifyPassword('baska1234', hash)).toBe(false)
  })

  it('aynı şifre için her seferinde farklı hash üretir', async () => {
    const first = await hashPassword('gizli1234')
    const second = await hashPassword('gizli1234')

    expect(first).not.toBe(second)
  })

  it('bozuk ya da boş kayıtlı değeri reddeder', async () => {
    expect(await verifyPassword('gizli1234', '')).toBe(false)
    expect(await verifyPassword('gizli1234', 'duz-metin')).toBe(false)
    expect(await verifyPassword('gizli1234', 'scrypt$aa$zz')).toBe(false)
  })
})