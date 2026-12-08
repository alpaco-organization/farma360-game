import { useTranslation } from 'react-i18next'
import { Bilge } from '../assets/characters'
import { Icon } from '../assets/icons'
import { BayramBackground } from '../assets/scenes'
import { isDirty, sacrificeStatus, speciesAllowed } from '../core/rules'
import { animalName } from '../i18n/names'
import { useActiveGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import { sfx } from '../systems/feedback'
import { AnimalFace, ListenButton, useStartEvent } from '../ui/parts'
import { useStage } from '../ui/Stage'

const STEPS = ['s1', 's2', 's3', 's4', 's5'] as const

/**
 * Bayram Yeri: bayram etkinliğinin giriş sahnesi. Burada ne yapılacağını, hangi hayvanın hazır olduğunu
 * gösterir; hazır hayvan varsa etkinlik buradan başlar.
 */
export function BayramScene() {
  const { t } = useTranslation()
  const { h } = useStage()
  const g = useActiveGame()
  const go = useUI((s) => s.go)
  const start = useStartEvent()
  const candidates = g.animals.filter((a) => speciesAllowed(a.species))
  const anyReady = candidates.some((a) => sacrificeStatus(a).ready)
  // Kısa ekranlarda sahne resmi kısalır; çadır ve flamalar görünür kalır.
  const artH = Math.max(190, Math.min(300, h - 540))
  const listen = `${t('bayram.title')}. ${t('bayram.body')} ${STEPS.map((s) => t(`bayram.steps.${s}`)).join(', ')}. ${anyReady ? '' : t('bayram.noneReady')}`

  return (
    <div className="screen" style={{ background: 'var(--cream-50)' }}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 390, height: artH + 34, overflow: 'hidden' }}>
        <BayramBackground style={{ position: 'absolute', left: 0, top: -(300 - artH) * 0.33 }} />
      </div>
      <div role="img" aria-label={t('guide.name')} style={{ position: 'absolute', left: 22, top: artH - 136 }}>
        <Bilge size={108} pose="wave" mood="happy" />
      </div>

      <section className="panel" style={{ top: artH, bottom: 84 }}>
        <div className="scroll" style={{ height: '100%', padding: '22px 24px 116px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <h1 className="display" style={{ fontWeight: 800, fontSize: 30, lineHeight: '34px' }}>
              {t('bayram.title')}
            </h1>
            <ListenButton text={listen} />
          </div>
          <p className="t-body" style={{ fontSize: 17, lineHeight: 1.4 }}>
            {t('bayram.body')}
          </p>

          <ol className="bayram-steps" aria-label={t('bayram.stepsAria')}>
            {STEPS.map((s, i) => (
              <li key={s}>
                <span className="num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="lbl">{t(`bayram.steps.${s}`)}</span>
              </li>
            ))}
          </ol>

          <div className="card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, flex: 'none' }}>
            <h2 className="display" style={{ fontWeight: 700, fontSize: 19, lineHeight: '24px' }}>
              {t('bayram.readyTitle')}
            </h2>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {candidates.map((a) => {
                const ready = sacrificeStatus(a).ready
                return (
                  <li key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <AnimalFace species={a.species} size={44} mood={ready ? 'happy' : 'neutral'} dirty={isDirty(a)} />
                    <span style={{ flex: 1, fontSize: 17, fontWeight: 700 }}>{animalName(a)}</span>
                    <span className={`chip sm ${ready ? 'success' : 'attention'}`}>
                      <Icon name={ready ? 'check' : 'clock'} size={16} strokeWidth={ready ? 3 : 2.2} />
                      {ready ? t('bayram.ready') : t('bayram.notReady')}
                    </span>
                  </li>
                )
              })}
            </ul>
            {!anyReady && <p style={{ fontSize: 16, lineHeight: 1.4, color: 'var(--ink-600)' }}>{t('bayram.noneReady')}</p>}
          </div>
        </div>
      </section>

      {/* Düğmenin arkasında içerik yumuşakça kaybolur. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 84, height: 112, background: 'linear-gradient(to bottom, rgba(255, 249, 238, 0), var(--cream-50) 42%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 24, right: 24, bottom: 100 }}>
        {anyReady ? (
          <button
            className="btn btn-primary btn-block"
            style={{ fontSize: 21 }}
            onClick={() => {
              sfx.select()
              start()
            }}
          >
            <Icon name="play" size={24} />
            {t('bayram.start')}
          </button>
        ) : (
          <button
            className="btn btn-secondary btn-block"
            style={{ fontSize: 21 }}
            onClick={() => {
              sfx.tap()
              go('farm')
            }}
          >
            <Icon name="navFarm" size={24} strokeWidth={2.4} />
            {t('bayram.goFarm')}
          </button>
        )}
      </div>
    </div>
  )
}
