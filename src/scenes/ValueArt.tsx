import { Koyun } from '../assets/characters'
import { Icon } from '../assets/icons'
import type { IconName } from '../assets/icons'
import type { ValueCardId } from '../core/types'

const TILE: Record<ValueCardId, { bg: string; color: string; icon: IconName }> = {
  paylasma: { bg: 'var(--wheat-100)', color: 'var(--clay-700)', icon: 'basak' },
  merhamet: { bg: '#E4F2D6', color: 'var(--rose-500)', icon: 'love' },
  sorumluluk: { bg: 'var(--sky-100)', color: 'var(--sky-700)', icon: 'navQuests' },
  temizlik: { bg: 'var(--grass-200)', color: 'var(--grass-700)', icon: 'clean' },
  sabir: { bg: '#EFE8FA', color: '#5A4A8C', icon: 'clock' },
  sukur: { bg: 'var(--wheat-200)', color: 'var(--wheat-800)', icon: 'sun' },
}

/** Albüm satırındaki 72 px kart görseli. */
export function ValueTile({ id }: { id: ValueCardId }) {
  const tile = TILE[id]
  if (id === 'paylasma') {
    return (
      <span style={{ width: 72, height: 72, borderRadius: 20, background: tile.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }} aria-hidden="true">
        <svg width="56" height="56" viewBox="0 0 56 56">
          <rect x="10" y="22" width="36" height="26" rx="5" fill="#E9D3A8" stroke="#C9A872" strokeWidth="2.5" />
          <path d="M28 22v26M10 34h36" stroke="#9C4A26" strokeWidth="2.5" />
          <path d="M28 19c-6-12-16-6-10-1 3 2 7 2 10 1zm0 0c6-12 16-6 10-1-3 2-7 2-10 1z" fill="none" stroke="#9C4A26" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M44 10c0-3 4-3 4 0 0 3-4 5-4 5s-4-2-4-5c0-3 4-3 4 0z" fill="#D9677B" />
        </svg>
      </span>
    )
  }
  if (id === 'merhamet') {
    return (
      <span style={{ position: 'relative', width: 72, height: 72, borderRadius: 20, background: tile.bg, overflow: 'hidden', display: 'block', flex: 'none' }} aria-hidden="true">
        <Koyun size={92} mood="happy" style={{ position: 'absolute', left: -10, top: -2 }} />
        <svg width="22" height="22" viewBox="0 0 24 24" style={{ position: 'absolute', right: 4, top: 4 }}>
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="#D9677B" />
        </svg>
      </span>
    )
  }
  return (
    <span style={{ width: 72, height: 72, borderRadius: 20, background: tile.bg, color: tile.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }} aria-hidden="true">
      <Icon name={tile.icon} size={36} strokeWidth={2.2} />
    </span>
  )
}
