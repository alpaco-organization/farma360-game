import type { CSSProperties, ReactNode } from 'react'

const P: Record<string, ReactNode> = {
  feed: (
    <>
      <path d="M12 2.5c2.6 0 4.3 3.6 4.3 8.3S14.6 19.5 12 19.5 7.7 15.5 7.7 10.8 9.4 2.5 12 2.5Z" />
      <path d="M9.4 7.5h5.2M8.8 11h6.4M9.3 14.5h5.4" />
      <path d="M7.7 12.5C5 13.5 3.8 16.5 4.5 21c2.5-.8 5-2.5 7.5-5M16.3 12.5c2.7 1 3.9 4 3.2 8.5-2.5-.8-5-2.5-7.5-5" />
    </>
  ),
  water: (
    <>
      <path d="M12 3.5c3.5 4.4 6 7.9 6 10.9a6 6 0 0 1-12 0c0-3 2.5-6.5 6-10.9Z" />
      <path d="M9.5 14.5a2.6 2.6 0 0 0 2.2 2.6" />
    </>
  ),
  clean: (
    <>
      <path d="M8 12V7.5a4 4 0 0 1 8 0V12" />
      <rect x="4" y="12" width="16" height="4.5" rx="2" />
      <path d="M6.5 16.5v4M10 16.5v4M14 16.5v4M17.5 16.5v4" />
    </>
  ),
  love: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  basak: (
    <>
      <path d="M12 21V8" />
      <path d="M12 12c-2.5 0-4-1.6-4-4 2.5 0 4 1.6 4 4zM12 12c2.5 0 4-1.6 4-4-2.5 0-4 1.6-4 4zM12 16.5c-2.5 0-4-1.6-4-4 2.5 0 4 1.6 4 4zM12 16.5c2.5 0 4-1.6 4-4-2.5 0-4 1.6-4 4z" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </>
  ),
  moon: <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />,
  listen: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6" />
      <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="3" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  navFarm: (
    <>
      <path d="M3.5 10.5L12 4l8.5 6.5V20h-17z" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  navQuests: (
    <>
      <path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10" />
      <path d="M4 6.5l1.2 1.2L7.2 5.5M4 12l1.2 1.2L7.2 11" />
      <circle cx="5.5" cy="17.5" r="1.2" />
    </>
  ),
  navAlbum: (
    <>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" />
      <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" />
    </>
  ),
  navEvent: (
    <>
      <path d="M3 5.5c6 3 12 3 18 0" />
      <path d="M5.5 6.6l1.4 4.4 1.6-3.8M10.6 7.6l1.4 4.4 1.4-4.4M15.5 7.2l1.6 3.8 1.4-4.4" />
      <path d="M4 20h16M7 20v-4h10v4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </>
  ),
  backspace: (
    <>
      <path d="M9 6h11v12H9l-6-6z" />
      <path d="M12.5 9.5l5 5M17.5 9.5l-5 5" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
    </>
  ),
  shade: (
    <>
      <path d="M12 21v-6" />
      <path d="M12 3a6 6 0 0 0-6 6c0 3 2.5 5 6 5s6-2 6-5a6 6 0 0 0-6-6z" />
    </>
  ),
  reset: (
    <>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4h4" />
    </>
  ),
  qualified: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6" />
      <path d="M15.5 11.5l2 2 4-4.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  trash: (
    <>
      <path d="M5 7h14M10 11v6M14 11v6" />
      <path d="M6.5 7l1 12.5h9l1-12.5M9.5 7V4.5h5V7" />
    </>
  ),
  chevronLeft: <path d="M15 5l-7 7 7 7" />,
  chevronRight: <path d="M9 5l7 7-7 7" />,
}

export type IconName = keyof typeof P

interface IconProps {
  name: IconName
  size?: number
  strokeWidth?: number
  className?: string
  style?: CSSProperties
}

export function Icon({ name, size = 24, strokeWidth = 2, className, style }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      {P[name]}
    </svg>
  )
}

export function StarIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="#E9B949" stroke="#B9862A" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

export function HeartIcon({ size = 24, filled = true }: { size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"
        fill={filled ? '#D9677B' : 'none'}
        stroke={filled ? 'none' : '#E2B7BF'}
        strokeWidth="2"
      />
    </svg>
  )
}
