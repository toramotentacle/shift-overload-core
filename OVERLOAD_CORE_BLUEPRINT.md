# Overload Core — Multi-Industry Architecture & Business Blueprint

> **Purpose:** Generalize the proven real-time triage, root-cause, resource-routing, and anti-familiarity engine behind **Hospital Overload** (6 specialties, 300 medical cases) into a reusable, zero-dependency platform that powers gamified decision-making simulations across **any high-stakes operational environment**.

---

## 1. Engine Abstraction (`Hospital-Overload` → `Overload Core`)

### Diagnosis: Why the Current Medical Engine Doesn't Scale to New Industries Directly
In `Hospital-Overload/dist/`, domain copy, safety guards, vitals, waveforms, and exhibits are tightly coupled via 6-way inline track ternaries (`usmle | nclex | abim | fnp | abp | abfm`):
- **`sim.js`**: Hardcoded `USMLE_ROUTES`, `levelName()`, `dailyMeta()`, `vitalsMeta` blood pressure/SpO₂ interpolation, `isNxAct / isAbAct / isFnAct / isBpAct / isFmAct` safety messages, and `stepNames`.
- **`game.js`**: Hardcoded hero text, keyboard labels (`[L] Lungs / [H] Heart / [X] Physical`), ECG waveform canvas branches (`isStemi`, `isWide`, `isAfib`), `radio` speaker titles, and post-shift disclaimers.
- **`findings.js`**: Hardcoded medical imaging overlays (`radScan`, `pacsChrome`) and `USMLE_GUIDES`.
- **`commercial.js`**: Hardcoded track suffixes, per-track shift counters (`shiftsRunNclex`, `shiftsRunAbim`, …), and Q-bank upsell URLs.

Adding a 7th industry (e.g., Cybersecurity SOC or Aviation ATC) inside that file layout would turn every ternary into a 7-way chain.

### Solution: Declarative `DomainPack` v1.0 Architecture
**Overload Core** extracts a pure, domain-agnostic simulation kernel where **zero industry strings exist in core code**. Every vertical ships as a single declarative pack (`dist/packs/<id>.js`) validated automatically by `OverloadSchema.validateDomainPack(pack)`.

```mermaid
flowchart LR
  subgraph Packs["Declarative Domain Packs (JSON / JS)"]
    P1["soc-overload.js\n(Cybersecurity)"]
    P2["oncall-overload.js\n(Cloud / SRE)"]
    P3["atc-overload.js\n(Aviation / Tower)"]
    P4["ics-overload.js\n(911 / Fire / EMS)"]
    P5["hospital-overload packs\n(6 Healthcare Tracks)"]
  end

  subgraph Core["Overload Core Engine (Zero Domain Strings)"]
    SC["schema.js\nValidator & Defaults"]
    SM["sim.js\n6-Slot Queue · RNG · Scoring\nAnti-Familiarity · Curveballs"]
    EX["exhibits.js\nSVG Forensic Renderer\n& Clue Overlays"]
    AU["audio.js\nProcedural WebAudio\nAlarms & Feedback"]
    HD["hud.js + core.css\nTheme Tokens · Waveforms\nAnalytics & Debrief"]
  end

  subgraph Delivery["Multi-Brand Frontends & Services"]
    B2C["B2C Cert Prep\n(Eduovisual / ShiftOverload)"]
    B2B["B2B Team Readiness\n(Manager Dashboards)"]
    HR["Hiring Assessments\n(Deterministic Seeds)"]
  end

  Packs --> SC --> SM
  SC --> EX
  SC --> HD
  SM --> HD
  EX --> HD
  AU --> HD
  HD --> B2C
  HD --> B2B
  HD --> HR
```

---

## 2. Complete `DomainPack` v1.0 Data Schema

Every pack exports a plain JS object validated at load time and in CI (`check.cjs`).

