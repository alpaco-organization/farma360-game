import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Bilge, Dana, Koyun, Tavuk } from '../assets/characters'
import { Icon, StarIcon } from '../assets/icons'
import type { IconName } from '../assets/icons'
import { sacrificeStatus } from '../core/rules'
import type { ActionType, Avatar, Mood, Species } from '../core/types'
import { animalName } from '../i18n/names'
import { useActiveGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import type { Screen, Tone } from '../store/uiStore'
import { sfx, speak } from '../systems/feedback'

export const TOOL_ICON: Record<ActionType, IconName> = { feed: 'feed', water: 'water', clean: 'clean', love: 'love' }

export function timeOfDay(d = new Date()): 'morning' | 'noon' | 'evening' {
  const h = d.getHours()
  if (h >= 5 && h < 11) return 'morning'
  if (h >= 11 && h < 17) return 'noon'
  return 'evening'
}

export function Hud() {
  const { t } = useTranslation()
  const g = useActiveGame()
  const time = t(`hud.time.${timeOfDay()}`)
  const [bump, setBump] = useState(false)
  useEffect(() => {
    setBump(true)
    const id = window.setTimeout(() => setBump(false), 450)
    return () => window.clearTimeout(id)
  }, [g.basak])
  return (
    <div className="hud">
      <div className="hud-chip" role="img" aria-label={t('hud.dayAria', { n: g.day, time })}>
        <span className="disc" style={{ background: 'var(--wheat-200)', color: 'var(--wheat-700)' }}>
          <Icon name={timeOfDay() === 'evening' ? 'moon' : 'sun'} size={20} strokeWidth={2.2} />
        </span>
        <span className="day">{t('hud.day', { n: g.day })}</span>
        <span className="time">{time}</span>
      </div>
      <div className="hud-group">
        <div className={`hud-chip ${bump ? 'bump' : ''}`} role="img" aria-label={t('hud.basakAria', { n: g.basak })}>
          <span className="disc" style={{ background: 'var(--wheat-200)', color: 'var(--wheat-700)' }}>
            <Icon name="basak" size={20} />
          </span>
          <span className="val">{g.basak}</span>
        </div>
        <div className="hud-chip" role="img" aria-label={t('hud.starsAria', { n: g.stars })}>
          <span className="disc" style={{ background: '#FCE7A8' }}>
            <StarIcon size={20} />
          </span>
          <span className="val">{g.stars}</span>
        </div>
      </div>
    </div>
  )
}

export function BottomNav({ current }: { current: Screen }) {
  const { t } = useTranslation()
  const go = useUI((s) => s.go)
  const g = useActiveGame()
  const ready = g.animals.some((a) => sacrificeStatus(a).ready)
  const items: { id: Screen; icon: IconName; label: string }[] = [
    { id: 'farm', icon: 'navFarm', label: t('nav.farm') },
    { id: 'quests', icon: 'navQuests', label: t('nav.quests') },
    { id: 'album', icon: 'navAlbum', label: t('nav.album') },
    { id: 'bayram', icon: 'navEvent', label: t('nav.event') },
  ]
  return (
    <nav className="nav" aria-label={t('nav.label')}>
      {items.map((it) => (
        <button
          key={it.id}
          className="nav-item"
          aria-current={current === it.id ? 'page' : undefined}
          aria-label={it.id === 'bayram' && ready ? t('nav.eventReady') : undefined}
          onClick={() => {
            if (current === it.id) return
            sfx.tap()
            go(it.id)
          }}
        >
          <span className="pill">
            <Icon name={it.icon} size={24} />
          </span>
          {it.label}
          {it.id === 'bayram' && ready && <span className="dot" aria-hidden="true" />}
        </button>
      ))}
    </nav>
  )
}

/** Bayram etkinliğinin beş adımını başlatır (Bayram Yeri'ndeki düğme). */
export function useStartEvent() {
  const g = useActiveGame()
  const { go, startEvent } = useUI.getState()
  return () => {
    startEvent(g.shareSize)
    go('event')
  }
}

export function ListenButton({ text, className = 'icon-btn info', label }: { text: string; className?: string; label?: string }) {
  const { t } = useTranslation()
  const showToast = useUI((s) => s.showToast)
  return (
    <button
      className={className}
      aria-label={label ?? t('common.listen')}
      onClick={(e) => {
        e.stopPropagation()
        if (!speak(text)) showToast('common.noVoice')
      }}
    >
      <Icon name="listen" size={22} />
    </button>
  )
}

/** Hayvanın yüzünü yuvarlak çerçevede gösterir (durum kartı, listeler). */
export function AnimalFace({ species, size = 56, mood = 'neutral', dirty = false, bg }: { species: Species; size?: number; mood?: Mood; dirty?: boolean; bg?: string }) {
  const k = size / 64
  const top = species === 'tavuk' ? -6 : species === 'dana' ? -16 : -18
  const Char = species === 'koyun' ? Koyun : species === 'dana' ? Dana : Tavuk
  return (
    <span aria-hidden="true" style={{ position: 'relative', width: size, height: size, borderRadius: size / 2, overflow: 'hidden', display: 'block', flex: 'none', background: bg ?? (species === 'tavuk' ? '#FCEFD2' : '#E4F2D6') }}>
      <Char size={110 * k} mood={mood} dirty={dirty} style={{ position: 'absolute', left: -23 * k, top: top * k }} />
    </span>
  )
}

const COUNT_R = 22
const COUNT_C = 2 * Math.PI * COUNT_R

/** Geri sayım: boşalan halka ve ortasında kalan saniye. */
export function Countdown({ seconds, totalMs, elapsedMs, size = 52, animKey }: { seconds: number; totalMs: number; elapsedMs: number; size?: number; animKey: string }) {
  const { t } = useTranslation()
  // Halka CSS ile akar; başlangıç noktası yalnızca ilk çizimde hesaplanır (bileşen her işlemde yeniden kurulur).
  const [startAt] = useState(() => Math.max(0, elapsedMs))
  return (
    <span className="countdown" role="img" aria-label={t('status.secondsAria', { n: seconds })} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r={COUNT_R} fill="#FFFFFF" stroke="#EADFC8" strokeWidth="5" />
        <circle
          key={animKey}
          className="count-arc"
          cx="26"
          cy="26"
          r={COUNT_R}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={COUNT_C}
          transform="rotate(-90 26 26)"
          style={{ ['--count-c' as string]: `${COUNT_C}`, ['--count-ms' as string]: `${Math.max(1, totalMs)}ms`, animationDuration: `${Math.max(1, totalMs)}ms`, animationDelay: `-${startAt}ms` }}
        />
      </svg>
      <b aria-hidden="true">{seconds}</b>
    </span>
  )
}

export type StatusView =
  | { kind: 'action'; species: Species; action: ActionType; text: string; seconds: number; totalMs: number; elapsedMs: number; more: number; animKey: string }
  | { kind: 'text'; text: string; tone: Tone; label: string; tasksDone?: number; onGo?: () => void; animKey: string }

/**
 * Çiftliğin üstündeki tek durum kartı. Sırayla şunları gösterir:
 * süren işlem ve geri sayım ("Koyun yemleniyor · 3"), işlemin sonucu ya da uyarı, sıradaki görev.
 */
export function StatusCard({ view }: { view: StatusView }) {
  const { t } = useTranslation()
  if (view.kind === 'action') {
    return (
      <div className={`status-card action tone-${view.action}`}>
        <span className="status-avatar">
          <AnimalFace species={view.species} size={56} mood="happy" />
        </span>
        <div className="status-body" role="status" aria-live="polite">
          <span className="status-label">
            <Icon name={TOOL_ICON[view.action]} size={17} strokeWidth={2.4} />
            {t('status.now')}
            {view.more > 0 && <span className="status-more">{t('status.more', { n: view.more })}</span>}
          </span>
          <p className="status-title">{view.text}</p>
        </div>
        <Countdown key={view.animKey} seconds={view.seconds} totalMs={view.totalMs} elapsedMs={view.elapsedMs} animKey={view.animKey} />
      </div>
    )
  }
  const done = view.tasksDone
  return (
    <div className={`status-card text ${view.tone}`}>
      <span className="status-avatar bilge" aria-hidden="true">
        <Bilge size={131} pose="stand" mood={view.tone === 'success' ? 'happy' : 'neutral'} style={{ position: 'absolute', left: -32, top: -12 }} />
      </span>
      <div key={view.animKey} className="status-body enter" role="status" aria-live="polite">
        <span className="status-label">
          {view.label}
          {done !== undefined && (
            <span className="task-dots" role="img" aria-label={t('status.tasksAria', { done })}>
              {[0, 1, 2].map((i) => (
                <i key={i} className={i < done ? 'on' : ''} />
              ))}
            </span>
          )}
        </span>
        <p className="status-text" style={{ fontSize: view.text.length > 50 ? 15.5 : 17 }}>
          {view.text}
        </p>
      </div>
      {view.onGo && (
        <button className="icon-btn go" aria-label={t('status.goEvent')} onClick={view.onGo}>
          <Icon name="chevronRight" size={22} strokeWidth={2.6} className="flip-rtl" />
        </button>
      )}
      <ListenButton text={view.text} />
    </div>
  )
}

/**
 * Çiftlik dışındaki sahnelerde (Görevler, Albüm, Bayram Yeri) süren bakım işlemini gösteren küçük şerit:
 * oyuncu sahne değiştirse de o an ne yapıldığını ve kalan süreyi görür.
 */
export function ActivityPill({ timeScale = 1 }: { timeScale?: number }) {
  const { t } = useTranslation()
  const g = useActiveGame()
  const [now, setNow] = useState(() => Date.now())
  const busy = g.animals.filter((a) => a.pendingAction && a.busyUntil > now).sort((x, y) => x.busyUntil - y.busyUntil)
  const active = busy.length > 0
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [active])
  const a = busy[0]
  if (!a?.pendingAction) return null
  const action = a.pendingAction
  const seconds = Math.max(1, Math.ceil(((a.busyUntil - now) * timeScale) / 1000))
  return (
    <div className={`activity-pill tone-${action}`} role="status">
      <AnimalFace species={a.species} size={34} mood="happy" />
      <span className="txt">{t(`doing.${action}`, { name: animalName(a) })}</span>
      <Countdown key={`${a.id}-${a.busyUntil}`} seconds={seconds} totalMs={a.busyUntil - a.actionStart} elapsedMs={now - a.actionStart} size={34} animKey={`${a.busyUntil}`} />
    </div>
  )
}

