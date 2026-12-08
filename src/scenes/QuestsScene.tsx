import { useTranslation } from 'react-i18next'
import { Bilge } from '../assets/characters'
import { Icon, StarIcon } from '../assets/icons'
import { QuestsRoof } from '../assets/scenes'
import { BONUS_REWARD, TASK_REWARD, canApply, nextNeed, tasksDone } from '../core/rules'
import type { CareAction } from '../core/types'
import { animalName } from '../i18n/names'
import { useActiveGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import { sfx } from '../systems/feedback'
import { TOOL_ICON } from '../ui/parts'
import { useStage } from '../ui/Stage'

const TASKS: { id: CareAction; tile: string; color: string }[] = [
  { id: 'feed', tile: 'var(--wheat-100)', color: 'var(--wheat-700)' },
  { id: 'water', tile: 'var(--sky-100)', color: 'var(--sky-700)' },
  { id: 'clean', tile: 'var(--grass-200)', color: 'var(--grass-700)' },
]

export function QuestsScene() {
  const { t } = useTranslation()
  const { h } = useStage()
  const g = useActiveGame()
  const done = tasksDone(g.tasks)
  // Kısa ekranlarda saçak alçalır; panoya daha çok yer kalır.
  const roofH = h < 720 ? 112 : 150
  const tip = g.stats.actions < 3 ? 'guide.tip.order' : g.animals.some((a) => a.love < 50) ? 'guide.tip.love' : 'guide.tip.rest'

  const show = (task: CareAction) => {
    sfx.tap()
    const now = Date.now()
    const ui = useUI.getState()
    const target =
      g.animals.find((a) => nextNeed(a) === task && canApply(a, task, now).ok) ??
      g.animals.find((a) => canApply(a, task, now).ok) ??
      g.animals[0]
    ui.setTool(task)
    ui.setFocus({ animalId: target.id, tool: task })
    ui.say(`guide.hint.${task}`, { name: animalName(target) }, 'info', 8000)
    ui.go('farm')
  }

  return (
    <div className="screen quests-screen">
      {/* Görev Panosu: saçağın altındaki ahşap panoya iğnelenmiş görev kartları. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 390, height: roofH, overflow: 'hidden', zIndex: 2 }}>
        <QuestsRoof style={{ position: 'absolute', left: 0, bottom: 0 }} />
        <div style={{ position: 'absolute', left: 284, bottom: 44 }}>
          <Bilge size={86} mood="happy" />
        </div>
      </div>
      <div className="scroll" style={{ position: 'absolute', inset: `${roofH}px 0 84px 0` }}>
        <div style={{ padding: '18px 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h1 className="display" style={{ fontWeight: 800, fontSize: 30, lineHeight: '34px' }}>
              {t('task.title')}
            </h1>
            <p style={{ marginTop: 4, fontSize: 17, lineHeight: 1.35 }}>{t('task.subtitle')}</p>
          </div>

          <div className="card pinned" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span className="display" style={{ fontWeight: 700, fontSize: 18, whiteSpace: 'nowrap' }}>
                {t('task.bonusTitle')}
              </span>
              <span style={{ display: 'flex', gap: 6 }}>
                <span className="chip attention" style={{ height: 30, padding: '0 10px', gap: 4 }}>
                  <Icon name="basak" size={16} strokeWidth={2.2} />
                  {t('task.reward', { n: BONUS_REWARD.basak })}
                </span>
                <span className="chip" style={{ height: 30, padding: '0 10px', gap: 4, background: '#FCE7A8', color: 'var(--wheat-800)' }}>
                  <StarIcon size={16} />+{BONUS_REWARD.stars}
                </span>
              </span>
            </div>
            <div role="img" aria-label={t('task.bonusAria', { n: done })} style={{ display: 'flex', gap: 8 }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ flex: 1, height: 12, borderRadius: 6, background: i < done ? 'var(--grass-500)' : 'var(--parchment-300)', transition: 'background 400ms' }} />
              ))}
            </div>
            <span style={{ fontSize: 15, color: g.tasks.bonusClaimed ? 'var(--grass-700)' : 'var(--ink-600)', fontWeight: g.tasks.bonusClaimed ? 700 : 400 }}>
              {g.tasks.bonusClaimed ? t('task.bonusDone') : t('task.progress', { done, total: 3 })}
            </span>
          </div>

          <ul style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {TASKS.map((task) => {
              const isDone = g.tasks[task.id]
              const label = t(`task.${task.id}`)
              return (
                <li key={task.id} className="pinned" style={{ minHeight: 92, padding: '0 14px', borderRadius: 24, background: isDone ? 'var(--grass-100)' : '#FFFFFF', border: `2px solid ${isDone ? 'var(--grass-200)' : 'var(--parchment-200)'}`, display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ width: 56, height: 56, borderRadius: 18, background: task.tile, color: task.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                    <Icon name={TOOL_ICON[task.id]} size={30} />
                  </span>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, padding: '10px 0' }}>
                    <span className="display" style={{ fontWeight: 700, fontSize: 19, lineHeight: '24px' }}>
                      {label}
                    </span>
                    <span style={{ fontSize: 15, color: isDone ? 'var(--grass-700)' : 'var(--ink-600)', fontWeight: isDone ? 700 : 400 }}>
                      {isDone ? t('task.doneReward', { n: TASK_REWARD[task.id] }) : t('task.reward', { n: TASK_REWARD[task.id] })}
                    </span>
                  </div>
                  {isDone ? (
                    <span role="img" aria-label={t('task.done')} style={{ width: 40, height: 40, borderRadius: 20, background: 'var(--grass-500)', color: 'var(--cream-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                      <Icon name="check" size={22} strokeWidth={3} />
                    </span>
                  ) : (
                    <button className="btn btn-secondary btn-sm" aria-label={t('task.showAria', { task: label })} onClick={() => show(task.id)} style={{ flex: 'none' }}>
                      <Icon name="search" size={18} strokeWidth={2.4} />
                      {t('task.show')}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>

          <div style={{ padding: '12px 14px', borderRadius: 20, background: 'var(--sky-100)', border: '2px solid #BFE0F2', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 40, height: 40, borderRadius: 20, background: '#FFFFFF', color: 'var(--sky-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
              <Icon name="bulb" size={22} />
            </span>
            <p style={{ fontSize: 16, lineHeight: 1.35 }}>{t(tip)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
