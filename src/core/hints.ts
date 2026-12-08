import { nextNeed, sacrificeStatus, speciesAllowed, careScore } from './rules'
import type { ActionType, Animal, GameState } from './types'

export interface Hint {
  /** i18n anahtarı */
  key: string
  params?: Record<string, string>
  animalId?: string
  tool?: ActionType
}

/**
 * Bilge'nin ipucu motoru. Öncelik:
 * 1) Bayram Yeri'ne hazır hayvan, 2) kurbanlık türlerde hazırlığa en yakın adım, 3) diğer bakım, 4) bekleme ya da tebrik.
 */
export function pickHint(g: GameState, now: number, nameOf: (a: Animal) => string): Hint {
  const ready = g.animals.find((a) => sacrificeStatus(a).ready)
  if (ready) return { key: 'guide.eventReady', params: { name: nameOf(ready) }, animalId: ready.id }

  const candidates = g.animals
    .filter((a) => a.busyUntil <= now && a.cooldownUntil <= now)
    .map((a) => ({ a, need: nextNeed(a) }))
    .filter((x): x is { a: Animal; need: ActionType } => x.need !== null)
    .sort((x, y) => {
      const ex = speciesAllowed(x.a.species) && x.a.eligible ? 0 : 1
      const ey = speciesAllowed(y.a.species) && y.a.eligible ? 0 : 1
      if (ex !== ey) return ex - ey
      const lx = x.need === 'love' ? 1 : 0
      const ly = y.need === 'love' ? 1 : 0
      if (lx !== ly) return lx - ly
      return careScore(x.a) - careScore(y.a)
    })

  const top = candidates[0]
  if (top) {
    // "Koyunun yünü kirli" cümlesi tek koyun varken kullanılır; birden çok koyunda adıyla söylenir.
    const onlySheep = top.a.species === 'koyun' && g.animals.filter((x) => x.species === 'koyun').length === 1
    const key = top.need === 'clean' && onlySheep ? 'guide.hint.clean_sheep' : `guide.hint.${top.need}`
    return { key, params: { name: nameOf(top.a) }, animalId: top.a.id, tool: top.need }
  }
  if (g.animals.some((a) => a.busyUntil > now || a.cooldownUntil > now)) return { key: 'guide.wait' }
  return { key: 'guide.allHappy' }
}
