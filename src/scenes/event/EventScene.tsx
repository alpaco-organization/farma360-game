import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bilge, Dana, Koyun, Tavuk } from '../../assets/characters'
import { Icon } from '../../assets/icons'
import { BayramBackground, NightBackground } from '../../assets/scenes'
import { quizOrder } from '../../core/quiz'
import { SPECIES_ORDER, isDirty, sacrificeStatus } from '../../core/rules'
import type { Animal, Lang } from '../../core/types'
import { animalName } from '../../i18n/names'
import { useActiveGame, useGame } from '../../store/gameStore'
import { useUI } from '../../store/uiStore'
import { DEBUG, TIME_SCALE, haptic, sfx, speak } from '../../systems/feedback'
import { EventHeader } from '../../ui/parts'
import { ShareStep } from './ShareStep'

export function EventScene() {
  const step = useUI((s) => s.event.step)
  if (step === 1) return <IntentStep />
  if (step === 2) return <ChooseStep />
  if (step === 3) return <MercyStep />
  if (step === 4) return <SymbolicStep />
  return <ShareStep />
}

export const charFor = (a: Animal) => (a.species === 'koyun' ? Koyun : a.species === 'dana' ? Dana : Tavuk)

/** Etkinlik adımlarının üstünde Bayram Yeri görünür. */
function BayramTop({ height }: { height: number }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 390, height, overflow: 'hidden' }}>
      <BayramBackground />
    </div>
  )
}

/* ───────── 1 · Niyet ───────── */
const HOLD_MS = 3000

