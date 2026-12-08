import { useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Bilge } from '../../assets/characters'
import { Icon } from '../../assets/icons'
import { BasketArt, Parcel, PersonFamily, PersonNeedy, PersonNeighbor } from '../../assets/scenes'
import { BASKETS, capacity, countIn, dropInto, isDone, parcelIds, resetShare, selectParcel } from '../../core/share'
import type { Basket } from '../../core/types'
import { useGame } from '../../store/gameStore'
import { useUI } from '../../store/uiStore'
import { haptic, sfx } from '../../systems/feedback'
import { EventHeader } from '../../ui/parts'

const PEOPLE: Record<Basket, () => ReactElement> = {
  fakir: () => <PersonNeedy width={86} height={69} />,
  komsu: () => <PersonNeighbor width={86} height={69} />,
  aile: () => <PersonFamily width={86} height={69} />,
}
const LABEL: Record<Basket, string> = { fakir: 'event.poor', komsu: 'event.neighbor', aile: 'event.family' }

export function ShareStep() {
  const { t } = useTranslation()
  const ev = useUI((s) => s.event)
  const patch = useUI((s) => s.patchEvent)
  const s = ev.share
  const cap = capacity(s.size)
  const done = isDone(s)
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; over: Basket | null } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  const update = (next: typeof s) => {
    if (next.message === 'pickFirst' || next.message === 'basketFull') {
      sfx.soft()
    } else if (next.message === 'done') {
      sfx.reward()
      haptic(40)
    } else if (next.message === 'next') sfx.success()
    patch({ share: next })
  }

  const toStage = (cx: number, cy: number) => {
    const r = rootRef.current?.getBoundingClientRect()
    if (!r) return { x: 0, y: 0 }
    const k = r.width / 390
    return { x: (cx - r.left) / k, y: (cy - r.top) / k }
  }
  const basketAt = (cx: number, cy: number) => (document.elementFromPoint(cx, cy) as HTMLElement | null)?.closest<HTMLElement>('[data-basket]')?.dataset.basket as Basket | undefined

  const onParcelDown = (e: RPointerEvent<HTMLButtonElement>, id: string) => {
    const sx = e.clientX
    const sy = e.clientY
    let dragging = false
    const move = (ev2: PointerEvent) => {
      if (!dragging && Math.hypot(ev2.clientX - sx, ev2.clientY - sy) > 10) {
        dragging = true
        patch({ share: selectParcel(useUI.getState().event.share, id) })
      }
      if (dragging) {
        const p = toStage(ev2.clientX, ev2.clientY)
        setDrag({ id, x: p.x, y: p.y, over: basketAt(ev2.clientX, ev2.clientY) ?? null })
      }
    }
    const up = (ev2: PointerEvent) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (dragging) {
        const b = basketAt(ev2.clientX, ev2.clientY)
        setDrag(null)
        if (b) update(dropInto(useUI.getState().event.share, b))
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  const finish = () => {
    const outcome = useGame.getState().finishEvent(s.mistakes, ev.calm.pet && ev.calm.water && ev.calm.shade)
    sfx.reward()
    const ui = useUI.getState()
    ui.setOutcome(outcome)
    ui.go('results')
  }

  const ids = parcelIds(s.size)
  const msg = t(`event.share.${s.message}`)

  return (
    <div ref={rootRef} className="screen" style={{ background: 'var(--cream-50)' }}>
      <svg width="390" height="80" viewBox="0 0 390 80" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect width="390" height="80" fill="#FDEBCB" />
        <path d="M0 10Q195 66 390 10" fill="none" stroke="#8A5E0E" strokeWidth="2.5" />
        <path d="M8 13L32 21L18 40Z" fill="#E9B949" />
        <path d="M44 24L70 30L55 50Z" fill="#4E9F3D" />
        <path d="M84 32L112 36L96 57Z" fill="#D9774B" />
        <path d="M126 36L154 38L139 60Z" fill="#1F6FA8" />
        <path d="M168 38L196 38L182 61Z" fill="#E9B949" />
        <path d="M210 38L238 37L223 60Z" fill="#4E9F3D" />
        <path d="M252 36L280 33L264 56Z" fill="#D9774B" />
        <path d="M294 31L320 26L306 49Z" fill="#1F6FA8" />
        <path d="M334 24L360 17L346 39Z" fill="#E9B949" />
      </svg>
      <EventHeader step={5} listenText={`${t('event.step5Title')}. ${t('event.step5Body')} ${msg}`} />

      <div className="scroll" style={{ position: 'absolute', left: 0, right: 0, top: 80, bottom: 140, padding: '6px 24px 8px' }}>
        <h1 className="display" style={{ fontWeight: 800, fontSize: 27, lineHeight: '32px' }}>
          {t('event.step5Title')}
        </h1>
        <p className="t-body" style={{ marginTop: 2, fontSize: 17 }}>
          {t('event.step5Body')}
        </p>

        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span aria-hidden="true" style={{ position: 'relative', width: 52, height: 52, borderRadius: 26, background: 'var(--sky-100)', overflow: 'hidden', display: 'block', flex: 'none' }}>
            <Bilge size={130} mood={done ? 'happy' : 'neutral'} style={{ position: 'absolute', left: -36, top: -14 }} />
          </span>
          <p key={s.message + s.mistakes} role="status" aria-live="polite" style={{ flex: 1, padding: '10px 14px', borderRadius: 18, background: s.message === 'basketFull' || s.message === 'pickFirst' ? '#FFF4DA' : '#FFFFFF', boxShadow: '0 4px 12px rgba(60, 40, 10, 0.1)', fontSize: 16, fontWeight: 700, lineHeight: 1.3, animation: 'pop-in 220ms var(--ease-spring-hint)' }}>
            {msg}
          </p>
        </div>

        <div role="group" aria-label={t('event.table')} style={{ marginTop: 18, minHeight: 52, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: '10px 6px' }}>
          {ids.map((id, i) => {
            if (s.placed[id]) return null
            const sel = s.selected === id
            return (
              <button
                key={id}
                aria-label={sel ? t('event.parcelSelected', { n: i + 1 }) : t('event.parcel', { n: i + 1 })}
                aria-pressed={sel}
                onPointerDown={(e) => onParcelDown(e, id)}
                onClick={() => {
                  sfx.tap()
                  patch({ share: selectParcel(s, id) })
                }}
                style={{ width: 50, height: 48, borderRadius: 14, border: 0, background: '#FFFBEF', boxShadow: sel ? '0 0 0 4px var(--wheat-500), 0 10px 14px rgba(60, 40, 10, 0.25)' : '0 4px 0 var(--parchment-400)', transform: sel ? 'translateY(-10px)' : 'none', transition: 'transform 180ms var(--ease-spring-hint), box-shadow 180ms', display: 'flex', alignItems: 'center', justifyContent: 'center', touchAction: 'none', opacity: drag?.id === id ? 0.4 : 1 }}
              >
                <Parcel width={38} height={34} />
              </button>
            )
          })}
        </div>
        <svg width="342" height="40" viewBox="0 0 342 40" aria-hidden="true" style={{ display: 'block', marginTop: 2 }}>
          <rect x="0" y="0" width="342" height="16" rx="8" fill="#C98B4A" />
          <rect x="0" y="12" width="342" height="8" rx="4" fill="#A86B3C" />
          <rect x="26" y="18" width="12" height="22" rx="4" fill="#A86B3C" />
          <rect x="304" y="18" width="12" height="22" rx="4" fill="#A86B3C" />
        </svg>

        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
          {BASKETS.map((b) => {
            const n = countIn(s, b)
            const full = n >= cap
            const highlight = (s.selected && !full) || drag?.over === b
            const label = t(LABEL[b])
            const Person = PEOPLE[b]
            return (
              <button
                key={b}
                data-basket={b}
                aria-label={t('event.basketAria', { basket: label, count: n })}
                onClick={() => update(dropInto(s, b))}
                style={{ minHeight: 236, padding: '10px 6px', borderRadius: 22, border: highlight ? '3px dashed var(--wheat-500)' : '2px solid var(--parchment-200)', background: drag?.over === b ? '#FFFBEF' : '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--ink-900)', transition: 'border-color 160ms, background 160ms' }}
              >
                <Person />
                <span style={{ position: 'relative', display: 'block' }}>
                  <BasketArt width={86} height={46} />
                  {n > 0 && (
                    <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: -12, transform: 'translateX(-50%)', display: 'flex', gap: 2 }}>
                      {Array.from({ length: Math.min(n, 4) }).map((_, i) => (
                        <Parcel key={i} width={22} height={20} />
                      ))}
                    </span>
                  )}
                </span>
                <span className="display" style={{ fontWeight: 700, fontSize: 18, lineHeight: '22px' }}>
                  {label}
                </span>
                <span style={{ width: 80, height: 10, borderRadius: 5, background: 'var(--parchment-300)', overflow: 'hidden', display: 'block' }}>
                  <span style={{ display: 'block', height: 10, width: `${(n / cap) * 100}%`, borderRadius: 5, background: 'var(--grass-500)', transition: 'width 300ms var(--ease-out)' }} />
                </span>
                <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink-600)' }}>
                  {n} / {cap}
                </span>
              </button>
            )
          })}
        </div>

        <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => patch({ share: resetShare(s) })}>
            <Icon name="reset" size={20} strokeWidth={2.2} />
            {t('event.share.reset')}
          </button>
          <p style={{ fontSize: 15, lineHeight: 1.3, color: 'var(--ink-600)', textAlign: 'end', maxWidth: 180 }}>{t('event.share.dragHint')}</p>
        </div>
      </div>

      <button className="btn btn-primary" disabled={!done} style={{ position: 'absolute', left: 24, right: 24, bottom: 76 }} onClick={finish}>
        {t('event.finish')}
      </button>

      {drag && (
        <div aria-hidden="true" style={{ position: 'absolute', left: drag.x - 27, top: drag.y - 25, width: 54, height: 50, borderRadius: 14, background: '#FFFBEF', boxShadow: '0 0 0 4px var(--wheat-500), 0 12px 20px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 40 }}>
          <Parcel width={38} height={34} />
        </div>
      )}
    </div>
  )
}
