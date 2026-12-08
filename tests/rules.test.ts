import { describe, expect, it } from 'vitest'
import { HOME_SLOTS, STATIONS, boxOffset, phaseOf, placeOf, stationPlace, stationX } from '../src/core/farm'
import { pickHint } from '../src/core/hints'
import { numberToWords, makeGateQuestion } from '../src/core/numberWords'
import { cardsToUnlock, treeLevel } from '../src/core/progress'
import { quizOrder, recordAnswer } from '../src/core/quiz'
import {
  ACTION_COOLDOWN,
  ACTION_DURATION,
  ADOPT_COST,
  MAX_ANIMALS,
  NEED_FLOOR,
  WALK_MS,
  adoptAnimal,
  adoptCost,
  applyTask,
  canApply,
  completeAction,
  createAnimals,
  createGame,
  createTasks,
  decayAnimal,
  freeSpot,
  moodOf,
  nextNeed,
  normalizeGame,
  sacrificeStatus,
  startAction,
  startNewDay,
} from '../src/core/rules'
import { capacity, createShare, dropInto, isDone, nextShareSize, selectParcel } from '../src/core/share'
import { DESIGN_W, MIN_H, fitStage } from '../src/core/stage'
import type { Animal, GameState } from '../src/core/types'

const animal = (id: string): Animal => createAnimals().find((a) => a.id === id)!

describe('eski prototipten taşınan kurallar', () => {
  it('başlangıç kadrosu ve değerleri aynı', () => {
    const [k, t, d] = createAnimals()
    expect([k.hunger, k.thirst, k.clean, k.eligible]).toEqual([65, 55, 50, true])
    expect([t.hunger, t.thirst, t.clean, t.eligible]).toEqual([45, 30, 70, false])
    expect([d.hunger, d.thirst, d.clean, d.eligible]).toEqual([80, 70, 35, true])
  })

  it('başta hiçbir hayvan kurbanlık değil, tavuk tür gereği hiç olmaz', () => {
    for (const a of createAnimals()) expect(sacrificeStatus(a).ready).toBe(false)
    expect(sacrificeStatus(animal('tavuk')).reason).toBe('species')
  })

  it('koyun bir temizlikle uygun olur (65, 55, 70 → ortalama 63)', () => {
    const k = { ...animal('koyun'), clean: 70 }
    expect(sacrificeStatus(k)).toMatchObject({ ready: true, careScore: 63 })
  })

  it('eşikler sağlansa da ortalama 60 altındaysa uygun değil', () => {
    const k = { ...animal('koyun'), hunger: 60, thirst: 50, clean: 55 }
    expect(sacrificeStatus(k).ready).toBe(false)
  })

  it('aç hayvana su verilmez, yem ve su bitmeden temizlik yapılmaz', () => {
    const now = 1000
    expect(canApply({ ...animal('tavuk'), hunger: 44 }, 'water', now)).toEqual({ ok: false, reason: 'waterBlocked' })
    expect(canApply({ ...animal('tavuk'), hunger: 45 }, 'water', now)).toEqual({ ok: true })
    expect(canApply({ ...animal('koyun'), hunger: 59 }, 'clean', now)).toEqual({ ok: false, reason: 'cleanBlocked' })
    expect(canApply({ ...animal('koyun'), thirst: 49 }, 'clean', now)).toEqual({ ok: false, reason: 'cleanBlocked' })
  })

  it('işlem 3 sn sürer, ardından 4 sn dinlenme; +20 uygulanır', () => {
    const now = 0
    const started = startAction(animal('dana'), 'clean', now)
    expect(started.busyUntil).toBe(ACTION_DURATION)
    expect(started.cooldownUntil).toBe(ACTION_DURATION + ACTION_COOLDOWN)
    expect(canApply(started, 'feed', 1000)).toEqual({ ok: false, reason: 'busy' })
    expect(canApply(started, 'feed', 4000)).toEqual({ ok: false, reason: 'cooldown' })
    expect(completeAction(started)!.animal.clean).toBe(55)
  })

  it('temizlikten sonra yem verilirse temizlik 18 düşer', () => {
    const a = { ...animal('koyun'), lastAction: 'clean' as const, pendingAction: 'feed' as const, clean: 70 }
    const r = completeAction(a)!
    expect(r.kind).toBe('fedDirty')
    expect(r.animal.clean).toBe(52)
    expect(r.animal.hunger).toBe(85)
  })

  it('görev ödülleri +10, +10, +5 ve üçü bitince +20 ile 1 yıldız', () => {
    let t = createTasks()
    const total = { basak: 0, stars: 0 }
    for (const action of ['feed', 'water', 'clean'] as const) {
      const r = applyTask(t, action)
      t = r.tasks
      for (const x of r.rewards) {
        total.basak += x.basak
        total.stars += x.stars
      }
    }
    expect(total).toEqual({ basak: 45, stars: 1 })
    expect(applyTask(t, 'feed').rewards).toEqual([])
  })
})

