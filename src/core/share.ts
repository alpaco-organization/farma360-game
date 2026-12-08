import type { Basket } from './types'

export const BASKETS: Basket[] = ['fakir', 'komsu', 'aile']
export const SHARE_SIZES = [3, 6, 9, 12] as const

export interface ShareState {
  size: number
  /** Paket kimliği → sepet. */
  placed: Record<string, Basket>
  selected: string | null
  message: ShareMessage
  mistakes: number
}

export type ShareMessage = 'intro' | 'tapBasket' | 'pickFirst' | 'basketFull' | 'next' | 'done'

export function parcelIds(size: number): string[] {
  return Array.from({ length: size }, (_, i) => `p${i + 1}`)
}

export function createShare(size: number): ShareState {
  return { size, placed: {}, selected: null, message: 'intro', mistakes: 0 }
}

export function capacity(size: number): number {
  return size / 3
}

export function countIn(s: ShareState, b: Basket): number {
  return Object.values(s.placed).filter((x) => x === b).length
}

export function remaining(s: ShareState): string[] {
  return parcelIds(s.size).filter((id) => !s.placed[id])
}

export function isDone(s: ShareState): boolean {
  return remaining(s).length === 0 && BASKETS.every((b) => countIn(s, b) === capacity(s.size))
}

export function selectParcel(s: ShareState, id: string): ShareState {
  if (s.placed[id]) return s
  return { ...s, selected: id, message: 'tapBasket' }
}

export function dropInto(s: ShareState, b: Basket): ShareState {
  if (!s.selected) return { ...s, message: 'pickFirst', mistakes: s.mistakes + 1 }
  if (countIn(s, b) >= capacity(s.size)) return { ...s, message: 'basketFull', mistakes: s.mistakes + 1 }
  const placed = { ...s.placed, [s.selected]: b }
  const next: ShareState = { ...s, placed, selected: null, message: 'next' }
  return isDone(next) ? { ...next, message: 'done' } : next
}

export function resetShare(s: ShareState): ShareState {
  return { ...createShare(s.size), mistakes: s.mistakes }
}

/** Dinamik zorluk: hatasız biten paylaşım bir sonrakini büyütür, çok hatalı olan küçültür. */
export function nextShareSize(size: number, mistakes: number): number {
  const i = SHARE_SIZES.indexOf(size as (typeof SHARE_SIZES)[number])
  const idx = i < 0 ? 1 : i
  if (mistakes === 0) return SHARE_SIZES[Math.min(SHARE_SIZES.length - 1, idx + 1)]
  if (mistakes >= 3) return SHARE_SIZES[Math.max(0, idx - 1)]
  return SHARE_SIZES[idx]
}
