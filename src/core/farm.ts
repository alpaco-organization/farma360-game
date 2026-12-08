import { WALK_MS, usesStation } from './rules'
import type { Animal, CareAction, Species } from './types'

/*
 * Çiftlik sahnesinin yerleşimi (tasarım koordinatları: 390 × 844, y yukarıdan).
 * Bir "yer", hayvanın ayak noktasını (cx, fy) ve derinlik ölçeğini (k) verir.
 */
export interface Place {
  cx: number
  fy: number
  k: number
}

/** Hayvanın çizim kutusu (kare, px). Ayaklar kutu yüksekliğinin FOOT_RATIO kadar aşağısındadır. */
export const BOX: Record<Species, number> = { koyun: 132, dana: 146, tavuk: 92 }
export const FOOT_RATIO = 0.93
/** Başın üst noktası (kutu yüksekliğine oran): balon ve geri sayım rozeti buna göre konur. */
export const HEAD_TOP: Record<Species, number> = { koyun: 0.27, dana: 0.23, tavuk: 0.2 }

/**
 * Hayvanların durduğu yerler: önce ön sıra (sol, orta, sağ), sonra arka sıra (sol, sağ, orta).
 * Sıra, çiftliğe katılma sırasıdır; arka orta en son dolar, çünkü öndeki hayvanın tam arkasında kalır.
 */
export const HOME_SLOTS: readonly Place[] = [
  { cx: 92, fy: 548, k: 1 },
  { cx: 196, fy: 560, k: 1 },
  { cx: 298, fy: 544, k: 1 },
  { cx: 46, fy: 438, k: 0.84 },
  { cx: 344, fy: 436, k: 0.84 },
  { cx: 196, fy: 432, k: 0.84 },
]

/** Yeni hayvan ahır kapısından çıkar. */
export const BARN_DOOR: Place = { cx: 92, fy: 330, k: 0.5 }

/** Bakım noktaları araç rafıyla aynı sırada durur: yemlik, suluk, yıkama teknesi. */
export const STATIONS: Record<CareAction, { cx: number; fy: number; spots: readonly (readonly [number, number])[] }> = {
  feed: { cx: 72, fy: 634, spots: [[0, 0], [58, -4], [30, -28], [88, -28], [-18, -28], [58, -52]] },
  water: { cx: 195, fy: 634, spots: [[0, 0], [54, -4], [-54, -4], [27, -28], [-27, -28], [0, -52]] },
  clean: { cx: 318, fy: 634, spots: [[0, 0], [-58, -4], [-30, -28], [-88, -28], [18, -28], [-58, -52]] },
}
export const STATION_ORDER: CareAction[] = ['feed', 'water', 'clean']
/**
 * Hayvan noktanın arkasında durur ve çizim ayaklarını örter. Gövdesi görünsün diye biraz geride (yukarıda)
 * durur; tavuk küçük olduğundan daha da yukarıda, yemliğin ve teknenin içindeymiş gibi görünür.
 */
export const STATION_LIFT: Record<Species, number> = { koyun: 10, dana: 10, tavuk: 24 }

export function homeOf(index: number): Place {
  return HOME_SLOTS[Math.max(0, Math.min(index, HOME_SLOTS.length - 1))]
}

const FIELD_W = 390

/**
 * Bakım noktasının yatay konumu. Sağdan sola dillerde (mirror) araç rafı ters dizildiğinden
 * noktalar da ayna görüntüsüne geçer; böylece her araç yine kendi noktasının hizasında kalır.
 */
export function stationX(action: CareAction, mirror = false): number {
  return mirror ? FIELD_W - STATIONS[action].cx : STATIONS[action].cx
}

export function stationPlace(action: CareAction, spot: number, species: Species, mirror = false): Place {
  const st = STATIONS[action]
  const [dx, dy] = st.spots[Math.abs(spot) % st.spots.length]
  const cx = st.cx + dx
  return { cx: mirror ? FIELD_W - cx : cx, fy: st.fy + dy - STATION_LIFT[species], k: 1 }
}

/** going: noktaya yürüyor · acting: işlem sürüyor · returning: yerine dönüyor. */
export type Phase = 'idle' | 'going' | 'acting' | 'returning'

export function phaseOf(a: Animal, now: number, timeScale = 1): Phase {
  const walk = WALK_MS / timeScale
  const action = a.pendingAction ?? a.lastAction
  if (a.pendingAction && a.busyUntil > now) {
    return usesStation(a.pendingAction) && now < a.actionStart + walk ? 'going' : 'acting'
  }
  if (usesStation(action) && a.actionStart > 0 && a.busyUntil > 0 && now < a.busyUntil + walk) return 'returning'
  return 'idle'
}

/** Hayvanın o an hedeflediği yer ve çizim sırası (z: öndeki üstte). */
export function placeOf(a: Animal, index: number, now: number, timeScale = 1, mirror = false): { place: Place; phase: Phase; z: number } {
  const home = homeOf(index)
  const phase = phaseOf(a, now, timeScale)
  const action = a.pendingAction ?? a.lastAction
  if (phase === 'idle' || !usesStation(action)) return { place: home, phase, z: Math.round(home.fy) }
  const at = stationPlace(action, a.spot, a.species, mirror)
  // Dönerken hedef yuvadır; ama çizim sırası yürüyüş bitene kadar öndeki noktanınki kalır.
  // Sıra, noktadaki diziliş satırına göredir; türe özgü yükseltme sırayı değiştirmez.
  return { place: phase === 'returning' ? home : at, phase, z: Math.round(at.fy + STATION_LIFT[a.species]) }
}

/** Kutunun sol-alt köşeye göre kayması: ayak noktası (cx, fy) tam yerine gelsin. */
export function boxOffset(species: Species, place: Place, designH = 844): { x: number; y: number; size: number } {
  const size = BOX[species]
  return { size, x: place.cx - size / 2, y: -(designH - place.fy - size * (1 - FOOT_RATIO)) }
}