describe('yeni kurallar', () => {
  it('ihtiyaçlar zamanla azalır ama 25 tabanının altına inmez', () => {
    const a = decayAnimal(animal('dana'), 1000 * 60 * 60 * 24)
    expect(Math.min(a.hunger, a.thirst, a.clean, a.love)).toBe(NEED_FLOOR)
  })

  it('ipucu kuralın reddedeceği eylemi önermez', () => {
    const a = { ...animal('tavuk'), hunger: 50, thirst: 20 }
    expect(nextNeed(a)).toBe('feed')
    const ready = { ...animal('koyun'), hunger: 60, thirst: 50, clean: 55 }
    expect(nextNeed(ready)).not.toBeNull()
  })

  it('Bilge önce kurbanlık türde hazırlığa yakın hayvanı önerir', () => {
    const g = createGame(0)
    const h = pickHint(g, 0, (a) => a.species)
    expect(h).toMatchObject({ key: 'guide.hint.clean_sheep', animalId: 'koyun', tool: 'clean' })
  })

  it('hazır hayvan olunca Bayram Yeri ipucu gelir', () => {
    const g = createGame(0)
    g.animals[0].clean = 70
    expect(pickHint(g, 0, (a) => a.species).key).toBe('guide.eventReady')
  })

  it('ruh hâli ifadeden okunur', () => {
    expect(moodOf(animal('koyun'), 0)).toBe('neutral')
    expect(moodOf({ ...animal('koyun'), hunger: 20 }, 0)).toBe('sleepy')
  })

  it('yeni günde görevler sıfırlanır, ihtiyaçlar biraz düşer', () => {
    const g = createGame(0)
    g.tasks.feed = true
    const n = startNewDay(g)
    expect(n.day).toBe(2)
    expect(n.tasks.feed).toBe(false)
    expect(n.animals[2].hunger).toBe(65)
  })

  it('paylaşım eşit olmadan bitmez, dolu sepet hata sayar', () => {
    let s = createShare(6)
    expect(capacity(6)).toBe(2)
    s = dropInto(s, 'aile')
    expect(s.message).toBe('pickFirst')
    for (const [p, b] of [['p1', 'fakir'], ['p2', 'fakir']] as const) s = dropInto(selectParcel(s, p), b)
    s = dropInto(selectParcel(s, 'p3'), 'fakir')
    expect(s.message).toBe('basketFull')
    for (const [p, b] of [['p3', 'komsu'], ['p4', 'komsu'], ['p5', 'aile'], ['p6', 'aile']] as const) s = dropInto(selectParcel(s, p), b)
    expect(isDone(s)).toBe(true)
    expect(s.mistakes).toBe(2)
  })

  it('zorluk hatasızlıkta büyür, çok hatada küçülür', () => {
    expect(nextShareSize(6, 0)).toBe(9)
    expect(nextShareSize(6, 1)).toBe(6)
    expect(nextShareSize(6, 4)).toBe(3)
    expect(nextShareSize(12, 0)).toBe(12)
  })

  it('Leitner sırası yanlış bilineni öne alır', () => {
    let p = { boxes: {}, answered: 0, correct: 0 }
    p = recordAnswer(p, 'q1', true)
    expect(quizOrder(p).map((q) => q.id)).toEqual(['q2', 'q3', 'q1'])
  })

  it('ağaç seviyesi ve kart açılışları', () => {
    expect(treeLevel(12)).toMatchObject({ level: 2, leftToNext: 8 })
    const g = createGame(0)
    g.eventsCompleted = 1
    g.tasks.bonusClaimed = true
    expect(cardsToUnlock(g, { calmDone: true })).toEqual(['paylasma', 'merhamet', 'sorumluluk'])
  })

  it('ebeveyn kapısı sayıları yazıya çevirir', () => {
    expect(numberToWords(17, 'tr')).toBe('on yedi')
    expect(numberToWords(6, 'tr')).toBe('altı')
    expect(numberToWords(42, 'en')).toBe('forty-two')
    const q = makeGateQuestion(() => 0.5)
    expect(q.a).toBeGreaterThanOrEqual(10)
    expect(q.answer).toBe(q.a * q.b)
  })
})

