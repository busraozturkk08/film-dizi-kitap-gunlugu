import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createApp } from '../../src/server/src/app.js'

let dir
let app

beforeAll(() => {
  // Gerçek derleme yerine geçici bir arayüz klasörü
  dir = mkdtempSync(join(tmpdir(), 'client-dist-'))
  writeFileSync(join(dir, 'index.html'), '<!doctype html><title>Medya Günlüğü</title>')
  writeFileSync(join(dir, 'app.js'), 'console.log("arayuz")')
  app = createApp({ jwtSecret: 'test-secret', clientDist: dir })
})

afterAll(() => {
  rmSync(dir, { recursive: true, force: true })
})

describe('Arayüz dosyalarının sunulması', () => {
  it('ana sayfada index.html döner', async () => {
    const res = await request(app).get('/').set('Accept', 'text/html')
    expect(res.status).toBe(200)
    expect(res.text).toContain('Medya Günlüğü')
  })

  it('React sayfası yenilendiğinde de index.html döner', async () => {
    const res = await request(app).get('/istatistik').set('Accept', 'text/html')
    expect(res.status).toBe(200)
    expect(res.text).toContain('Medya Günlüğü')
  })

  it('derlenmiş statik dosyaları sunar', async () => {
    const res = await request(app).get('/app.js')
    expect(res.status).toBe(200)
    expect(res.text).toContain('arayuz')
  })

  it('tanımsız API adresi yine JSON 404 döner', async () => {
    const res = await request(app).get('/api/olmayan').set('Accept', 'text/html')
    expect(res.status).toBe(404)
    expect(res.body.error.message).toBe('Bulunamadı')
  })
})