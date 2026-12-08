import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { cardsToUnlock, LEAVES } from '../core/progress'
import { QUIZ_REWARD, SHARE_REWARD, WALK_MS, adoptAnimal, applyTask, canApply, completeAction, createGame, decayAnimal, freeSpot, normalizeGame, startAction, startNewDay, usesStation } from '../core/rules'
import type { AdoptResult, BlockReason, CompletionKind } from '../core/rules'
import { recordAnswer } from '../core/quiz'
import { nextShareSize } from '../core/share'
import type { ActionType, Avatar, GameState, Profile, RewardEvent, Settings, Species, ValueCardId } from '../core/types'

export const MAX_PROFILES = 4
export const AVATARS: Avatar[] = ['kuzu', 'civciv', 'buzagi', 'leylek']
const MAX_CATCH_UP_MS = 1000 * 60 * 60 * 72

export interface Completion {
  animalId: string
  action: ActionType
  kind: CompletionKind
  rewards: RewardEvent[]
}

export interface EventOutcome {
  basak: number
  stars: number
  newCards: ValueCardId[]
  treeBefore: number
  treeAfter: number
}

interface GameStore {
  version: number
  profiles: Profile[]
  activeId: string
  settings: Settings
  ensureProfile: () => void
  selectProfile: (id: string) => void
  addProfile: () => string | null
  removeProfile: (id: string) => void
  resetActive: () => void
  setSettings: (patch: Partial<Settings>) => void
  apply: (animalId: string, action: ActionType, now: number, timeScale: number) => { ok: true } | { ok: false; reason: BlockReason }
  adopt: (species: Species, now: number) => AdoptResult
  tick: (now: number) => { completions: Completion[]; newCards: ValueCardId[] }
  answerQuiz: (questionId: string, correct: boolean) => number
  unlockCards: (cards: ValueCardId[]) => ValueCardId[]
  finishEvent: (mistakes: number, calmDone: boolean) => EventOutcome
}

const newId = () => Math.random().toString(36).slice(2, 10)

function makeProfile(avatar: Avatar, now: number): Profile {
  return { id: newId(), avatar, createdAt: now, game: createGame(now) }
}

const defaultSettings: Settings = { sound: true, voice: true, reduceMotion: 'system', lang: 'tr', textSize: 'normal' }

const safeStorage = createJSONStorage(() => ({
  getItem: (k: string) => {
    try {
      return localStorage.getItem(k)
    } catch {
      return null
    }
  },
  setItem: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v)
    } catch {
      /* depolama kapalı olabilir: oyun bellekte sürer */
    }
  },
  removeItem: (k: string) => {
    try {
      localStorage.removeItem(k)
    } catch {
      /* yok say */
    }
  },
}))

