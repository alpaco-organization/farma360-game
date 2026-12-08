import { create } from 'zustand'
import type { ShareState } from '../core/share'
import { createShare } from '../core/share'
import type { ActionType, ValueCardId } from '../core/types'
import type { EventOutcome } from './gameStore'

/** bayram: Bayram Yeri (etkinliğin giriş sahnesi) · event: etkinliğin beş adımı. */
export type Screen = 'home' | 'farm' | 'quests' | 'album' | 'bayram' | 'event' | 'results' | 'parent'
/** Alt menüsü olan sahneler. */
export const TAB_SCREENS: Screen[] = ['farm', 'quests', 'album', 'bayram']
export type Tone = 'info' | 'success' | 'soft'

export interface Feedback {
  key: string
  params?: Record<string, string>
  tone: Tone
  /** Gösterilmeye başlandığı an. */
  at: number
  until: number
}

export interface Fx {
  id: number
  animalId: string
  action: ActionType
  basak: number
}

export interface EventFlow {
  step: 1 | 2 | 3 | 4 | 5
  animalId: string | null
  quizIndex: number
  quizChoice: number | null
  quizPhase: 'quiz' | 'calm'
  calm: { pet: boolean; water: boolean; shade: boolean }
  share: ShareState
}

export interface GateState {
  open: boolean
  a: number
  b: number
  answer: number
  input: string
  attempts: number
  lockedUntil: number
  error: boolean
}

interface UIStore {
  screen: Screen
  tool: ActionType
  sheetId: string | null
  /** Hayvan ekleme penceresi açık mı? */
  adoptOpen: boolean
  feedback: Feedback | null
  fx: Fx[]
  shakeId: string | null
  focus: { animalId: string; tool: ActionType } | null
  event: EventFlow
  outcome: EventOutcome | null
  toast: { key: string; params?: Record<string, string> } | null
  gate: GateState
  sessionStart: number
  breakShown: boolean
  go: (s: Screen) => void
  setTool: (t: ActionType) => void
  openSheet: (id: string | null) => void
  openAdopt: (open: boolean) => void
  say: (key: string, params?: Record<string, string>, tone?: Tone, ms?: number) => void
  clearFeedback: () => void
  pushFx: (f: Omit<Fx, 'id'>) => void
  dropFx: (id: number) => void
  shake: (id: string) => void
  setFocus: (f: UIStore['focus']) => void
  startEvent: (shareSize: number) => void
  patchEvent: (p: Partial<EventFlow>) => void
  setOutcome: (o: EventOutcome | null) => void
  showToast: (key: string, params?: Record<string, string>) => void
  hideToast: () => void
  setGate: (p: Partial<GateState>) => void
  markBreak: () => void
}

let fxSeq = 1

const freshEvent = (size = 6): EventFlow => ({
  step: 1,
  animalId: null,
  quizIndex: 0,
  quizChoice: null,
  quizPhase: 'quiz',
  calm: { pet: false, water: false, shade: false },
  share: createShare(size),
})

export const useUI = create<UIStore>()((set) => ({
  screen: 'home',
  tool: 'feed',
  sheetId: null,
  adoptOpen: false,
  feedback: null,
  fx: [],
  shakeId: null,
  focus: null,
  event: freshEvent(),
  outcome: null,
  toast: null,
  gate: { open: false, a: 0, b: 0, answer: 0, input: '', attempts: 0, lockedUntil: 0, error: false },
  sessionStart: Date.now(),
  breakShown: false,
  go: (screen) => set({ screen, sheetId: null, adoptOpen: false }),
  setTool: (tool) => set({ tool }),
  openSheet: (sheetId) => set({ sheetId, adoptOpen: false }),
  openAdopt: (adoptOpen) => set({ adoptOpen, sheetId: null }),
  say: (key, params, tone = 'info', ms = 6000) => set({ feedback: { key, params, tone, at: Date.now(), until: Date.now() + ms } }),
  clearFeedback: () => set({ feedback: null }),
  pushFx: (f) => set((s) => ({ fx: [...s.fx, { ...f, id: fxSeq++ }] })),
  dropFx: (id) => set((s) => ({ fx: s.fx.filter((x) => x.id !== id) })),
  shake: (id) => {
    set({ shakeId: id })
    window.setTimeout(() => set((s) => (s.shakeId === id ? { shakeId: null } : s)), 500)
  },
  setFocus: (focus) => set({ focus }),
  startEvent: (shareSize) => set({ event: freshEvent(shareSize), outcome: null }),
  patchEvent: (p) => set((s) => ({ event: { ...s.event, ...p } })),
  setOutcome: (outcome) => set({ outcome }),
  showToast: (key, params) => set({ toast: { key, params } }),
  hideToast: () => set({ toast: null }),
  setGate: (p) => set((s) => ({ gate: { ...s.gate, ...p } })),
  markBreak: () => set({ breakShown: true }),
}))

export type { ValueCardId }
