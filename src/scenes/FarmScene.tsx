import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as RPointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Dana, Koyun, Tavuk } from '../assets/characters'
import { HeartIcon, Icon } from '../assets/icons'
import { FarmBackground, FeederArt, TroughArt, TubArt } from '../assets/scenes'
import { BARN_DOOR, FOOT_RATIO, HEAD_TOP, STATIONS, STATION_ORDER, boxOffset, homeOf, phaseOf, placeOf, stationX } from '../core/farm'
import { pickHint } from '../core/hints'
import { MAX_ANIMALS, WALK_MS, isDirty, moodOf, nextNeed, sacrificeStatus, tasksDone } from '../core/rules'
import type { ActionType, Animal, CareAction, Species } from '../core/types'
import { animalName } from '../i18n/names'
import { useActiveGame, useGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import type { Fx } from '../store/uiStore'
import { TIME_SCALE, sfx } from '../systems/feedback'
import { Countdown, Hud, StatusCard, TOOL_ICON } from '../ui/parts'
import type { StatusView } from '../ui/parts'
import { DESIGN_H } from '../ui/Stage'
import { AdoptSheet } from './AdoptSheet'
import { AnimalSheet } from './AnimalSheet'

const TOOLS: ActionType[] = ['feed', 'water', 'clean', 'love']
const WALK = WALK_MS / TIME_SCALE
/** Yeni hayvanın ahırdan yerine yürüyüşü. */
const JOIN_MS = 1100
const STATION_ART: Record<CareAction, typeof FeederArt> = { feed: FeederArt, water: TroughArt, clean: TubArt }
const FX_COLOR: Record<ActionType, string> = { feed: '#C99A2E', water: '#2F86C4', clean: '#4E9F3D', love: '#D9677B' }
const BURST = [
  [-46, -40, -20],
  [40, -46, 25],
  [-60, -6, -35],
  [58, -10, 30],
  [-24, -66, 10],
  [22, -70, -15],
  [-40, 20, 40],
  [44, 18, -30],
]

export function useApplyTool() {
  return (animal: Animal, action: ActionType) => {
    const r = useGame.getState().apply(animal.id, action, Date.now(), TIME_SCALE)
    const ui = useUI.getState()
    if (r.ok) {
      sfx.start()
      // Durum kartı artık süren işlemi gösterir; hayvanın yürüyüşü görünsün diye açık kart kapanır.
      ui.clearFeedback()
      ui.openSheet(null)
      if (ui.focus?.animalId === animal.id) ui.setFocus(null)
    } else {
      sfx.soft()
      ui.shake(animal.id)
      ui.say(`care.${r.reason}`, { name: animalName(animal) }, 'soft', 6000)
    }
    return r.ok
  }
}

/** Hareket varken sık, yokken saniyede bir yenilenen saat (geri sayım ve yürüyüş aşamaları için). */
function useNow(fast: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), fast ? 200 : 1000)
    return () => window.clearInterval(id)
  }, [fast])
  return now
}