export const useGame = create<GameStore>()(
  persist(
    (set, get) => {
      const active = (): Profile => {
        const s = get()
        return s.profiles.find((p) => p.id === s.activeId) ?? s.profiles[0]
      }
      const putGame = (g: GameState) =>
        set((s) => ({ profiles: s.profiles.map((p) => (p.id === s.activeId ? { ...p, game: g } : p)) }))

      return {
        version: 2,
        profiles: [],
        activeId: '',
        settings: defaultSettings,

        ensureProfile: () => {
          const s = get()
          if (s.profiles.length === 0) {
            const p = makeProfile('kuzu', Date.now())
            set({ profiles: [p], activeId: p.id })
          } else if (!s.profiles.some((p) => p.id === s.activeId)) {
            set({ activeId: s.profiles[0].id })
          }
        },

        selectProfile: (id) => set({ activeId: id }),

        addProfile: () => {
          const s = get()
          if (s.profiles.length >= MAX_PROFILES) return null
          const avatar = AVATARS.find((a) => !s.profiles.some((p) => p.avatar === a)) ?? 'kuzu'
          const p = makeProfile(avatar, Date.now())
          set({ profiles: [...s.profiles, p], activeId: p.id })
          return p.id
        },

        removeProfile: (id) => {
          const s = get()
          const rest = s.profiles.filter((p) => p.id !== id)
          if (rest.length === 0) {
            const p = makeProfile('kuzu', Date.now())
            set({ profiles: [p], activeId: p.id })
          } else set({ profiles: rest, activeId: s.activeId === id ? rest[0].id : s.activeId })
        },

        resetActive: () => putGame(createGame(Date.now())),

        setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

        apply: (animalId, action, now, timeScale) => {
          const g = active().game
          const a = g.animals.find((x) => x.id === animalId)
          if (!a) return { ok: false, reason: 'busy' }
          const check = canApply(a, action, now)
          if (!check.ok) return check
          // Yem, su ve temizlikte hayvan önce bakım noktasına yürür; noktadaki boş yere geçer.
          const travel = usesStation(action) ? WALK_MS : 0
          const spot = usesStation(action) ? freeSpot(g.animals, action, now) : 0
          putGame({ ...g, animals: g.animals.map((x) => (x.id === animalId ? startAction(x, action, now, timeScale, travel, spot) : x)) })
          return { ok: true }
        },

        adopt: (species, now) => {
          const r = adoptAnimal(active().game, species, now)
          if (r.ok) putGame(r.game)
          return r
        },

        tick: (now) => {
          const g = active().game
          const raw = now - g.lastTick
          const dt = Math.max(0, Math.min(raw, MAX_CATCH_UP_MS))
          const completions: Completion[] = []
          let { tasks, basak, stars, leaves } = g
          const stats = { ...g.stats }
          const animals = g.animals.map((a0) => {
            const a = decayAnimal(a0, dt)
            if (!a.pendingAction || a.busyUntil > now) return a
            const action = a.pendingAction
            const done = completeAction(a)
            if (!done) return a
            const t = applyTask(tasks, action)
            tasks = t.tasks
            for (const r of t.rewards) {
              basak += r.basak
              stars += r.stars
              if (r.bonus) leaves += LEAVES.bonus
            }
            stats.actions += 1
            if (action === 'clean') stats.cleans += 1
            leaves += LEAVES.action
            completions.push({ animalId: a.id, action, kind: done.kind, rewards: t.rewards })
            return done.animal
          })
          if (raw > 0 && raw < 5000) stats.playMs += raw
          const next: GameState = { ...g, animals, tasks, basak, stars, leaves, stats, lastTick: now }
          const newCards = cardsToUnlock(next)
          if (newCards.length) next.cards = [...next.cards, ...newCards]
          putGame(next)
          return { completions, newCards }
        },

        answerQuiz: (questionId, correct) => {
          const g = active().game
          const reward = correct ? QUIZ_REWARD : 0
          putGame({ ...g, quiz: recordAnswer(g.quiz, questionId, correct), basak: g.basak + reward })
          return reward
        },

        unlockCards: (cards) => {
          const g = active().game
          const fresh = cards.filter((c) => !g.cards.includes(c))
          if (fresh.length) putGame({ ...g, cards: [...g.cards, ...fresh] })
          return fresh
        },

        finishEvent: (mistakes, calmDone) => {
          const g = active().game
          const treeBefore = g.leaves
          let next: GameState = {
            ...g,
            eventsCompleted: g.eventsCompleted + 1,
            basak: g.basak + SHARE_REWARD.basak,
            stars: g.stars + SHARE_REWARD.stars,
            leaves: g.leaves + LEAVES.event,
            shareSize: nextShareSize(g.shareSize, mistakes),
          }
          const newCards = cardsToUnlock(next, { calmDone })
          next = { ...next, cards: [...next.cards, ...newCards] }
          next = startNewDay(next)
          putGame(next)
          return { basak: SHARE_REWARD.basak, stars: SHARE_REWARD.stars, newCards, treeBefore, treeAfter: next.leaves }
        },
      }
    },
    {
      // Anahtar, oyunun eski adından kalmadır; değişirse oyuncuların kayıtları kaybolur.
      name: 'bereket-ciftligi',
      version: 2,
      storage: safeStorage,
      partialize: (s) => ({ version: s.version, profiles: s.profiles, activeId: s.activeId, settings: s.settings }),
      // Sürüm 1 → 2: hayvanlara sıra numarası ve yürüme alanları, oyuna eklenen hayvan sayacı.
      migrate: (persisted) => {
        const s = (persisted ?? {}) as Partial<GameStore>
        return { ...s, version: 2, profiles: (s.profiles ?? []).map((p) => ({ ...p, game: normalizeGame(p.game) })) } as GameStore
      },
    },
  ),
)

export function useActiveGame(): GameState {
  return useGame((s) => (s.profiles.find((p) => p.id === s.activeId) ?? s.profiles[0])?.game)
}

export function useActiveProfile(): Profile | undefined {
  return useGame((s) => s.profiles.find((p) => p.id === s.activeId) ?? s.profiles[0])
}