```json
{
  "meta": {
    "id": "soc-overload",
    "version": "1.0.0",
    "brand": "ShiftOverload",
    "title": "SOC Overload",
    "subtitle": "6 Live Alerts · Tier-1 / Tier-2 Defense",
    "eyebrow": "Security Operations Center / Live SIEM Queue",
    "description": "Six live security alerts. Keep one queue slot open.",
    "certAlignment": "CompTIA Security+ · CySA+ · MITRE ATT&CK® · NIST SP 800-61",
    "disclaimer": "Educational cybersecurity simulation only. All IOCs, hosts, IPs, and payloads are fictional. Not affiliated with or endorsed by CompTIA® or MITRE®.",
    "ctaLabel": "Explore Security+ / CySA+ Labs",
    "ctaUrl": "https://www.eduovisual.com",
    "waveform": "traffic"
  },
  "theme": {
    "bg": "#04090f",
    "panel": "#09131d",
    "panelAlt": "#0d1b28",
    "accent": "#22d3ee",
    "accent2": "#34d399",
    "warn": "#fbbf24",
    "danger": "#ff5d5d",
    "edge": "#1f3a4d",
    "text": "#e8f4fc",
    "muted": "#8bb0c4",
    "glow": "rgba(34,211,238,0.28)"
  },
  "terminology": {
    "unitName": "Security Operations Center",
    "slotSingular": "Alert",
    "slotPlural": "alerts",
    "slotCodePrefix": "SLOT 0",
    "emptySlotLabel": "Clear",
    "deskLabel": "SOC Console",
    "deskClearTitle": "Queue clear",
    "deskClearSub": "Monitor incoming SIEM telemetry or pick an active alert.",
    "arrivalSingular": "alert",
    "arrivalPlural": "alerts",
    "arrivalBadge": "SIEM",
    "nextButton": "Ingest next alert",
    "closedLabel": "triaged safely",
    "overloadTitle": "SOC Queue Overload",
    "overloadDesc": "All 6 alert slots filled. Contain or clear benign alerts early before the SIEM queue overflows.",
    "unsafeHandoffTitle": "Unsafe handoff",
    "unsafeHandoffDesc": "The next shift inherited uncontained Critical breaches or active escalations.",
    "safetyReviewTitle": "Safety review",
    "safetyReviewDesc": "SOC Lead blocked a premature false-positive closure on an active security incident.",
    "survivedTitle": "Shift survived",
    "survivedDesc": "You kept the SOC queue open and handled every breach according to NIST SP 800-61.",
    "priorityBadge": "CRIT",
    "assessBadge": "Triage",
    "fallingBadge": "Escalating",
    "rescueAction": "Invoke IR Emergency Rescue",
    "rescueState": "Breach active",
    "unsafeAction": "Dismiss as False Positive (Premature Closure)",
    "unsafeBlockedMsg": "Premature closure blocked · SOC Lead incident review triggered.",
    "unsafeWhy": "Closing an active or unverified incident risks silent dwell time, lateral movement, and regulatory breach.",
    "speakerLabel": "SOC Lead",
    "elapsedUnit": "s in queue",
    "analyticsTitle": "SOC Readiness Analytics",
    "domainLabel": "MITRE ATT&CK / Operational Domain",
    "trapLabel": "Most-missed triage & containment traps",
    "rulesTitle": "Keep one alert slot open"
  },
  "levels": [
    { "name": "Night watch", "duration": 270, "slots": [0,0,34,66,96,124,150,174,196,220], "pace": 2.5 },
    { "name": "Breach surge", "duration": 180, "slots": [0,0,16,32,48,64,79,93,107,121], "pace": 1.65 },
    { "name": "Tier-1 shift", "duration": 360, "slots": [0,50,96,138,176,210,242,272,300,324], "pace": 3.8 },
    { "name": "Incident Cmd", "duration": 300, "slots": [0,0,28,56,82,108,132,156,180,204], "pace": 2.1 }
  ],
  "steps": [
    { "name": "Contain", "short": "Contain", "waitLabel": "Executing containment" },
    { "name": "Root cause", "short": "Root Cause", "waitLabel": "Correlating telemetry", "prompt": "Identify primary root cause / attack vector" },
    { "name": "Remediate", "short": "Remediate", "waitLabel": "Applying remediation" },
    { "name": "Escalate", "short": "Escalate", "waitLabel": "Routing incident" }
  ],
  "probes": [
    { "id": "siem", "key": "L", "label": "Logs" },
    { "id": "netflow", "key": "N", "label": "NetFlow" },
    { "id": "edr", "key": "E", "label": "EDR" }
  ],
  "telemetry": {
    "metrics": [
      { "key": "risk", "label": "RISK", "unit": "", "warnHigh": 75 },
      { "key": "eps", "label": "EPS", "unit": "", "warnHigh": 400 },
      { "key": "hosts", "label": "HOSTS", "unit": "", "warnHigh": 12 },
      { "key": "mbps", "label": "EGRESS", "unit": " Mb", "warnHigh": 250 },
      { "key": "conf", "label": "CONF", "unit": "%", "warnLow": 70 }
    ]
  },
  "routes": [
    "Close as False Positive (Documented)",
    "Isolate Endpoint / Mitigate & Monitor",
    "Escalate to Tier-2 IR / Forensics",
    "Emergency Kill-Switch & IR War Room",
    "CISO / Legal & Executive Breach"
  ]
}
```

