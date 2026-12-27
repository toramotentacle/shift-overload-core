// Pre-generates 36 real ElevenLabs eleven_v3 voice clips for the 10-case SOC Overload pack:
//   - 30 incident stakeholder clips: soc{id}-0.mp3 (arrival), soc{id}-1.mp3 (wait), soc{id}-2.mp3 (resolved)
//   - 6 SOC Lead radio clips: lead-arrival.mp3, lead-capacity.mp3, lead-unsafe.mp3, lead-rescue.mp3, lead-clear.mp3, lead-escalation.mp3
// Reads ELEVENLABS_API_KEY from environment or ../.env.local in memory without logging secrets.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const pack = require('./dist/packs/soc-overload.js')

const ROOT = __dirname
const OUT_DIR = path.join(ROOT, 'dist', 'audio')
fs.mkdirSync(OUT_DIR, { recursive: true })

function readEnvKey(filePath) {
  if (!fs.existsSync(filePath)) return ''
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq < 1) continue
    const k = line.slice(0, eq).trim()
    if (k === 'ELEVENLABS_API_KEY' || k === 'XI_API_KEY') {
      return line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '')
    }
  }
  return ''
}

const API_KEY = process.env.ELEVENLABS_API_KEY || process.env.XI_API_KEY ||
  readEnvKey(path.resolve(ROOT, '..', '.env.local')) ||
  readEnvKey(path.resolve(ROOT, '..', '.env')) ||
  readEnvKey(path.resolve(ROOT, '..', 'Hospital-Overload', '.env.local'))

if (!API_KEY) {
  throw new Error('ELEVENLABS_API_KEY not found in environment or .env.local')
}

// 10 distinct premade voices (one per incident character) + 1 authoritative SOC Lead voice
const VOICE_MAP = {
  lead: 'JBFqnCBsd6RMkjVDRZzb', // George - authoritative, crisp SOC Lead
  0: 'cgSgspJ2msm6clMCkdW9',    // Jessica - panicked finance analyst (ALT-401 Ransomware)
  1: 'pqHfZKP75CvOlQylNhV4',    // Bill - calm backup ops engineer (ALT-402 Authorized Backup)
  2: 'onwK4e9ZLuTAKqWW03F9',    // Daniel - stressed CFO (ALT-403 AiTM BEC)
  3: 'iP95p4xoKVk53GoZ742B',    // Chris - sharp AD admin (ALT-404 Kerberoasting)
  4: 'TX3LPaxmHKxFdv7VOQHJ',    // Liam - relaxed red-team engineer (ALT-405 Authorized Scan)
  5: 'Xb7hH8MSUJpSbSDYk0k2',    // Alice - alarmed cloud architect (ALT-406 Public S3)
  6: 'nPczCjzI2devNBz1zQrb',    // Brian - urgent SRE/DevOps lead (ALT-407 SQLi -> RCE)
  7: 'FGY2WhTYpPnrIDTdsKH5',    // Laura - CI/CD engineer (ALT-408 Rogue NPM)
  8: 'cjVigY5qzO86Huf0OWal',    // Eric - checkout ops manager (ALT-409 DDoS)
  9: 'XrExE9yKIg1WjnnlVkGX'     // Matilda - measured DLP investigator (ALT-410 Insider USB)
}

