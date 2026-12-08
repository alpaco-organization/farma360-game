import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { DESIGN_H, FRAME_PAD, fitStage } from '../core/stage'
import type { StageFit } from '../core/stage'

export { DESIGN_H, DESIGN_W } from '../core/stage'

const StageCtx = createContext<StageFit>({ h: DESIGN_H, scale: 1, desktop: false })

export const useStage = () => useContext(StageCtx)

const measure = () => fitStage(window.innerWidth, window.innerHeight)

export function Stage({ children, className = '' }: { children: ReactNode; className?: string }) {
  const [info, setInfo] = useState<StageFit>(() => measure())
  useEffect(() => {
    const on = () => setInfo(measure())
    window.addEventListener('resize', on)
    window.addEventListener('orientationchange', on)
    return () => {
      window.removeEventListener('resize', on)
      window.removeEventListener('orientationchange', on)
    }
  }, [])
  return (
    <StageCtx.Provider value={info}>
      <div className={`viewport ${info.desktop ? 'desktop' : ''}`} style={info.desktop ? { paddingTop: FRAME_PAD } : undefined}>
        <div className={`stage ${className}`} style={{ height: info.h, transform: `scale(${info.scale})` }}>
          {children}
        </div>
      </div>
    </StageCtx.Provider>
  )
}
