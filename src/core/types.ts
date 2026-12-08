export type Species = 'koyun' | 'tavuk' | 'dana'
export type ActionType = 'feed' | 'water' | 'clean' | 'love'
export type CareAction = Exclude<ActionType, 'love'>
export type NeedKey = 'hunger' | 'thirst' | 'clean' | 'love'
export type Mood = 'neutral' | 'happy' | 'sleepy'
export type Avatar = 'kuzu' | 'civciv' | 'buzagi' | 'leylek'
export type Lang = 'tr' | 'en' | 'ar'
export type Basket = 'fakir' | 'komsu' | 'aile'
export type ValueCardId = 'paylasma' | 'merhamet' | 'sorumluluk' | 'temizlik' | 'sabir' | 'sukur'

export interface Animal {
  id: string
  species: Species
  /** Aynı türden kaçıncı hayvan (1'den başlar). 2 ve sonrası adın yanında görünür: "Koyun 2". */
  no: number
  /** Tokluk: yem verildikçe artar (eski prototipte "hunger" adıyla tutuluyordu). */
  hunger: number
  thirst: number
  clean: number
  love: number
  /** Bağ puanı; 2 puan = 1 kalp, en fazla 5 kalp. */
  bond: number
  eligible: boolean
  lastAction: ActionType | ''
  pendingAction: ActionType | null
  busyUntil: number
  cooldownUntil: number
  happyUntil: number
  /** Süren (ya da son) işlemin başladığı an; yürüme ve geri sayım buna göre hesaplanır. */
  actionStart: number
  /** Bakım noktasında (yemlik, suluk, yıkama teknesi) durduğu yerin sırası. */
  spot: number
  /** Çiftliğe katıldığı an (ahırdan çıkış canlandırması için). */
  joinedAt: number
}

export interface Tasks {
  feed: boolean
  water: boolean
  clean: boolean
  bonusClaimed: boolean
}

export interface QuizProgress {
  /** Soru kimliği → Leitner kutusu (0 = yeni, 4 = ustalaştı). */
  boxes: Record<string, number>
  answered: number
  correct: number
}

export interface GameState {
  day: number
  basak: number
  stars: number
  animals: Animal[]
  tasks: Tasks
  eventsCompleted: number
  shareSize: number
  cards: ValueCardId[]
  leaves: number
  quiz: QuizProgress
  stats: { actions: number; cleans: number; playMs: number }
  /** Sonradan eklenen hayvan sayısı (ilki hediyedir). */
  adoptions: number
  lastTick: number
}

export interface Profile {
  id: string
  avatar: Avatar
  createdAt: number
  game: GameState
}

export interface Settings {
  sound: boolean
  voice: boolean
  reduceMotion: 'system' | 'on' | 'off'
  lang: Lang
  textSize: 'normal' | 'large'
}

export interface RewardEvent {
  basak: number
  stars: number
  task?: CareAction
  bonus?: boolean
}
