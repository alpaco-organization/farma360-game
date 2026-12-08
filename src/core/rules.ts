import type { ActionType, Animal, CareAction, GameState, Mood, RewardEvent, Species, Tasks } from './types'

/* Eski prototipten birebir taşınan sabitler (docs/GDD.md › Korunan kurallar). */
export const ACTION_DURATION = 3000
export const ACTION_COOLDOWN = 4000
export const ACTION_GAIN = 20
export const FEED_AFTER_CLEAN_PENALTY = 18
export const WATER_MIN_HUNGER = 45
export const CLEAN_MIN_HUNGER = 60
export const CLEAN_MIN_THIRST = 50
export const READY = { hunger: 60, thirst: 50, clean: 55, careScore: 60 } as const
export const TASK_REWARD: Record<CareAction, number> = { feed: 10, water: 10, clean: 5 }
export const BONUS_REWARD = { basak: 20, stars: 1 } as const
export const SHARE_REWARD = { basak: 30, stars: 1 } as const
export const QUIZ_REWARD = 10
export const ALLOWED_SPECIES = ['koyun', 'keci', 'inek', 'dana', 'manda', 'deve']

/* Yeni kurallar (GDD). */
export const NEED_FLOOR = 25
export const NEED_MAX = 100
export const NEW_DAY_DROP = 15
export const LOVE_GAIN = 20
export const BOND_MAX_POINTS = 10
/** Dakikada düşüş. Taban 25'in altına inmez. */
export const DECAY_PER_MIN = { hunger: 1.4, thirst: 1.8, clean: 0.9, love: 1.1 } as const

export const SPECIES_ORDER: Species[] = ['koyun', 'dana', 'tavuk']

/* Çiftlik düzeni: hayvan bakım noktasına yürür, işini orada yapar, yerine döner. */
/** Bakım noktasına yürüme süresi. İşlem süresine eklenir; dönüş dinlenme süresinin içinde olur. */
export const WALK_MS = 900
export const MAX_ANIMALS = 6
/** Yeni hayvanın Başak bedeli. İlk eklenen hayvan Bilge'den hediyedir. */
export const ADOPT_COST: Record<Species, number> = { tavuk: 15, koyun: 25, dana: 35 }

/** Yem, su ve temizlik bir bakım noktasında yapılır; sevgi hayvanın durduğu yerde. */
export function usesStation(action: ActionType | ''): action is CareAction {
  return action === 'feed' || action === 'water' || action === 'clean'
}

const idle = { lastAction: '' as const, pendingAction: null, busyUntil: 0, cooldownUntil: 0, happyUntil: 0, actionStart: 0, spot: 0, joinedAt: 0 }

export function createAnimals(): Animal[] {
  const base = { ...idle, no: 1 }
  return [
    { ...base, id: 'koyun', species: 'koyun', hunger: 65, thirst: 55, clean: 50, love: 40, bond: 6, eligible: true },
    { ...base, id: 'tavuk', species: 'tavuk', hunger: 45, thirst: 30, clean: 70, love: 50, bond: 2, eligible: false },
    { ...base, id: 'dana', species: 'dana', hunger: 80, thirst: 70, clean: 35, love: 45, bond: 4, eligible: true },
  ]
}

export function createTasks(): Tasks {
  return { feed: false, water: false, clean: false, bonusClaimed: false }
}

export function createGame(now: number): GameState {
  return {
    day: 1,
    basak: 0,
    stars: 0,
    animals: createAnimals(),
    tasks: createTasks(),
    eventsCompleted: 0,
    shareSize: 6,
    cards: [],
    leaves: 12,
    quiz: { boxes: {}, answered: 0, correct: 0 },
    stats: { actions: 0, cleans: 0, playMs: 0 },
    adoptions: 0,
    lastTick: now,
  }
}

/** Eski kayıtları (sürüm 1: sabit üç hayvan) yeni alanlarla tamamlar. Var olan değerlere dokunmaz. */
export function normalizeGame(g: GameState): GameState {
  const seen: Partial<Record<Species, number>> = {}
  const animals = (g.animals ?? []).map((a) => {
    const no = a.no ?? (seen[a.species] ?? 0) + 1
    seen[a.species] = Math.max(seen[a.species] ?? 0, no)
    return { ...a, no, actionStart: a.actionStart ?? 0, spot: a.spot ?? 0, joinedAt: a.joinedAt ?? 0 }
  })
  return { ...g, animals, adoptions: g.adoptions ?? Math.max(0, animals.length - 3) }
}

export function adoptCost(g: Pick<GameState, 'adoptions'>, species: Species): number {
  return g.adoptions === 0 ? 0 : ADOPT_COST[species]
}

