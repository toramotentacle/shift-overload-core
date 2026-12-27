(function (root, factory) {
  const mod = factory()
  if (typeof module === 'object' && module.exports) module.exports = mod
  if (typeof window !== 'undefined') window.OverloadAudio = mod
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  const BASE_AMBIENT = 0.28
  const DUCK_AMBIENT = 0.07
  let ctx = null
  let muted = false
  let unlocked = false
  let ambientEl = null
  let voiceEl = null
  let busyUntil = 0
  let playSeq = 0

  function ensureEls() {
    if (typeof Audio === 'undefined') return
    if (!ambientEl) {
      ambientEl = new Audio()
      ambientEl.loop = true
      ambientEl.volume = BASE_AMBIENT
    }
    if (!voiceEl) {
      voiceEl = new Audio()
      voiceEl.volume = 0.96
    }
  }

  function activeVoice() {
    return !!(voiceEl && !voiceEl.paused && !voiceEl.ended)
  }

  function duck() {
    if (ambientEl) ambientEl.volume = DUCK_AMBIENT
  }

  function unduck() {
    if (ambientEl && !activeVoice()) ambientEl.volume = BASE_AMBIENT
  }

  function unlock() {
    if (muted || typeof window === 'undefined') return
    try {
      ensureEls()
      const AC = window.AudioContext || window.webkitAudioContext
      if (!ctx && AC) ctx = new AC()
      ctx?.resume?.().catch?.(() => {})
      if (!unlocked && ctx?.createBuffer) {
        const b = ctx.createBuffer(1, 1, 22050)
        const src = ctx.createBufferSource()
        src.buffer = b
        src.connect(ctx.destination)
        src.start(0)
      }
      unlocked = true
    } catch {}
  }

  function startAmbience(url) {
    if (muted || !url || typeof Audio === 'undefined') return
    unlock()
    ensureEls()
    if (ambientEl.getAttribute('src') !== url) ambientEl.src = url
    ambientEl.volume = activeVoice() ? DUCK_AMBIENT : BASE_AMBIENT
    Promise.resolve(ambientEl.play()).catch(() => {})
  }

  function stopAmbience() {
    try { ambientEl?.pause() } catch {}
  }

  function stopVoice() {
    playSeq++
    try {
      voiceEl?.pause()
      if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
    } catch {}
    busyUntil = 0
    unduck()
  }

  function speak(file, fallbackText = '', priority = false) {
    if (muted || typeof window === 'undefined') return
    if (!priority && performance.now() < busyUntil) return
    unlock()
    ensureEls()
    stopVoice()
    const tok = ++playSeq
    busyUntil = performance.now() + (priority ? 1800 : 3200)

    function fallback() {
      if (tok !== playSeq || muted || !fallbackText || !window.speechSynthesis) {
        if (tok === playSeq) unduck()
        return
      }
      try {
        const u = new SpeechSynthesisUtterance(fallbackText)
        u.lang = 'en-US'
        u.rate = 1.02
        u.volume = 0.85
        u.onend = () => { if (tok === playSeq) { busyUntil = 0; unduck() } }
        duck()
        window.speechSynthesis.speak(u)
      } catch { if (tok === playSeq) unduck() }
    }

    // Never fall back to robotic OS speechSynthesis when a real ElevenLabs MP3 file is provided.
    if (file && voiceEl) {
      voiceEl.src = file
      voiceEl.muted = false
      voiceEl.volume = 1
      voiceEl.onended = () => {
        if (tok !== playSeq) return
        busyUntil = 0
        unduck()
      }
      voiceEl.onerror = () => {
        if (tok !== playSeq) return
        busyUntil = 0
        unduck()
      }
      try { voiceEl.load() } catch {}
      duck()
      Promise.resolve(voiceEl.play()).catch(err => {
        if (tok !== playSeq) return
        if (err && err.name === 'AbortError') return
        busyUntil = 0
        unduck()
      })
    } else {
      fallback()
    }
  }

  function tone(freq, dur = 0.12, vol = 0.032, lag = 0, type = 'sine') {
    if (muted || !ctx) return
    try {
      const t = ctx.currentTime + lag
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.00001, t)
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.00001, t + dur)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + dur)
    } catch {}
  }

  function play(kind) {
    if (muted) return
    unlock()
    if (kind === 'pick') tone(520, 0.06, 0.022, 0, 'triangle')
    else if (kind === 'probe') tone(680, 0.07, 0.02, 0, 'sine')
    else if (kind === 'arrival') { tone(440, 0.09, 0.026, 0, 'triangle'); tone(660, 0.12, 0.026, 0.08, 'triangle') }
    else if (kind === 'ok') { tone(587, 0.08, 0.025, 0); tone(880, 0.12, 0.025, 0.07) }
    else if (kind === 'clear') { tone(523, 0.08, 0.025, 0); tone(659, 0.08, 0.025, 0.06); tone(1046, 0.14, 0.025, 0.12) }
    else if (kind === 'miss') { tone(180, 0.2, 0.042, 0, 'sawtooth'); tone(140, 0.22, 0.036, 0.09, 'sawtooth') }
    else if (kind === 'unsafe') { tone(150, 0.32, 0.05, 0, 'square'); tone(110, 0.34, 0.05, 0.12, 'square') }
    else if (kind === 'warning') { tone(523, 0.09, 0.028, 0); tone(440, 0.1, 0.028, 0.11); tone(349, 0.11, 0.028, 0.22) }
    else if (kind === 'crash') { tone(620, 0.1, 0.04, 0, 'sawtooth'); tone(880, 0.1, 0.04, 0.11, 'sawtooth'); tone(620, 0.1, 0.04, 0.22, 'sawtooth') }
    else if (kind === 'curveball') { tone(740, 0.08, 0.034, 0, 'triangle'); tone(554, 0.12, 0.034, 0.09, 'triangle') }
  }

  function hush() {
    stopVoice()
    stopAmbience()
  }

  function toggleMute() {
    muted = !muted
    if (muted) hush()
    return muted
  }

  function isMuted() {
    return muted
  }

  return { unlock, play, speak, startAmbience, stopAmbience, stopVoice, hush, toggleMute, isMuted }
})
