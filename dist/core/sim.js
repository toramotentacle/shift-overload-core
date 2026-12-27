(function (root, factory) {
  const mod = factory()
  if (typeof module === 'object' && module.exports) module.exports = mod
  if (typeof window !== 'undefined') window.OverloadSim = mod
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  function hashSeed(str) {
    let h = 2166136261 >>> 0
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return h >>> 0
  }

  function makeRng(seed) {
    if (!seed) return Math.random
    let a = hashSeed(String(seed)) || 1
    return () => {
      a |= 0
      a = (a + 0x6D2B79F5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  function shuffle(arr, rng = Math.random) {
    const out = arr.slice()
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      const tmp = out[i]
      out[i] = out[j]
      out[j] = tmp
    }
    return out
  }

  function dailyMeta(pack, dateStr) {
    const now = new Date()
    const key = dateStr || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const num = Math.max(1, Math.floor((Date.parse(key + 'T00:00:00Z') - Date.parse('2026-01-01T00:00:00Z')) / 86400000) + 1)
    return {
      key,
      num,
      seed: `daily-${pack.meta.id}-${key}`,
      label: `Daily ${pack.meta.title} #${num}`
    }
  }

  function pickAlias(val, list, rng) {
    const all = [val, ...(Array.isArray(list) ? list : [])].filter(Boolean)
    return all[Math.floor(rng() * all.length)] || val
  }

  function choicesFor(inc, stepIdx, rng = Math.random) {
    const key = ['order', 'dx', 'tx'][stepIdx]
    const pool = inc.traps[stepIdx] || []
    const picks = shuffle(pool.map(([label], idx) => ({ label, val: `trap:${inc.id}:${stepIdx}:${idx}` })), rng).slice(0, 3)
    return shuffle([{ label: inc[key], val: inc.id }, ...picks], rng)
  }

  function applyVariant(pack, base, rng = Math.random, useVariants = false) {
    if (!useVariants) return { ...base, baseTitle: base.title, variantIdx: 0 }
    const vCount = Array.isArray(base.variants) ? base.variants.length : 0
    const vIdx = vCount ? Math.floor(rng() * (vCount + 1)) : 0
    const alt = vIdx ? base.variants[vIdx - 1] : null
    const jitter = {}
    for (const m of pack.telemetry.metrics) {
      const v0 = base.telemetryInit[m.key]
      const span = Math.max(1, Math.round(Math.abs(v0) * 0.04))
      jitter[m.key] = Math.max(0, v0 + Math.floor(rng() * (span * 2 + 1)) - span)
    }
    return {
      ...base,
      baseTitle: base.title,
      title: alt ? alt[0] : base.title,
      source: alt ? alt[1] : base.source,
      chief: alt ? alt[2] : base.chief,
      hx: alt ? alt[3] : base.hx,
      order: pickAlias(base.order, base.aliases?.order, rng),
      dx: pickAlias(base.dx, base.aliases?.dx, rng),
      tx: pickAlias(base.tx, base.aliases?.tx, rng),
      telemetryInit: jitter,
      variantIdx: vIdx
    }
  }

  function buildShiftRoster(pack, poolIds, rng, opts = {}) {
    const rec = Array.isArray(opts.recentIds) && !opts.dailyKey && !opts.challengeMeta ? new Set(opts.recentIds) : new Set()
    const fresh = rec.size ? poolIds.filter(id => !rec.has(id)) : poolIds.slice()
    const stale = rec.size ? poolIds.filter(id => rec.has(id)) : []
    const first = [...shuffle(fresh, rng), ...shuffle(stale, rng)]
    const openIdx = first.findIndex(id => pack.incidents[id]?.severity === 2)
    if (openIdx > 0) {
      const [op] = first.splice(openIdx, 1)
      first.unshift(op)
    }
    const out = first.slice()
    while (out.length < 24) {
      const nxt = shuffle(poolIds, rng)
      if (nxt.length > 1 && nxt[0] === out[out.length - 1]) {
        const tmp = nxt[0]
        nxt[0] = nxt[1]
        nxt[1] = tmp
      }
      out.push(...nxt)
    }
    return out
  }

  function create(pack, levelIdx = 0, teaching = false, opts = {}) {
    const scale = teaching ? 4 / 3 : 1
    const seed = opts.seed ? String(opts.seed) : ''
    const rng = makeRng(seed)
    const allIds = pack.incidents.map(inc => inc.id)
    const drill = Array.isArray(opts.drillIds) && opts.drillIds.length
      ? opts.drillIds.filter(id => id >= 0 && id < pack.incidents.length)
      : null
    const rawAllowed = Array.isArray(opts.allowedIds)
      ? [...new Set(opts.allowedIds.filter(id => id >= 0 && id < pack.incidents.length))]
      : null
    const poolIds = rawAllowed && rawAllowed.length >= 6 ? rawAllowed : allIds
    const levelDef = pack.levels[levelIdx] || pack.levels[0]
    let base = { ...levelDef }
    let roster

    if (drill) {
      const list = [...new Set(drill)]
      const drillPool = [...new Set([...list, ...poolIds])]
      if (list.length === 1) {
        base = { name: `Drill · ${pack.incidents[list[0]].code}`, duration: 150, slots: [0, 42, 84], pace: 3.2 }
        roster = [list[0], ...shuffle(drillPool.filter(id => id !== list[0]), rng)]
      } else {
        const pick = list.slice(0, 6)
        const n = Math.max(3, pick.length)
        base = { name: 'Targeted drill', duration: (n - 1) * 34 + 78, slots: Array.from({ length: n }, (_, i) => i * 34), pace: 3.0 }
        roster = [...pick, ...shuffle(drillPool.filter(id => !pick.includes(id)), rng)]
      }
    } else {
      roster = buildShiftRoster(pack, poolIds, rng, opts)
    }

    const lv = teaching
      ? { ...base, duration: Math.round(base.duration * scale), slots: base.slots.map(x => Math.round(x * scale)), pace: +(base.pace * scale).toFixed(2) }
      : base

    return {
      ...lv,
      packId: pack.meta.id,
      level: levelIdx,
      teaching,
      seed,
      _rng: rng,
      variants: opts.variants !== undefined ? !!opts.variants : true,
      dailyKey: opts.dailyKey || '',
      challengeMeta: opts.challengeMeta || null,
      drillIds: drill,
      curveballs: !!opts.curveballs,
      forceCurve: !!opts.forceCurve,
      curvesTriggered: 0,
      roster,
      seen: [],
      encounters: [],
      priorityWindow: Math.round(lv.pace * 9),
      queue: Array(6).fill(null),
      arrived: 0,
      t: 0,
      points: 0,
      peak: 0,
      load: 0,
      closed: 0,
      attempts: [0, 0, 0, 0],
      right: [0, 0, 0, 0],
      safety: 0,
      priority: 0,
      critical: 0,
      satisfaction: 0,
      first: [],
      log: [],
      over: '',
      rescues: 0
    }
  }

  function activeCount(s) {
    return s.queue.filter(Boolean).length
  }

  function slotState(slot) {
    if (slot.exit) return 'moving'
    if (slot.crash) return 'unstable'
    if (slot.curve?.active) return 'declining'
    if (slot.stress >= 0.7) return 'declining'
    if (slot.step === 3) return 'treated'
    if (slot.c.severity === 2) return 'urgent'
    return 'stable'
  }

  function computeTelemetry(pack, slot) {
    const h = slot.stress
    const relief = slot.step === 3 && !slot.curve?.active ? 1 : slot.step >= 1 ? 0.3 : 0
    const trend = slot.step === 3 && !slot.curve?.active ? 'improving' : slot.stress >= 0.5 || slot.curve?.active ? 'worsening' : 'steady'
    const items = pack.telemetry.metrics.map(m => {
      const v0 = slot.c.telemetryInit[m.key]
      const v1 = slot.c.telemetryTarget[m.key]
      const isHigherBad = m.warnHigh !== undefined
      const spike = isHigherBad ? Math.abs(v0 - v1) * 0.25 * h : -Math.abs(v1 - v0) * 0.25 * h
      const val = Math.max(0, Math.round(v0 + (v1 - v0) * relief + spike))
      const warn = (m.warnHigh !== undefined && val >= m.warnHigh) || (m.warnLow !== undefined && val <= m.warnLow)
      return { key: m.key, label: m.label, val, unit: m.unit || '', warn }
    })
    return { items, trend }
  }

  function add(pack, s, emit) {
    const n = s.queue.indexOf(null)
    if (n < 0) return
    const rng = s._rng || Math.random
    const pool = pack.incidents
    const active = new Set(s.queue.filter(Boolean).map(p => p.c.id))
    const seen = new Set(s.seen)
    let id = s.roster[s.arrived]
    if (id === undefined || active.has(id) || seen.has(id)) {
      const unseen = shuffle(pool, rng).find(c => !active.has(c.id) && !seen.has(c.id))
      if (unseen) id = unseen.id
      else if (id === undefined || active.has(id)) {
        const fallback = shuffle(pool, rng).find(c => !active.has(c.id)) || pool[0]
        id = fallback.id
      }
    }
    s.roster[s.arrived] = id
    const c = applyVariant(pack, pack.incidents[id], rng, s.variants)
    s.seen.push(id)
    const uid = ++s.arrived
    const rec = {
      uid,
      id: c.id,
      displayTitle: c.title,
      displaySource: c.source,
      displayChief: c.chief,
      displayHx: c.hx,
      snap: c,
      slotNo: n + 1,
      born: s.t,
      firstAt: null,
      doneAt: null,
      outAt: null,
      peakStress: 0,
      crashes: 0,
      rescues: 0,
      unsafe: 0,
      steps: [[], [], [], []],
      completed: [null, null, null, null],
      curve: null,
      probesUsed: []
    }
    s.encounters.push(rec)
    const slot = {
      c,
      n,
      born: s.t,
      step: 0,
      stress: 0,
      crash: false,
      ready: 0,
      exit: 0,
      errors: 0,
      delays: 0,
      uid,
      rec,
      findings: false,
      probeId: '',
      probeText: '',
      choices: [0, 1, 2].map(k => choicesFor(c, k, rng)),
      tried: [],
      curve: null,
      curved: false,
      complained: false,
      warned: false,
      note: '',
      caption: '',
      until: 0
    }
    s.queue[n] = slot
    s.peak = Math.max(s.peak, activeCount(s))
    if (c.severity === 2) s.critical++
    emit(slot, 'arrival', c.chief)
    if (activeCount(s) === 6) s.over = pack.terminology.overloadTitle
    else if (activeCount(s) === 5) emit(slot, 'capacity', `5/6 active ${pack.terminology.slotPlural} · One slot left`)
  }

  function advance(pack, s, seconds, emit) {
    const rng = s._rng || Math.random
    while (seconds > 0 && !s.over) {
      const dt = Math.min(0.2, seconds)
      seconds -= dt
      s.t += dt
      s.load += dt * activeCount(s)
      for (const slot of s.queue) {
        if (!slot) continue
        if (slot.exit) {
          if (s.t >= slot.exit) {
            s.queue[slot.n] = null
            s.closed++
            if (slot.rec) slot.rec.outAt = s.t
            s.satisfaction += Math.max(0, 100 - 12 * slot.errors - slot.delays * 10 - Math.floor((s.t - slot.born) / (4 * s.pace)))
            emit(slot, 'out', slot.c.route)
          }
          continue
        }
        if (slot.ready && slot.ready <= s.t) {
          slot.ready = 0
          if (slot.step === 1) slot.findings = true
          if (slot.step === 3 && s.curveballs && !slot.curved && !slot.crash && slot.c.curveball) {
            const cb = slot.c.curveball
            const trigger = s.forceCurve || (
              !s.queue.some(b => b?.curve?.active) &&
              s.curvesTriggered < Math.max(1, Math.ceil(s.slots.length * 0.45)) &&
              (slot.c.severity > 0 ? rng() < 0.6 : rng() < 0.25)
            )
            if (trigger) {
              slot.curved = true
              s.curvesTriggered++
              slot.curve = {
                active: true,
                prompt: cb.prompt,
                expected: cb.action,
                why: cb.why,
                traps: cb.traps,
                choices: shuffle(
                  [{ label: cb.action, val: 'curve:ok' }, ...cb.traps.map(([label], idx) => ({ label, val: `curve:trap:${idx}` }))],
                  rng
                )
              }
              slot.stress = 0.42
              slot.warned = false
              if (slot.rec) slot.rec.curve = { prompt: cb.prompt, expected: cb.action, tries: [], resolvedAt: null }
              emit(slot, 'warning', `Escalation · ${cb.prompt.slice(0, 52)}…`)
              continue
            }
          }
          emit(slot, 'ready', slot.step === 1 ? 'Telemetry correlated' : 'Team ready')
        }
        if (slot.crash) continue
        if ((slot.step >= 3 || slot.c.severity === 0) && !slot.curve?.active) {
          if (slot.step < 3 && s.t - slot.born > 20 * s.pace && !slot.complained) {
            slot.complained = true
            emit(slot, 'wait', slot.c.comms.wait)
          }
          continue
        }
        const threshold = (slot.c.severity === 2 ? 21 : 36) * s.pace
        slot.stress += (dt / threshold) * (slot.curve?.active ? 0.65 : slot.step ? 0.55 : 1)
        if (slot.rec) slot.rec.peakStress = Math.max(slot.rec.peakStress, slot.stress)
        if (slot.stress >= 0.46 && !slot.complained) {
          slot.complained = true
          emit(slot, 'wait', slot.c.comms.wait)
        }
        if (slot.stress >= 0.7 && !slot.warned) {
          slot.warned = true
          emit(slot, 'warning', `${pack.terminology.fallingBadge} · SLA risk rising`)
        }
        if (slot.stress >= 1) {
          slot.ready = 0
          slot.crash = true
          slot.stress = 1
          slot.delays++
          if (slot.rec) {
            slot.rec.peakStress = 1
            slot.rec.crashes++
          }
          s.points -= 80
          emit(slot, 'crash', pack.terminology.rescueState)
        }
      }
      while (s.arrived < s.slots.length && s.slots[s.arrived] <= s.t && !s.over) {
        add(pack, s, emit)
      }
      if (s.t >= s.duration && !s.over) {
        s.t = s.duration
        const danger = s.queue.some(slot => slot && (slot.crash || slot.curve?.active || (slot.c.severity === 2 && slot.step < 3) || slot.stress >= 0.7))
        s.over = danger
          ? pack.terminology.unsafeHandoffTitle
          : s.safety
            ? pack.terminology.safetyReviewTitle
            : pack.terminology.survivedTitle
      }
    }
  }

  function act(pack, s, slot, value, emit) {
    if (!slot || slot.exit || slot.ready || s.over || s.queue[slot.n] !== slot) return
    if (slot.crash) {
      if (value !== 'team') return
      slot.crash = false
      slot.stress = 0.3
      slot.warned = false
      slot.ready = s.t + 1.8
      s.rescues++
      if (slot.rec) slot.rec.rescues++
      emit(slot, 'team', 'Emergency rescue active · resume protocol')
      return
    }

    const c = slot.c
    const dismissRoute = pack.routes[0]
    const isUnsafeChoice = v => v === 'UNSAFE_CLOSE' || v === dismissRoute

    if (slot.curve?.active) {
      if (isUnsafeChoice(value)) {
        slot.errors++
        slot.ready = s.t + 5.5
        slot.stress = Math.min(1, slot.stress + 0.18)
        s.safety++
        if (slot.rec) {
          slot.rec.peakStress = Math.max(slot.rec.peakStress, slot.stress)
          slot.rec.unsafe++
          slot.rec.curve?.tries.push({ label: pack.terminology.unsafeAction, ok: false, why: pack.terminology.unsafeWhy, at: s.t })
        }
        s.points -= 350
        emit(slot, 'unsafe', `${pack.terminology.unsafeBlockedMsg}  −350`)
        return
      }
      if (value !== 'curve:ok') {
        const idx = typeof value === 'string' && value.startsWith('curve:trap:') ? +value.split(':')[2] : -1
        const [label, why] = slot.curve.traps[idx] || [String(value), slot.curve.why]
        slot.errors++
        slot.ready = s.t + 2.2
        slot.stress = Math.min(1, slot.stress + 0.18)
        if (slot.rec) {
          slot.rec.peakStress = Math.max(slot.rec.peakStress, slot.stress)
          slot.rec.curve?.tries.push({ label, ok: false, why, at: s.t })
        }
        if (!slot.tried.includes(value)) slot.tried.push(value)
        s.points -= 65
        emit(slot, 'miss', `${why}  −65`)
        return
      }
      slot.curve.active = false
      slot.stress = 0
      slot.warned = false
      slot.tried = []
      slot.ready = s.t + 1.4
      s.points += 120
      if (slot.rec?.curve) {
        slot.rec.curve.tries.push({ label: slot.curve.expected, ok: true, at: s.t })
        slot.rec.curve.resolvedAt = s.t
      }
      emit(slot, 'treated', `${slot.curve.expected}  +120`)
      return
    }

    const k = slot.step
    const correct = [c.id, c.id, c.id, c.route][k]
    s.attempts[k]++

    if (value !== correct) {
      const unsafe = isUnsafeChoice(value)
      slot.errors++
      slot.ready = s.t + (unsafe ? 5.5 : 2.3)
      slot.stress = Math.min(1, slot.stress + (k === 3 ? 0 : 0.19))
      if (slot.rec) slot.rec.peakStress = Math.max(slot.rec.peakStress, slot.stress)
      if (unsafe) {
        s.safety++
        if (slot.rec) slot.rec.unsafe++
      }
      let trapEntry = null
      if (typeof value === 'string' && value.startsWith('trap:')) {
        const [, tid, tk, tidx] = value.split(':').map(Number)
        if (tid === c.id && tk === k) trapEntry = c.traps[tk]?.[tidx]
      }
      let label
      let why
      if (unsafe) {
        label = value === 'UNSAFE_CLOSE' ? pack.terminology.unsafeAction : String(value)
        why = pack.terminology.unsafeWhy
      } else if (trapEntry) {
        label = trapEntry[0]
        why = trapEntry[1]
      } else if (k === 3) {
        label = String(value)
        why = c.why
      } else {
        label = String(value)
        why = [`Wrong initial action · ${c.hx}`, `Review exhibit · ${c.result}`, `Revise remediation · ${c.why}`, c.why][k]
      }
      if (slot.rec) slot.rec.steps[k].push({ label, ok: false, why, at: s.t })
      if (!slot.tried.includes(value)) slot.tried.push(value)
      const cost = unsafe ? 350 : 65
      s.points -= cost
      emit(slot, unsafe ? 'unsafe' : 'miss', `${why}  −${cost}`)
      return
    }

    s.right[k]++
    slot.step++
    slot.tried = []
    const label = [c.order, c.dx, c.tx, c.route][k]
    if (slot.rec) {
      slot.rec.steps[k].push({ label, ok: true, at: s.t })
      slot.rec.completed[k] = s.t
      if (!k && slot.rec.firstAt === null) slot.rec.firstAt = s.t
      if (k === 3) slot.rec.doneAt = s.t
    }
    let pts = [100, 90, 140, 160][k]
    if (!k) {
      const delay = s.t - slot.born
      s.first.push(delay)
      pts += Math.max(0, 60 - Math.floor((delay * 4) / s.pace))
      if (c.severity === 2 && delay <= s.priorityWindow) {
        s.priority++
        pts += 60
      }
      slot.stress *= 0.45
      slot.warned = false
      slot.ready = s.t + 2.4
    }
    if (k === 2) {
      slot.stress = 0
      slot.ready = s.t + 1.6
    }
    if (k === 3) {
      slot.exit = s.t + 3.2
      pts += Math.max(0, 90 - Math.floor(((s.t - slot.born) * 2) / s.pace))
    }
    s.points += pts
    emit(slot, ['order', 'diagnosis', 'treated', 'transport'][k], `${label}  +${pts}`)
  }

  function score(pack, s) {
    const survived = s.over === pack.terminology.survivedTitle
    return Math.max(0, s.points + Math.floor(s.satisfaction / 2) + (survived ? Math.round(800 * (1 - s.load / (6 * s.duration))) : 0))
  }

  function compareData(pack, s, idx) {
    const enc = s.encounters[idx]
    if (!enc) return null
    const base = pack.incidents[enc.id]
    const c = enc.snap || base
    const stepErrors = enc.steps.reduce((a, list) => a + list.filter(x => !x.ok).length, 0)
    const curveErrors = enc.curve ? enc.curve.tries.filter(x => !x.ok).length : 0
    const errors = stepErrors + curveErrors
    const curvePending = !!(enc.curve && enc.curve.resolvedAt === null)
    const done = enc.completed[3] !== null && !curvePending
    const doorToOrder = enc.firstAt !== null ? Math.max(0, Math.round(enc.firstAt - enc.born)) : null
    const statMet = c.severity === 2 ? (doorToOrder !== null && doorToOrder <= s.priorityWindow) : null
    const status = enc.unsafe ? 'Safety review' : !done ? 'Incomplete' : errors ? 'Missed step' : enc.crashes ? 'Rescued' : 'Optimal'
    const expected = [c.order, c.dx, c.tx, c.route]
    const rows = pack.steps.map((st, k) => {
      const tries = enc.steps[k]
      const completed = enc.completed[k] !== null
      return { name: st.name, expected: expected[k], tries, completed, elapsed: completed ? Math.round(enc.completed[k] - enc.born) : null }
    })
    return { enc, c, errors, done, doorToOrder, statMet, status, rows, curve: enc.curve }
  }

  return {
    hashSeed,
    makeRng,
    shuffle,
    dailyMeta,
    choicesFor,
    applyVariant,
    create,
    activeCount,
    slotState,
    computeTelemetry,
    add,
    advance,
    act,
    score,
    compareData
  }
})
