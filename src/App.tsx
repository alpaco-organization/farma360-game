import { useEffect, useRef } from 'react'
import i18n, { applyLanguage } from './i18n'
import { animalName } from './i18n/names'
import { sacrificeStatus } from './core/rules'
import { useGame } from './store/gameStore'
import { TAB_SCREENS, useUI } from './store/uiStore'
import { TIME_SCALE, haptic, prefersReducedMotion, sfx } from './systems/feedback'
import { AlbumScene } from './scenes/AlbumScene'
import { BayramScene } from './scenes/BayramScene'
import { EventScene } from './scenes/event/EventScene'
import { FarmScene } from './scenes/FarmScene'
import { HomeScene } from './scenes/HomeScene'
import { ParentGate } from './scenes/ParentGate'
import { ParentPanel } from './scenes/ParentPanel'
import { QuestsScene } from './scenes/QuestsScene'
import { ResultsScene } from './scenes/ResultsScene'
import { Stage } from './ui/Stage'
import { ActivityPill, BottomNav, Toast } from './ui/parts'

function runTick() {
  const game = useGame.getState()
  const before = game.profiles.find((p) => p.id === game.activeId)?.game
  const { completions, newCards } = game.tick(Date.now())
  const ui = useUI.getState()
  for (const c of completions) {
    const a = before?.animals.find((x) => x.id === c.animalId)
    ui.say(`care.${c.kind}`, { name: a ? animalName(a) : '' }, 'success', 6500)
    const basak = c.rewards.reduce((s, r) => s + r.basak, 0)
    ui.pushFx({ animalId: c.animalId, action: c.action, basak })
    if (c.rewards.some((r) => r.bonus)) {
      sfx.reward()
      ui.showToast('task.bonusDone')
    } else sfx.success()
    haptic()
  }
  for (const card of newCards) ui.showToast('valueCard.new', { title: i18n.t(`valueCard.${card}.title`) })
}

export function App() {
  const screen = useUI((s) => s.screen)
  const lang = useGame((s) => s.settings.lang)
  const reduce = useGame((s) => s.settings.reduceMotion)
  const textSize = useGame((s) => s.settings.textSize)
  const pendingAt = useGame((s) => {
    const g = s.profiles.find((p) => p.id === s.activeId)?.game
    const times = g?.animals.filter((a) => a.pendingAction).map((a) => a.busyUntil) ?? []
    return times.length ? Math.min(...times) : 0
  })
  const readyIds = useGame((s) =>
    (s.profiles.find((p) => p.id === s.activeId)?.game.animals ?? [])
      .filter((a) => sacrificeStatus(a).ready)
      .map((a) => a.id)
      .join(','),
  )
  const prevReady = useRef(readyIds)

  useEffect(() => {
    applyLanguage(lang)
    document.title = i18n.t('app.title')
    if (lang === 'ar') {
      void import('@fontsource/baloo-bhaijaan-2/600.css')
      void import('@fontsource/baloo-bhaijaan-2/700.css')
    }
  }, [lang])

  useEffect(() => {
    runTick()
    const id = window.setInterval(runTick, 1000)
    const onVis = () => document.visibilityState === 'visible' && runTick()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  useEffect(() => {
    if (!pendingAt) return
    const id = window.setTimeout(runTick, Math.max(0, pendingAt - Date.now()) + 15)
    return () => window.clearTimeout(id)
  }, [pendingAt])

  useEffect(() => {
    const prev = new Set(prevReady.current.split(',').filter(Boolean))
    const fresh = readyIds.split(',').filter((id) => id && !prev.has(id))
    prevReady.current = readyIds
    if (fresh.length) {
      const g = useGame.getState().profiles.find((p) => p.id === useGame.getState().activeId)?.game
      const a = g?.animals.find((x) => x.id === fresh[0])
      if (a) {
        window.setTimeout(() => {
          useUI.getState().say('guide.eventReady', { name: animalName(a) }, 'success', 9000)
          sfx.reward()
        }, 1600)
      }
    }
  }, [readyIds])

  const cls = [prefersReducedMotion() || reduce === 'on' ? 'reduce-motion' : '', textSize === 'large' ? 'text-large' : ''].join(' ')
  const isTab = TAB_SCREENS.includes(screen)

  return (
    <Stage className={cls}>
      {/* Her menü kendi sahnesidir: sahne değişince yenisi yumuşak bir geçişle gelir, alt menü yerinde kalır. */}
      <div key={screen} className="scene-layer">
        {screen === 'home' && <HomeScene />}
        {screen === 'farm' && <FarmScene />}
        {screen === 'quests' && <QuestsScene />}
        {screen === 'album' && <AlbumScene />}
        {screen === 'bayram' && <BayramScene />}
        {screen === 'event' && <EventScene />}
        {screen === 'results' && <ResultsScene />}
        {screen === 'parent' && <ParentPanel />}
      </div>
      {isTab && screen !== 'farm' && <ActivityPill timeScale={TIME_SCALE} />}
      {isTab && <BottomNav current={screen} />}
      <ParentGate />
      <Toast />
    </Stage>
  )
}
