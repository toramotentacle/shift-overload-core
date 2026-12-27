'use strict'
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const Schema = require('./dist/core/schema.js')

const DIST = fs.realpathSync(path.join(__dirname, 'dist'))
const PACKS_DIR = path.join(DIST, 'packs')
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.md': 'text/markdown; charset=utf-8'
}

function loadPacks() {
  const list = []
  if (!fs.existsSync(PACKS_DIR)) return list
  for (const f of fs.readdirSync(PACKS_DIR)) {
    if (!f.endsWith('.js')) continue
    const full = path.join(PACKS_DIR, f)
    delete require.cache[full]
    const pack = require(full)
    const v = Schema.validateDomainPack(pack)
    list.push({
      id: pack.meta?.id,
      title: pack.meta?.title,
      subtitle: pack.meta?.subtitle,
      incidents: pack.incidents?.length || 0,
      valid: v.ok
    })
  }
  return list
}

function sendJson(res, code, data) {
  const body = JSON.stringify(data)
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  })
  res.end(body)
}

function createAppServer() {
  const packs = loadPacks()
  const frameAncestors = String(process.env.OC_FRAME_ANCESTORS || "'self' https://*.wix.com https://*.wixsite.com https://*.wixstudio.com https://*.eduovisual.com").trim()
  return http.createServer((req, res) => {
    const rawPath = (req.url || '/').split('?')[0]
    if (rawPath === '/api/health') {
      return sendJson(res, 200, { ok: true, engine: 'overload-core', packs: packs.length, valid: packs.every(p => p.valid) })
    }
    if (rawPath === '/api/packs') {
      return sendJson(res, 200, { ok: true, packs })
    }
    const rel = rawPath === '/' ? 'index.html' : decodeURIComponent(rawPath).replace(/^\/+/, '')
    const target = path.resolve(DIST, rel)
    if (!target.startsWith(DIST) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' })
      return res.end('Not found')
    }
    const ext = path.extname(target).toLowerCase()
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Content-Security-Policy': `frame-ancestors ${frameAncestors}`,
      'Cache-Control': ext === '.mp3' || ext === '.png' ? 'public, max-age=86400' : 'no-cache'
    })
    fs.createReadStream(target).pipe(res)
  })
}

if (require.main === module) {
  const port = Number(process.argv[2] || process.env.PORT || 8090)
  const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1')
  const srv = createAppServer()
  const shutdown = () => { srv.close(() => process.exit(0)); setTimeout(() => process.exit(0), 5000).unref() }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
  srv.listen(port, host, () => {
    console.log(`Overload-Core listening at http://${host}:${srv.address().port}`)
  })
}

module.exports = { createAppServer, loadPacks }
