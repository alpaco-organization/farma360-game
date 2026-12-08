import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../assets/icons'
import { VALUE_CARDS } from '../core/progress'
import type { Lang } from '../core/types'
import { useActiveProfile, useGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import { sfx } from '../systems/feedback'
import { AvatarFace } from '../ui/parts'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ minHeight: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderTop: '1px solid var(--parchment-300)', padding: '8px 0' }}>
      <span style={{ fontSize: 16, fontWeight: 700 }}>{label}</span>
      {children}
    </div>
  )
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  const { t } = useTranslation()
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} style={{ width: 64, height: 36, borderRadius: 18, border: 0, padding: 3, background: on ? 'var(--grass-700)' : 'var(--parchment-400)', display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start', transition: 'background 200ms', flex: 'none' }}>
      <span style={{ width: 30, height: 30, borderRadius: 15, background: '#FFFFFF', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
      <span className="sr-only">{on ? t('common.on') : t('common.off')}</span>
    </button>
  )
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'flex', padding: 3, borderRadius: 16, background: 'var(--parchment-200)', gap: 3 }}>
      {options.map((o) => (
        <button key={o.v} role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)} style={{ minWidth: 52, height: 42, padding: '0 10px', borderRadius: 13, border: 0, background: value === o.v ? '#FFFFFF' : 'transparent', boxShadow: value === o.v ? '0 2px 0 var(--parchment-400)' : 'none', fontWeight: 700, fontSize: 15, color: 'var(--ink-900)' }}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function ParentPanel() {
  const { t } = useTranslation()
  const settings = useGame((s) => s.settings)
  const profiles = useGame((s) => s.profiles)
  const profile = useActiveProfile()
  const { setSettings, removeProfile, resetActive, selectProfile } = useGame.getState()
  const go = useUI((s) => s.go)
  const [confirm, setConfirm] = useState<string | null>(null)
  if (!profile) return null
  const g = profile.game
  const quizRate = g.quiz.answered ? Math.round((g.quiz.correct / g.quiz.answered) * 100) : 0
  const stats = [
    { label: t('panel.days'), value: g.day },
    { label: t('panel.stars'), value: g.stars },
    { label: t('panel.basak'), value: g.basak },
    { label: t('panel.events'), value: g.eventsCompleted },
    { label: t('panel.cards'), value: `${g.cards.length} / ${VALUE_CARDS.length}` },
    { label: t('panel.playTime'), value: t('panel.minutes', { n: Math.round(g.stats.playMs / 60000) }) },
  ]
  const langs: { v: Lang; label: string }[] = [
    { v: 'tr', label: 'TR' },
    { v: 'en', label: 'EN' },
    { v: 'ar', label: 'AR' },
  ]
  const motionOn = settings.reduceMotion === 'on' || (settings.reduceMotion === 'system' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  return (
    <div className="screen" style={{ background: 'var(--cream-50)' }}>
      <div className="scroll" style={{ position: 'absolute', inset: 0, padding: '20px 24px 40px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="icon-btn" aria-label={t('panel.back')} onClick={() => go('home')}>
            <Icon name="chevronLeft" size={24} strokeWidth={2.4} style={{ transform: document.documentElement.dir === 'rtl' ? 'scaleX(-1)' : undefined }} />
          </button>
          <h1 className="display" style={{ fontWeight: 800, fontSize: 28, lineHeight: '32px' }}>
            {t('panel.title')}
          </h1>
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.4, color: 'var(--ink-600)' }}>{t('panel.subtitle')}</p>

        <section className="card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <AvatarFace avatar={profile.avatar} size={48} />
            <h2 className="display" style={{ fontWeight: 700, fontSize: 21 }}>
              {t('panel.progress')} · {t(`profile.${profile.avatar}`)}
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
            {stats.map((s) => (
              <div key={s.label} style={{ padding: '10px 8px', borderRadius: 16, background: 'var(--cream-50)', textAlign: 'center' }}>
                <div className="display" style={{ fontWeight: 800, fontSize: 22 }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 14, color: 'var(--ink-600)' }}>{s.label}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{t('panel.learning')}</span>
            <span style={{ fontSize: 15, color: 'var(--ink-600)' }}>
              {t('panel.quizRate')}: %{quizRate} · {t('panel.careActions')}: {g.stats.actions}
            </span>
          </div>
        </section>

        <section className="card" style={{ padding: '8px 16px' }}>
          <h2 className="display" style={{ fontWeight: 700, fontSize: 21, padding: '8px 0' }}>
            {t('panel.settings')}
          </h2>
          <Row label={t('panel.sound')}>
            <Toggle on={settings.sound} onChange={(v) => setSettings({ sound: v })} label={t('panel.sound')} />
          </Row>
          <Row label={t('panel.voice')}>
            <Toggle on={settings.voice} onChange={(v) => setSettings({ voice: v })} label={t('panel.voice')} />
          </Row>
          <Row label={t('panel.motion')}>
            <Toggle on={!!motionOn} onChange={(v) => setSettings({ reduceMotion: v ? 'on' : 'off' })} label={t('panel.motion')} />
          </Row>
          <Row label={t('panel.language')}>
            <Segmented value={settings.lang} options={langs} onChange={(v) => setSettings({ lang: v })} label={t('panel.language')} />
          </Row>
          <Row label={t('panel.textSize')}>
            <Segmented
              value={settings.textSize}
              options={[
                { v: 'normal', label: t('panel.textNormal') },
                { v: 'large', label: t('panel.textLarge') },
              ]}
              onChange={(v) => setSettings({ textSize: v })}
              label={t('panel.textSize')}
            />
          </Row>
        </section>

        <section className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="display" style={{ fontWeight: 700, fontSize: 21 }}>
            {t('panel.profiles')}
          </h2>
          {profiles.map((p) => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button onClick={() => selectProfile(p.id)} aria-pressed={p.id === profile.id} style={{ border: 0, background: 'none', padding: 0, borderRadius: 26, boxShadow: p.id === profile.id ? '0 0 0 3px var(--wheat-500)' : 'none' }} aria-label={t('profile.aria', { name: t(`profile.${p.avatar}`) })}>
                <AvatarFace avatar={p.avatar} size={48} />
              </button>
              <span style={{ flex: 1, fontWeight: 700 }}>{t(`profile.${p.avatar}`)}</span>
              <button
                className="btn btn-secondary btn-sm"
                style={{ borderColor: confirm === p.id ? 'var(--wheat-600)' : undefined, color: confirm === p.id ? 'var(--wheat-800)' : undefined }}
                onClick={() => {
                  if (confirm === p.id) {
                    sfx.soft()
                    removeProfile(p.id)
                    setConfirm(null)
                  } else setConfirm(p.id)
                }}
              >
                <Icon name="trash" size={18} />
                {confirm === p.id ? t('panel.confirmRemove') : t('panel.removeProfile')}
              </button>
            </div>
          ))}
        </section>

        <button
          className="btn btn-secondary"
          style={{ height: 56, fontSize: 17, fontFamily: 'var(--font-body)', borderColor: confirm === 'reset' ? 'var(--wheat-600)' : undefined, color: confirm === 'reset' ? 'var(--wheat-800)' : undefined }}
          onClick={() => {
            if (confirm === 'reset') {
              resetActive()
              setConfirm(null)
              sfx.soft()
            } else setConfirm('reset')
          }}
        >
          <Icon name="reset" size={20} />
          {confirm === 'reset' ? t('panel.confirmReset') : t('panel.reset')}
        </button>
        <p style={{ fontSize: 14, lineHeight: 1.4, color: 'var(--ink-600)' }}>{t('panel.review')}</p>
        <button className="btn btn-primary" onClick={() => go('home')}>
          {t('panel.back')}
        </button>
      </div>
    </div>
  )
}
