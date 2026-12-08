import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../assets/icons'
import { makeGateQuestion, numberToWords } from '../core/numberWords'
import { useGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import { sfx } from '../systems/feedback'
import { useStage } from '../ui/Stage'

export function ParentGate() {
  const { t } = useTranslation()
  const gate = useUI((s) => s.gate)
  const setGate = useUI((s) => s.setGate)
  const go = useUI((s) => s.go)
  const lang = useGame((s) => s.settings.lang)
  const { h } = useStage()
  const [now, setNow] = useState(Date.now())
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (gate.open && gate.a === 0) {
      const q = makeGateQuestion(Math.random)
      setGate({ a: q.a, b: q.b, answer: q.answer, input: '', error: false })
    }
  }, [gate.open, gate.a, setGate])

  useEffect(() => {
    if (!gate.open || gate.lockedUntil <= Date.now()) return
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [gate.open, gate.lockedUntil])

  const close = () => setGate({ open: false, a: 0, input: '', error: false })

  useEffect(() => {
    if (!gate.open) return
    ref.current?.querySelector<HTMLElement>('input')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gate.open])

  if (!gate.open) return null
  const locked = gate.lockedUntil > now
  const secondsLeft = Math.ceil((gate.lockedUntil - now) / 1000)

  const type = (d: string) => {
    if (locked) return
    sfx.tap()
    setGate({ input: (gate.input + d).slice(0, 4), error: false })
  }
  const back = () => setGate({ input: gate.input.slice(0, -1), error: false })
  const submit = () => {
    if (locked || !gate.input) return
    if (Number(gate.input) === gate.answer) {
      sfx.success()
      setGate({ open: false, a: 0, input: '', attempts: 0, error: false })
      go('parent')
      return
    }
    sfx.soft()
    const attempts = gate.attempts + 1
    if (attempts >= 3) {
      const q = makeGateQuestion(Math.random)
      setGate({ attempts: 0, lockedUntil: Date.now() + 60000, input: '', error: true, a: q.a, b: q.b, answer: q.answer })
      setNow(Date.now())
    } else setGate({ attempts, input: '', error: true })
  }

  const top = Math.max(16, Math.min(96, (h - 700) / 2 + 20))
  const question = gate.a ? t('parent.question', { a: numberToWords(gate.a, lang), b: numberToWords(gate.b, lang) }) : ''
  const keyStyle: React.CSSProperties = { height: 56, borderRadius: 16, border: '2px solid var(--parchment-300)', background: '#FFFFFF', boxShadow: '0 4px 0 var(--parchment-300)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 24, color: 'var(--ink-900)' }

  return (
    <>
      <div className="sheet-backdrop" style={{ background: 'rgba(31, 42, 31, 0.58)' }} onClick={close} aria-hidden="true" />
      <section ref={ref} role="dialog" aria-modal="true" aria-labelledby="gate-title" style={{ position: 'absolute', left: 20, right: 20, top, zIndex: 22, padding: 24, borderRadius: 32, background: 'var(--cream-50)', boxShadow: '0 16px 40px rgba(31, 42, 31, 0.35)', display: 'flex', flexDirection: 'column', gap: 14, animation: 'pop-in 240ms var(--ease-spring-hint)' }}>
        <button className="icon-btn flat" aria-label={t('common.close')} style={{ position: 'absolute', insetInlineEnd: 16, top: 16 }} onClick={close}>
          <Icon name="close" size={22} strokeWidth={2.4} />
        </button>
        <span style={{ width: 56, height: 56, borderRadius: 18, background: 'var(--sky-100)', color: 'var(--sky-700)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="lock" size={28} />
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h1 id="gate-title" className="display" style={{ fontWeight: 800, fontSize: 26, lineHeight: '30px' }}>
            {t('parent.title')}
          </h1>
          <p style={{ fontSize: 16, color: 'var(--ink-600)' }}>{t('parent.body')}</p>
        </div>
        <p className="display" style={{ padding: 14, borderRadius: 20, background: '#FFFFFF', border: '2px solid var(--parchment-200)', fontWeight: 700, fontSize: 22, lineHeight: '28px', textAlign: 'center' }}>
          {question}
        </p>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15, fontWeight: 700 }}>
          {t('parent.answer')}
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={gate.input}
            disabled={locked}
            onChange={(e) => setGate({ input: e.target.value.replace(/\D/g, '').slice(0, 4), error: false })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit()
            }}
            style={{ height: 56, padding: '0 16px', borderRadius: 16, border: `3px solid ${gate.error ? 'var(--wheat-500)' : 'var(--sky-700)'}`, background: '#FFFFFF', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 28, letterSpacing: 6, color: 'var(--ink-900)', direction: 'ltr' }}
          />
        </label>
        <p role="status" aria-live="polite" style={{ minHeight: 20, marginTop: -6, fontSize: 15, fontWeight: 700, color: 'var(--wheat-800)' }}>
          {locked ? t('parent.locked', { s: secondsLeft }) : gate.error ? t('parent.wrong') : ''}
        </p>
        <div role="group" aria-label={t('parent.keys')} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, direction: 'ltr' }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} style={keyStyle} disabled={locked} onClick={() => type(d)}>
              {d}
            </button>
          ))}
          <button aria-label={t('parent.delete')} style={{ ...keyStyle, background: 'var(--parchment-200)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} disabled={locked} onClick={back}>
            <Icon name="backspace" size={26} />
          </button>
          <button style={keyStyle} disabled={locked} onClick={() => type('0')}>
            0
          </button>
          <button className="btn btn-primary" style={{ height: 56, borderRadius: 16, fontSize: 20, padding: 0, boxShadow: '0 4px 0 #1F4A20' }} disabled={locked || !gate.input} onClick={submit}>
            {t('parent.ok')}
          </button>
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.35, color: 'var(--ink-600)' }}>{t('parent.note')}</p>
      </section>
    </>
  )
}