const SPOKEN_INCIDENTS = {
  0: [
    'Hey SOC! My screen just went red and locked up—every finance payroll file is turning into dot L-C-K-D!',
    'Please hurry! It’s spreading through the shared payroll folder faster than I can pull the cable!',
    'Okay, network is cut and the war room’s active. Our offline backups are untouched—thank you!'
  ],
  1: [
    'Ops here. That encryption spike on finance server nine looks like our two AM nightly Veeam backup—check the change ticket.',
    'Still waiting on the change calendar check before anyone shuts down the backup vault.',
    'Confirmed—signed Veeam job under CAB four-one-eight. Good eye checking before paging the war room.'
  ],
  2: [
    'This is the CFO. I clicked a SharePoint login link ten minutes ago and now drafts are redirecting vendor wires!',
    'Wait—there’s a four-hundred-twenty-thousand-dollar ACH draft sitting in my mailbox right now!',
    'Sessions killed, bank wire frozen, and legal is notified. You just saved us nearly half a million.'
  ],
  3: [
    'AD admin calling in—domain controller one just got hammered with forty-seven RC4 Kerberos ticket requests in nine seconds!',
    'That SQL service account is still a Domain Admin. Isolate that workstation before they crack it offline!',
    'Workstation quarantined. Tier two is rotating the service accounts to gMSA and locking down AES-only.'
  ],
  4: [
    'Red team checking in—you’re seeing a port sweep on the DMZ. Check our signed quarterly scan ROE before blocking us.',
    'Just making sure you verified our scanner IP and scope window so compliance testing stays on track.',
    'Scope confirmed clean under ROE Q4-09. Appreciate the disciplined check and ticket note.'
  ],
  5: [
    'Cloud security here! Someone pushed a wildcard public policy to our KYC bucket—eighteen thousand customer IDs just downloaded!',
    'Egress is still pouring out! Lock down Block Public Access right this second!',
    'Public access blocked, keys rotating, and CISO and Legal are on the breach notification clock.'
  ],
  6: [
    'SRE urgent! Portal web node two just took a SQL injection and dropped a live command shell running under Tomcat!',
    'They’re pulling linpeas recon right now—drain that node before they pivot to the database!',
    'Node drained with forensics intact and database secrets rotating. We caught that right in time.'
  ],
  7: [
    'DevSecOps alert! An old deploy token pushed a poisoned npm package with a postinstall script stealing AWS keys!',
    'Downstream build runners are pulling version two-four-nine right now—revoke those tokens and yank it!',
    'Package yanked, runner wiped, and we’re moving the pipeline to short-lived OIDC tokens.'
  ],
  8: [
    'Checkout ops! We’re getting slammed by four hundred eighty thousand requests a second—ninety-four percent five-oh-threes!',
    'Origin CPU is pinned at ninety-nine percent! Turn on edge DDoS scrubbing before checkout goes completely dark!',
    'Edge scrubbing absorbed the flood and checkout latency is back under two hundred milliseconds!'
  ],
  9: [
    'DLP alert. A departing R&D engineer just copied fourteen gigs of encrypted patent schematics onto a personal USB drive.',
    'They just tried to stop the DLP service—freeze their accounts quietly before they wipe evidence!',
    'Accounts locked, USB serial preserved, and legal chain of custody is sealed. Clean response.'
  ]
}

const LEAD_LINES = {
  arrival: 'New security alert in the SIEM queue. Verify telemetry and prioritize critical breaches.',
  capacity: 'Warning: five of six alert slots are active. Contain or clear one now before queue overload.',
  unsafe: 'Hold up! Premature closure blocked. Never dismiss an unverified alert as a false positive.',
  rescue: 'Emergency breach response engaged. Resume containment and preserve forensic evidence.',
  clear: 'Alert resolved and documented cleanly. Queue slot is back open.',
  escalation: 'Curveball update! Check the active alert—we’ve got a second-order escalation.'
}

async function synth(voiceId, text, outFile, force = false) {
  if (!force && fs.existsSync(outFile) && fs.statSync(outFile).size > 4096) {
    return 'cached'
  }
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      'Accept': 'audio/mpeg'
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_v3',
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.78,
        style: 0.25,
        use_speaker_boost: true
      }
    })
  })
  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`ElevenLabs HTTP ${res.status} for ${path.basename(outFile)}: ${errText.slice(0, 220)}`)
  }
  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length < 1024) throw new Error(`Tiny MP3 received for ${path.basename(outFile)}`)
  fs.writeFileSync(outFile, buf)
  return 'generated'
}

async function main() {
  const force = process.argv.includes('--force')
  const jobs = []
  for (const inc of pack.incidents) {
    const lines = SPOKEN_INCIDENTS[inc.id]
    const vId = VOICE_MAP[inc.id]
    for (let i = 0; i < 3; i++) {
      jobs.push({ voiceId: vId, text: lines[i], file: path.join(OUT_DIR, `soc${inc.id}-${i}.mp3`), name: `soc${inc.id}-${i}.mp3` })
    }
  }
  for (const [k, text] of Object.entries(LEAD_LINES)) {
    jobs.push({ voiceId: VOICE_MAP.lead, text, file: path.join(OUT_DIR, `lead-${k}.mp3`), name: `lead-${k}.mp3` })
  }

  let gen = 0, cached = 0
  // Synthesize sequentially with tiny concurrency (2) to stay polite on rate limits
  for (let i = 0; i < jobs.length; i += 2) {
    const batch = jobs.slice(i, i + 2)
    const results = await Promise.all(batch.map(j => synth(j.voiceId, j.text, j.file, force)))
    for (const r of results) {
      if (r === 'generated') gen++
      else cached++
    }
    console.log(`PROGRESS ${Math.min(i + 2, jobs.length)}/${jobs.length} (gen=${gen}, cached=${cached})`)
  }
  console.log(`ELEVENLABS_SOC_DONE total=${jobs.length} generated=${gen} cached=${cached}`)
}

main().catch(err => {
  console.error('VOICE_GEN_ERR:', err.message)
  process.exit(1)
})