describe('çok hayvanlı çiftlik', () => {
  it('ilk hayvan hediyedir, sonrakiler Başak ister; aynı türe sıra numarası verilir', () => {
    let g = createGame(0)
    expect(adoptCost(g, 'dana')).toBe(0)
    const first = adoptAnimal(g, 'koyun', 100)
    if (!first.ok) throw new Error('ilk hayvan eklenemedi')
    g = first.game
    expect(first.cost).toBe(0)
    expect(first.animal).toMatchObject({ species: 'koyun', no: 2, eligible: true, joinedAt: 100 })
    expect(g.animals).toHaveLength(4)
    expect(adoptCost(g, 'tavuk')).toBe(ADOPT_COST.tavuk)
    expect(adoptAnimal(g, 'tavuk', 200)).toMatchObject({ ok: false, reason: 'basak', missing: ADOPT_COST.tavuk })
    g = { ...g, basak: 50 }
    const second = adoptAnimal(g, 'tavuk', 200)
    if (!second.ok) throw new Error('ikinci hayvan eklenemedi')
    expect(second.game.basak).toBe(50 - ADOPT_COST.tavuk)
    expect(second.animal).toMatchObject({ id: 'tavuk-2', no: 2, eligible: false })
    expect(new Set(second.game.animals.map((a) => a.id)).size).toBe(5)
  })

  it('çiftlik en fazla altı hayvan alır', () => {
    let g: GameState = { ...createGame(0), basak: 999 }
    for (let i = 0; i < MAX_ANIMALS - 3; i++) {
      const r = adoptAnimal(g, 'koyun', i)
      if (!r.ok) throw new Error('eklenemedi')
      g = r.game
    }
    expect(g.animals).toHaveLength(MAX_ANIMALS)
    expect(adoptAnimal(g, 'koyun', 9)).toMatchObject({ ok: false, reason: 'full' })
    expect(g.animals.filter((a) => a.species === 'koyun').map((a) => a.no)).toEqual([1, 2, 3, 4])
  })

  it('yemde hayvan yemliğe yürür, yer, döner; sevgi yerinde yapılır', () => {
    const fed = startAction(animal('koyun'), 'feed', 1000, 1, WALK_MS, 0)
    expect(fed.busyUntil).toBe(1000 + WALK_MS + ACTION_DURATION)
    expect(phaseOf(fed, 1000 + WALK_MS - 1)).toBe('going')
    expect(phaseOf(fed, 1000 + WALK_MS + 1)).toBe('acting')
    expect(placeOf(fed, 0, 1500).place).toEqual(stationPlace('feed', 0, 'koyun'))
    expect(stationPlace('feed', 0, 'tavuk').fy).toBeLessThan(stationPlace('feed', 0, 'koyun').fy)
    const done = completeAction(fed)!.animal
    expect(phaseOf(done, fed.busyUntil + 10)).toBe('returning')
    expect(placeOf(done, 0, fed.busyUntil + 10).place).toEqual(HOME_SLOTS[0])
    expect(placeOf(done, 0, fed.busyUntil + 10).z).toBe(STATIONS.feed.fy)
    expect(phaseOf(done, fed.busyUntil + WALK_MS + 1)).toBe('idle')

    const loved = startAction(animal('tavuk'), 'love', 0)
    expect(loved.busyUntil).toBe(ACTION_DURATION)
    expect(phaseOf(loved, 10)).toBe('acting')
    expect(placeOf(loved, 1, 10).place).toEqual(HOME_SLOTS[1])
  })

  it('aynı noktadaki hayvanlar farklı yerlere dizilir', () => {
    const [k, t, d] = createAnimals()
    const a1 = startAction(k, 'water', 0, 1, WALK_MS, freeSpot([k, t, d], 'water', 0))
    const a2 = startAction(d, 'water', 100, 1, WALK_MS, freeSpot([a1, t, d], 'water', 100))
    expect([a1.spot, a2.spot]).toEqual([0, 1])
    expect(stationPlace('water', a1.spot, 'koyun')).not.toEqual(stationPlace('water', a2.spot, 'koyun'))
    // İlki bitince boşalan yer yeniden kullanılır.
    expect(freeSpot([a1, t, a2], 'water', a1.busyUntil + 1)).toBe(0)
    expect(freeSpot([a1, t, a2], 'feed', 200)).toBe(0)
  })

  it('sağdan sola dillerde bakım noktaları araç rafıyla birlikte ayna görüntüsüne geçer', () => {
    expect(stationX('feed')).toBeLessThan(stationX('clean'))
    expect(stationX('feed', true)).toBeGreaterThan(stationX('clean', true))
    expect(stationX('water', true)).toBe(stationX('water'))
    expect(stationPlace('feed', 0, 'koyun', true).cx).toBe(390 - stationPlace('feed', 0, 'koyun').cx)
  })

  it('ayak noktası sahnede tam yerine oturur', () => {
    const home = HOME_SLOTS[0]
    const { x, y, size } = boxOffset('koyun', home)
    expect(x + size / 2).toBe(home.cx)
    expect(844 + y - size * 0.07).toBeCloseTo(home.fy, 5)
  })

  it('eski kayıt (üç sabit hayvan) yeni alanlarla tamamlanır, değerler korunur', () => {
    const old = createGame(0)
    const stripped = {
      ...old,
      basak: 65,
      animals: old.animals.map(({ no: _n, actionStart: _a, spot: _s, joinedAt: _j, ...rest }) => ({ ...rest, hunger: 77 })),
    } as unknown as GameState
    delete (stripped as Partial<GameState>).adoptions
    const g = normalizeGame(stripped)
    expect(g.adoptions).toBe(0)
    expect(g.basak).toBe(65)
    expect(g.animals.map((a) => [a.id, a.no, a.hunger, a.actionStart, a.spot])).toEqual([
      ['koyun', 1, 77, 0, 0],
      ['tavuk', 1, 77, 0, 0],
      ['dana', 1, 77, 0, 0],
    ])
    expect(phaseOf(g.animals[0], 5000)).toBe('idle')
  })

  it('iki koyun varken ipucu hayvanı adıyla söyler', () => {
    const r = adoptAnimal(createGame(0), 'koyun', 0)
    if (!r.ok) throw new Error('eklenemedi')
    const h = pickHint(r.game, 0, (a) => `${a.species}-${a.no}`)
    expect(h.key).not.toBe('guide.hint.clean_sheep')
    expect(h.params?.name).toMatch(/^(koyun|dana)-\d$/)
  })
})