export type AdoptResult = { ok: true; game: GameState; animal: Animal; cost: number } | { ok: false; reason: 'full' | 'basak'; missing: number }

/** Çiftliğe yeni hayvan katar: yer ve Başak yeterliyse bedelini düşer, hayvanı sona ekler. */
export function adoptAnimal(g: GameState, species: Species, now: number): AdoptResult {
  if (g.animals.length >= MAX_ANIMALS) return { ok: false, reason: 'full', missing: 0 }
  const cost = adoptCost(g, species)
  if (g.basak < cost) return { ok: false, reason: 'basak', missing: cost - g.basak }
  const no = g.animals.filter((a) => a.species === species).reduce((m, a) => Math.max(m, a.no), 0) + 1
  let id = `${species}-${no}`
  while (g.animals.some((a) => a.id === id)) id = `${id}x`
  const animal: Animal = { ...idle, id, species, no, hunger: 50, thirst: 45, clean: 60, love: 45, bond: 0, eligible: speciesAllowed(species), joinedAt: now }
  return { ok: true, cost, animal, game: { ...g, basak: g.basak - cost, adoptions: g.adoptions + 1, animals: [...g.animals, animal] } }
}

/** Aynı bakım noktasını o an kullanan hayvanların tutmadığı ilk yer. */
export function freeSpot(animals: Animal[], action: ActionType, now: number): number {
  const taken = new Set(animals.filter((a) => a.pendingAction === action && a.busyUntil > now).map((a) => a.spot))
  let i = 0
  while (taken.has(i)) i += 1
  return i
}

const clamp = (v: number, lo = 0, hi = NEED_MAX) => Math.max(lo, Math.min(hi, v))

export function careScore(a: Pick<Animal, 'hunger' | 'thirst' | 'clean'>): number {
  return Math.round((a.hunger + a.thirst + a.clean) / 3)
}

export function speciesAllowed(species: Species): boolean {
  return ALLOWED_SPECIES.includes(species)
}

export type SacrificeReason = 'species' | 'ineligible' | 'care' | 'ready'

export function sacrificeStatus(a: Animal): { ready: boolean; careScore: number; reason: SacrificeReason } {
  const score = careScore(a)
  const speciesOk = speciesAllowed(a.species)
  const healthy = a.hunger >= READY.hunger && a.thirst >= READY.thirst && a.clean >= READY.clean
  const ready = a.eligible && speciesOk && healthy && score >= READY.careScore
  const reason: SacrificeReason = !speciesOk ? 'species' : !a.eligible ? 'ineligible' : !ready ? 'care' : 'ready'
  return { ready, careScore: score, reason }
}

export type BlockReason = 'busy' | 'cooldown' | 'waterBlocked' | 'cleanBlocked'

export function canApply(a: Animal, action: ActionType, now: number): { ok: true } | { ok: false; reason: BlockReason } {
  if (a.busyUntil > now) return { ok: false, reason: 'busy' }
  if (a.cooldownUntil > now) return { ok: false, reason: 'cooldown' }
  if (action === 'water' && a.hunger < WATER_MIN_HUNGER) return { ok: false, reason: 'waterBlocked' }
  if (action === 'clean' && (a.hunger < CLEAN_MIN_HUNGER || a.thirst < CLEAN_MIN_THIRST)) return { ok: false, reason: 'cleanBlocked' }
  return { ok: true }
}

/**
 * İşlemi başlatır. travelMs, hayvanın bakım noktasına yürüme süresidir (çiftlik sahnesinde WALK_MS);
 * işlem süresinin (3 sn) önüne eklenir. spot, noktada duracağı yerin sırasıdır.
 */
export function startAction(a: Animal, action: ActionType, now: number, timeScale = 1, travelMs = 0, spot = 0): Animal {
  const dur = (travelMs + ACTION_DURATION) / timeScale
  const cool = ACTION_COOLDOWN / timeScale
  return { ...a, pendingAction: action, actionStart: now, spot, busyUntil: now + dur, cooldownUntil: now + dur + cool, happyUntil: now + dur + cool }
}

export type CompletionKind = 'fed' | 'fedDirty' | 'watered' | 'cleaned' | 'loved'