function IntentStep() {
  const { t } = useTranslation()
  const patch = useUI((s) => s.patchEvent)
  const [progress, setProgress] = useState(0)
  const raf = useRef<number | null>(null)
  const startAt = useRef(0)
  const doneRef = useRef(false)

  const stop = () => {
    if (raf.current) cancelAnimationFrame(raf.current)
    raf.current = null
    if (!doneRef.current) setProgress(0)
  }
  const start = () => {
    if (raf.current || doneRef.current) return
    sfx.tap()
    startAt.current = performance.now()
    const loop = () => {
      const p = Math.min(1, (performance.now() - startAt.current) / (HOLD_MS / Math.min(TIME_SCALE, 3)))
      setProgress(p)
      if (p >= 1) {
        doneRef.current = true
        raf.current = null
        haptic(60)
        sfx.reward()
        window.setTimeout(() => patch({ step: 2 }), 350)
        return
      }
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
  }
  useEffect(() => () => stop(), [])

  const body = t('event.intentBody')
  return (
    <div className="screen" style={{ background: 'var(--cream-50)' }}>
      <BayramTop height={360} />
      <div role="img" aria-label={t('guide.name')} style={{ position: 'absolute', left: 30, top: 178 }}>
        <Bilge size={130} />
      </div>
      <EventHeader step={1} listenText={`${t('event.intentTitle')}. ${body} ${t('event.holdHint')}`} />
      <section className="panel" style={{ top: 340, bottom: 0 }}>
        <div className="scroll" style={{ height: '100%', padding: '28px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <h1 className="display" style={{ alignSelf: 'stretch', fontWeight: 800, fontSize: 28, lineHeight: '34px' }}>
            {t('event.intentTitle')}
          </h1>
          <p className="t-body" style={{ alignSelf: 'stretch', fontSize: 18, lineHeight: 1.42 }}>
            {body}
          </p>
          <button
            aria-label={t('event.holdAria')}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              start()
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onKeyDown={(e) => {
              if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                e.preventDefault()
                start()
              }
            }}
            onKeyUp={(e) => {
              if (e.key === ' ' || e.key === 'Enter') stop()
            }}
            onContextMenu={(e) => e.preventDefault()}
            style={{ marginTop: 18, position: 'relative', width: 156, height: 156, border: 0, padding: 0, borderRadius: 78, background: 'none', touchAction: 'none', flex: 'none' }}
          >
            <svg width="156" height="156" viewBox="0 0 156 156" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
              <circle cx="78" cy="78" r="72" fill="none" stroke="#EADFC8" strokeWidth="10" />
              <circle cx="78" cy="78" r="72" fill="none" stroke="#E9B949" strokeWidth="10" strokeLinecap="round" strokeDasharray="453" strokeDashoffset={453 * (1 - progress)} transform="rotate(-90 78 78)" />
            </svg>
            <span style={{ position: 'absolute', left: 18, top: 18, width: 120, height: 120, borderRadius: 60, background: 'var(--grass-700)', boxShadow: progress > 0 ? '0 2px 0 #1F4A20' : '0 6px 0 #1F4A20', transform: progress > 0 ? 'translateY(4px) scale(0.98)' : 'none', transition: 'transform 150ms, box-shadow 150ms', color: 'var(--cream-50)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Icon name="love" size={36} />
              <span className="display" style={{ fontWeight: 700, fontSize: 19, lineHeight: '22px', padding: '0 8px', textAlign: 'center' }}>
                {t('event.intentAction')}
              </span>
            </span>
          </button>
          <p style={{ marginTop: 4, fontSize: 16, color: 'var(--ink-600)', textAlign: 'center' }}>{t('event.holdHint')}</p>
        </div>
      </section>
    </div>
  )
}

/* ───────── 2 · Kurbanlık kontrolü ───────── */
function ChooseStep() {
  const { t } = useTranslation()
  const g = useActiveGame()
  const chosen = useUI((s) => s.event.animalId)
  const patch = useUI((s) => s.patchEvent)
  const [revealed, setRevealed] = useState(0)
  // Önce kurbanlık türler, tür içinde çiftliğe katılma sırası.
  const animals = [...g.animals].sort((x, y) => SPECIES_ORDER.indexOf(x.species) - SPECIES_ORDER.indexOf(y.species) || x.no - y.no)
  const readyCount = animals.filter((a) => sacrificeStatus(a).ready).length

  useEffect(() => {
    if (!chosen) {
      const first = animals.find((a) => sacrificeStatus(a).ready)
      if (first) patch({ animalId: first.id })
    }
    const step = animals.length > 3 ? 300 : 450
    const ids = animals.map((_, i) => window.setTimeout(() => setRevealed(i + 1), (i + 1) * step))
    return () => ids.forEach((id) => window.clearTimeout(id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="screen" style={{ background: 'var(--cream-50)' }}>
      <BayramTop height={132} />
      <EventHeader step={2} listenText={`${t('event.chooseTitle')}. ${t('event.chooseBody')}`} />
      <div className="scroll" style={{ position: 'absolute', left: 0, right: 0, top: 132, bottom: 140, padding: '16px 24px 8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h1 className="display" style={{ fontWeight: 800, fontSize: 27, lineHeight: '32px' }}>
            {t('event.chooseTitle')}
          </h1>
          <p className="t-body" style={{ fontSize: 17, lineHeight: 1.4 }}>
            {t('event.chooseBody')}
          </p>
          <span className="chip success" style={{ alignSelf: 'flex-start' }}>
            {t('event.readyCount', { count: readyCount })}
          </span>
        </div>
        <div role="radiogroup" aria-label={t('event.group')} style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {animals.map((a, i) => {
            const st = sacrificeStatus(a)
            const isChosen = chosen === a.id
            const show = revealed > i
            const Char = charFor(a)
            const badge = st.ready
              ? { cls: 'success', text: t('event.can') }
              : st.reason === 'species'
                ? { cls: 'info', text: t('event.cannot') }
                : { cls: 'attention', text: t('event.notYet') }
            const detail = st.ready ? t('event.careOk') : st.reason === 'species' ? t('event.species') : st.reason === 'ineligible' ? t('event.ineligible') : t('event.careLow')
            const bg = a.species === 'tavuk' ? '#FCEFD2' : '#E4F2D6'
            return (
              <button
                key={a.id}
                role="radio"
                aria-checked={isChosen}
                aria-disabled={!st.ready}
                onClick={() => {
                  if (!st.ready) {
                    sfx.soft()
                    return
                  }
                  sfx.select()
                  patch({ animalId: a.id })
                }}
                style={{ minHeight: 112, padding: '10px 14px', borderRadius: 24, border: isChosen ? '3px solid var(--wheat-500)' : '2px solid var(--parchment-200)', background: isChosen ? '#FFFBEF' : '#FFFFFF', boxShadow: isChosen ? '0 6px 0 #F1D486' : 'none', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'start', color: 'var(--ink-900)' }}
              >
                <span style={{ position: 'relative', width: 84, height: 84, display: 'block', flex: 'none' }}>
                  <span style={{ position: 'absolute', inset: 0, borderRadius: 42, background: bg, overflow: 'hidden' }}>
                    <Char size={92} mood={st.ready ? 'happy' : 'neutral'} dirty={isDirty(a)} style={{ position: 'absolute', left: -4, top: a.species === 'tavuk' ? 4 : 0 }} />
                  </span>
                  {!show && (
                    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style={{ position: 'absolute', right: -10, bottom: -8, animation: 'wobble 0.45s ease-in-out infinite' }}>
                      <circle cx="18" cy="18" r="13" fill="#DFF3FC" fillOpacity="0.6" stroke="#1F6FA8" strokeWidth="4" />
                      <path d="M28 28l11 11" stroke="#8A5E0E" strokeWidth="6" strokeLinecap="round" />
                    </svg>
                  )}
                </span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="display" style={{ fontWeight: 700, fontSize: 21, lineHeight: '24px' }}>
                    {animalName(a)}
                  </span>
                  {show ? (
                    <>
                      <span className={`chip sm ${badge.cls}`} style={{ alignSelf: 'flex-start', animation: 'pop-in 240ms var(--ease-spring-hint)' }}>
                        {st.ready && <Icon name="check" size={16} strokeWidth={3} />}
                        {badge.text}
                      </span>
                      <span style={{ fontSize: 15, lineHeight: 1.3, color: 'var(--ink-600)' }}>{detail}</span>
                    </>
                  ) : (
                    <span style={{ height: 28, width: 110, borderRadius: 14, background: 'var(--parchment-200)' }} aria-hidden="true" />
                  )}
                </span>
                {isChosen && (
                  <span aria-hidden="true" style={{ width: 30, height: 30, borderRadius: 15, background: 'var(--wheat-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                    <Icon name="check" size={18} strokeWidth={3} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
      <button className="btn btn-primary" disabled={!chosen} style={{ position: 'absolute', left: 24, right: 24, bottom: 76 }} onClick={() => {
        sfx.select()
        patch({ step: 3, quizIndex: 0, quizChoice: null, quizPhase: 'quiz' })
      }}>
        {t('event.confirm')}
      </button>
    </div>
  )
}

/* ───────── 3 · Tekbir ve merhamet ───────── */
export function tekbir(lang: Lang, which: 'quiz' | 'event'): string {
  // needsReview: kaynak gelene kadar iki mevcut yazım ayrı tutulur.
  if (lang === 'tr') return which === 'quiz' ? 'Bismillah Allahu Ekber' : 'Bismillahi Allahu Ekber'
  return which === 'quiz' ? 'Bismillah Allahu Akbar' : 'Bismillahi Allahu Akbar'
}

function MercyStep() {
  const { t } = useTranslation()
  const g = useActiveGame()
  const lang = useGame((s) => s.settings.lang)
  const ev = useUI((s) => s.event)
  const patch = useUI((s) => s.patchEvent)
  const [order] = useState(() => quizOrder(g.quiz))
  const [reward, setReward] = useState(0)
  const q = order[Math.min(ev.quizIndex, order.length - 1)]
  const answered = ev.quizChoice !== null
  const correct = ev.quizChoice === q.correct
  const animal = g.animals.find((a) => a.id === ev.animalId) ?? g.animals[0]
  const Char = charFor(animal)

  const choose = (i: number) => {
    if (answered) return
    const ok = i === q.correct
    patch({ quizChoice: i })
    const r = useGame.getState().answerQuiz(q.id, ok)
    setReward(r)
    if (ok) {
      sfx.success()
      haptic()
    } else sfx.soft()
  }

  if (ev.quizPhase === 'calm') {
    const all = ev.calm.pet && ev.calm.water && ev.calm.shade
    const acts = [
      { k: 'pet' as const, icon: 'love' as const, bg: 'var(--rose-100)', color: 'var(--rose-700)' },
      { k: 'water' as const, icon: 'water' as const, bg: 'var(--sky-100)', color: 'var(--sky-700)' },
      { k: 'shade' as const, icon: 'shade' as const, bg: 'var(--grass-200)', color: 'var(--grass-700)' },
    ]
    return (
      <div className="screen" style={{ background: 'var(--cream-50)' }}>
        <BayramTop height={132} />
        <EventHeader step={3} listenText={`${t('event.calmTitle')}. ${t('event.calmBody')}`} />
        <div className="scroll" style={{ position: 'absolute', left: 0, right: 0, top: 132, bottom: 120, padding: '16px 24px 8px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h1 className="display" style={{ fontWeight: 800, fontSize: 27, lineHeight: '32px' }}>
            {t('event.calmTitle')}
          </h1>
          <p className="t-body" style={{ fontSize: 17, lineHeight: 1.4 }}>
            {t('event.calmBody')}
          </p>
          <div role="img" aria-label={animalName(animal)} style={{ alignSelf: 'center', width: 168, height: 168, borderRadius: 84, background: all ? '#E4F2D6' : '#F3E6CC', position: 'relative', overflow: 'hidden', transition: 'background 400ms', flex: 'none' }}>
            <Char size={160} mood={all ? 'happy' : 'neutral'} style={{ position: 'absolute', left: 4, top: 6 }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {acts.map((x) => {
              const done = ev.calm[x.k]
              return (
                <button
                  key={x.k}
                  aria-pressed={done}
                  onClick={() => {
                    if (done) return
                    sfx.success()
                    haptic()
                    const calm = { ...ev.calm, [x.k]: true }
                    patch({ calm })
                    if (calm.pet && calm.water && calm.shade) {
                      const fresh = useGame.getState().unlockCards(['merhamet'])
                      if (fresh.length) useUI.getState().showToast('valueCard.new', { title: t('valueCard.merhamet.title') })
                    }
                  }}
                  style={{ flex: 1, minHeight: 96, borderRadius: 22, border: done ? '3px solid var(--grass-500)' : '2px solid var(--parchment-300)', background: done ? 'var(--grass-100)' : '#FFFFFF', boxShadow: done ? 'none' : '0 4px 0 var(--parchment-300)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, color: 'var(--ink-900)' }}
                >
                  <span style={{ width: 44, height: 44, borderRadius: 14, background: x.bg, color: x.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={done ? 'check' : x.icon} size={24} strokeWidth={done ? 3 : 2} />
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 700 }}>{t(`event.calm.${x.k}`)}</span>
                </button>
              )
            })}
          </div>
          <p role="status" style={{ minHeight: 22, fontSize: 16, fontWeight: 700, color: 'var(--grass-700)', textAlign: 'center' }}>
            {all ? t('event.calmDone') : ''}
          </p>
          <p style={{ fontSize: 15, color: 'var(--ink-600)', lineHeight: 1.4 }}>{t('event.tekbirLine', { phrase: tekbir(lang, 'event') })}</p>
        </div>
        <button className="btn btn-primary" disabled={!all} style={{ position: 'absolute', left: 24, right: 24, bottom: 64 }} onClick={() => {
          sfx.select()
          patch({ step: 4 })
        }}>
          {t('event.next')}
        </button>
      </div>
    )
  }

  const opts = Array.from({ length: q.options }, (_, i) => {
    const raw = t(`quiz.${q.id}.o${i}`)
    return q.id === 'q1' && i === 0 ? tekbir(lang, 'quiz') : raw
  })
  const info = q.id === 'q1' ? t('quiz.q1.info').replace(/:.*$/, `: ${tekbir(lang, 'quiz')}.`) : t(`quiz.${q.id}.info`)
  const qText = t(`quiz.${q.id}.text`)

  return (
    <div className="screen" style={{ background: 'var(--cream-50)' }}>
      <BayramTop height={132} />
      <EventHeader step={3} listenText={`${qText} ${opts.join(', ')}`} />
      <div className="scroll" style={{ position: 'absolute', left: 0, right: 0, top: 132, bottom: 120, padding: '16px 24px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          <h1 className="display" style={{ fontWeight: 800, fontSize: 27, lineHeight: '32px' }}>
            {t('event.step3Title')}
          </h1>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink-600)', whiteSpace: 'nowrap' }}>{t('event.question', { n: ev.quizIndex + 1, total: order.length })}</span>
        </div>
        <div className="card" style={{ marginTop: 16, padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span aria-hidden="true" style={{ position: 'relative', width: 52, height: 52, borderRadius: 26, background: 'var(--sky-100)', overflow: 'hidden', display: 'block', flex: 'none' }}>
            <Bilge size={130} style={{ position: 'absolute', left: -36, top: -14 }} />
          </span>
          <p className="display" style={{ flex: 1, fontWeight: 700, fontSize: 21, lineHeight: '26px' }}>
            {qText}
          </p>
        </div>
        <div role="radiogroup" aria-label={t('event.answers')} style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {opts.map((o, i) => {
            const isCorrect = i === q.correct
            const picked = ev.quizChoice === i
            const good = answered && isCorrect
            const bad = answered && picked && !isCorrect
            return (
              <button
                key={i}
                role="radio"
                aria-checked={picked}
                onClick={() => choose(i)}
                className="display"
                style={{ position: 'relative', minHeight: 68, padding: '0 20px', borderRadius: 22, border: good ? '3px solid var(--grass-500)' : bad ? '3px solid var(--wheat-500)' : '2px solid var(--parchment-300)', background: good ? '#E4F2D6' : bad ? '#FFF4DA' : '#FFFFFF', boxShadow: good ? '0 4px 0 #A7D58C' : '0 4px 0 var(--parchment-300)', color: 'var(--ink-900)', opacity: answered && !good && !bad ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'start', fontWeight: 700, fontSize: 21, animation: bad ? 'wobble 0.4s ease-in-out 1' : undefined }}
              >
                {o}
                {good && (
                  <span aria-hidden="true" style={{ width: 34, height: 34, borderRadius: 17, background: 'var(--grass-700)', color: 'var(--cream-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                    <Icon name="check" size={20} strokeWidth={3} />
                  </span>
                )}
                {good && correct && (
                  <svg width="70" height="40" viewBox="0 0 70 40" aria-hidden="true" style={{ position: 'absolute', insetInlineEnd: 58, top: -16, animation: 'pop-in 300ms var(--ease-spring-hint)' }}>
                    <path d="M14 22s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 22 11c0 6-8 11-8 11z" fill="#D9677B" />
                    <path d="M44 16s-6-3.8-6-8.3a3.4 3.4 0 0 1 6-2.1 3.4 3.4 0 0 1 6 2.1c0 4.5-6 8.3-6 8.3z" fill="#E98FA0" />
                    <path d="M60 30s-4-2.5-4-5.6a2.3 2.3 0 0 1 4-1.4 2.3 2.3 0 0 1 4 1.4c0 3.1-4 5.6-4 5.6z" fill="#D9677B" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
        {answered && (
          <div role="status" style={{ marginTop: 26, padding: '14px 16px', borderRadius: 22, background: correct ? 'var(--grass-100)' : '#FFF4DA', border: `2px solid ${correct ? 'var(--grass-200)' : 'var(--wheat-200)'}`, display: 'flex', flexDirection: 'column', gap: 10, animation: 'pop-in 240ms var(--ease-spring-hint)' }}>
            <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.35 }}>
              {correct ? info : `${t('event.thinkTogether')} ${info}`}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: 'var(--ink-600)', flexWrap: 'wrap' }}>
              {reward > 0 && (
                <span className="chip attention sm">
                  <Icon name="basak" size={16} />
                  {t('quiz.reward', { n: reward })}
                </span>
              )}
              {ev.quizIndex + 1 >= order.length && <span>{t('event.calmNext')}</span>}
            </div>
          </div>
        )}
      </div>
      <button className="btn btn-primary" disabled={!answered} style={{ position: 'absolute', left: 24, right: 24, bottom: 64 }} onClick={() => {
        sfx.select()
        setReward(0)
        if (ev.quizIndex + 1 >= order.length) patch({ quizPhase: 'calm', quizChoice: null })
        else patch({ quizIndex: ev.quizIndex + 1, quizChoice: null })
      }}>
        {t('event.next')}
      </button>
    </div>
  )
}

/* ───────── 4 · Sembolik an ───────── */

function SymbolicStep() {
  const { t } = useTranslation()
  const lang = useGame((s) => s.settings.lang)
  const patch = useUI((s) => s.patchEvent)
  useEffect(() => {
    void import('@fontsource/amiri/400.css')
  }, [])
  const phrase = tekbir(lang, 'event')
  return (
    <div className="screen" style={{ background: 'var(--dusk-900)', color: 'var(--cream-50)', animation: 'fade-in 600ms var(--ease-out)' }}>
      <NightBackground style={{ position: 'absolute', left: 0, bottom: 0 }} />
      <EventHeader step={4} night listenText={`${t('event.step4Title')}. ${phrase}. ${t('event.step4Body')} ${t('event.ehil')}`} />
      <div className="scroll" style={{ position: 'absolute', left: 0, right: 0, top: 80, bottom: 116, padding: '12px 24px 8px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <section aria-labelledby="sembolik-baslik" style={{ padding: '20px 22px 22px', borderRadius: 28, background: 'var(--dusk-700)', border: '2px solid #5B4D96', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <h1 id="sembolik-baslik" className="display" style={{ fontWeight: 800, fontSize: 22, lineHeight: '26px', color: '#E9E4FA' }}>
            {t('event.step4Title')}
          </h1>
          <p dir="rtl" lang="ar" style={{ fontFamily: 'var(--font-arabic-text)', fontSize: 34, lineHeight: 1.6, whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', color: 'var(--lantern-300)' }}>
            ﷽
          </p>
          <p className="display" style={{ fontWeight: 700, fontSize: 24, lineHeight: '30px', textAlign: 'center' }}>
            {phrase}
          </p>
          {DEBUG && (
            <>
              <p style={{ alignSelf: 'stretch', padding: 10, borderRadius: 14, border: '2px dashed #7363B4', fontSize: 15, color: '#D8D0F5', textAlign: 'center' }}>{t('event.reviewArabic')}</p>
              <p style={{ alignSelf: 'stretch', padding: 10, borderRadius: 14, border: '2px dashed #7363B4', fontSize: 15, color: '#D8D0F5', textAlign: 'center' }}>{t('event.reviewMeaning')}</p>
            </>
          )}
          <ListenPill text={`${phrase}. ${t('event.step4Body')}`} />
        </section>
        <p className="t-body" style={{ fontSize: 17, lineHeight: 1.45, color: '#E9E4FA' }}>
          {t('event.step4Body')}
        </p>
        <span style={{ alignSelf: 'flex-start', minHeight: 40, padding: '6px 16px', borderRadius: 20, background: 'rgba(246, 217, 139, 0.14)', border: '1px solid rgba(246, 217, 139, 0.45)', color: 'var(--lantern-300)', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="qualified" size={20} />
          {t('event.ehil')}
        </span>
      </div>
      <button className="btn btn-wheat" style={{ position: 'absolute', left: 24, right: 24, bottom: 40, fontSize: 22 }} onClick={() => {
        sfx.select()
        patch({ step: 5 })
      }}>
        {t('event.step4Action')}
      </button>
    </div>
  )
}

function ListenPill({ text }: { text: string }) {
  const { t } = useTranslation()
  const showToast = useUI((s) => s.showToast)
  return (
    <button
      onClick={() => {
        if (!speak(text)) showToast('common.noVoice')
      }}
      style={{ height: 48, padding: '0 20px', borderRadius: 24, border: '2px solid var(--lantern-300)', background: 'transparent', color: 'var(--lantern-300)', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}
    >
      <Icon name="listen" size={20} />
      {t('common.listen')}
    </button>
  )
}