describe('sahnenin pencereye sığması', () => {
  it('her pencere boyutunda sahnenin tamamı görünür, alt menü kesilmez', () => {
    for (const vw of [280, 320, 360, 375, 390, 430, 520, 599, 600, 720, 1024, 1920]) {
      for (const vh of [300, 480, 560, 640, 667, 720, 844, 932, 1200]) {
        const f = fitStage(vw, vh)
        expect(f.h).toBeGreaterThanOrEqual(MIN_H)
        expect(f.h * f.scale).toBeLessThanOrEqual(vh + 0.6)
        expect(DESIGN_W * f.scale).toBeLessThanOrEqual(vw + 0.6)
        expect(f.scale).toBeLessThanOrEqual(1.2)
      }
    }
  })

  it('telefonda genişliğe tam oturur, masaüstünde çerçeveli durur', () => {
    expect(fitStage(390, 844)).toEqual({ scale: 1, h: 844, desktop: false })
    expect(fitStage(360, 640).scale).toBeCloseTo(360 / 390, 5)
    expect(fitStage(1280, 800)).toMatchObject({ desktop: true, h: 844 })
    // Kısa ve geniş pencere (ör. sohbetin yanındaki panel): küçülür ama kesilmez.
    const short = fitStage(520, 600)
    expect(short.h * short.scale).toBeLessThanOrEqual(600.6)
  })
})