/** İşlem süresi dolduğunda değerleri uygular. Eski prototipteki sıra kuralı korunur. */
export function completeAction(a: Animal): { animal: Animal; kind: CompletionKind } | null {
  const action = a.pendingAction
  if (!action) return null
  const next: Animal = { ...a, pendingAction: null, lastAction: action }
  let kind: CompletionKind
  switch (action) {
    case 'feed':
      next.hunger = clamp(a.hunger + ACTION_GAIN)
      if (a.lastAction === 'clean') {
        next.clean = clamp(a.clean - FEED_AFTER_CLEAN_PENALTY)
        kind = 'fedDirty'
      } else kind = 'fed'
      break
    case 'water':
      next.thirst = clamp(a.thirst + ACTION_GAIN)
      kind = 'watered'
      break
    case 'clean':
      next.clean = clamp(a.clean + ACTION_GAIN)
      kind = 'cleaned'
      break
    case 'love':
      next.love = clamp(a.love + LOVE_GAIN)
      next.bond = Math.min(BOND_MAX_POINTS, a.bond + 1)
      kind = 'loved'
      break
  }
  return { animal: next, kind }
}

/** Görev tamamlama ve ödüller (eski prototip: +10, +10, +5; üçü bitince +20 ve 1 yıldız). */
export function applyTask(tasks: Tasks, action: ActionType): { tasks: Tasks; rewards: RewardEvent[] } {
  if (action === 'love' || tasks[action]) return { tasks, rewards: [] }
  const next: Tasks = { ...tasks, [action]: true }
  const rewards: RewardEvent[] = [{ basak: TASK_REWARD[action], stars: 0, task: action }]
  if (next.feed && next.water && next.clean && !next.bonusClaimed) {
    next.bonusClaimed = true
    rewards.push({ basak: BONUS_REWARD.basak, stars: BONUS_REWARD.stars, bonus: true })
  }
  return { tasks: next, rewards }
}

export function tasksDone(t: Tasks): number {
  return Number(t.feed) + Number(t.water) + Number(t.clean)
}

/**
 * Sıradaki doğru eylem. Kuralın reddedeceği bir eylemi asla önermez
 * (AUDIT ek borç 1: eski ipucu açlık 45–59 iken su önerebiliyordu).
 */
export function nextNeed(a: Animal): ActionType | null {
  if (a.hunger < READY.hunger) return 'feed'
  if (a.thirst < READY.thirst) return 'water'
  if (a.clean < READY.clean) return 'clean'
  if (speciesAllowed(a.species) && a.eligible && careScore(a) < READY.careScore) {
    const options: [ActionType, number][] = [
      ['feed', a.hunger],
      ['water', a.thirst],
      ['clean', a.clean],
    ]
    options.sort((x, y) => x[1] - y[1])
    return options[0][0]
  }
  if (a.love < 50) return 'love'
  return null
}

export function moodOf(a: Animal, now: number): Mood {
  if (a.happyUntil > now && !a.pendingAction) return 'happy'
  if (a.hunger < 28 || a.thirst < 28 || a.clean < 28) return 'sleepy'
  if (careScore(a) >= 75 && a.love >= 60) return 'happy'
  return 'neutral'
}

export function isDirty(a: Animal): boolean {
  return a.clean < READY.clean
}

export function hearts(a: Animal): number {
  return Math.min(5, Math.floor(a.bond / 2))
}

/** İhmal hayvanı en fazla üzgün yapar: hiçbir ihtiyaç tabanın altına inmez. */
export function decayAnimal(a: Animal, dtMs: number): Animal {
  if (dtMs <= 0) return a
  const min = dtMs / 60000
  const drop = (v: number, rate: number) => (v <= NEED_FLOOR ? v : Math.max(NEED_FLOOR, v - rate * min))
  return {
    ...a,
    hunger: drop(a.hunger, DECAY_PER_MIN.hunger),
    thirst: drop(a.thirst, DECAY_PER_MIN.thirst),
    clean: drop(a.clean, DECAY_PER_MIN.clean),
    love: drop(a.love, DECAY_PER_MIN.love),
  }
}

/** Meydan etkinliği bitince yeni gün başlar (eski prototipte "Çiftliğe dön" günü artırırdı). */
export function startNewDay(g: GameState): GameState {
  const lower = (v: number) => Math.max(NEED_FLOOR, Math.min(v, NEED_MAX) - NEW_DAY_DROP)
  return {
    ...g,
    day: g.day + 1,
    tasks: createTasks(),
    animals: g.animals.map((a) => ({
      ...a,
      hunger: lower(a.hunger),
      thirst: lower(a.thirst),
      clean: lower(a.clean),
      love: lower(a.love),
      pendingAction: null,
      busyUntil: 0,
      cooldownUntil: 0,
      happyUntil: 0,
      actionStart: 0,
      spot: 0,
    })),
  }
}

export function roundNeeds<T extends Animal>(a: T): T {
  return { ...a, hunger: Math.round(a.hunger), thirst: Math.round(a.thirst), clean: Math.round(a.clean), love: Math.round(a.love) }
}