export function FarmScene() {
  const { t, i18n } = useTranslation()
  // Sağdan sola dillerde araç rafı ters dizilir; bakım noktaları da aynı sıraya geçer.
  const mirror = i18n.dir() === 'rtl'
  const g = useActiveGame()
  const tool = useUI((s) => s.tool)
  const feedback = useUI((s) => s.feedback)
  const sheetId = useUI((s) => s.sheetId)
  const adoptOpen = useUI((s) => s.adoptOpen)
  const shakeId = useUI((s) => s.shakeId)
  const fx = useUI((s) => s.fx)
  const focus = useUI((s) => s.focus)
  const breakShown = useUI((s) => s.breakShown)
  const sessionStart = useUI((s) => s.sessionStart)
  const { setTool, openSheet, openAdopt, go } = useUI.getState()
  const applyTool = useApplyTool()
  const moving = g.animals.some((a) => a.busyUntil + WALK + 400 > Date.now() || a.joinedAt + JOIN_MS + 600 > Date.now())
  const now = useNow(moving)
  const hint = pickHint(g, now, animalName)
  const [drag, setDrag] = useState<{ tool: ActionType; x: number; y: number; over: string | null } | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  // Çiftliğe girerken önerilen araç seçili gelir.
  useEffect(() => {
    const ui = useUI.getState()
    const suggested = ui.focus?.tool ?? hint.tool
    if (suggested) ui.setTool(suggested)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 25 dakikada bir nazik mola önerisi
  useEffect(() => {
    if (breakShown) return
    const left = sessionStart + 25 * 60 * 1000 - Date.now()
    const id = window.setTimeout(() => {
      useUI.getState().say('guide.break', undefined, 'soft', 12000)
      useUI.getState().markBreak()
    }, Math.max(1000, left))
    return () => window.clearTimeout(id)
  }, [breakShown, sessionStart])

  /* ── Durum kartı: uyarı ya da sonuç → süren işlem → sıradaki görev ── */
  const busy = g.animals.filter((a) => a.pendingAction && a.busyUntil > now).sort((x, y) => y.actionStart - x.actionStart)
  const fb = feedback && feedback.until > now ? feedback : null
  // İşlem sürerken gelen mesaj kısa görünür, sonra kart yeniden geri sayıma döner.
  const fbShown = fb && (busy.length === 0 || now - fb.at < 2600) ? fb : null
  const goEvent = () => {
    sfx.tap()
    go('bayram')
  }
  let view: StatusView
  if (fbShown) {
    // Görevler'deki "Göster" de bir görev ipucudur; Bilge'nin diğer sözleri kendi adıyla görünür.
    const isTask = fbShown.key.startsWith('guide.hint.')
    const isGuide = fbShown.key.startsWith('guide.')
    view = {
      kind: 'text',
      text: t(fbShown.key, fbShown.params ?? {}),
      tone: fbShown.tone,
      label: isTask ? t('status.task') : isGuide ? t('status.guide') : fbShown.tone === 'success' ? t('status.done') : fbShown.tone === 'soft' ? t('status.wait') : t('status.guide'),
      tasksDone: isTask ? tasksDone(g.tasks) : undefined,
      onGo: fbShown.key === 'guide.eventReady' ? goEvent : undefined,
      animKey: `${fbShown.key}-${fbShown.at}`,
    }
  } else if (busy[0]?.pendingAction) {
    const a = busy[0]
    const action = a.pendingAction as ActionType
    view = {
      kind: 'action',
      species: a.species,
      action,
      text: t(`doing.${action}`, { name: animalName(a) }),
      seconds: secondsLeft(a, now),
      totalMs: a.busyUntil - a.actionStart,
      elapsedMs: now - a.actionStart,
      more: busy.length - 1,
      animKey: `${a.id}-${a.busyUntil}`,
    }
  } else {
    const text = t(hint.key, hint.params ?? {})
    const ready = hint.key === 'guide.eventReady'
    view = {
      kind: 'text',
      text,
      tone: ready || hint.key === 'guide.allHappy' ? 'success' : 'info',
      label: hint.tool ? t('status.task') : t('status.guide'),
      tasksDone: hint.tool ? tasksDone(g.tasks) : undefined,
      onGo: ready ? goEvent : undefined,
      animKey: text,
    }
  }

  const hintAnimal = focus?.animalId ?? (fbShown ? null : hint.animalId)
  const hintTool = focus?.tool ?? hint.tool

  const toStage = (clientX: number, clientY: number) => {
    const el = stageRef.current
    if (!el) return { x: 0, y: 0 }
    const r = el.getBoundingClientRect()
    const scale = r.width / 390
    return { x: (clientX - r.left) / scale, y: (clientY - r.top) / scale }
  }
  const animalAt = (clientX: number, clientY: number) => {
    const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null
    return el?.closest<HTMLElement>('[data-animal]')?.dataset.animal ?? null
  }

  const onToolPointerDown = (e: RPointerEvent<HTMLButtonElement>, tl: ActionType) => {
    const startX = e.clientX
    const startY = e.clientY
    let dragging = false
    const move = (ev: PointerEvent) => {
      if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 12) {
        dragging = true
        setTool(tl)
      }
      if (dragging) {
        const p = toStage(ev.clientX, ev.clientY)
        setDrag({ tool: tl, x: p.x, y: p.y, over: animalAt(ev.clientX, ev.clientY) })
      }
    }
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (dragging) {
        const id = animalAt(ev.clientX, ev.clientY)
        const a = useGame.getState().profiles.find((p) => p.id === useGame.getState().activeId)?.game.animals.find((x) => x.id === id)
        if (a) applyTool(a, tl)
        setDrag(null)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  const sheetAnimal = g.animals.find((a) => a.id === sheetId) ?? null
  const nextSlot = g.animals.length < MAX_ANIMALS ? homeOf(g.animals.length) : null
  // "Hayvan ekle" düğmesi boş yerin üstünde durur; yazılı hâli genişse ekran kenarına taşmaz.
  const addRef = useRef<HTMLButtonElement>(null)
  const [addW, setAddW] = useState(48)
  useLayoutEffect(() => {
    const w = addRef.current?.offsetWidth
    if (w && w !== addW) setAddW(w)
  })
  const addLeft = nextSlot ? Math.max(10, Math.min(390 - 10 - addW, nextSlot.cx - addW / 2)) : 0

  return (
    <div className="screen" ref={stageRef} style={{ background: '#CFEAF6' }}>
      <FarmBackground sign={t('app.title')} style={{ position: 'absolute', left: 0, bottom: 0 }} />
      <Hud />
      <StatusCard view={view} />

      {/* Sahne: hayvanlar ve bakım noktaları kendi katmanında, derinliğe göre sıralanır. */}
      <div className="field">
        {g.animals.map((a, i) => (
          <FarmAnimal
            key={a.id}
            a={a}
            index={i}
            now={now}
            mirror={mirror}
            hinted={hintAnimal === a.id}
            shake={shakeId === a.id}
            fx={fx.filter((f) => f.animalId === a.id)}
            dropTarget={drag?.over === a.id}
            onTap={() => applyTool(a, tool)}
            onOpen={() => {
              sfx.tap()
              openSheet(a.id)
            }}
          />
        ))}

        {nextSlot && (
          <button
            ref={addRef}
            className={`add-slot ${g.adoptions === 0 ? 'labelled' : ''}`}
            aria-label={t('adopt.open')}
            style={{ left: addLeft, bottom: DESIGN_H - nextSlot.fy + 36, zIndex: Math.round(nextSlot.fy) - 1 }}
            onClick={() => {
              sfx.tap()
              openAdopt(true)
            }}
          >
            <Icon name="plus" size={24} strokeWidth={2.8} />
            {/* Yazı, ilk hayvan eklenene kadar görünür; sonra artı işareti yeter. */}
            {g.adoptions === 0 && <span className="lbl">{t('adopt.open')}</span>}
          </button>
        )}

        {STATION_ORDER.map((k) => {
          const st = STATIONS[k]
          const Art = STATION_ART[k]
          const users = busy.filter((a) => a.pendingAction === k)
          const inUse = users.some((a) => phaseOf(a, now, TIME_SCALE) === 'acting')
          // Noktadaki geri sayım: işi ilk bitecek hayvanınki. Noktalar hep en önde olduğundan hiçbir şeyin arkasında kalmaz.
          const next = users.length ? users.reduce((m, a) => (a.busyUntil < m.busyUntil ? a : m)) : null
          return (
            <div key={k} className={`station ${k} tone-${k} ${inUse ? 'active' : ''} ${tool === k ? 'hot' : ''}`} role="img" aria-label={t(`station.${k}`)} style={{ left: stationX(k, mirror) - 55, bottom: DESIGN_H - st.fy - 16 }}>
              <Art />
              {next ? (
                <span className="st-count">
                  <Countdown key={`${next.id}-${next.busyUntil}`} seconds={secondsLeft(next, now)} totalMs={next.busyUntil - next.actionStart} elapsedMs={now - next.actionStart} size={38} animKey={`${next.busyUntil}`} />
                </span>
              ) : (
                <span className="st-badge" aria-hidden="true">
                  <Icon name={TOOL_ICON[k]} size={16} strokeWidth={2.4} />
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="dock" role="toolbar" aria-label={t('tool.dock')} style={{ bottom: 92 }}>
        {TOOLS.map((tl) => (
          <button
            key={tl}
            className={`tool ${tl} ${hintTool === tl && tool !== tl ? 'suggest' : ''}`}
            aria-pressed={tool === tl}
            aria-label={tool === tl ? t('tool.selected', { tool: t(`tool.${tl}`) }) : t(`tool.${tl}`)}
            onClick={() => {
              sfx.tap()
              setTool(tl)
            }}
            onPointerDown={(e) => onToolPointerDown(e, tl)}
            onKeyDown={(e) => {
              const i = TOOLS.indexOf(tl)
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault()
                const dir = (e.key === 'ArrowRight' ? 1 : -1) * (document.documentElement.dir === 'rtl' ? -1 : 1)
                const next = TOOLS[(i + dir + TOOLS.length) % TOOLS.length]
                setTool(next)
                const el = (e.currentTarget.parentElement?.children[TOOLS.indexOf(next)] as HTMLElement) ?? null
                el?.focus()
              }
            }}
            tabIndex={tool === tl ? 0 : -1}
          >
            <Icon name={TOOL_ICON[tl]} size={30} />
            <span className="lbl">{t(`tool.${tl}`)}</span>
          </button>
        ))}
      </div>

      {drag && (
        <div aria-hidden="true" style={{ position: 'absolute', left: drag.x - 30, top: drag.y - 30, width: 60, height: 60, borderRadius: 20, background: 'var(--wheat-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 20px rgba(0,0,0,0.25)', pointerEvents: 'none', zIndex: 40 }}>
          <Icon name={TOOL_ICON[drag.tool]} size={30} />
        </div>
      )}

      {sheetAnimal && <AnimalSheet a={sheetAnimal} onClose={() => openSheet(null)} />}
      {adoptOpen && <AdoptSheet onClose={() => openAdopt(false)} />}
    </div>
  )
}

/** Kalan süre, saniye olarak (hata ayıklama kipinde de 4, 3, 2, 1 diye sayar). */
function secondsLeft(a: Animal, now: number): number {
  return Math.max(1, Math.ceil(((a.busyUntil - now) * TIME_SCALE) / 1000))
}

const CHARS: Record<Species, typeof Koyun> = { koyun: Koyun, dana: Dana, tavuk: Tavuk }

interface FarmAnimalProps {
  a: Animal
  index: number
  now: number
  mirror: boolean
  hinted: boolean
  shake: boolean
  fx: Fx[]
  dropTarget: boolean
  onTap: () => void
  onOpen: () => void
}

function FarmAnimal({ a, index, now, mirror, hinted, shake, fx, dropTarget, onTap, onOpen }: FarmAnimalProps) {
  const { t } = useTranslation()
  const { place, phase, z } = placeOf(a, index, now, TIME_SCALE, mirror)
  // Yeni katılan hayvan ahır kapısında belirir, sonra yerine yürür.
  const fresh = a.joinedAt > 0 && now - a.joinedAt < JOIN_MS + 300
  const [out, setOut] = useState(!fresh)
  useEffect(() => {
    if (out) return
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setOut(true))
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [out])

  const target = out ? place : BARN_DOOR
  const { x, y, size } = boxOffset(a.species, target)
  const headTop = HEAD_TOP[a.species] * size
  const inset = size * 0.1

  const mood = moodOf(a, now)
  const status = sacrificeStatus(a)
  const busy = phase === 'going' || phase === 'acting'
  const walking = phase === 'going' || phase === 'returning' || fresh
  const acting = phase === 'acting' ? a.pendingAction : null
  const need = nextNeed(a)
  const name = animalName(a)
  const pressTimer = useRef<number | null>(null)
  const longPressed = useRef(false)

  // Ekran okuyucu için durum: "yemleniyor", "kurbana uygun", "yem bekliyor"…
  const stateText = busy && a.pendingAction ? t(`doing.${a.pendingAction}`, { name: '' }).replace(/\s+/g, ' ').trim() : status.ready ? t('care.ready') : t(`care.wants.${need ?? 'none'}`)
  const Char = CHARS[a.species]
  const blink = (index * 1.7) % 5
  const resting = !busy && a.cooldownUntil > now
  const bubbleKind: string | null = phase !== 'idle' || fresh ? null : status.ready ? 'ready' : resting ? null : need

  const cls = ['farm-animal', walking ? 'walking' : '', acting ? `act-${acting}` : '', fx.length ? 'jump' : '', shake ? 'shake' : '', dropTarget ? 'drop-target' : ''].join(' ')
  const style = {
    width: size,
    height: size,
    zIndex: z,
    transform: `translate3d(${x}px, ${y}px, 0) scale(${target.k})`,
    transitionDuration: `${fresh ? JOIN_MS : WALK}ms`,
    '--inv': String(1 / target.k),
  } as CSSProperties

  return (
    <div className={cls} style={style}>
      <button
        className="animal"
        data-animal={a.id}
        aria-label={t('care.status', { name, state: stateText })}
        style={{ left: inset, right: inset, top: headTop - 4, bottom: 0 }}
        onPointerDown={() => {
          longPressed.current = false
          pressTimer.current = window.setTimeout(() => {
            longPressed.current = true
            onOpen()
          }, 520)
        }}
        onPointerUp={() => pressTimer.current && window.clearTimeout(pressTimer.current)}
        onPointerLeave={() => pressTimer.current && window.clearTimeout(pressTimer.current)}
        onClick={() => {
          if (longPressed.current) return
          onTap()
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Char size={size} mood={acting ? 'happy' : mood} dirty={isDirty(a)} blinkDelay={blink} style={{ position: 'absolute', left: -inset, top: -(headTop - 4) }} />
      </button>

      {acting && <ActFx action={acting} size={size} species={a.species} />}

      {/* Sevgi hayvanın durduğu yerde yapılır: geri sayım başının üstünde. Diğer işlemlerde sayaç bakım noktasındadır. */}
      {acting === 'love' && (
        <span className="over-head" style={{ left: size / 2, top: headTop }} aria-hidden="true">
          <span className="busy-badge tone-love">
            <Countdown key={a.busyUntil} seconds={secondsLeft(a, now)} totalMs={a.busyUntil - a.actionStart} elapsedMs={now - a.actionStart} size={46} animKey={`${a.busyUntil}`} />
          </span>
        </span>
      )}
      {/* İhtiyaç balonu: sıradaki göreve konu olan hayvanda büyük ve parlak, diğerlerinde küçük. */}
      {bubbleKind && (
        <span className="over-head" style={{ left: size / 2, top: headTop }} aria-hidden="true">
          <span className={`need-bubble ${bubbleKind} ${hinted ? 'hint' : 'mini'}`}>
            <Icon name={bubbleKind === 'ready' ? 'navEvent' : TOOL_ICON[bubbleKind as ActionType]} size={hinted ? 26 : 17} strokeWidth={hinted ? 2 : 2.3} />
          </span>
        </span>
      )}

      <button className={`name-tag ${phase !== 'idle' || fresh ? 'away' : ''}`} style={{ top: size * FOOT_RATIO + 4 }} aria-label={t('care.openCard', { name })} tabIndex={phase !== 'idle' ? -1 : 0} onClick={onOpen}>
        {name}
      </button>

      {fx.map((f) => (
        <FxBurst key={f.id} f={f} top={headTop} />
      ))}
    </div>
  )
}

/** İşlem sürerken hayvanın üstünde dönen küçük canlandırma: yem kırıntısı, su damlası, köpük ya da kalp. */
function ActFx({ action, size, species }: { action: ActionType; size: number; species: Species }) {
  const mouth = size * (species === 'tavuk' ? 0.5 : species === 'dana' ? 0.62 : 0.58)
  const n = (i: number) => ({ '--i': String(i) }) as CSSProperties
  if (action === 'feed') {
    return (
      <span className="act-fx" style={{ left: size / 2, top: mouth }} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className="crumb" style={n(i)} />
        ))}
      </span>
    )
  }
  if (action === 'water') {
    return (
      <span className="act-fx" style={{ left: size / 2, top: mouth }} aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className="drop" style={n(i)} />
        ))}
      </span>
    )
  }
  if (action === 'clean') {
    return (
      <span className="act-fx" style={{ left: size / 2, top: size * 0.66 }} aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <i key={i} className="bubble" style={n(i)} />
        ))}
        <i className="sponge" />
      </span>
    )
  }
  return (
    <span className="act-fx fx-love" style={{ left: size / 2, top: (HEAD_TOP[species] + 0.16) * size }} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <i key={i} className="heart" style={n(i)}>
          <HeartIcon size={22} />
        </i>
      ))}
    </span>
  )
}

/** İşlem bitince: araç ikonlarından küçük bir patlama ve kazanılan Başak. */
function FxBurst({ f, top }: { f: Fx; top: number }) {
  const drop = useUI((s) => s.dropFx)
  useEffect(() => {
    const id = window.setTimeout(() => drop(f.id), 1400)
    return () => window.clearTimeout(id)
  }, [f.id, drop])
  return (
    <div className="fx-layer" aria-hidden="true">
      {BURST.map(([dx, dy, rot], i) => (
        <span key={i} className="fx-particle" style={{ color: FX_COLOR[f.action], ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px`, ['--rot' as string]: `${rot}deg`, animationDelay: `${i * 25}ms` }}>
          <Icon name={TOOL_ICON[f.action]} size={18} strokeWidth={2.4} />
        </span>
      ))}
      {f.basak > 0 && (
        <span className="fx-plus" style={{ top: top - 44 }}>
          <Icon name="basak" size={18} />+{f.basak}
        </span>
      )}
    </div>
  )
}
