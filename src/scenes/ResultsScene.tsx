import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bilge } from '../assets/characters'
import { Icon, StarIcon } from '../assets/icons'
import { SharingArt } from '../assets/scenes'
import { treeLevel } from '../core/progress'
import { useActiveGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import { sfx } from '../systems/feedback'

export function ResultsScene() {
  const { t } = useTranslation()
  const g = useActiveGame()
  const outcome = useUI((s) => s.outcome)
  const go = useUI((s) => s.go)
  const before = treeLevel(outcome?.treeBefore ?? g.leaves)
  const after = treeLevel(outcome?.treeAfter ?? g.leaves)
  const [grown, setGrown] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setGrown(true), 700)
    return () => window.clearTimeout(id)
  }, [])
  const levelUp = after.level > before.level
  const pct = grown ? (levelUp ? 100 : after.progress * 100) : before.progress * 100
  const isNew = outcome?.newCards.includes('paylasma') ?? false

  return (
    <div className="screen" style={{ background: '#FFF4DA' }}>
      <svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
        <g fill="#FCE5AE" opacity="0.7">
          <polygon points="195,340 150,-40 240,-40" />
          <polygon points="195,340 430,40 430,170" />
          <polygon points="195,340 430,420 430,560" />
          <polygon points="195,340 -40,40 -40,170" />
          <polygon points="195,340 -40,420 -40,560" />
          <polygon points="195,340 140,760 250,760" />
        </g>
        <path d="M44 120l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#E9B949" />
        <path d="M338 96l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#E9B949" />
        <path d="M320 180s-6-3.8-6-8.3a3.4 3.4 0 0 1 6-2.1 3.4 3.4 0 0 1 6 2.1c0 4.5-6 8.3-6 8.3z" fill="#D9677B" />
        <path d="M62 200s-6-3.8-6-8.3a3.4 3.4 0 0 1 6-2.1 3.4 3.4 0 0 1 6 2.1c0 4.5-6 8.3-6 8.3z" fill="#E98FA0" />
        <ellipse cx="30" cy="260" rx="8" ry="4" transform="rotate(-30 30 260)" fill="#4E9F3D" />
        <ellipse cx="362" cy="250" rx="8" ry="4" transform="rotate(30 362 250)" fill="#4E9F3D" />
        <circle cx="100" cy="66" r="4" fill="#1F6FA8" />
        <circle cx="290" cy="58" r="4" fill="#D9774B" />
      </svg>

      <div className="scroll" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 110, padding: '44px 24px 12px' }}>
        <h1 className="display" style={{ textAlign: 'center', lineHeight: 1.05 }}>
          <span style={{ display: 'block', fontWeight: 800, fontSize: 38, color: 'var(--grass-700)' }}>{t('results.title')}</span>
          <span style={{ display: 'block', fontWeight: 700, fontSize: 22 }}>{t('results.subtitle')}</span>
        </h1>
        <div style={{ marginTop: 33, display: 'flex', justifyContent: 'center', gap: 10 }}>
          <span className="display" style={{ display: 'flex', alignItems: 'center', gap: 6, height: 42, padding: '0 16px', borderRadius: 21, background: '#FFFFFF', boxShadow: '0 4px 0 #F1D486', fontWeight: 800, fontSize: 19, color: 'var(--wheat-800)' }}>
            <Icon name="basak" size={22} />
            {t('results.basak', { n: outcome?.basak ?? 30 })}
          </span>
          <span className="display" style={{ display: 'flex', alignItems: 'center', gap: 6, height: 42, padding: '0 16px', borderRadius: 21, background: '#FFFFFF', boxShadow: '0 4px 0 #F1D486', fontWeight: 800, fontSize: 19, color: 'var(--wheat-800)' }}>
            <StarIcon size={22} />
            {t('results.stars', { n: outcome?.stars ?? 1 })}
          </span>
        </div>

        <div style={{ position: 'relative', marginTop: 22, display: 'flex', justifyContent: 'center', perspective: 800 }}>
          <article aria-label={t('results.newCard')} style={{ width: 260, padding: '16px 18px 20px', borderRadius: 28, background: '#FFFFFF', border: '4px solid var(--wheat-500)', boxShadow: '0 14px 28px rgba(110, 75, 9, 0.2)', transform: 'rotate(-2deg)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, animation: 'card-flip 600ms var(--ease-out) 200ms both' }}>
            <span className="chip attention sm">{isNew ? t('results.newCard') : t('valueCard.label')}</span>
            <SharingArt width={216} height={118} />
            <p className="display" style={{ textAlign: 'center', fontWeight: 700, fontSize: 22, lineHeight: '27px' }}>
              {t('valueCard.paylasma.text')}
            </p>
          </article>
          <div aria-hidden="true" style={{ position: 'absolute', left: 286 - 24, top: 200 }}>
            <Bilge size={100} pose="wave" mood="happy" />
          </div>
        </div>

        <div style={{ marginTop: 60, padding: '12px 16px', borderRadius: 22, background: 'var(--grass-100)', border: '2px solid var(--grass-200)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <svg width="48" height="52" viewBox="0 0 48 52" aria-hidden="true" style={{ flex: 'none' }}>
            <path d="M21 50V34h6v16z" fill="#8A5E0E" />
            <circle cx="24" cy="22" r="18" fill="#3E8A33" />
            <circle cx="20" cy="18" r="12" fill="#4E9F3D" />
            <g fill="#E9B949">
              <circle cx="16" cy="16" r="3" />
              <circle cx="30" cy="14" r="3" />
              <circle cx="28" cy="28" r="3" />
            </g>
          </svg>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="display" style={{ fontWeight: 700, fontSize: 18, lineHeight: '22px' }}>
              {t('results.treeGrew')}
            </span>
            <span role="img" aria-label={t('album.progressAria', { n: Math.round(pct) })} style={{ height: 12, borderRadius: 6, background: '#E2EED6', overflow: 'hidden', display: 'block' }}>
              <span style={{ display: 'block', width: `${Math.max(6, pct)}%`, height: 12, borderRadius: 6, background: 'var(--grass-500)', transition: 'width 800ms var(--ease-out)' }} />
            </span>
          </div>
        </div>

        <div style={{ marginTop: 10, padding: '12px 16px', borderRadius: 20, background: 'var(--sky-100)', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--sky-700)' }}>{t('results.parentLabel')}</span>
          <p style={{ fontSize: 16, lineHeight: 1.35 }}>{t('results.talkAtHome')}</p>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 24, right: 24, bottom: 54, display: 'flex', gap: 12 }}>
        <button className="btn btn-secondary" style={{ flex: 1, height: 60, borderRadius: 20, fontSize: 19 }} onClick={() => {
          sfx.tap()
          go('album')
        }}>
          {t('results.album')}
        </button>
        <button className="btn btn-primary" style={{ flex: 1, height: 60, borderRadius: 20, fontSize: 19, padding: '0 12px' }} onClick={() => {
          sfx.select()
          go('farm')
        }}>
          {t('results.back')}
        </button>
      </div>
    </div>
  )
}
