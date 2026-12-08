import { useTranslation } from 'react-i18next'
import { Icon } from '../assets/icons'
import { BereketTree, GardenBackground } from '../assets/scenes'
import { VALUE_CARDS, treeLevel } from '../core/progress'
import { useActiveGame } from '../store/gameStore'
import { ValueTile } from './ValueArt'

/** Albüm: Bereket Bahçesi'nde ağaç, altında değer kartları. */
export function AlbumScene() {
  const { t } = useTranslation()
  const g = useActiveGame()
  const tree = treeLevel(g.leaves)
  const unlocked = VALUE_CARDS.filter((c) => g.cards.includes(c))
  const lockedCount = VALUE_CARDS.length - unlocked.length

  return (
    <div className="screen" style={{ background: 'var(--cream-50)' }}>
      <div className="scroll" style={{ position: 'absolute', inset: '0 0 84px 0' }}>
        {/* Üstte 24 px gökyüzü payı: çiftlik dışındaki sahnelerde çıkan işlem şeridi başlığın üstüne binmesin. */}
        <div style={{ position: 'relative', height: 310, background: 'linear-gradient(#FBE3E6 0 60px, #9BD077 60px)' }}>
          <GardenBackground style={{ position: 'absolute', left: 0, top: 24 }} />
          <div style={{ position: 'absolute', insetInlineStart: 24, top: 58 }}>
            <h1 className="display" style={{ fontWeight: 800, fontSize: 30, lineHeight: '34px' }}>
              {t('album.title')}
            </h1>
            <p style={{ marginTop: 2, fontSize: 17 }}>{t('album.subtitle')}</p>
          </div>
          <span role="img" aria-label={t('album.treeAria', { n: tree.level })} style={{ position: 'absolute', left: 8, top: 116, display: 'block' }}>
            <BereketTree width={164} height={177} />
          </span>
          <div style={{ position: 'absolute', left: 184, top: 124, width: 184, padding: '10px 12px', borderRadius: 20, background: 'rgba(255, 249, 238, 0.92)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="display" style={{ fontWeight: 700, fontSize: 20, lineHeight: '24px' }}>
              {t('album.tree')}
            </span>
            <span className="chip success sm" style={{ alignSelf: 'flex-start' }}>
              {t('album.level', { n: tree.level })}
            </span>
            <span role="img" aria-label={t('album.progressAria', { n: Math.round(tree.progress * 100) })} style={{ height: 12, borderRadius: 6, background: '#E2EED6', overflow: 'hidden', display: 'block' }}>
              <span style={{ display: 'block', width: `${Math.max(6, tree.progress * 100)}%`, height: 12, borderRadius: 6, background: 'var(--grass-500)', transition: 'width 800ms var(--ease-out)' }} />
            </span>
            <span style={{ fontSize: 15, color: 'var(--ink-600)' }}>{t('album.leavesLeft', { count: tree.leftToNext })}</span>
          </div>
        </div>

        <div style={{ position: 'relative', marginTop: -22, minHeight: 'calc(100% - 288px)', padding: '22px 24px 24px', background: 'var(--cream-50)', borderRadius: '32px 32px 0 0', boxShadow: '0 -6px 24px rgba(60, 40, 10, 0.12)' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <h2 className="display" style={{ fontWeight: 700, fontSize: 21 }}>
              {t('album.cards')}
            </h2>
            <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink-600)' }}>
              {unlocked.length} / {VALUE_CARDS.length}
            </span>
          </div>

          {unlocked.length > 0 && (
            <ul style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {unlocked.map((c) => (
                <li key={c} className="card" style={{ minHeight: 100, padding: '12px 14px', borderRadius: 22, display: 'flex', alignItems: 'center', gap: 14 }}>
                  <ValueTile id={c} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span className="display" style={{ fontWeight: 700, fontSize: 19, lineHeight: '22px' }}>
                      {t(`valueCard.${c}.title`)}
                    </span>
                    <span style={{ fontSize: 16, lineHeight: 1.3 }}>{t(`valueCard.${c}.text`)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {lockedCount > 0 && (
            <ul aria-label={t('album.lockedGroup')} style={{ marginTop: unlocked.length > 0 ? 24 : 12, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
              {Array.from({ length: lockedCount }).map((_, i) => (
                <li key={i} aria-label={t('album.locked')} style={{ height: 96, borderRadius: 20, border: '2.5px dashed #D9CDB4', background: '#FBF4E6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8C7F66' }}>
                  <Icon name="lock" size={26} />
                </li>
              ))}
            </ul>
          )}
          <p style={{ marginTop: 12, fontSize: 15, color: 'var(--ink-600)', textAlign: 'center' }}>{t('album.unlockHint')}</p>
        </div>
      </div>
    </div>
  )
}
