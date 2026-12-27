(function () {
  'use strict'

  const Schema = window.OverloadSchema
  const Sim = window.OverloadSim
  const Exhibits = window.OverloadExhibits
  const AudioFx = window.OverloadAudio

  const $ = id => document.getElementById(id)
  const esc = v => String(v ?? '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]))
  const fmtTime = t => Math.floor(Math.max(0, t) / 60) + ':' + String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')
  const btn = (label, fn, cl = '', dis = false) => `<button class="${cl}" onclick="${fn}"${dis ? ' disabled' : ''}>${label}</button>`

  const params = new URLSearchParams(location.search)
  const packsMap = window.OVERLOAD_PACKS || {}
  const packId = params.get('pack') || Object.keys(packsMap)[0]
  const rawPack = packsMap[packId]
  if (!rawPack) {
    $('view').innerHTML = `<div class="score"><h2>No DomainPack loaded</h2><p>Requested pack <code>${esc(packId)}</code> was not found.</p></div>`
    return
  }
  const validation = Schema.validateDomainPack(rawPack)
  if (!validation.ok) {
    console.error('DomainPack validation failed:', validation.errors)
    $('view').innerHTML = `<div class="score"><h2>Invalid DomainPack</h2><pre>${esc(validation.errors.join('\n'))}</pre></div>`
    return
  }
  const PACK = Schema.normalizePack(rawPack)
  const T = PACK.terminology
  const view = $('view')
  const box = $('box')

  function applyTheme(theme) {
    const r = document.documentElement.style
    for (const [k, v] of Object.entries(theme)) r.setProperty(`--${k}`, v)
    if (PACK.meta.coverUrl) r.setProperty('--cover-bg', `url('../${PACK.meta.coverUrl}')`)
    if (PACK.meta.corridorUrl) r.setProperty('--corridor-bg', `url('../${PACK.meta.corridorUrl}')`)
    document.title = `${PACK.meta.title} • ${PACK.meta.brand}`
    $('brandText').innerHTML = `${esc(PACK.meta.brand)} <em>${esc(PACK.meta.title)}</em>`
    $('packPill').textContent = PACK.meta.subtitle
  }
  applyTheme(PACK.theme)

  // Storage helpers scoped strictly by pack.meta.id
  const sk = k => `oc_${PACK.meta.id}_${k}`
  const readJson = (k, fb) => { try { return JSON.parse(localStorage.getItem(sk(k)) || 'null') ?? fb } catch { return fb } }
  const writeJson = (k, v) => { try { localStorage.setItem(sk(k), JSON.stringify(v)) } catch {} }

  const modeOrder = [2, 0, 3, 1]
  let s = null
  let levelIdx = 2
  let teaching = false
  let curveballs = true
  let focusSlot = 0
  let lastTs = 0
  let paintedTs = 0
  let lastPanelKey = ''
  let compareState = null
  let pendingChallenge = parseChallenge()

  function parseChallenge() {
    const seed = params.get('seed')
    if (!seed) return null
    return {
      seed,
      level: Math.min(3, Math.max(0, Number(params.get('lvl') || 2))),
      targetXp: Math.max(0, Number(params.get('target') || 0)),
      challenger: params.get('from') || 'Colleague',
      curveballs: params.get('cb') === '1'
    }
  }

  function live() { return s && !s.over && !box.open }
  function highScore() { return Number(readJson(`high_${levelIdx}_${teaching ? 'T' : 'N'}`, 0)) || 0 }
  function mastered() { return readJson('mastery', []).filter(Number.isInteger) }
  function weakIds() { return readJson('weak', []).filter(Number.isInteger) }
  function recentIds() { return readJson('recent', []).filter(Number.isInteger) }

  function defaultAnalytics() {
    return { shifts: 0, survived: 0, stat: [0, 0], phases: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]], domains: {}, traps: {} }
  }
  function loadAnalytics() { return { ...defaultAnalytics(), ...(readJson('analytics', {}) || {}) } }

  function saveRunStats(simState) {
    const m = new Set(mastered())
    const w = new Set(weakIds())
    const ana = loadAnalytics()
    ana.shifts++
    if (simState.over === T.survivedTitle) ana.survived++
    ana.stat[0] += simState.priority || 0
    ana.stat[1] += simState.critical || 0
    for (let k = 0; k < 4; k++) {
      ana.phases[k][0] += simState.right[k] || 0
      ana.phases[k][1] += simState.attempts[k] || 0
    }
    for (const enc of simState.encounters) {
      const base = PACK.incidents[enc.id]
      const dom = base.domain || 'General'
      const dm = ana.domains[dom] || (ana.domains[dom] = { seen: 0, optimal: 0, right: 0, attempts: 0 })
      dm.seen++
      const errs = enc.steps.reduce((a, l) => a + l.filter(x => !x.ok).length, 0) + (enc.curve ? enc.curve.tries.filter(x => !x.ok).length : 0)
      const curveBad = enc.curve && enc.curve.resolvedAt === null
      if (enc.completed[3] !== null && !curveBad && errs === 0 && enc.crashes === 0 && enc.unsafe === 0) {
        m.add(enc.id); w.delete(enc.id); dm.optimal++
      } else {
        w.add(enc.id)
      }
      for (const tr of [...enc.steps.flat(), ...(enc.curve?.tries || [])]) {
        dm.attempts++
        if (tr.ok) dm.right++
        else {
          const tk = `${base.code}::${tr.label}`
          const cur = ana.traps[tk]
          ana.traps[tk] = { id: enc.id, code: base.code, dx: base.dx, label: tr.label, why: tr.why || base.why, count: (cur?.count || 0) + 1 }
        }
      }
      if (enc.curve) {
        for (const tr of enc.curve.tries) {
          ana.phases[4][1]++
          if (tr.ok) ana.phases[4][0]++
        }
      }
    }
    writeJson('mastery', [...m])
    writeJson('weak', [...w])
    writeJson('analytics', ana)
    if (!simState.drillIds && !simState.dailyKey && !simState.challengeMeta) {
      const prev = recentIds().filter(id => !simState.seen.includes(id))
      writeJson('recent', [...prev, ...simState.seen].slice(-Math.max(0, PACK.incidents.length - 6)))
    }
    if (simState.over === T.survivedTitle && !simState.drillIds && !simState.dailyKey) {
      const val = Sim.score(PACK, simState)
      if (val > highScore()) writeJson(`high_${simState.level}_${simState.teaching ? 'T' : 'N'}`, val)
    }
  }

  function busPulse(slotIdx, cls) {
    const el = $('bl' + slotIdx)
    if (!el) return
    el.className = cls
    clearTimeout(el._t)
    el._t = setTimeout(() => { el.className = '' }, 900)
  }

  function eventAt(slot, kind, msg) {
    const c = slot.c
    const danger = ['warning', 'crash', 'unsafe', 'capacity'].includes(kind)
    if (kind === 'crash') AudioFx.play('crash')
    else if (kind === 'unsafe') AudioFx.play('unsafe')
    else if (kind === 'warning') AudioFx.play('warning')
    else if (kind === 'miss') AudioFx.play('miss')
    else if (kind === 'arrival') AudioFx.play('arrival')
    else if (kind === 'out') AudioFx.play('clear')
    else AudioFx.play('ok')

    if (kind === 'arrival' && (!s.queue[focusSlot] || s.queue[focusSlot].exit)) focusSlot = slot.n
    if (kind === 'out' && slot.n === focusSlot) selectNext()

    if (['unsafe', 'miss'].includes(kind)) slot.note = msg
    else if (!['ready', 'warning', 'wait', 'capacity'].includes(kind)) slot.note = ''
    if (kind !== 'out' && kind !== 'capacity') { slot.caption = msg; slot.until = s.t + 2.6 }

    if (['order', 'treated'].includes(kind)) busPulse(slot.n, 'sig-order')
    else if (['crash', 'unsafe', 'warning'].includes(kind)) busPulse(slot.n, 'sig-team')
    else if (['transport', 'out'].includes(kind)) busPulse(slot.n, 'sig-move')

    const who = kind === 'arrival' || kind === 'wait' || kind === 'out' ? c.code : T.speakerLabel
    const spoken = kind === 'arrival' ? c.comms.arrival : kind === 'wait' ? c.comms.wait : kind === 'out' ? c.comms.resolved : msg
    const leadFiles = PACK.voice?.leadFiles || {}
    let voiceFile = ''
    if (kind === 'arrival' && c.audioFiles?.arrival) voiceFile = c.audioFiles.arrival
    else if (kind === 'wait' && c.audioFiles?.wait) voiceFile = c.audioFiles.wait
    else if (kind === 'out' && c.audioFiles?.resolved) voiceFile = c.audioFiles.resolved
    else if (kind === 'capacity' && leadFiles.capacity) voiceFile = leadFiles.capacity
    else if (kind === 'unsafe' && leadFiles.unsafe) voiceFile = leadFiles.unsafe
    else if (kind === 'team' && leadFiles.rescue) voiceFile = leadFiles.rescue
    else if (kind === 'warning' && leadFiles.escalation && slot.curve?.active) voiceFile = leadFiles.escalation
    if (voiceFile) AudioFx.speak(voiceFile, spoken, danger)
    const entry = { at: fmtTime(s.t), n: slot.n + 1, who, msg, spoken, danger, kind }
    s.log.unshift(entry)
    const radio = $('radio')
    if (radio) radio.innerHTML = `<b>${esc(who)} · ${esc(T.slotSingular)} ${slot.n + 1}</b><span>${esc(spoken)}</span>`
  }

  function home() {
    AudioFx.hush()
    s = null; compareState = null
    document.body.className = 'home'
    $('hud').innerHTML = ''
    const m = mastered()
    const w = weakIds()
    const dm = Sim.dailyMeta(PACK)
    const preview = Sim.create(PACK, levelIdx, teaching, { curveballs })
    const chBanner = pendingChallenge
      ? `<div class="challengeBanner"><div><b>⚔️ Challenge Seed · ${esc(pendingChallenge.challenger)}</b><span>Beat <b>${pendingChallenge.targetXp} XP</b> on deterministic seed <code>${esc(pendingChallenge.seed)}</code></span></div>${btn('Accept Challenge →', 'OC.acceptChallenge()', 'go')}</div>`
      : ''

    const studyItems = PACK.incidents.map(inc => {
      const done = m.includes(inc.id)
      const sev = inc.severity === 2 ? 'CRIT' : inc.severity === 1 ? 'HIGH' : 'FP / LOW'
      return `<button class="${done ? 'mastered' : ''}" onclick="OC.openExhibit(${inc.id})"><small>${esc(inc.code)} · ${sev} · ${esc(inc.domain)}</small>${esc(inc.title)}${done ? ' ✓' : ''}</button>`
    }).join('')

    view.innerHTML = `
      <section class="hero">
        <div class="eyebrow">${esc(PACK.meta.eyebrow)}</div>
        <h1>${esc(PACK.meta.title).replace(' ', '<br><em>')}</em></h1>
        <p class="lead">${esc(PACK.meta.description)}</p>
        ${chBanner}
        <div class="trustRow">
          <span class="trustPill">${esc(PACK.meta.certAlignment)}</span>
          <span class="tierMeta">${PACK.incidents.length} scenarios · Zero login · Anti-familiarity enabled</span>
        </div>
        <div class="modes">${modeOrder.map(i => btn(esc(PACK.levels[i].name), `OC.chooseLevel(${i})`, i === levelIdx ? 'chosen' : '')).join('')}</div>
        <div class="paceRow">
          ${btn((teaching ? '✓ ' : '') + '0.75× Training pace', 'OC.togglePace()', teaching ? 'chosen paceBtn' : 'paceBtn')}
          ${btn((curveballs ? '⚡ ' : '') + 'Curveball escalations', 'OC.toggleCurves()', curveballs ? 'chosen paceBtn' : 'paceBtn')}
          <span>${teaching ? 'Slower SLA escalation' : 'Live operational tempo'}${curveballs ? ' · Second-order surprises active' : ''}</span>
        </div>
        <div class="stats">${fmtTime(preview.duration)} shift &nbsp;/&nbsp; ${preview.slots.length} ${esc(T.arrivalPlural)} &nbsp;/&nbsp; Best ${highScore()} XP &nbsp;/&nbsp; ${m.length}/${PACK.incidents.length} mastered</div>
        <div class="actions">
          ${btn('Start shift', 'OC.startShift()', 'go')}
          ${btn(`🔥 ${esc(dm.label)}`, 'OC.startDaily()', 'dailyBtn')}
          ${btn(`Drill weak (${Math.min(6, w.length || 3)})`, 'OC.startDrill()')}
          ${btn('Readiness stats', 'OC.openAnalytics()')}
          ${btn('How to play', 'OC.openRules()')}
        </div>
        <details>
          <summary>Explore ${PACK.incidents.length} scenario exhibits (${m.length} mastered)</summary>
          <div class="studies">${studyItems}</div>
        </details>
      </section>
      <footer>
        ${esc(PACK.meta.brand)} / ${esc(PACK.meta.title)} v${esc(PACK.meta.version)} · Domain-agnostic Overload Core engine
        <span class="legalNote">${esc(PACK.meta.disclaimer)}</span>
      </footer>
    `
  }

  function startShift(opts = {}) {
    if (opts.level !== undefined) levelIdx = opts.level
    if (opts.teaching !== undefined) teaching = opts.teaching
    if (opts.curveballs !== undefined) curveballs = opts.curveballs
    const seed = opts.seed || `oc-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`
    s = Sim.create(PACK, levelIdx, teaching, {
      seed,
      curveballs,
      recentIds: !opts.seed && !opts.dailyKey && !opts.drillIds ? recentIds() : null,
      variants: opts.variants !== undefined ? opts.variants : true,
      ...opts
    })
    focusSlot = 0
    lastPanelKey = ''
    paintedTs = 0
    compareState = null
    AudioFx.unlock()
    if (PACK.meta.ambientAudio) AudioFx.startAmbience(PACK.meta.ambientAudio)
    document.body.className = 'playing'
    $('hud').innerHTML = `<b id="clock"></b><span id="slotsHud"></span><span id="xp"></span>`
    view.innerHTML = `
      <div class="unit">
        <div class="ribbon">
          <strong>${esc(T.unitName)} &nbsp;/&nbsp; ${esc(s.dailyKey ? Sim.dailyMeta(PACK, s.dailyKey).label : s.drillIds ? 'Drill' : s.name)}${s.teaching ? ' · 0.75×' : ''}${s.curveballs ? ' · ⚡' : ''}</strong>
          <span id="inbound"></span>
        </div>
        <section id="queue">
          ${Array.from({ length: 6 }, (_, i) => `<button class="slot" id="s${i}" onclick="OC.pick(${i})"></button>`).join('')}
          <div id="bus">
            <div id="busLights">${Array.from({ length: 6 }, (_, i) => `<i id="bl${i}"></i>`).join('')}</div>
            <div id="dispatch"></div>
          </div>
        </section>
        <div id="radio" role="status"><b>${esc(T.speakerLabel)}</b><span>Monitoring incoming ${esc(T.arrivalPlural)}…</span></div>
      </div>
      <aside id="orders"></aside>
    `
    lastTs = performance.now()
    Sim.advance(PACK, s, 0.01, eventAt)
    paint()
  }

  function renderQueue() {
    for (let n = 0; n < 6; n++) {
      const el = $('s' + n)
      const slot = s.queue[n]
      if (!slot) {
        if (!el.classList.contains('empty')) {
          el.className = 'slot empty'
          el.disabled = true
          el.innerHTML = `<span>${esc(T.slotCodePrefix)}${n + 1} · ${esc(T.emptySlotLabel)}</span>`
        }
        continue
      }
      el.disabled = false
      const c = slot.c
      const readyFlash = slot.step === 1 && slot.findings && !slot.ready && !slot.crash && !slot.exit
      el.className = `slot ${Sim.slotState(slot)}${n === focusSlot ? ' selected' : ''}${readyFlash ? ' ready-flash' : ''}`
      const status = slot.exit ? 'Clearing' : slot.crash ? 'BREACH!' : slot.curve?.active ? 'Curveball ⚡' : slot.ready ? `Busy ${Math.ceil(slot.ready - s.t)}s` : slot.step === 3 ? 'Escalate' : slot.step === 2 ? 'Remediate' : slot.step === 1 ? 'Root Cause ★' : slot.stress >= 0.7 ? T.fallingBadge : c.severity === 2 ? T.priorityBadge : c.severity === 1 ? 'HIGH' : 'LOW / FP'
      const tel = Sim.computeTelemetry(PACK, slot)
      const key = `${slot.uid}/${slot.exit ? 1 : 0}`
      if (el.dataset.key !== key) {
        el.dataset.key = key
        const pic = c.cardImage ? `<i class="slotPic" style="background-image:url('${esc(c.cardImage)}')"></i>` : ''
        el.innerHTML = `
          ${pic}
          <div class="slotTop"><span class="slotNum">0${n + 1}</span><span class="slotCode">${esc(c.code)}</span><span class="slotBadge"></span></div>
          <div class="slotBody"><strong class="slotTitle"></strong><span class="slotChief"></span></div>
          <div class="slotMeta"><canvas width="96" height="28"></canvas><span class="slotStats"></span></div>
          <div class="risk"></div>
        `
      }
      el.querySelector('.slotBadge').textContent = status
      el.querySelector('.slotTitle').textContent = c.title
      el.querySelector('.slotChief').textContent = slot.exit ? c.route : slot.crash ? 'Invoke IR Rescue [R]' : slot.curve?.active ? 'Second-order escalation!' : c.chief
      const m0 = tel.items[0], m1 = tel.items[1]
      el.querySelector('.slotStats').innerHTML = `${esc(m0.label)} <em>${m0.val}${esc(m0.unit)}</em> · ${esc(m1.label)} <strong>${m1.val}${esc(m1.unit)}</strong>`
      el.querySelector('.risk').style.width = `${Math.max(0, Math.min(100, (slot.exit ? (slot.exit - s.t) / 3.2 : slot.stress) * 100))}%`
    }
  }

  function renderPanel() {
    const slot = s.queue[focusSlot]
    const el = $('orders')
    const key = slot
      ? [slot.uid, slot.step, slot.findings ? 1 : 0, slot.ready ? 1 : 0, slot.exit ? 1 : 0, slot.crash ? 1 : 0, slot.note, slot.tried.length, slot.curve?.active ? 1 : 0, slot.probeId].join('/')
      : 'none'
    if (lastPanelKey === key) return
    lastPanelKey = key
    el.scrollTop = 0

    if (!slot || slot.exit) {
      const nextBtn = !Sim.activeCount(s)
        ? btn(s.arrived < s.slots.length ? esc(T.nextButton) : 'Complete shift', 'OC.skipGap()', 'go')
        : ''
      el.innerHTML = `<div class="charthead"><span>${esc(T.deskLabel)}</span></div><h2>${slot ? 'Routing handoff' : esc(T.deskClearTitle)}</h2><p class="brief">${esc(T.deskClearSub)}</p>${nextBtn}${historyList(6)}`
      return
    }

    const c = slot.c
    const k = slot.step
    const curveOn = !!slot.curve?.active
    const keys = ['A', 'B', 'C', 'D', 'E']
    const actionBtn = (text, val, idx) => {
      const tried = slot.tried.includes(val) ? ' tried' : ''
      const arg = typeof val === 'number' ? val : `'${String(val).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
      return btn(`<kbd>${keys[idx]}</kbd><span>${esc(text)}</span>`, `OC.choose(${slot.uid},${arg})`, tried)
    }

    const stageNames = [PACK.steps[0].short, 'Data', PACK.steps[1].short, PACK.steps[2].short, PACK.steps[3].short]
    const curStage = k === 1 && !slot.findings ? 1 : k ? k + 1 : 0
    const stepHtml = stageNames.map((nm, j) => `<span class="${j === curStage ? 'current' : j < curStage ? 'past' : ''}">${esc(nm)}</span>`).join('')

    const title = curveOn ? '⚡ Escalation Update' : slot.crash ? 'Active Breach' : PACK.steps[k].name
    const probeBtns = PACK.probes.map(pr => btn(`<kbd>${esc(pr.key)}</kbd> ${esc(pr.label)}`, `OC.probe('${pr.id}')`, slot.probeId === pr.id ? 'chosen' : '')).join('')
    const exhibitThumb = slot.findings || k >= 1
      ? `<button class="exhibitBtn" onclick="OC.openExhibit(${c.id}, true, true, false, 'visual')">${Exhibits.renderExhibit(c, false, false, 'visual')}<div class="exhibitCap"><span>${esc(c.exhibit.title)}</span><em>[F] Enlarge · [T] Raw logs</em></div></button>`
      : ''

    let mainBlock = ''
    if (slot.ready) {
      mainBlock = `<div class="hold"><b>${esc(PACK.steps[Math.min(3, k)].waitLabel)} · <span id="eta"></span></b><p style="margin:4px 0 0;font-size:12.5px">Triage another active ${esc(T.slotSingular.toLowerCase())} while this runs.</p></div>`
    } else if (slot.crash) {
      mainBlock = btn(`<kbd>R</kbd><span>${esc(T.rescueAction)}</span>`, `OC.choose(${slot.uid},'team')`, 'urgentAction')
    } else {
      const list = curveOn
        ? slot.curve.choices.map((opt, i) => actionBtn(opt.label, opt.val, i))
        : k === 3
          ? PACK.routes.map((r, i) => actionBtn(r, r, i))
          : slot.choices[k].map((opt, i) => actionBtn(opt.label, opt.val, i))
      mainBlock = `<div class="tools${k === 3 && !curveOn ? ' routes' : ''}">${list.join('')}</div>`
    }

    const unsafeBtn = !slot.ready && !slot.crash && (k < 3 || curveOn)
      ? btn(esc(T.unsafeAction), `OC.choose(${slot.uid},'UNSAFE_CLOSE')`, 'early')
      : ''

    el.innerHTML = `
      <div class="charthead"><span>${esc(T.slotCodePrefix)}${slot.n + 1} · ${esc(c.code)} · ${esc(c.source)}</span><span id="elapsed"></span></div>
      <h2>${esc(title)}</h2>
      <div class="steps">${stepHtml}</div>
      <div id="detail"></div>
      <div class="probeBar"><span class="plbl">Probes</span>${probeBtns}</div>
      ${slot.probeText ? `<div class="probeNote">${esc(slot.probeText)}</div>` : ''}
      <p class="brief">${esc(c.hx)}</p>
      ${slot.crash ? `<div class="bad">${esc(T.rescueState)} — immediate emergency response required before continuing.</div>` : curveOn ? `<div class="bad curveAlert"><b>Curveball:</b> ${esc(slot.curve.prompt)}</div>` : slot.findings ? `${exhibitThumb}<div class="result">${k === 1 ? esc(c.result) : `<b>${esc(c.dx)}</b> · ${esc(c.tx)}`}</div>` : ''}
      ${!slot.crash && !curveOn && !slot.ready && k === 1 && PACK.steps[1].prompt ? `<strong class="dxLabel">${esc(PACK.steps[1].prompt)}</strong>` : ''}
      ${slot.note ? `<div class="bad">${esc(slot.note)}</div>` : slot.ready && slot.caption ? `<div class="credit">${esc(slot.caption)}</div>` : ''}
      ${mainBlock}
      ${unsafeBtn}
    `
  }

  function paint() {
    if (!s) return
    const total = Sim.activeCount(s)
    $('clock').textContent = fmtTime(Math.ceil(s.duration - s.t))
    $('slotsHud').textContent = `${total} / 6 ${T.slotPlural}`
    $('xp').textContent = `${Sim.score(PACK, s)} XP`
    const next = s.slots[s.arrived]
    if (next !== undefined) {
      const eta = Math.max(0, Math.ceil(next - s.t))
      const nxt = PACK.incidents[s.roster[s.arrived]]
      $('inbound').innerHTML = eta <= 10 && nxt
        ? `<span class="emsSoon">${esc(T.arrivalBadge)} ${eta}s · ${esc(nxt.chief)}</span>`
        : `Next ${esc(T.arrivalSingular)} · ${eta}s`
    } else {
      $('inbound').textContent = 'Final handoffs'
    }
    $('dispatch').textContent = total === 5
      ? `5/6 ${T.slotPlural} active · Queue critical!`
      : `${s.closed} ${T.closedLabel} / ${s.arrived} ${T.arrivalPlural}`
    document.body.classList.toggle('full', total === 5)
    renderQueue()
    renderPanel()
    const slot = s.queue[focusSlot]
    if ($('detail') && slot) {
      const tel = Sim.computeTelemetry(PACK, slot)
      const arrow = tel.trend === 'worsening' ? '↓' : tel.trend === 'improving' ? '↑' : '→'
      $('detail').innerHTML = tel.items.map(m => `<span class="vpill${m.warn ? ' warn' : ''}"><b>${esc(m.label)}</b> ${m.val}${esc(m.unit)}</span>`).join('') + `<span class="vtrend ${tel.trend}">${arrow}</span>`
    }
    if ($('elapsed') && slot) $('elapsed').textContent = `${Math.floor(s.t - slot.born)}${T.elapsedUnit}`
    if ($('eta') && slot && slot.ready) $('eta').textContent = `${Math.max(1, Math.ceil(slot.ready - s.t))}s`
  }

  function frame(ts) {
    requestAnimationFrame(frame)
    if (!live() || document.hidden) return
    const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000))
    lastTs = ts
    Sim.advance(PACK, s, dt, eventAt)
    if (s.over) return endShift()
    if (ts - paintedTs > 120) { paintedTs = ts; paint() }
    // Animated per-slot telemetry waveform
    for (const slot of s.queue) {
      if (!slot) continue
      const can = $('s' + slot.n)?.querySelector('canvas')
      if (!can) continue
      const ctx = can.getContext('2d')
      const w = can.width, h = can.height
      const stress = slot.crash ? 1 : slot.exit ? 0.1 : slot.stress
      const active = slot.step < 3 || slot.curve?.active
      slot._phase = (slot._phase || 0) + dt * (1.8 + stress * 4.2)
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = slot.crash ? PACK.theme.danger : (slot.c.severity === 2 && active) || stress >= 0.7 ? PACK.theme.warn : PACK.theme.accent2
      ctx.lineWidth = 1.9
      ctx.beginPath()
      for (let x = 0; x < w; x++) {
        const p = x / 18 + slot._phase
        let y
        if (slot.crash) y = h * 0.5 + Math.sin(p * 5.2) * 10 + Math.cos(p * 11) * 3
        else if (PACK.meta.waveform === 'traffic') {
          const spike = Math.pow(Math.abs(Math.sin(p * 0.9 + slot.n)), 6) * (6 + stress * 13)
          y = h - 5 - spike - Math.sin(p * 3.1) * (1.5 + stress * 2.5)
        } else {
          y = h * 0.5 - Math.sin(p * 2.2) * (4 + stress * 8)
        }
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }

  function pick(n) {
    if (!live() || !s.queue[n]) return
    focusSlot = n
    lastPanelKey = ''
    AudioFx.play('pick')
    paint()
  }

  function selectNext() {
    const cands = s.queue.filter(p => p && !p.exit)
    const rank = p => (p.crash ? 12 : 0) + (p.curve?.active ? 6 : 0) + p.stress * 4 + (p.step === 0 ? p.c.severity : 0) - (p.ready ? 8 : 0)
    focusSlot = cands.sort((a, b) => rank(b) - rank(a))[0]?.n ?? s.queue.findIndex(Boolean)
    if (focusSlot < 0) focusSlot = 0
  }

  function probe(probeId) {
    if (!live()) return
    const slot = s.queue[focusSlot]
    if (!slot || slot.exit) return
    const on = slot.probeId !== probeId
    slot.probeId = on ? probeId : ''
    slot.probeText = on ? slot.c.probes[probeId] : ''
    if (on && slot.rec && !slot.rec.probesUsed.includes(probeId)) slot.rec.probesUsed.push(probeId)
    AudioFx.play('probe')
    lastPanelKey = ''
    paint()
  }

  function choose(uid, val) {
    if (!live()) return
    const slot = s.queue[focusSlot]
    if (!slot || slot.uid !== uid) return
    Sim.act(PACK, s, slot, val, eventAt)
    if (slot.exit) selectNext()
    paint()
  }

  function skipGap() {
    if (!live() || Sim.activeCount(s)) return
    const at = s.slots[s.arrived] ?? s.duration
    Sim.advance(PACK, s, Math.max(0, at - s.t) + 0.01, eventAt)
    if (s.over) endShift()
    else paint()
  }

  function openExhibit(incId, inGame = false, showClues = true, invert = false, mode = 'visual') {
    const inc = PACK.incidents[incId]
    if (!inc) return
    if (live() && inGame) document.body.classList.add('paused')
    const hasVis = !!inc.exhibitImage
    const effMode = hasVis ? mode : 'raw'
    box.className = 'viewer'
    box.dataset.exId = String(incId)
    box.dataset.clues = showClues ? '1' : '0'
    box.dataset.inv = invert ? '1' : '0'
    box.dataset.mode = effMode
    const modeBtn = hasVis ? btn(effMode === 'visual' ? 'Raw telemetry [T]' : 'Visual exhibit [T]', `OC.openExhibit(${incId},${inGame},${showClues},${invert},'${effMode === 'visual' ? 'raw' : 'visual'}')`, effMode === 'raw' ? 'chosen' : '') : ''
    box.innerHTML = `
      <div class="charthead">
        <span>${esc(inc.code)} · ${esc(inc.exhibit.title)}</span>
        <div class="scanTools">
          ${modeBtn}
          ${btn(showClues ? 'Hide clues [C]' : 'Show clues [C]', `OC.openExhibit(${incId},${inGame},${!showClues},${invert},'${effMode}')`, showClues ? 'chosen' : '')}
          ${btn(invert ? 'Dark mode [I]' : 'Invert [I]', `OC.openExhibit(${incId},${inGame},${showClues},${!invert},'${effMode}')`, invert ? 'chosen' : '')}
          ${btn('Close', 'OC.closeBox()', 'go')}
        </div>
      </div>
      <div style="margin:12px 0;border:1px solid var(--edge);border-radius:7px;overflow:hidden">${Exhibits.renderExhibit(inc, showClues, invert, effMode)}</div>
      <div class="result"><b>${esc(inc.ref.label)}</b> · ${esc(inc.why)}<br><a class="refLink" target="_blank" rel="noopener" href="${esc(inc.ref.url)}">${esc(inc.ref.standard)} →</a></div>
    `
    if (!box.open) box.showModal()
  }

  function openCompare(idx, showEx = false, showClues = true, invert = false) {
    if (!s) return
    const d = Sim.compareData(PACK, s, idx)
    if (!d) return
    compareState = { idx, showEx, showClues, invert }
    const badgeCl = d.status === 'Optimal' ? 'ok' : d.status === 'Safety review' || d.status === 'Missed step' ? 'badTag' : 'warnTag'
    const fmtTry = t => `<div class="cmpTry ${t.ok ? 'ok' : 'bad'}"><b>${t.ok ? '✓' : '✕'} ${esc(t.label)}</b> <span>+${Math.max(0, Math.round(t.at - d.enc.born))}s</span>${t.why ? `<p>${esc(t.why)}</p>` : ''}</div>`
    const rowsHtml = d.rows.map((r, k) => `
      <div class="cmpRow">
        <div class="cmpStep">${esc(r.name)}</div>
        <div class="cmpCol"><small>Expected standard</small><strong>${esc(r.expected)}</strong>${k === 1 ? `<p class="cmpSub">${esc(d.c.result)}</p>` : ''}</div>
        <div class="cmpCol"><small>Your action</small>${r.tries.length ? r.tries.map(fmtTry).join('') : '<div class="cmpMiss">Not completed before shift end</div>'}</div>
      </div>
    `).join('')
    const curveHtml = d.curve ? `
      <div class="cmpRow">
        <div class="cmpStep">⚡ Curveball</div>
        <div class="cmpCol"><small>Expected escalation</small><strong>${esc(d.curve.expected)}</strong><p class="cmpSub">${esc(d.curve.prompt)}</p></div>
        <div class="cmpCol"><small>Your action</small>${d.curve.tries.length ? d.curve.tries.map(fmtTry).join('') : '<div class="cmpMiss">Unresolved</div>'}</div>
      </div>
    ` : ''
    const exBox = showEx ? `<div style="margin-bottom:12px">${Exhibits.renderExhibit(d.c, showClues, invert)}<div class="scanTools" style="margin-top:6px">${btn(showClues ? 'Hide clues' : 'Show clues', `OC.openCompare(${idx},true,${!showClues},${invert})`)}${btn(invert ? 'Dark' : 'Invert', `OC.openCompare(${idx},true,${showClues},${!invert})`)}</div></div>` : ''

    box.className = 'compareBox'
    box.innerHTML = `
      <div class="charthead">
        <span>${esc(d.c.code)} · ${esc(T.slotSingular)} ${d.enc.slotNo} · ${idx + 1}/${s.encounters.length}</span>
        <div class="scanTools">
          ${btn('← Prev', `OC.openCompare(${idx - 1})`, '', idx === 0)}
          ${btn('Next →', `OC.openCompare(${idx + 1})`, '', idx >= s.encounters.length - 1)}
          ${btn('Close', 'OC.closeBox()', 'go')}
        </div>
      </div>
      <h2>${esc(d.c.title)} <span class="tileBadge ${badgeCl}" style="vertical-align:middle">${esc(d.status)}</span></h2>
      <p style="margin:0 0 10px;color:var(--muted)">${esc(d.c.dx)} · First action: <b>${d.doorToOrder !== null ? d.doorToOrder + 's' : '—'}</b> · Errors: <b>${d.errors}</b></p>
      <div class="actions" style="margin-bottom:12px">
        ${btn(showEx ? 'Hide exhibit' : 'Inspect forensic exhibit', `OC.openCompare(${idx},${!showEx},${showClues},${invert})`, showEx ? 'chosen' : '')}
        ${btn(`Drill ${esc(d.c.code)} →`, `OC.closeBox();OC.startDrill([${d.c.id}])`)}
      </div>
      ${exBox}
      ${rowsHtml}
      ${curveHtml}
      <div class="result"><b>${esc(d.c.ref.label)}:</b> ${esc(d.c.why)}<br><a class="refLink" target="_blank" rel="noopener" href="${esc(d.c.ref.url)}">${esc(d.c.ref.standard)} →</a></div>
    `
    if (!box.open) box.showModal()
  }

  function openAnalytics() {
    if (live()) document.body.classList.add('paused')
    const d = loadAnalytics()
    const pct = (a, b) => b ? Math.round((a / b) * 100) : null
    const totR = d.phases.reduce((sum, p) => sum + p[0], 0)
    const totA = d.phases.reduce((sum, p) => sum + p[1], 0)
    const phaseNames = [...PACK.steps.map(x => x.name), 'Curveballs']
    const phaseHtml = phaseNames.map((nm, i) => {
      const [r, a] = d.phases[i]
      const p = pct(r, a)
      return `<div class="anaCard"><small>${esc(nm)}</small><strong>${p !== null ? p + '%' : '—'}</strong><span>${r} / ${a} correct</span><div class="anaBar"><i style="width:${p || 0}%"></i></div></div>`
    }).join('')
    const domNames = [...new Set(PACK.incidents.map(inc => inc.domain))]
    const domHtml = domNames.map(dom => {
      const info = d.domains[dom] || { seen: 0, optimal: 0, right: 0, attempts: 0 }
      const p = pct(info.right, info.attempts)
      const ids = PACK.incidents.filter(inc => inc.domain === dom).map(inc => inc.id)
      return `<div class="anaCard"><small>${esc(dom)}</small><strong>${p !== null ? p + '%' : 'Unseen'}</strong><span>${info.seen} seen · ${info.optimal} optimal</span><div class="anaBar"><i style="width:${p || 0}%"></i></div>${btn('Drill →', `OC.closeBox();OC.startDrill(${JSON.stringify(ids)})`, 'paceBtn')}</div>`
    }).join('')
    const traps = Object.values(d.traps).sort((a, b) => b.count - a.count).slice(0, 6)
    const trapHtml = traps.length
      ? traps.map(t => `<div class="trapItem"><b>${esc(t.code)} · ${t.count}×</b><span>${esc(t.label)}</span><p>${esc(t.why)}</p></div>`).join('')
      : '<p class="cmpMiss">No missed traps yet. Complete a shift to populate your error log.</p>'

    box.className = 'compareBox'
    box.innerHTML = `
      <div class="charthead"><span>${esc(T.analyticsTitle)}</span><div class="scanTools">${btn('Reset stats', 'OC.resetAnalytics()')}${btn('Close', 'OC.closeBox()', 'go')}</div></div>
      <h2>${esc(PACK.meta.title)} Readiness</h2>
      <div class="metrics">
        <span>Shifts run<b>${d.shifts} (${d.survived} won)</b></span>
        <span>Accuracy<b>${pct(totR, totA) !== null ? pct(totR, totA) + '%' : '—'}</b></span>
        <span>${esc(T.priorityBadge)} on-time<b>${pct(d.stat[0], d.stat[1]) !== null ? pct(d.stat[0], d.stat[1]) + '%' : '—'}</b></span>
        <span>Mastered<b>${mastered().length} / ${PACK.incidents.length}</b></span>
      </div>
      <div class="caseReviewHead">Accuracy by phase</div>
      <div class="anaGrid">${phaseHtml}</div>
      <div class="caseReviewHead">${esc(T.domainLabel)}</div>
      <div class="anaGrid">${domHtml}</div>
      <div class="caseReviewHead">${esc(T.trapLabel)}</div>
      ${trapHtml}
    `
    if (!box.open) box.showModal()
  }

  function openRules() {
    if (live()) document.body.classList.add('paused')
    box.className = ''
    box.innerHTML = `
      <div class="charthead"><span>Field Guide</span>${btn('Close', 'OC.closeBox()', 'go')}</div>
      <h2>${esc(T.rulesTitle)}</h2>
      <p>Handle 6 simultaneous ${esc(T.slotPlural)}. Select any slot (<b>1–6</b> or <b>Tab</b> for highest urgency), inspect telemetry with <b>${PACK.probes.map(p => `[${esc(p.key)}] ${esc(p.label)}`).join(' · ')}</b>, enlarge forensic exhibits (<b>F</b>, clues <b>C</b>, invert <b>I</b>), and execute steps using <b>A–E</b>.</p>
      <p><b>Watch look-alike false positives!</b> Verify CAB tickets, signed binaries, and Red-Team ROEs before escalating — and NEVER prematurely dismiss an unverified critical incident.</p>
      <p>If an alert breaches 100% risk, hit <b>R</b> to invoke emergency rescue before resuming containment.</p>
      <div class="actions">${btn('Got it', 'OC.closeBox()', 'go')}</div>
    `
    if (!box.open) box.showModal()
  }

  function pause(confirmExit = false) {
    if (!live()) return
    document.body.classList.add('paused')
    box.className = ''
    box.innerHTML = `
      <div class="charthead"><span>Clock stopped</span></div>
      <h2>${confirmExit ? 'End this shift?' : 'Shift paused'}</h2>
      <p>${confirmExit ? 'Current shift progress will be lost.' : 'Keep one slot open while correlating logs and telemetry.'}</p>
      <div class="actions">${btn('Resume', 'OC.closeBox()', 'go')}${btn('End shift', 'OC.closeBox();OC.home()')}</div>
      <div style="margin-top:12px">${historyList(5)}</div>
    `
    if (!box.open) box.showModal()
  }

  function closeBox() {
    box.close()
    compareState = null
    document.body.classList.remove('paused')
    lastTs = performance.now()
  }
  box.addEventListener('close', () => {
    compareState = null
    document.body.classList.remove('paused')
    lastTs = performance.now()
  })

  function historyList(n) {
    return (s?.log || []).slice(0, n).map(e => `<div class="entry${e.danger ? ' bad' : ''}"><b>${esc(e.at)} · S${e.n}</b>${esc(e.msg)}</div>`).join('')
  }

  function endShift() {
    AudioFx.hush()
    saveRunStats(s)
    document.body.className = 'report'
    $('hud').innerHTML = ''
    const val = Sim.score(PACK, s)
    const descMap = {
      [T.overloadTitle]: T.overloadDesc,
      [T.unsafeHandoffTitle]: T.unsafeHandoffDesc,
      [T.safetyReviewTitle]: T.safetyReviewDesc,
      [T.survivedTitle]: T.survivedDesc
    }
    const emojiRow = s.encounters.map((_, i) => {
      const st = Sim.compareData(PACK, s, i).status
      return st === 'Optimal' ? '🟩' : st === 'Rescued' ? '🟦' : st === 'Missed step' ? '🟨' : '🟥'
    }).join('')
    const avgFirst = s.first.length ? Math.round(s.first.reduce((a, b) => a + b, 0) / s.first.length) + 's' : '—'
    const tiles = s.encounters.map((enc, idx) => {
      const d = Sim.compareData(PACK, s, idx)
      const bc = d.status === 'Optimal' ? 'ok' : d.status === 'Safety review' || d.status === 'Missed step' ? 'badTag' : 'warnTag'
      return `<button class="caseTile ${bc}" onclick="OC.openCompare(${idx})"><div class="tileTop"><span>${esc(T.slotCodePrefix)}${enc.slotNo} · ${esc(d.c.code)}</span><span class="tileBadge ${bc}">${esc(d.status)}</span></div><strong>${esc(d.c.title)}</strong><small>${d.doorToOrder !== null ? d.doorToOrder + 's' : '—'} · ${d.errors} miss${d.errors === 1 ? '' : 'es'} · Compare →</small></button>`
    }).join('')

    const chRes = s.challengeMeta
      ? `<div class="challengeBanner"><div><b>⚔️ Head-to-Head vs ${esc(s.challengeMeta.challenger)}</b><span>Target: ${s.challengeMeta.targetXp} XP · Yours: ${val} XP (${val >= s.challengeMeta.targetXp ? 'WIN / TIE 🏆' : 'Trail by ' + (s.challengeMeta.targetXp - val) + ' XP'})</span></div></div>`
      : ''

    view.innerHTML = `
      <section class="score">
        <div class="eyebrow">${esc(s.name)} · ${fmtTime(s.t)} played</div>
        <h2>${esc(s.over)}</h2>
        <p style="color:#cfe4f0;max-width:72ch">${esc(descMap[s.over] || '')}</p>
        ${chRes}
        <h3>${val} XP &nbsp;·&nbsp; ${s.closed} ${esc(T.closedLabel)} &nbsp;·&nbsp; ${emojiRow}</h3>
        <div class="metrics">
          ${PACK.steps.map((st, i) => `<span>${esc(st.name)}<b>${s.right[i]} / ${s.attempts[i]}</b></span>`).join('')}
          <span>1st action avg<b>${avgFirst}</b></span>
          <span>${esc(T.priorityBadge)} ≤${s.priorityWindow}s<b>${s.priority} / ${s.critical}</b></span>
          <span>Safety blocks<b>${s.safety}</b></span>
          <span>Peak load<b>${s.peak} / 6</b></span>
        </div>
        <div class="actions">
          ${btn('Replay shift', 'OC.startShift()', 'go')}
          ${btn('📤 Share challenge link', 'OC.shareChallenge()', 'dailyBtn')}
          ${btn('📄 Export debrief (.md)', 'OC.exportDebrief()')}
          ${btn('Readiness stats', 'OC.openAnalytics()')}
          ${btn('Back to menu', 'OC.home()')}
        </div>
        <div id="shareStatus" class="shareStatus"></div>
        <div class="caseReviewHead">Incident-by-incident debrief · Click any tile to compare vs ${esc(PACK.meta.certAlignment)}</div>
        <div class="caseTiles">${tiles}</div>
        <details open><summary>Shift event log (${s.log.length})</summary>${historyList(40)}</details>
        <div class="ctaRow">
          <span><b>Multi-Industry Overload Core POC</b> · Ready to expand to 50 Security+/CySA+ cases or B2B SOC team assessments.</span>
          ${PACK.meta.ctaUrl ? `<a target="_blank" rel="noopener" href="${esc(PACK.meta.ctaUrl)}">${esc(PACK.meta.ctaLabel)} →</a>` : ''}
        </div>
        <span class="legalNote" style="margin-top:12px">${esc(PACK.meta.disclaimer)}</span>
      </section>
    `
    window.scrollTo(0, 0)
  }

  function shareChallenge() {
    if (!s) return
    const val = Sim.score(PACK, s)
    const u = new URL(location.href)
    u.searchParams.set('pack', PACK.meta.id)
    u.searchParams.set('seed', s.seed)
    u.searchParams.set('lvl', String(s.level))
    u.searchParams.set('target', String(val))
    u.searchParams.set('cb', s.curveballs ? '1' : '0')
    navigator.clipboard?.writeText(u.toString()).catch(() => {})
    const el = $('shareStatus')
    if (el) el.textContent = `Challenge link ready: ${u.toString()}`
  }

  function exportDebrief() {
    if (!s) return
    const lines = [
      `# ${PACK.meta.title} · Shift Debrief (${s.name})`,
      `- Outcome: **${s.over}** | Score: **${Sim.score(PACK, s)} XP** | Closed: **${s.closed}** | Duration: **${fmtTime(s.t)}**`,
      `- Seed: \`${s.seed}\` | Priority SLA: **${s.priority}/${s.critical}** | Safety Blocks: **${s.safety}**`,
      ''
    ]
    s.encounters.forEach((_, idx) => {
      const d = Sim.compareData(PACK, s, idx)
      lines.push(`## ${idx + 1}. ${d.c.code} — ${d.c.title} (${d.status})`)
      lines.push(`- **Domain:** ${d.c.domain} | **Root Cause:** ${d.c.dx}`)
      d.rows.forEach(r => {
        const actual = r.tries.length ? r.tries.map(t => `${t.ok ? '[OK]' : '[MISS]'} ${t.label}`).join('; ') : 'Not completed'
        lines.push(`- **${r.name}:** Expected \`${r.expected}\` | Actual: ${actual}`)
      })
      lines.push(`- **Takeaway:** ${d.c.why}`)
      lines.push(`- **Reference:** [${d.c.ref.label}](${d.c.ref.url})`, '')
    })
    lines.push('---', `*${PACK.meta.disclaimer}*`)
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${PACK.meta.id}-debrief.md`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (box.open) {
      if (box.classList.contains('compareBox') && compareState) {
        if (e.key === 'ArrowLeft') openCompare(compareState.idx - 1)
        if (e.key === 'ArrowRight') openCompare(compareState.idx + 1)
        return
      }
      if (box.classList.contains('viewer') && box.dataset.exId !== undefined) {
        const id = +box.dataset.exId
        const cl = box.dataset.clues === '1'
        const inv = box.dataset.inv === '1'
        const md = box.dataset.mode || 'visual'
        if (e.key.toLowerCase() === 'c') openExhibit(id, live(), !cl, inv, md)
        if (e.key.toLowerCase() === 'i') openExhibit(id, live(), cl, !inv, md)
        if (e.key.toLowerCase() === 't') openExhibit(id, live(), cl, inv, md === 'visual' ? 'raw' : 'visual')
      }
      return
    }
    if (!live()) return
    if (e.key === 'Escape') return pause()
    if (/^[1-6]$/.test(e.key)) return pick(+e.key - 1)
    if (e.key === 'Tab') { e.preventDefault(); selectNext(); return paint() }
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    const pr = PACK.probes.find(p => p.key.toLowerCase() === k)
    if (pr) return probe(pr.id)
    const slot = s.queue[focusSlot]
    if (k === 'f' && slot?.findings) return openExhibit(slot.c.id, true, true, false)
    if (k === 'r' && slot?.crash) return choose(slot.uid, 'team')
    if (/^[a-e]$/.test(k)) {
      const idx = k.charCodeAt(0) - 97
      const b = document.querySelectorAll('#orders .tools button')[idx]
      if (b) b.click()
    }
  })

  window.OC = {
    home,
    chooseLevel: i => { levelIdx = i; home() },
    togglePace: () => { teaching = !teaching; home() },
    toggleCurves: () => { curveballs = !curveballs; home() },
    startShift,
    startDaily: () => { const dm = Sim.dailyMeta(PACK); startShift({ level: 0, teaching: false, seed: dm.seed, dailyKey: dm.key }) },
    startDrill: ids => { const list = Array.isArray(ids) && ids.length ? ids : weakIds().length ? weakIds() : [0, 1, 2]; startShift({ drillIds: list, level: 2, curveballs: false }) },
    acceptChallenge: () => { if (pendingChallenge) { const c = pendingChallenge; pendingChallenge = null; startShift({ level: c.level, seed: c.seed, curveballs: c.curveballs, challengeMeta: c }) } },
    pick,
    probe,
    choose,
    skipGap,
    pause,
    closeBox,
    openRules,
    openExhibit,
    openCompare,
    openAnalytics,
    resetAnalytics: () => { writeJson('analytics', defaultAnalytics()); openAnalytics() },
    shareChallenge,
    exportDebrief,
    toggleSound: () => {
      const m = AudioFx.toggleMute()
      $('soundBtn').textContent = m ? 'Sound off' : 'Sound on'
      if (!m && s && !s.over && PACK.meta.ambientAudio) AudioFx.startAmbience(PACK.meta.ambientAudio)
    },
    _state: () => s,
    _pack: () => PACK,
    _paint: () => paint(),
    _end: () => endShift(),
    _event: (slot, kind, msg) => eventAt(slot, kind, msg)
  }

  home()
  requestAnimationFrame(frame)
})()
