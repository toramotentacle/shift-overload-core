'use strict'
const assert = require('node:assert/strict')
const Schema = require('./dist/core/schema.js')
const Sim = require('./dist/core/sim.js')
const Exhibits = require('./dist/core/exhibits.js')
const rawSoc = require('./dist/packs/soc-overload.js')
const { createAppServer } = require('./serve.cjs')

const noop = () => {}

async function main() {
  // 1. Validate DomainPack schema
  const v = Schema.validateDomainPack(rawSoc)
  assert.equal(v.ok, true, `Schema errors: ${v.errors.join('; ')}`)
  const pack = Schema.normalizePack(rawSoc)
  console.log(`PASS schema: ${pack.meta.id} (${pack.incidents.length} incidents)`)

  // 2. Validate every SVG exhibit renders cleanly in BOTH visual & raw modes (with & without clues)
  const fs = require('node:fs')
  const path = require('node:path')
  const distDir = path.join(__dirname, 'dist')
  const mediaFiles = []
  if (pack.meta.coverUrl) mediaFiles.push(pack.meta.coverUrl)
  if (pack.meta.corridorUrl) mediaFiles.push(pack.meta.corridorUrl)
  if (pack.meta.ambientAudio) mediaFiles.push(pack.meta.ambientAudio)
  if (pack.voice?.leadFiles) mediaFiles.push(...Object.values(pack.voice.leadFiles))

  for (const inc of pack.incidents) {
    if (inc.cardImage) mediaFiles.push(inc.cardImage)
    if (inc.exhibitImage) mediaFiles.push(inc.exhibitImage)
    if (inc.audioFiles) mediaFiles.push(...Object.values(inc.audioFiles))
    for (const mode of ['visual', 'raw']) {
      for (const cl of [true, false]) {
        const svg = Exhibits.renderExhibit(inc, cl, false, mode)
        assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), `Bad SVG wrapper for ${inc.code} (${mode})`)
        assert.equal((svg.match(/<svg\b/g) || []).length, 1, `Nested <svg> in ${inc.code}`)
        assert.ok(!/<script/i.test(svg), `Raw <script> leaked in ${inc.code}`)
        assert.ok(svg.includes(Exhibits.escXml(inc.exhibit.title.slice(0, 20))), `Title missing in ${inc.code}`)
        if (mode === 'visual' && inc.exhibitImage) {
          assert.ok(svg.includes(Exhibits.escXml(inc.exhibitImage)), `exhibitImage missing in ${inc.code}`)
        }
      }
    }
    // Check escaping safety with injected chars in raw mode
    const evil = { ...inc, exhibitImage: '', exhibit: { ...inc.exhibit, title: 'XSS <test> & "quote"' } }
    const evilSvg = Exhibits.renderExhibit(evil, false, false, 'raw')
    assert.ok(evilSvg.includes('&lt;test&gt; &amp; &quot;quote&quot;'), 'XML escaping failed')
  }
  const uniqueMedia = [...new Set(mediaFiles)]
  for (const rel of uniqueMedia) {
    const full = path.join(distDir, rel)
    assert.ok(fs.existsSync(full), `Missing media/audio asset: ${rel}`)
    const sz = fs.statSync(full).size
    assert.ok(sz > 4096, `Asset unexpectedly tiny (${sz} B): ${rel}`)
  }
  console.log(`PASS exhibits & assets: all ${pack.incidents.length} visual+raw SVG exhibits + ${uniqueMedia.length} image/audio files verified (>4KB each)`)

  // 3. Optimal 10/10 shift survival test
  const sWin = Sim.create(pack, 2, false, { seed: 'qa-win-seed', curveballs: false })
  Sim.advance(pack, sWin, 0.01, noop)
  let safetyGuard = 0
  while (!sWin.over && safetyGuard++ < 3000) {
    for (const slot of sWin.queue) {
      if (!slot || slot.exit || slot.ready) continue
      if (slot.crash) Sim.act(pack, sWin, slot, 'team', noop)
      else if (slot.step < 3) Sim.act(pack, sWin, slot, slot.c.id, noop)
      else Sim.act(pack, sWin, slot, slot.c.route, noop)
    }
    Sim.advance(pack, sWin, 0.5, noop)
  }
  assert.equal(sWin.over, pack.terminology.survivedTitle, `Expected survival, got ${sWin.over}`)
  assert.equal(sWin.closed, 10, `Expected 10 closed, got ${sWin.closed}`)
  assert.equal(sWin.safety, 0, 'Expected 0 safety violations')
  assert.ok(Sim.score(pack, sWin) > 3000, `Unexpectedly low win score: ${Sim.score(pack, sWin)}`)
  console.log(`PASS optimal run: ${sWin.over} | closed=${sWin.closed}/10 | xp=${Sim.score(pack, sWin)}`)

  // 4. Queue overflow test (6/6 simultaneous alerts)
  const sFull = Sim.create(pack, 1, false, { seed: 'qa-overflow', curveballs: false })
  Sim.advance(pack, sFull, 140, noop)
  assert.equal(sFull.over, pack.terminology.overloadTitle, `Expected overload, got ${sFull.over}`)
  console.log(`PASS queue overflow: ${sFull.over} at t=${sFull.t.toFixed(1)}s`)

  // 5. Safety guard blocks premature benign closure on critical incident (ID 0), allows benign route on FP (ID 1)
  const sSafe = Sim.create(pack, 2, false, { seed: 'qa-safe', drillIds: [0, 1], curveballs: false })
  Sim.advance(pack, sSafe, 0.01, noop)
  const critSlot = sSafe.queue.find(x => x && x.c.id === 0)
  assert.ok(critSlot, 'Expected critical incident ID 0')
  const ptsBefore = sSafe.points
  Sim.act(pack, sSafe, critSlot, 'UNSAFE_CLOSE', noop)
  assert.equal(sSafe.safety, 1, 'Expected unsafe closure to increment s.safety')
  assert.equal(sSafe.points, ptsBefore - 350, 'Expected -350 XP penalty')
  assert.equal(critSlot.rec.unsafe, 1, 'Expected enc.unsafe === 1')

  // Verify legitimate benign FP (ID 1) CAN close with routes[0] at step 3 without safety penalty
  const sFp = Sim.create(pack, 2, false, { seed: 'qa-fp', drillIds: [1], curveballs: false })
  Sim.advance(pack, sFp, 0.01, noop)
  const fpSlot = sFp.queue.find(x => x && x.c.id === 1)
  assert.ok(fpSlot, 'Expected benign FP ID 1')
  for (let step = 0; step < 3; step++) {
    while (fpSlot.ready) Sim.advance(pack, sFp, 0.5, noop)
    Sim.act(pack, sFp, fpSlot, fpSlot.c.id, noop)
  }
  while (fpSlot.ready) Sim.advance(pack, sFp, 0.5, noop)
  Sim.act(pack, sFp, fpSlot, pack.routes[0], noop)
  assert.equal(sFp.safety, 0, 'Benign FP closing at step 3 with routes[0] must NOT trigger safety violation!')
  assert.ok(fpSlot.exit > 0, 'Benign FP should exit cleanly')
  console.log('PASS safety guard: blocks premature close on critical (-350 XP), allows benign FP route[0] at step 3')

  // 6. Breach collapse + emergency IR rescue
  const sCrash = Sim.create(pack, 1, false, { seed: 'qa-crash', drillIds: [0], curveballs: false })
  Sim.advance(pack, sCrash, 72, noop)
  const crashed = sCrash.queue.find(x => x && x.c.id === 0)
  assert.ok(crashed?.crash, 'Expected critical alert to breach/crash when ignored')
  Sim.act(pack, sCrash, crashed, 'team', noop)
  assert.equal(crashed.crash, false, 'Expected rescue to clear crash')
  assert.equal(sCrash.rescues, 1, 'Expected rescues === 1')
  console.log('PASS breach & IR rescue: crashed -> rescued cleanly')

  // 7. Curveball trigger & resolution
  const sCb = Sim.create(pack, 2, false, { seed: 'qa-cb', drillIds: [0], curveballs: true, forceCurve: true })
  Sim.advance(pack, sCb, 0.01, noop)
  const cbSlot = sCb.queue[0]
  for (let step = 0; step < 3; step++) {
    while (cbSlot.ready) Sim.advance(pack, sCb, 0.5, noop)
    Sim.act(pack, sCb, cbSlot, cbSlot.c.id, noop)
  }
  while (cbSlot.ready) Sim.advance(pack, sCb, 0.5, noop)
  assert.equal(cbSlot.curve?.active, true, 'Expected curveball to trigger')
  Sim.act(pack, sCb, cbSlot, 'curve:ok', noop)
  assert.equal(cbSlot.curve?.active, false, 'Expected curveball resolved')
  console.log('PASS curveball: triggered & resolved with curve:ok')

  // 8. Anti-familiarity & deterministic seed parity across 20 seeds
  const titlesSeen = new Set()
  const trapSets = new Set()
  for (let i = 0; i < 20; i++) {
    const r = Sim.makeRng('var-seed-' + i)
    const vInc = Sim.applyVariant(pack, pack.incidents[0], r, true)
    titlesSeen.add(vInc.title)
    trapSets.add(Sim.choicesFor(vInc, 0, r).map(x => x.label).sort().join('|'))
  }
  assert.ok(titlesSeen.size >= 2, 'Expected paraphrased titles across seeds')
  assert.ok(trapSets.size >= 4, 'Expected distinct sampled 3-of-6 trap subsets across seeds')

  const rA = Sim.create(pack, 2, false, { seed: 'det-parity-99', variants: true }).roster.slice(0, 6)
  const rB = Sim.create(pack, 2, false, { seed: 'det-parity-99', variants: true }).roster.slice(0, 6)
  assert.deepEqual(rA, rB, 'Deterministic seed roster mismatch')
  console.log(`PASS anti-familiarity & seed parity: ${titlesSeen.size} title variants, ${trapSets.size} trap sets`)

  // 9. Hermetic HTTP server checks
  const srv = createAppServer()
  await new Promise(res => srv.listen(0, '127.0.0.1', res))
  try {
    const base = `http://127.0.0.1:${srv.address().port}`
    for (const p of ['/', '/api/health', '/api/packs', '/core/core.css', '/core/schema.js', '/core/sim.js', '/core/exhibits.js', '/core/audio.js', '/core/hud.js', '/packs/soc-overload.js']) {
      const r = await fetch(base + p)
      assert.equal(r.status, 200, `Expected HTTP 200 for ${p}, got ${r.status}`)
    }
    const health = await (await fetch(base + '/api/health')).json()
    assert.equal(health.ok, true)
    assert.equal(health.valid, true)
    for (const rel of uniqueMedia) {
      const r = await fetch(`${base}/${rel}`)
      assert.equal(r.status, 200, `Expected HTTP 200 for ${rel}, got ${r.status}`)
      if (rel.endsWith('.mp3')) assert.ok((r.headers.get('content-type') || '').includes('audio/mpeg'), `Bad MIME for ${rel}`)
    }
    console.log(`PASS HTTP server: core + all ${uniqueMedia.length} media/audio endpoints 200 OK (packs=${health.packs})`)
  } finally {
    srv.close()
  }

  console.log('ALL_OVERLOAD_CORE_CHECKS_PASSED')
}

main().catch(err => {
  console.error('CHECK_FAILED:', err.stack || err.message)
  process.exit(1)
})
