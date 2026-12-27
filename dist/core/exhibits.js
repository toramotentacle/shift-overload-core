(function (root, factory) {
  const mod = factory()
  if (typeof module === 'object' && module.exports) module.exports = mod
  if (typeof window !== 'undefined') window.OverloadExhibits = mod
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  function escXml(v) {
    return String(v ?? '').replace(/[&<>'"]/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[ch]))
  }

  function trunc(v, n) {
    const s = String(v ?? '')
    return s.length > n ? s.slice(0, n - 1) + '…' : s
  }

  function chrome(title, metaLeft, metaRight, badge) {
    return (
      `<rect width="600" height="320" rx="6" fill="#061018"/>` +
      `<rect width="600" height="30" fill="#0a1824"/>` +
      `<line x1="0" y1="30" x2="600" y2="30" stroke="#1e3c52" stroke-width="1"/>` +
      `<circle cx="14" cy="15" r="4" fill="#ff5d5d"/>` +
      `<circle cx="27" cy="15" r="4" fill="#fbbf24"/>` +
      `<circle cx="40" cy="15" r="4" fill="#34d399"/>` +
      `<text x="56" y="19" fill="#22d3ee" font-family="monospace" font-size="11" font-weight="700">${escXml(trunc(title, 42))}</text>` +
      `<text x="588" y="19" fill="#8eb1c5" font-family="monospace" font-size="10" text-anchor="end">${escXml(trunc(metaRight || '', 26))}</text>` +
      (metaLeft ? `<text x="14" y="48" fill="#6d92a8" font-family="monospace" font-size="9.5">${escXml(trunc(metaLeft, 78))}</text>` : '') +
      (badge ? `<rect x="12" y="284" width="576" height="24" rx="4" fill="#0a1f2d" stroke="#22516b"/><text x="22" y="300" fill="#6af1cb" font-family="monospace" font-size="10.5" font-weight="700">${escXml(trunc(badge, 80))}</text>` : '')
    )
  }

  function renderClues(clues, kind) {
    if (!Array.isArray(clues) || !clues.length) return ''
    return clues.map(cl => {
      const x = Number(cl.x) || 20
      const y = Number(cl.y) || 60
      const w = Number(cl.w) || 200
      const h = Number(cl.h) || 24
      const label = trunc(cl.label || '', 32)
      const tagW = Math.max(92, Math.round(label.length * 6.0 + 16))
      const rightPad = kind === 'edr_tree' ? 70 : kind === 'pcap_flow' ? 84 : 6
      const tagX = Math.max(x + 6, x + w - tagW - rightPad)
      const tagY = y + Math.max(1, Math.round((h - 17) / 2))
      return (
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(251,191,36,0.11)" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="6 4"/>` +
        `<rect x="${tagX}" y="${tagY}" width="${tagW}" height="17" rx="3" fill="#08141eee" stroke="#fbbf24" stroke-width="1"/>` +
        `<text x="${tagX + 7}" y="${tagY + 12}" fill="#fde047" font-family="monospace" font-size="9" font-weight="700">${escXml(label)}</text>`
      )
    }).join('')
  }

  function renderSiemLog(ex) {
    const rows = (ex.rows || []).slice(0, 7)
    const body = rows.map((r, i) => {
      const y = 76 + i * 28
      const bg = r.sev === 'CRIT' ? '#361318' : r.sev === 'WARN' ? '#2c2210' : r.sev === 'OK' ? '#0d2621' : '#0b1824'
      const fg = r.sev === 'CRIT' ? '#ff8b80' : r.sev === 'WARN' ? '#fcd34d' : r.sev === 'OK' ? '#6ee7b7' : '#93b9cf'
      return (
        `<rect x="12" y="${y - 16}" width="576" height="23" rx="3" fill="${bg}" stroke="${r.sev === 'CRIT' ? '#7f242e' : '#183042'}" stroke-width="0.8"/>` +
        `<text x="20" y="${y}" fill="#6e98b0" font-family="monospace" font-size="9.5">${escXml(trunc(r.ts, 12))}</text>` +
        `<text x="98" y="${y}" fill="${fg}" font-family="monospace" font-size="9.5" font-weight="700">${escXml(trunc(r.sev, 5))}</text>` +
        `<text x="140" y="${y}" fill="#d9edf7" font-family="monospace" font-size="9.5">${escXml(trunc(r.msg, 64))}</text>`
      )
    }).join('')
    return chrome(ex.title, ex.meta, ex.tag || 'SIEM LIVE', ex.badge) + body
  }

  function renderPcapFlow(ex) {
    const hdr =
      `<rect x="12" y="58" width="576" height="20" rx="3" fill="#0d2232"/>` +
      `<text x="20" y="72" fill="#22d3ee" font-family="monospace" font-size="9.5" font-weight="700">SRC IP:PORT</text>` +
      `<text x="205" y="72" fill="#22d3ee" font-family="monospace" font-size="9.5" font-weight="700">DST IP:PORT</text>` +
      `<text x="380" y="72" fill="#22d3ee" font-family="monospace" font-size="9.5" font-weight="700">PROTO</text>` +
      `<text x="440" y="72" fill="#22d3ee" font-family="monospace" font-size="9.5" font-weight="700">VOLUME</text>` +
      `<text x="580" y="72" fill="#22d3ee" font-family="monospace" font-size="9.5" font-weight="700" text-anchor="end">FLAG</text>`
    const rows = (ex.rows || []).slice(0, 6).map((r, i) => {
      const y = 99 + i * 30
      const hot = r.flag === 'ANOMALY' || r.flag === 'EXFIL' || r.flag === 'FLOOD' || r.flag === 'MALICIOUS'
      const ok = r.flag === 'AUTH' || r.flag === 'ALLOW' || r.flag === 'BENIGN'
      const bg = hot ? '#361318' : ok ? '#0d2621' : '#0a1824'
      const fg = hot ? '#ff8b80' : ok ? '#6ee7b7' : '#cbd5e1'
      return (
        `<rect x="12" y="${y - 16}" width="576" height="24" rx="3" fill="${bg}" stroke="${hot ? '#7f242e' : '#183042'}" stroke-width="0.8"/>` +
        `<text x="20" y="${y}" fill="#e2f2fa" font-family="monospace" font-size="9.5">${escXml(trunc(r.src, 22))}</text>` +
        `<text x="172" y="${y}" fill="#22d3ee" font-family="monospace" font-size="10">→</text>` +
        `<text x="205" y="${y}" fill="#e2f2fa" font-family="monospace" font-size="9.5">${escXml(trunc(r.dst, 22))}</text>` +
        `<text x="380" y="${y}" fill="#9fc4d8" font-family="monospace" font-size="9.5">${escXml(trunc(r.proto, 8))}</text>` +
        `<text x="440" y="${y}" fill="#fde047" font-family="monospace" font-size="9.5" font-weight="700">${escXml(trunc(r.vol, 12))}</text>` +
        `<text x="580" y="${y}" fill="${fg}" font-family="monospace" font-size="9.5" font-weight="700" text-anchor="end">${escXml(trunc(r.flag, 10))}</text>`
      )
    }).join('')
    return chrome(ex.title, ex.meta, ex.tag || 'NETFLOW / PCAP', ex.badge) + hdr + bodyOrEmpty(rows)
  }

  function bodyOrEmpty(s) { return s || '' }

  function renderEdrTree(ex) {
    const nodes = (ex.rows || []).slice(0, 5)
    const body = nodes.map((r, i) => {
      const indent = Math.min(4, Number(r.depth) || 0) * 32
      const x = 18 + indent
      const w = 564 - indent
      const y = 74 + i * 40
      const bad = !!r.bad
      const bg = bad ? '#3a1419' : '#0b1d2b'
      const border = bad ? '#ff5d5d' : '#22506b'
      const conn = i > 0 ? `<path d="M ${x - 14} ${y - 19} L ${x - 14} ${y + 8} L ${x} ${y + 8}" fill="none" stroke="${bad ? '#ff5d5d' : '#3a6c87'}" stroke-width="1.8"/>` : ''
      return (
        conn +
        `<rect x="${x}" y="${y - 12}" width="${w}" height="32" rx="4" fill="${bg}" stroke="${border}" stroke-width="${bad ? 1.8 : 1}"/>` +
        `<text x="${x + 10}" y="${y + 2}" fill="${bad ? '#ffb3aa' : '#6af1cb'}" font-family="monospace" font-size="10.5" font-weight="700">${escXml(trunc(r.proc, 26))}</text>` +
        `<text x="${x + w - 10}" y="${y + 2}" fill="${bad ? '#ff8b80' : '#8eb1c5'}" font-family="monospace" font-size="9" text-anchor="end">${escXml(trunc(r.pid || '', 22))}</text>` +
        `<text x="${x + 10}" y="${y + 15}" fill="#d6eaf6" font-family="monospace" font-size="9">${escXml(trunc(r.cmd, Math.floor((w - 20) / 5.7)))}</text>`
      )
    }).join('')
    return chrome(ex.title, ex.meta, ex.tag || 'EDR PROCESS TREE', ex.badge) + body
  }

  function renderEmailHeaders(ex) {
    const auth = ex.auth || []
    const pills = auth.slice(0, 4).map((a, i) => {
      const x = 14 + i * 144
      const ok = a.status === 'PASS'
      const bg = ok ? '#0f2f29' : '#3d151b'
      const fg = ok ? '#6ee7b7' : '#ff8b80'
      return (
        `<rect x="${x}" y="58" width="136" height="24" rx="4" fill="${bg}" stroke="${ok ? '#2a7b66' : '#8c2d38'}"/>` +
        `<text x="${x + 68}" y="74" fill="${fg}" font-family="monospace" font-size="10" font-weight="700" text-anchor="middle">${escXml(`${a.key}: ${a.status}`)}</text>`
      )
    }).join('')
    const rows = (ex.rows || []).slice(0, 6).map((r, i) => {
      const y = 108 + i * 28
      const bg = r.bad ? '#361318' : '#0a1824'
      const fg = r.bad ? '#ff9d91' : '#d6eaf6'
      return (
        `<rect x="12" y="${y - 16}" width="576" height="23" rx="3" fill="${bg}" stroke="${r.bad ? '#7f242e' : '#183042'}" stroke-width="0.8"/>` +
        `<text x="20" y="${y}" fill="#22d3ee" font-family="monospace" font-size="9.5" font-weight="700">${escXml(trunc(r.k, 16))}</text>` +
        `<text x="136" y="${y}" fill="${fg}" font-family="monospace" font-size="9.5">${escXml(trunc(r.v, 64))}</text>`
      )
    }).join('')
    return chrome(ex.title, ex.meta, ex.tag || 'MAIL / IDENTITY', ex.badge) + pills + rows
  }

  function renderIamDiff(ex) {
    const rows = (ex.rows || []).slice(0, 8).map((r, i) => {
      const y = 76 + i * 25
      const add = r.op === '+'
      const rem = r.op === '-'
      const bg = add ? '#3b151a' : rem ? '#0d2922' : '#0a1824'
      const fg = add ? '#ff9d91' : rem ? '#6ee7b7' : '#b7d0df'
      return (
        `<rect x="12" y="${y - 15}" width="576" height="21" rx="2" fill="${bg}"/>` +
        `<text x="20" y="${y}" fill="${add ? '#ff5d5d' : rem ? '#34d399' : '#4f738a'}" font-family="monospace" font-size="10.5" font-weight="700">${escXml(r.op || ' ')}</text>` +
        `<text x="36" y="${y}" fill="${fg}" font-family="monospace" font-size="10">${escXml(trunc(r.line, 78))}</text>`
      )
    }).join('')
    return chrome(ex.title, ex.meta, ex.tag || 'POLICY / CONFIG DIFF', ex.badge) + rows
  }

  function renderVisualExhibit(incident, ex, showClues) {
    const imgUrl = escXml(incident.exhibitImage)
    const meta = ex.meta ? `<text x="14" y="45" fill="#9fc4d8" font-family="monospace" font-size="9.5">${escXml(trunc(ex.meta, 78))}</text>` : ''
    const visualClues = showClues && Array.isArray(ex.visualClues) && ex.visualClues.length
      ? ex.visualClues.map(cl => {
          const x = Number(cl.x) || 40
          const y = Number(cl.y) || 80
          const w = Number(cl.w) || 180
          const h = Number(cl.h) || 56
          const lbl = trunc(cl.label || '', 28)
          const tw = Math.max(90, Math.round(lbl.length * 6.0 + 16))
          const tx = Math.max(10, Math.min(x, 590 - tw))
          const ty = y > 72 ? y - 19 : y + h + 4
          return (
            `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="rgba(251,191,36,0.08)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 4"/>` +
            `<rect x="${tx}" y="${ty}" width="${tw}" height="17" rx="3" fill="#061018ee" stroke="#fbbf24" stroke-width="1"/>` +
            `<text x="${tx + 8}" y="${ty + 12}" fill="#fde047" font-family="monospace" font-size="9" font-weight="700">${escXml(lbl)}</text>`
          )
        }).join('')
      : ''
    return (
      `<rect width="600" height="320" rx="6" fill="#061018"/>` +
      `<image href="${imgUrl}" x="0" y="30" width="600" height="290" preserveAspectRatio="xMidYMid slice"/>` +
      `<rect x="0" y="30" width="600" height="28" fill="rgba(4,10,16,0.68)"/>` +
      `<rect x="0" y="272" width="600" height="48" fill="rgba(4,10,16,0.78)"/>` +
      `<rect width="600" height="30" fill="#0a1824"/>` +
      `<line x1="0" y1="30" x2="600" y2="30" stroke="#1e3c52" stroke-width="1"/>` +
      `<circle cx="14" cy="15" r="4" fill="#ff5d5d"/>` +
      `<circle cx="27" cy="15" r="4" fill="#fbbf24"/>` +
      `<circle cx="40" cy="15" r="4" fill="#34d399"/>` +
      `<text x="56" y="19" fill="#22d3ee" font-family="monospace" font-size="11" font-weight="700">${escXml(trunc(ex.title, 42))}</text>` +
      `<text x="588" y="19" fill="#8eb1c5" font-family="monospace" font-size="10" text-anchor="end">${escXml(trunc(ex.tag || 'VISUAL', 22))}</text>` +
      meta +
      visualClues +
      (ex.badge ? `<rect x="12" y="284" width="576" height="24" rx="4" fill="#0a1f2df0" stroke="#22516b"/><text x="22" y="300" fill="#6af1cb" font-family="monospace" font-size="10.5" font-weight="700">${escXml(trunc(ex.badge, 80))}</text>` : '')
    )
  }

  function renderExhibit(incident, showClues = true, invert = false, mode = 'visual') {
    const ex = incident?.exhibit || { kind: 'siem_log', title: incident?.code || 'Exhibit', rows: [] }
    const filter = invert ? ' style="filter:invert(0.92) hue-rotate(180deg)"' : ''
    if (mode !== 'raw' && incident?.exhibitImage) {
      return `<svg class="exhibitSvg" viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg"${filter}>${renderVisualExhibit(incident, ex, showClues)}</svg>`
    }
    let inner = ''
    if (ex.kind === 'pcap_flow') inner = renderPcapFlow(ex)
    else if (ex.kind === 'edr_tree') inner = renderEdrTree(ex)
    else if (ex.kind === 'email_headers') inner = renderEmailHeaders(ex)
    else if (ex.kind === 'iam_diff') inner = renderIamDiff(ex)
    else inner = renderSiemLog(ex)

    const overlay = showClues ? renderClues(ex.clues, ex.kind) : ''
    return `<svg class="exhibitSvg" viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg"${filter}>${inner}${overlay}</svg>`
  }

  return { renderExhibit, escXml }
})
