import type { QuizProgress } from './types'

/** Mevcut prototipteki üç soru. Metinler i18n'de (quiz.q1 …). */
export interface QuizQuestion {
  id: 'q1' | 'q2' | 'q3'
  options: number
  correct: number
}

export const QUIZ: QuizQuestion[] = [
  { id: 'q1', options: 3, correct: 0 },
  { id: 'q2', options: 3, correct: 1 },
  { id: 'q3', options: 3, correct: 1 },
]

/** Leitner: en düşük kutudaki soru önce gelir; eşitlikte özgün sıra korunur. */
export function quizOrder(p: QuizProgress): QuizQuestion[] {
  return [...QUIZ].sort((a, b) => (p.boxes[a.id] ?? 0) - (p.boxes[b.id] ?? 0) || QUIZ.indexOf(a) - QUIZ.indexOf(b))
}

export function recordAnswer(p: QuizProgress, id: string, correct: boolean): QuizProgress {
  const box = p.boxes[id] ?? 0
  return {
    boxes: { ...p.boxes, [id]: correct ? Math.min(4, box + 1) : 0 },
    answered: p.answered + 1,
    correct: p.correct + (correct ? 1 : 0),
  }
}

/**
 * Tekbir cümlesinin iki mevcut yazımı. Kaynak gelene kadar birleştirilmez (needsReview).
 * A: eski quiz, B: eski 3. ve 4. adım.
 */
export const TEKBIR_VARIANTS = { quiz: 'Bismillah Allahu Ekber', event: 'Bismillahi Allahu Ekber' } as const
export const TEKBIR_NEEDS_REVIEW = true
