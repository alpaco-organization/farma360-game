import { SPEECH_LANG } from '../i18n'
import { useGame } from '../store/gameStore'

/* Ses: gerçek ses dosyaları gelene kadar Web Audio ile sentetik, yumuşak efektler. */
let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (!useGame.getState().settings.sound) return null
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  const c = audio()
  if (!c) return
  const t0 = c.currentTime + start
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

export const sfx = {
  tap: () => tone(660, 0, 0.09, 'triangle', 0.08),
  select: () => {
    tone(520, 0, 0.08, 'triangle', 0.08)
    tone(780, 0.06, 0.1, 'triangle', 0.07)
  },
  start: () => tone(440, 0, 0.18, 'sine', 0.08),
  success: () => {
    tone(660, 0, 0.14)
    tone(880, 0.1, 0.18)
  },
  reward: () => {
    tone(523, 0, 0.12)
    tone(659, 0.09, 0.12)
    tone(784, 0.18, 0.12)
    tone(1047, 0.27, 0.22)
  },
  soft: () => {
    tone(330, 0, 0.16, 'sine', 0.07)
    tone(294, 0.12, 0.2, 'sine', 0.06)
  },
}

export function haptic(ms = 18) {
  try {
    if (useGame.getState().settings.sound && 'vibrate' in navigator) navigator.vibrate(ms)
  } catch {
    /* desteklenmiyor */
  }
}

/** Sesli okuma: cihazda dil sesi varsa okur; yoksa false döner. */
export function speak(text: string): boolean {
  const { settings } = useGame.getState()
  if (!settings.voice) return false
  try {
    const synth = window.speechSynthesis
    if (!synth) return false
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = SPEECH_LANG[settings.lang]
    u.rate = 0.92
    u.pitch = 1.05
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(settings.lang))
    if (voice) u.voice = voice
    synth.speak(u)
    return true
  } catch {
    return false
  }
}

/**
 * Hata ayıklama kipi: adrese ?debug=1 ya da #debug eklenince açılır.
 * İşlemler 10 kat hızlı akar ve inceleme bekleyen metinlerin yer tutucuları görünür.
 */
export const DEBUG = (() => {
  try {
    return new URLSearchParams(window.location.search).get('debug') === '1' || window.location.hash === '#debug'
  } catch {
    return false
  }
})()

export const TIME_SCALE = DEBUG ? 10 : 1

export function prefersReducedMotion(): boolean {
  const pref = useGame.getState().settings.reduceMotion
  if (pref === 'on') return true
  if (pref === 'off') return false
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}
