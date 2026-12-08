import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Dana, Koyun, Tavuk } from '../assets/characters'
import { HeartIcon, Icon } from '../assets/icons'
import { hearts, isDirty, moodOf, nextNeed, READY, sacrificeStatus, speciesAllowed } from '../core/rules'
import type { Animal } from '../core/types'
import { animalName } from '../i18n/names'
import { NeedRing, TOOL_ICON } from '../ui/parts'
import { useSheet } from '../ui/useSheet'
import { useApplyTool } from './FarmScene'

const level = (v: number, threshold: number) => (v >= threshold + 10 ? 'good' : v >= threshold ? 'ok' : 'low')

export function AnimalSheet({ a, onClose }: { a: Animal; onClose: () => void }) {
  const { t } = useTranslation()
  const applyTool = useApplyTool()
  const ref = useRef<HTMLElement>(null)
  const now = Date.now()
  const name = animalName(a)
  const status = sacrificeStatus(a)
  const need = nextNeed(a)
  const busy = a.busyUntil > now
  const resting = !busy && a.cooldownUntil > now
  const Char = a.species === 'koyun' ? Koyun : a.species === 'dana' ? Dana : Tavuk
  const isChicken = !speciesAllowed(a.species)
  const n = hearts(a)

  useSheet(ref, onClose)

  const chip = status.ready
    ? { cls: 'success', icon: 'check' as const, text: t('care.ready') }
    : isChicken
      ? { cls: 'info', icon: 'love' as const, text: t('care.ongoing') }
      : need
        ? { cls: 'attention', icon: 'clock' as const, text: t('care.needsCare') }
        : { cls: 'success', icon: 'love' as const, text: t('care.happy') }

  const rings = [
    { key: 'satiety', v: a.hunger, th: READY.hunger, color: '#4E9F3D', ic: '#2E6B2F', icon: 'feed' as const },
    { key: 'thirst', v: a.thirst, th: READY.thirst, color: '#2F86C4', ic: '#1F6FA8', icon: 'water' as const },
    { key: 'clean', v: a.clean, th: READY.clean, color: '#E9B949', ic: '#6F4B09', icon: 'clean' as const },
    { key: 'love', v: a.love, th: 50, color: '#D9677B', ic: '#B23A50', icon: 'love' as const },
  ]
  const nextKey = need ?? 'none'

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <section ref={ref} className="sheet" role="dialog" aria-modal="true" aria-label={name}>
        <span className="handle" aria-hidden="true" />
        <button className="icon-btn flat close" aria-label={t('common.close')} onClick={onClose}>
          <Icon name="close" size={22} strokeWidth={2.4} />
        </button>
        <div className="sheet-body scroll">
          <div role="img" aria-label={t('care.status', { name, state: chip.text })} style={{ alignSelf: 'center', width: 168, height: 168, borderRadius: 84, background: '#E4F2D6', position: 'relative', overflow: 'hidden', flex: 'none' }}>
            <Char size={160} mood={moodOf(a, now)} dirty={isDirty(a)} style={{ position: 'absolute', left: 4, top: 6 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
            <h2 className="display" style={{ fontWeight: 800, fontSize: 32, lineHeight: '40px' }}>
              {name}
            </h2>
            <span className={`chip ${chip.cls}`} style={{ height: 34, borderRadius: 17, padding: '0 14px' }}>
              <Icon name={chip.icon} size={18} strokeWidth={2.2} />
              {chip.text}
            </span>
          </div>
          <ul aria-label={t('care.nextStep')} style={{ display: 'flex', justifyContent: 'space-between' }}>
            {rings.map((r) => {
              const lv = level(r.v, r.th)
              return (
                <li key={r.key} style={{ width: 76, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <NeedRing value={r.v} color={r.color} icon={r.icon} iconColor={r.ic} warn={lv === 'low'} label={`${t(`stat.${r.key}`)}: ${t(`stat.${lv}`)}`} />
                  <span style={{ fontSize: 15, fontWeight: 700 }}>{t(`stat.${r.key}`)}</span>
                </li>
              )
            })}
          </ul>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 28 }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>{t('care.bond')}</span>
            <span role="img" aria-label={t('care.bondAria', { n })} style={{ display: 'flex', gap: 6 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <HeartIcon key={i} filled={i < n} />
              ))}
            </span>
          </div>
          <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ width: 56, height: 56, borderRadius: 18, background: need ? 'var(--wheat-500)' : 'var(--grass-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-900)', flex: 'none' }}>
                <Icon name={need ? TOOL_ICON[need] : 'check'} size={30} />
              </span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 15, color: 'var(--ink-600)' }}>{t('care.nextStep')}</span>
                <span className="display" style={{ fontWeight: 700, fontSize: 22, lineHeight: '26px' }}>
                  {need ? t(`tool.${need}`) : t('care.happy')}
                </span>
              </div>
            </div>
            <p style={{ fontSize: 16, lineHeight: 1.35 }}>{t(`care.next.${nextKey}`)}</p>
            {need && (
              <button className="btn btn-primary btn-block" style={{ height: 60, borderRadius: 20, fontSize: 22 }} disabled={busy || resting} onClick={() => applyTool(a, need)}>
                <Icon name={TOOL_ICON[need]} size={24} strokeWidth={2.2} />
                {busy ? t('care.working') : resting ? t('care.resting') : t(`care.action.${need}`)}
              </button>
            )}
          </div>
          {!isChicken && !status.ready && (
            <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, color: 'var(--ink-600)' }}>
              <Icon name="navEvent" size={20} />
              {t('care.readyHint')}
            </p>
          )}
        </div>
      </section>
    </>
  )
}