### Incident Entry Contract (`pack.incidents[i]`)
| Field | Type | Purpose |
|---|---|---|
| `id` | `number` | Zero-based sequential index matching queue & mastery storage |
| `code` | `string` | Ticket/ID badge (`ALT-401`, `INC-882`, `FLT-114`) |
| `title` / `source` | `string` | Primary alert card title & system/actor metadata |
| `chief` | `string` | Concise card summary (1 line) |
| `domain` | `string` | Blueprint/competency bucket for weak-spot analytics & drills |
| `severity` | `0 \| 1 \| 2` | `0` Low/Benign (no auto-escalation), `1` High, `2` Critical (SLA clock + rapid deterioration) |
| `hx` | `string` | Operational briefing paragraph |
| `order` / `dx` / `tx` / `route` | `string` | Ground-truth answers for steps 0–3 (`route` must match `pack.routes`) |
| `result` / `why` | `string` | Post-step-0 telemetry result & concise authoritative teaching rationale |
| `telemetryInit` / `telemetryTarget` | `object` | Numeric baselines interpolated dynamically by `stress` and `step` relief |
| `probes` | `{ [probeId]: string }` | 3 fast inspectable readouts (e.g., SIEM, NetFlow, EDR) |
| `exhibit` | `object` | Declarative SVG template (`kind`, `title`, `meta`, `rows`, `clues[]`) |
| `traps` | `Array<Array<[label, why]>>` | **3 × 6 distractor bank** (sampled 3-of-6 per shift for anti-familiarity) |
| `variants` | `Array<[title, source, chief, hx]>` | ≥2 paraphrased stems preventing name/text memorization |
| `aliases` | `{ order[], dx[], tx[] }` | Equivalent correct phrasings defeating button-scanning |
| `curveball` | `{ prompt, action, why, traps[] }` | Optional second-order escalation triggered post-remediation |
| `comms` | `{ arrival, wait, resolved }` | Live radio / Slack / dispatch callouts |
| `ref` | `{ label, standard, url }` | Authoritative reference (MITRE ATT&CK, NIST, AWS, FAA, OSHA) |

### 2.1 v1.1 Rich Media & ElevenLabs Voice Pack Extension
To match **Hospital Overload** AAA production fidelity across non-medical verticals, packs support optional photorealistic media and pre-generated ElevenLabs `eleven_v3` voice acting:
- **Global (`meta`):** `coverUrl` (hero backdrop), `corridorUrl` (central queue bus panorama), `ambientAudio` (looping ops-floor ambience with smooth ducking).
- **Voice Lead (`voice.leadFiles`):** `arrival | capacity | unsafe | rescue | clear | escalation` MP3 clips.
- **Per-Incident:** `cardImage` (photorealistic slot portrait with subtle Ken Burns zoom & dark bottom scrim), `exhibitImage` (hyper-realistic visual diagnostic exhibit paired with **`[T]` toggle** to switch between photorealistic Visual Mode and structured Raw Telemetry SVG), and `audioFiles: { arrival, wait, resolved }` (distinct voice actor per stakeholder).

---

## 3. HUD, Waveform & Exhibit Abstraction

### Reusable Core Layout
The proven high-urgency 2/3 + 1/3 cockpit layout transfers across every domain without structural changes:
1. **Top Header**: Brand SVG mark · Live Shift Clock · `X / 6 <slotPlural>` · `XP` · Mode badge · Sound · Pause/Exit.
2. **Queue Stage (Left 2/3)**:
   - Ribbon showing `unitName / mode` + countdown to next arrival (`<= 10s` pulses red).
   - 3×2 **6-slot card grid** with central animated **Telemetry Bus** (`#bus`) showing pulse lights when slots are acted on, rescued, or cleared.
   - Bottom **Comms Ticker** (`#radio`) surfacing live alerts, escalations, and stakeholder updates.
