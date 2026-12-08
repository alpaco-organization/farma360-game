import type { Lang } from './types'

const TR_ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz']
const TR_TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan']

const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

const AR_ONES = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة']
const AR_TEENS = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر']
const AR_TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون']

/** 1–99 arası sayıları yazıya çevirir (ebeveyn kapısı için). */
export function numberToWords(n: number, lang: Lang): string {
  if (!Number.isInteger(n) || n < 0 || n > 99) throw new Error('0–99 arası olmalı')
  if (lang === 'tr') {
    if (n === 0) return 'sıfır'
    const t = TR_TENS[Math.floor(n / 10)]
    const o = TR_ONES[n % 10]
    return [t, o].filter(Boolean).join(' ')
  }
  if (lang === 'en') {
    if (n < 20) return EN_ONES[n]
    const o = n % 10
    return EN_TENS[Math.floor(n / 10)] + (o ? '-' + EN_ONES[o] : '')
  }
  if (n < 10) return AR_ONES[n]
  if (n < 20) return AR_TEENS[n - 10]
  const o = n % 10
  return o ? `${AR_ONES[o]} و${AR_TENS[Math.floor(n / 10)]}` : AR_TENS[Math.floor(n / 10)]
}

/** İki basamaklı × tek basamaklı rastgele soru. */
export function makeGateQuestion(rand: () => number): { a: number; b: number; answer: number } {
  const a = 12 + Math.floor(rand() * 87)
  const b = 3 + Math.floor(rand() * 7)
  return { a, b, answer: a * b }
}
