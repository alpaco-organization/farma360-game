export const DESIGN_W = 390
export const DESIGN_H = 844
/** Sahnenin düzgün göründüğü en kısa mantıksal yükseklik. */
export const MIN_H = 640
const MAX_SCALE = 1.2
/** Geniş ekranda sahnenin çevresinde kalan üst ve alt boşluk. */
export const FRAME_PAD = 16

export interface StageFit {
  /** Mantıksal sahne yüksekliği (tasarım px). Telefonlarda ekran oranına göre değişir. */
  h: number
  scale: number
  /** Geniş ekran: sahne telefon çerçevesi gibi ortada durur. */
  desktop: boolean
}

/**
 * 390 px genişliğindeki sahneyi pencereye sığdırır. Her boyutta sahnenin tamamı görünür:
 * dar ekranda genişliğe oturur; pencere kısaysa küçülür, alt menü asla kesilmez.
 */
export function fitStage(vw: number, vh: number): StageFit {
  const desktop = vw >= 600
  if (desktop) {
    const avail = Math.max(120, vh - FRAME_PAD * 2)
    // Kısa pencerede sahne de kısalır ki arayüz fazla küçülmesin.
    const h = Math.min(DESIGN_H, Math.max(MIN_H, Math.round(avail / 0.78)))
    return { scale: Math.min(avail / h, MAX_SCALE), h, desktop }
  }
  let scale = Math.min(vw / DESIGN_W, MAX_SCALE)
  let h = Math.round(vh / scale)
  if (h < MIN_H) {
    h = MIN_H
    scale = vh / MIN_H
  }
  return { scale, h, desktop }
}
