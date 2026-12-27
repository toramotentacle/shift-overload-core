(function (root, factory) {
  const mod = factory()
  if (typeof module === 'object' && module.exports) module.exports = mod
  if (typeof window !== 'undefined') window.OverloadSchema = mod
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  const REQUIRED_META = ['id', 'title', 'eyebrow', 'description', 'waveform']
  const REQUIRED_TERMS = [
    'unitName', 'slotSingular', 'slotPlural', 'arrivalSingular', 'arrivalPlural',
    'overloadTitle', 'unsafeHandoffTitle', 'safetyReviewTitle', 'survivedTitle',
    'unsafeAction', 'unsafeBlockedMsg', 'unsafeWhy', 'rescueAction', 'speakerLabel'
  ]
  const EXHIBIT_KINDS = new Set(['siem_log', 'pcap_flow', 'edr_tree', 'email_headers', 'iam_diff'])

  function normalizePack(pack) {
    if (!pack || typeof pack !== 'object') throw new Error('DomainPack must be an object')
    const theme = {
      bg: '#04090f',
      panel: '#09131d',
      panelAlt: '#0e1d2c',
      accent: '#22d3ee',
      accent2: '#34d399',
      warn: '#fbbf24',
      danger: '#ff5d5d',
      edge: '#1f3a4d',
      text: '#eaf5fc',
      muted: '#8eb1c5',
      glow: 'rgba(34,211,238,0.28)',
      ...(pack.theme || {})
    }
    const meta = {
      version: '1.0.0',
      brand: 'ShiftOverload',
      subtitle: '6-Slot Live Queue Simulation',
      certAlignment: '',
      disclaimer: 'Educational simulation only. All scenarios are fictional.',
      ctaLabel: '',
      ctaUrl: '',
      waveform: 'traffic',
      coverUrl: '',
      corridorUrl: '',
      ambientAudio: '',
      ...(pack.meta || {})
    }
    return {
      ...pack,
      meta,
      theme,
      terminology: {
        slotCodePrefix: 'SLOT 0',
        emptySlotLabel: 'Clear',
        deskLabel: 'Operations Desk',
        deskClearTitle: 'Queue clear',
        deskClearSub: 'Select an active item or wait for the next incoming event.',
        arrivalBadge: 'IN',
        nextButton: 'Bring in next event',
        closedLabel: 'resolved safely',
        priorityBadge: 'CRIT',
        assessBadge: 'Triage',
        fallingBadge: 'Escalating',
        rescueState: 'Active breach',
        elapsedUnit: 's in queue',
        analyticsTitle: 'Readiness Analytics',
        domainLabel: 'Performance by domain',
        trapLabel: 'Most-missed traps',
        rulesTitle: 'Keep one slot open',
        ...(pack.terminology || {})
      }
    }
  }

  function validateDomainPack(pack) {
    const errors = []
    if (!pack || typeof pack !== 'object') return { ok: false, errors: ['Pack must be a non-null object'] }

    for (const k of REQUIRED_META) {
      if (!pack.meta || !pack.meta[k]) errors.push(`Missing meta.${k}`)
    }
    for (const k of REQUIRED_TERMS) {
      if (!pack.terminology || !pack.terminology[k]) errors.push(`Missing terminology.${k}`)
    }
    if (!Array.isArray(pack.levels) || pack.levels.length !== 4) {
      errors.push('levels must be an array of length 4')
    } else {
      pack.levels.forEach((lv, i) => {
        if (!lv.name || typeof lv.duration !== 'number' || !Array.isArray(lv.slots) || !lv.slots.length || typeof lv.pace !== 'number') {
          errors.push(`levels[${i}] invalid shape`)
        }
      })
    }
    if (!Array.isArray(pack.steps) || pack.steps.length !== 4) {
      errors.push('steps must be an array of length 4')
    }
    if (!Array.isArray(pack.probes) || pack.probes.length !== 3) {
      errors.push('probes must be an array of length 3')
    }
    if (!pack.telemetry || !Array.isArray(pack.telemetry.metrics) || pack.telemetry.metrics.length < 3) {
      errors.push('telemetry.metrics must contain at least 3 metric definitions')
    }
    if (!Array.isArray(pack.routes) || pack.routes.length !== 5) {
      errors.push('routes must be an array of length 5')
    }
    if (!Array.isArray(pack.incidents) || pack.incidents.length < 6) {
      errors.push('incidents must contain at least 6 entries for a 6-slot queue')
    } else {
      const routeSet = new Set(pack.routes || [])
      const probeIds = (pack.probes || []).map(p => p.id)
      const metricKeys = (pack.telemetry?.metrics || []).map(m => m.key)
      pack.incidents.forEach((inc, i) => {
        const prefix = `incidents[${i}]`
        if (inc.id !== i) errors.push(`${prefix}.id must equal index ${i} (got ${inc.id})`)
        if (!inc.code || !inc.title || !inc.source || !inc.chief || !inc.hx) errors.push(`${prefix} missing core text fields`)
        if (![0, 1, 2].includes(inc.severity)) errors.push(`${prefix}.severity must be 0, 1, or 2`)
        if (!inc.order || !inc.dx || !inc.tx || !inc.result || !inc.why) errors.push(`${prefix} missing resolution text fields`)
        if (!routeSet.has(inc.route)) errors.push(`${prefix}.route "${inc.route}" not in pack.routes`)
        if (!Array.isArray(inc.traps) || inc.traps.length !== 3 || inc.traps.some(t => !Array.isArray(t) || t.length < 6)) {
          errors.push(`${prefix}.traps must be 3 arrays with >= 6 [label, why] pairs each`)
        }
        if (!Array.isArray(inc.variants) || inc.variants.length < 2) {
          errors.push(`${prefix}.variants must have >= 2 paraphrased variants`)
        }
        if (!inc.aliases || !Array.isArray(inc.aliases.order) || !Array.isArray(inc.aliases.dx) || !Array.isArray(inc.aliases.tx)) {
          errors.push(`${prefix}.aliases must define order[], dx[], tx[]`)
        }
        if (!inc.curveball || !inc.curveball.prompt || !inc.curveball.action || !inc.curveball.why || !Array.isArray(inc.curveball.traps) || inc.curveball.traps.length < 3) {
          errors.push(`${prefix}.curveball incomplete`)
        }
        if (!inc.probes || probeIds.some(pid => !inc.probes[pid])) {
          errors.push(`${prefix}.probes missing entries for ${probeIds.join(', ')}`)
        }
        if (!inc.telemetryInit || !inc.telemetryTarget || metricKeys.some(mk => typeof inc.telemetryInit[mk] !== 'number' || typeof inc.telemetryTarget[mk] !== 'number')) {
          errors.push(`${prefix}.telemetryInit/telemetryTarget must define numeric values for ${metricKeys.join(', ')}`)
        }
        if (!inc.exhibit || !EXHIBIT_KINDS.has(inc.exhibit.kind)) {
          errors.push(`${prefix}.exhibit.kind must be one of ${[...EXHIBIT_KINDS].join(', ')}`)
        }
        if (!inc.comms || !inc.comms.arrival || !inc.comms.wait || !inc.comms.resolved) {
          errors.push(`${prefix}.comms must define arrival, wait, resolved`)
        }
        if (!inc.ref || !inc.ref.label || !inc.ref.standard || !inc.ref.url) {
          errors.push(`${prefix}.ref must define label, standard, url`)
        }
      })
    }

    return { ok: errors.length === 0, errors }
  }

  return { normalizePack, validateDomainPack, EXHIBIT_KINDS }
})