const RING_C = 176
export function NeedRing({ value, color, icon, iconColor, warn, label }: { value: number; color: string; icon: IconName; iconColor: string; warn?: boolean; label: string }) {
  const dash = Math.max(4, Math.round((Math.max(0, Math.min(100, value)) / 100) * RING_C))
  return (
    <span className="need-ring" role="img" aria-label={label} style={{ color: iconColor }}>
      <svg className="ring" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill={warn ? '#FCEFD2' : 'none'} stroke="#EADFC8" strokeWidth="7" />
        <circle cx="32" cy="32" r="28" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${dash} ${RING_C}`} transform="rotate(-90 32 32)" style={{ transition: 'stroke-dasharray 600ms var(--ease-out)' }} />
      </svg>
      <Icon name={icon} size={26} className="ico" />
      {warn && (
        <span className="warn" aria-hidden="true">
          !
        </span>
      )}
    </span>
  )
}

export function Stepper({ step, night = false }: { step: number; night?: boolean }) {
  const { t } = useTranslation()
  return (
    <div className={`stepper ${night ? 'night' : ''}`} role="img" aria-label={t('event.step', { n: step })}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`seg ${i < step ? 'done' : i === step ? 'now' : ''}`} />
      ))}
      <span className="num">{step} / 5</span>
    </div>
  )
}

export function EventHeader({ step, listenText, night = false }: { step: number; listenText: string; night?: boolean }) {
  const { t } = useTranslation()
  const go = useUI((s) => s.go)
  return (
    <div className="event-header">
      <button className={`icon-btn ${night ? 'night' : ''}`} aria-label={t('event.exit')} onClick={() => go('bayram')}>
        <Icon name="close" size={22} strokeWidth={2.4} />
      </button>
      <Stepper step={step} night={night} />
      <ListenButton text={listenText} className={`icon-btn ${night ? 'night' : ''}`} />
    </div>
  )
}

/** Karakterin yüzünü yuvarlak çerçevede gösterir (profil ve küçük avatarlar). */
export function AvatarFace({ avatar, size = 64, bg }: { avatar: Avatar; size?: number; bg?: string }) {
  const k = size / 64
  const map: Record<Avatar, { el: ReactNode; bg: string }> = {
    kuzu: { el: <Koyun size={110 * k} mood="happy" style={{ position: 'absolute', left: -23 * k, top: -18 * k }} />, bg: '#DFF3FC' },
    civciv: { el: <Tavuk size={110 * k} mood="neutral" style={{ position: 'absolute', left: -23 * k, top: -6 * k }} />, bg: '#FCEFD2' },
    buzagi: { el: <Dana size={110 * k} mood="neutral" style={{ position: 'absolute', left: -23 * k, top: -16 * k }} />, bg: '#E4F2D6' },
    leylek: { el: <Bilge size={120 * k} mood="happy" style={{ position: 'absolute', left: -30 * k, top: -14 * k }} />, bg: '#DFF3FC' },
  }
  const m = map[avatar]
  return (
    <span aria-hidden="true" style={{ position: 'relative', width: size, height: size, borderRadius: size / 2, overflow: 'hidden', display: 'block', background: bg ?? m.bg }}>
      {m.el}
    </span>
  )
}

export function Toast() {
  const { t } = useTranslation()
  const toast = useUI((s) => s.toast)
  const hide = useUI((s) => s.hideToast)
  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(hide, 3800)
    return () => window.clearTimeout(id)
  }, [toast, hide])
  if (!toast) return null
  return (
    <div className="toast" role="status" aria-live="polite">
      <StarIcon size={28} />
      <p>{t(toast.key, toast.params ?? {})}</p>
      <button className="icon-btn flat" aria-label={t('common.close')} onClick={hide} style={{ width: 40, height: 40 }}>
        <Icon name="close" size={18} />
      </button>
    </div>
  )
}