3. **Decision Console (Right 1/3)**:
   - Incident code, source, elapsed time-in-queue.
   - 5-stage progress tracker (`Contain → Data → Root Cause → Remediate → Escalate`).
   - Declarative **Telemetry Pills** (automatically flagged red when crossing `warnHigh` / `warnLow`) + trend arrow (`↓ / → / ↑`).
   - Dynamic **3-Probe Bar** (shortcut keys driven by `pack.probes[i].key`).
   - Clickable **SVG Exhibit Thumbnail** (`[F]` opens zoom modal, `[C]` toggles clues, `[I]` inverts contrast).
   - 4–5 **Decision Buttons (`A–E`)** + **Premature/Unsafe Closure Guard** button.

### Pluggable Canvas Waveform Modes (`meta.waveform`)
| Mode | Visual Signature | Best Verticals |
|---|---|---|
| `traffic` | Packet-burst / anomaly spike oscillograph (amber on high EPS, red flatline/chaos on breach) | Cybersecurity SOC, Cloud / SRE, Network Ops |
| `ecg` | Lead-II cardiac rhythm (sinus, STEMI, wide-complex, AFib) | Hospital Overload (USMLE, NCLEX, ABIM, FNP, ABP, ABFM) |
| `radar` | Rotating azimuth sweep with proximity blips | Aviation / ATC, Maritime, 911 Dispatch |
| `throughput` | Dual-band SLA/OEE pulse wave with jitter spikes | Logistics, Manufacturing SCADA, Hospitality |

### Declarative Forensic SVG Exhibit Templates (`dist/core/exhibits.js`)
Zero external image files required to prototype a new industry! Five pure-SVG templates cover nearly all technical/operational domains (and optional raster `imageUrl` support remains available for photographic packs like healthcare):
- `siem_log` — Timestamped log/event stream with severity tags & IOC highlighting.
- `pcap_flow` — Source → Destination network flow table with ports, bytes, flags, and anomaly markers.
- `edr_tree` — Parent → Child process execution graph showing legitimate vs. malicious chain links.
- `email_headers` — SPF/DKIM/DMARC auth grid, impossible-travel IP metadata, and inbox-rule diff.
- `iam_diff` — Git/IAM/JSON policy diff (`+` dangerous red lines vs. `-` removed controls).

All text inside SVG exhibits is strictly XML-escaped (`&`, `<`, `>`, `"`, `'`) so raw SQLi strings, PowerShell commands, `<script>` payloads, and IAM JSON policies render cleanly and safely.

---

## 4. Multi-Industry Adaptation Matrix

| Vertical / Pack | 6-Slot Bottleneck | 3 Interactive Probes | Visual Exhibits | 5 Route Endpoints | Target Buyers & Certs |
|---|---|---|---|---|---|
| **Cybersecurity (`SOC Overload`)** *(Built POC)* | 6 live SIEM / EDR alerts | `[L] Logs` · `[N] NetFlow` · `[E] EDR` | `siem_log`, `pcap_flow`, `edr_tree`, `email_headers`, `iam_diff` | False Positive · Isolate/Monitor · Tier-2 IR · Kill-Switch War Room · CISO/Legal | CompTIA Security+, CySA+, BTL1, MSSPs, Enterprise SOCs |
| **Cloud / DevOps (`On-Call Overload`)** | 6 PagerDuty microservice alerts | `[L] Logs` · `[M] Metrics` · `[T] Traces` | Latency sparklines, K8s crashloop logs, Terraform/DB lock diff | Close Noise · Autoscaling/Flag · Rollback/Failover · P0 Incident Cmd · StatusPage/Exec | AWS/GCP/CKA, SRE teams, SaaS engineering onboarding |
| **Aviation (`Tower / Dispatch Overload`)** | 6 terminal aircraft / flight alerts | `[R] Radio` · `[W] Weather` · `[M] MEL/Fuel` | Approach radar strip, METAR/TAF, hydraulic/fuel checklist | Routine Clearance · Vector/Hold · Priority Approach · ARFF Emergency · Divert/Mayday | FAA Dispatchers, IR/CPL students, CRM academies |
| **911 / Emergency (`ICS Overload`)** | 6 simultaneous CAD incidents | `[C] Caller` · `[M] Map/Units` · `[H] Hazmat` | CAD unit map, ERG placard, triage matrix | Non-Urgent Referral · Single Unit · Multi-Agency · Mass Casualty ICS · Mutual Aid/EOC | NREMT, IAED Dispatch, municipal fire/EMS |
| **Logistics (`Freight / Port Overload`)** | 6 delayed docks / cold-chain loads | `[T] Telemetry` · `[D] Docs/BOL` · `[C] Carrier` | Reefer temp curve, HS-code manifest, route map | Release Load · Re-Slot Dock · Cross-Dock/Re-Route · Customs Hold/Broker · Expedite Air | APICS CSCP/CLTD, 3PL warehouses, cold-chain fleets |
| **Manufacturing (`Plant Overload`)** | 6 CNC / assembly line alarms | `[S] SCADA` · `[Q] Quality/SPC` · `[V] Vibration` | SPC control chart, thermal/vibration trend, PLC fault diff | Clear Warning · Recalibrate Inline · Maintenance Bay · LOTO Line Stop · EHS/Recall Review | Lean Six Sigma, OSHA, pharma GMP & automotive |
| **Healthcare (`Hospital Overload`)** *(Existing 6 Tracks)* | 6 ED/ward/clinic rooms | `[L] Lungs` · `[H] Heart` · `[X] Physical` | CXR, CT, ECG, POCUS, EGD, MRI + voice MP3s | Home · Monitored Bed · ICU · Stroke Unit · Cath Lab (per-track routes) | USMLE, NCLEX-RN, ABIM, FNP, ABP, ABFM, PANCE |

