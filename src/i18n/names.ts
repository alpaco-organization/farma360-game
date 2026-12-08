import type { Animal } from '../core/types'
import i18n from './index'

/**
 * Hayvanın ekranda görünen adı: türün adı, aynı türden birden çok hayvan varsa sıra numarasıyla
 * ("Koyun", "Koyun 2"). Ad her zaman yalın hâlde kullanılır; cümleler buna göre yazılmıştır.
 */
export function animalName(a: Pick<Animal, 'species' | 'no'>): string {
  const base = i18n.t(`animal.${a.species}`)
  return a.no > 1 ? `${base} ${a.no}` : base
}
