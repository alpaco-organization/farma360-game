import type { GameState, ValueCardId } from './types'

export const LEAVES_PER_LEVEL = 10
export const LEAVES = { action: 1, bonus: 2, event: 3 } as const

export function treeLevel(leaves: number): { level: number; leftToNext: number; progress: number } {
  const level = 1 + Math.floor(leaves / LEAVES_PER_LEVEL)
  const into = leaves % LEAVES_PER_LEVEL
  return { level, leftToNext: LEAVES_PER_LEVEL - into, progress: into / LEAVES_PER_LEVEL }
}

/** Albüm sırası. İlk ikisinin metni mevcut prototipten gelir; diğerleri içerik onayı bekler. */
export const VALUE_CARDS: ValueCardId[] = ['paylasma', 'merhamet', 'sorumluluk', 'temizlik', 'sabir', 'sukur']

/** Bir oyun durumunda yeni açılması gereken kartlar. */
export function cardsToUnlock(g: GameState, flags: { calmDone?: boolean } = {}): ValueCardId[] {
  const want: ValueCardId[] = []
  if (g.eventsCompleted >= 1) want.push('paylasma')
  if (flags.calmDone) want.push('merhamet')
  if (g.tasks.bonusClaimed) want.push('sorumluluk')
  if (g.stats.cleans >= 5) want.push('temizlik')
  if (g.stats.actions >= 15) want.push('sabir')
  if (g.eventsCompleted >= 2) want.push('sukur')
  return want.filter((c) => !g.cards.includes(c))
}
