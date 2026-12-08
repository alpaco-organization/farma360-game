import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../assets/icons'
import { MAX_ANIMALS, adoptCost } from '../core/rules'
import type { Species } from '../core/types'
import { animalName } from '../i18n/names'
import { useActiveGame, useGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import { haptic, sfx } from '../systems/feedback'
import { AnimalFace } from '../ui/parts'
import { useSheet } from '../ui/useSheet'

const CHOICES: Species[] = ['koyun', 'tavuk', 'dana']

/** Çiftliğe yeni hayvan ekleme penceresi. İlk hayvan hediyedir, sonrakiler Başak ile alınır. */
export function AdoptSheet({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const g = useActiveGame()
  const ref = useRef<HTMLElement>(null)
  useSheet(ref, onClose)
  const full = g.animals.length >= MAX_ANIMALS
  const firstFree = g.adoptions === 0

  const add = (species: Species) => {
    const r = useGame.getState().adopt(species, Date.now())
    if (!r.ok) {
      sfx.soft()
      return
    }
    sfx.reward()
    haptic(30)
    useUI.getState().say('guide.joined', { name: animalName(r.animal) }, 'success', 6000)
    onClose()
  }

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <section ref={ref} className="sheet" role="dialog" aria-modal="true" aria-label={t('adopt.title')}>
        <span className="handle" aria-hidden="true" />
        <button className="icon-btn flat close" aria-label={t('common.close')} onClick={onClose}>
          <Icon name="close" size={22} strokeWidth={2.4} />
        </button>
        <div className="sheet-body scroll">
          <div style={{ paddingInlineEnd: 52, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <h2 className="display" style={{ fontWeight: 800, fontSize: 26, lineHeight: '32px' }}>
              {t('adopt.title')}
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.35, color: 'var(--ink-600)' }}>{t('adopt.body')}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="chip attention">
              <Icon name="basak" size={18} strokeWidth={2.2} />
              {t('adopt.basak', { n: g.basak })}
            </span>
            <span className="chip info">{t('adopt.capacity', { n: g.animals.length, max: MAX_ANIMALS })}</span>
          </div>
          {firstFree && !full && (
            <p className="chip success" style={{ alignSelf: 'flex-start', height: 'auto', minHeight: 32, padding: '5px 12px', whiteSpace: 'normal' }}>
              {t('adopt.firstFree')}
            </p>
          )}
          {full && <p style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.35 }}>{t('adopt.full', { max: MAX_ANIMALS })}</p>}

          <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {CHOICES.map((species) => {
              const cost = adoptCost(g, species)
              const no = g.animals.filter((a) => a.species === species).reduce((m, a) => Math.max(m, a.no), 0) + 1
              const name = animalName({ species, no })
              const missing = Math.max(0, cost - g.basak)
              const can = !full && missing === 0
              const price = cost === 0 ? t('adopt.gift') : t('adopt.price', { n: cost })
              return (
                <li key={species} className="card" style={{ minHeight: 84, padding: '10px 12px', borderRadius: 22, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <AnimalFace species={species} size={60} mood="happy" />
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span className="display" style={{ fontWeight: 700, fontSize: 20, lineHeight: '24px' }}>
                      {name}
                    </span>
                    {missing > 0 && !full ? (
                      <span style={{ fontSize: 15, color: 'var(--wheat-800)', fontWeight: 700 }}>{t('adopt.missing', { n: missing })}</span>
                    ) : (
                      <span className={`chip sm ${cost === 0 ? 'success' : 'attention'}`} style={{ alignSelf: 'flex-start' }}>
                        {cost > 0 && <Icon name="basak" size={16} strokeWidth={2.2} />}
                        {price}
                      </span>
                    )}
                  </div>
                  <button className="btn btn-primary btn-sm" disabled={!can} aria-label={t('adopt.addAria', { name, price })} onClick={() => add(species)} style={{ flex: 'none', minWidth: 84 }}>
                    <Icon name="plus" size={18} strokeWidth={2.8} />
                    {t('adopt.add')}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}