---

## 5. B2C & B2B Business Model & Go-To-Market

### Multi-Brand Strategy
- **Keep `Eduovisual.com` 100% healthcare-focused** so medical/nursing authority and SEO stay pure.
- **Launch non-medical verticals under a sister brand** (e.g., **ShiftOverload.com**) powered by the **exact same `Overload-Core` engine** and billing/auth server.

### Three Monetization Tiers

| Tier | Customer | Packaging & Pricing | Core Hook / Conversion Driver |
|---|---|---|---|
| **1. B2C Exam Prep & Enthusiasts** *(Fastest Launch)* | Individual Security+, CySA+, AWS, CKA, PMP candidates | Free Starter (4–6 cases) → Email Unlock (10 cases + Daily Seed) → **\$19–\$29 One-Time Surge Pass** (50 cases, Surge/IC modes, Curveballs, `.md` debrief) | Viral "Can you survive 6 live alerts?" 4K failure-teaser ads on YouTube/LinkedIn/Reddit + Daily Seed streaks |
| **2. B2B Team Readiness & Compliance** *(Highest LTV)* | MSSPs, SOCs, SaaS SRE teams, 3PLs, Dispatch Centers, Hospitals | **\$25–\$95 / seat / year** (min 10 seats) — private tenant pack, custom internal runbooks, SSO, **Manager Readiness Matrix**, quarterly audit PDF/CSV | Replaces passive slide-deck tabletop exercises with measurable pressure-tested response times |
| **3. B2B Hiring & Work-Sample Assessments** *(Highest Margin)* | Hiring managers for SOC Analyst, On-Call SRE, Dispatcher, Shift Lead | **\$15–\$45 / candidate** (or monthly hiring plan) — locked **deterministic seed** (`?seed=role-2026-q4`), anti-cheat single run, objective scorecard (door-to-containment, false-positive rate, unsafe closures) | Eliminates resume-only screening by testing real prioritization under SLA pressure in 5–7 minutes |

### 3-Phase Execution Roadmap
1. **Phase 1 — Validate Demand (Weeks 1–4, Now):**
   - Ship this **10-case `SOC Overload` POC** live, record a 4K failure-teaser ad (`ad03-soc-overload`), and test CTR on LinkedIn, YouTube Shorts, and r/cybersecurity / r/CompTIA.
   - Gate at email capture to validate organic/paid CAC before investing in 40 more cases.
2. **Phase 2 — Commercialize Track #1 (Weeks 5–10):**
   - Expand `SOC Overload` to **50 cases** (Security+ SY0-701 / CySA+ CS0-003 blueprint) with ElevenLabs analyst/caller audio clips and Stripe one-time Surge Pass checkout.
   - Launch `On-Call Overload` (Cloud/SRE) 10-case POC as vertical #2.
3. **Phase 3 — B2B Platform & Authoring Studio (Months 3–6):**
   - Add headless CMS pack authoring (SMEs drop JSON/CSV → live validated pack via `check.cjs`).
   - Add **Team Admin Console** (seat invites, cohort pass/fail, deterministic hiring links, CSV/SIEM-audit exports).
   - Migrate `Hospital-Overload` tracks onto `Overload-Core` incrementally only once Phase 2 proves B2B/non-medical revenue — keeping production `sim.eduovisual.com` completely stable in the meantime.
