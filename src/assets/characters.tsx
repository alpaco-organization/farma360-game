import type { CSSProperties } from 'react'
import type { Mood } from '../core/types'

interface CharProps {
  size?: number
  mood?: Mood
  dirty?: boolean
  className?: string
  style?: CSSProperties
  blinkDelay?: number
}

const show = (on: boolean) => (on ? undefined : 'none')

export function Koyun({ size = 200, mood = 'neutral', dirty = false, className = '', style, blinkDelay = 0 }: CharProps) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" className={`char char-koyun ${className}`} style={style}>
      <ellipse cx="100" cy="186" rx="60" ry="8" fill="#2E3C14" opacity="0.16" />
      <g fill="#5A463F">
        <rect x="66" y="148" width="14" height="36" rx="7" />
        <rect x="86" y="152" width="14" height="34" rx="7" />
        <rect x="102" y="152" width="14" height="34" rx="7" />
        <rect x="120" y="148" width="14" height="36" rx="7" />
      </g>
      <g className="char-body">
        <g fill="#E6DAC4">
          <circle cx="62" cy="118" r="34" />
          <circle cx="84" cy="96" r="36" />
          <circle cx="116" cy="96" r="36" />
          <circle cx="138" cy="118" r="34" />
          <circle cx="100" cy="136" r="44" />
          <circle cx="70" cy="142" r="30" />
          <circle cx="130" cy="142" r="30" />
        </g>
        <g fill="#FFFDF6">
          <circle cx="62" cy="118" r="30" />
          <circle cx="84" cy="96" r="32" />
          <circle cx="116" cy="96" r="32" />
          <circle cx="138" cy="118" r="30" />
          <circle cx="100" cy="136" r="40" />
          <circle cx="70" cy="142" r="26" />
          <circle cx="130" cy="142" r="26" />
        </g>
        <g fill="none" stroke="#EFE5D2" strokeWidth="3" strokeLinecap="round">
          <path d="M52 126q6-6 12 0" />
          <path d="M136 126q6-6 12 0" />
          <path d="M86 150q6-6 12 0" />
          <path d="M106 160q6-6 12 0" />
          <path d="M118 140q6-6 12 0" />
        </g>
        <g display={show(dirty)} fill="#A9845A" opacity="0.5">
          <ellipse cx="66" cy="132" rx="11" ry="7" />
          <ellipse cx="134" cy="112" rx="8" ry="6" />
          <ellipse cx="112" cy="154" rx="12" ry="7" />
          <circle cx="84" cy="160" r="4" />
          <circle cx="148" cy="134" r="3.5" />
        </g>
      </g>
      <g className="char-head">
        <g fill="#FCE9DA" stroke="#E3CDB8" strokeWidth="3">
          <ellipse cx="68" cy="90" rx="16" ry="7.5" transform="rotate(-18 68 90)" />
          <ellipse cx="132" cy="90" rx="16" ry="7.5" transform="rotate(18 132 90)" />
        </g>
        <g fill="#F4B3AE">
          <ellipse cx="66" cy="90" rx="9" ry="3.6" transform="rotate(-18 66 90)" />
          <ellipse cx="134" cy="90" rx="9" ry="3.6" transform="rotate(18 134 90)" />
        </g>
        <ellipse cx="100" cy="98" rx="26" ry="29" fill="#FCE9DA" stroke="#E3CDB8" strokeWidth="3" />
        <g fill="#E6DAC4">
          <circle cx="86" cy="72" r="12" />
          <circle cx="100" cy="68" r="13" />
          <circle cx="114" cy="72" r="12" />
        </g>
        <g fill="#FFFDF6">
          <circle cx="86" cy="72" r="9" />
          <circle cx="100" cy="68" r="10" />
          <circle cx="114" cy="72" r="9" />
        </g>
        <g display={show(mood === 'neutral')} className="char-blink" style={{ animationDelay: `${blinkDelay}s` }}>
          <ellipse cx="90" cy="96" rx="4.6" ry="5.6" fill="#1F2A1F" />
          <circle cx="91.6" cy="94" r="1.5" fill="#FFFFFF" />
          <ellipse cx="110" cy="96" rx="4.6" ry="5.6" fill="#1F2A1F" />
          <circle cx="111.6" cy="94" r="1.5" fill="#FFFFFF" />
        </g>
        <g display={show(mood === 'happy')} fill="none" stroke="#1F2A1F" strokeWidth="3" strokeLinecap="round">
          <path d="M84.5 97q5.5-6 11 0" />
          <path d="M104.5 97q5.5-6 11 0" />
        </g>
        <g display={show(mood === 'sleepy')} fill="none" stroke="#1F2A1F" strokeWidth="3" strokeLinecap="round">
          <path d="M85 96q5 3.5 10 0" />
          <path d="M105 96q5 3.5 10 0" />
          <path d="M140 54h9l-9 10h9" strokeWidth="2.6" />
          <path d="M154 40h6l-6 7h6" strokeWidth="2.2" />
        </g>
        <ellipse cx="81" cy="107" rx="6" ry="3.5" fill="#F4A6A0" opacity="0.6" />
        <ellipse cx="119" cy="107" rx="6" ry="3.5" fill="#F4A6A0" opacity="0.6" />
        <ellipse cx="100" cy="107" rx="4.4" ry="3.1" fill="#E58C8C" />
        <path display={show(mood !== 'happy')} d="M95.5 112.5q4.5 3.5 9 0" fill="none" stroke="#8A5A50" strokeWidth="2.4" strokeLinecap="round" />
        <path display={show(mood === 'happy')} d="M94 111.5q6 7 12 0" fill="none" stroke="#8A5A50" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}

export function Tavuk({ size = 200, mood = 'neutral', className = '', style, blinkDelay = 0 }: CharProps) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" className={`char char-tavuk ${className}`} style={style}>
      <ellipse cx="100" cy="188" rx="50" ry="7" fill="#2E3C14" opacity="0.16" />
      <g fill="none" stroke="#E39B2F" strokeWidth="6" strokeLinecap="round">
        <path d="M88 164l-2 20" />
        <path d="M112 164l2 20" />
        <path d="M78 186h14" />
        <path d="M108 186h14" />
      </g>
      <g className="char-body">
        <path d="M136 112c14-22 34-24 38-6-2 8-10 12-18 14 12 6 12 18 2 24-12 2-22-6-28-16z" fill="#C97F3E" stroke="#AE6A30" strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="100" cy="128" rx="50" ry="44" fill="#E8A35C" stroke="#C97F3E" strokeWidth="3.5" />
        <ellipse cx="100" cy="144" rx="31" ry="24" fill="#F6D3A1" />
        <path d="M54 122c12-12 30-8 34 6-2 20-20 26-32 20-6-8-6-18-2-26z" fill="#D88C47" stroke="#C97F3E" strokeWidth="3" strokeLinejoin="round" />
        <g fill="none" stroke="#C97F3E" strokeWidth="2.5" strokeLinecap="round">
          <path d="M62 136q8 4 16 0" />
          <path d="M64 144q7 3 13 0" />
        </g>
      </g>
      <g className="char-head">
        <path d="M84 58c0-12 8-14 12-6 3-12 13-12 15-1 8-8 15-2 11 10-12 4-26 4-38-3z" fill="#E0533E" stroke="#B9402F" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="100" cy="82" r="30" fill="#E8A35C" stroke="#C97F3E" strokeWidth="3.5" />
        <g display={show(mood === 'neutral')} className="char-blink" style={{ animationDelay: `${blinkDelay}s` }}>
          <ellipse cx="89" cy="78" rx="4.6" ry="5.6" fill="#1F2A1F" />
          <circle cx="90.6" cy="76" r="1.5" fill="#FFFFFF" />
          <ellipse cx="111" cy="78" rx="4.6" ry="5.6" fill="#1F2A1F" />
          <circle cx="112.6" cy="76" r="1.5" fill="#FFFFFF" />
        </g>
        <g display={show(mood === 'happy')} fill="none" stroke="#1F2A1F" strokeWidth="3" strokeLinecap="round">
          <path d="M83.5 79q5.5-6 11 0" />
          <path d="M105.5 79q5.5-6 11 0" />
        </g>
        <g display={show(mood === 'sleepy')} fill="none" stroke="#1F2A1F" strokeWidth="3" strokeLinecap="round">
          <path d="M84 78q5 3.5 10 0" />
          <path d="M106 78q5 3.5 10 0" />
          <path d="M136 40h9l-9 10h9" strokeWidth="2.6" />
          <path d="M150 26h6l-6 7h6" strokeWidth="2.2" />
        </g>
        <ellipse cx="80" cy="91" rx="5.5" ry="3.2" fill="#F4A6A0" opacity="0.65" />
        <ellipse cx="120" cy="91" rx="5.5" ry="3.2" fill="#F4A6A0" opacity="0.65" />
        <ellipse cx="100" cy="101" rx="4.6" ry="6.5" fill="#E0533E" />
        <path d="M93 87h14l-7 9z" fill="#F2B33D" stroke="#D99A26" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

export function Dana({ size = 200, mood = 'neutral', dirty = false, className = '', style, blinkDelay = 0 }: CharProps) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" className={`char char-dana ${className}`} style={style}>
      <ellipse cx="100" cy="188" rx="62" ry="8" fill="#2E3C14" opacity="0.16" />
      <g fill="#FFF6EA" stroke="#E2CDB5" strokeWidth="3">
        <rect x="62" y="150" width="16" height="34" rx="8" />
        <rect x="82" y="154" width="16" height="32" rx="8" />
        <rect x="102" y="154" width="16" height="32" rx="8" />
        <rect x="122" y="150" width="16" height="34" rx="8" />
      </g>
      <g fill="#6B4A35">
        <rect x="62" y="178" width="16" height="8" rx="4" />
        <rect x="82" y="180" width="16" height="7" rx="3.5" />
        <rect x="102" y="180" width="16" height="7" rx="3.5" />
        <rect x="122" y="178" width="16" height="8" rx="4" />
      </g>
      <g className="char-body">
        <ellipse cx="100" cy="146" rx="54" ry="32" fill="#FFF6EA" stroke="#E2CDB5" strokeWidth="3.5" />
        <path d="M56 140c6-16 22-18 32-10 4 12-4 24-18 24-8 0-14-6-14-14z" fill="#B06A40" />
        <path d="M128 160c4-10 16-12 22-4 0 8-6 12-14 12-4 0-8-3-8-8z" fill="#B06A40" />
        <g display={show(dirty)} fill="#94744E" opacity="0.5">
          <ellipse cx="124" cy="140" rx="10" ry="6" />
          <ellipse cx="80" cy="168" rx="8" ry="5" />
          <circle cx="104" cy="160" r="4" />
          <circle cx="142" cy="132" r="3.5" />
        </g>
      </g>
      <g className="char-head">
        <g fill="#B06A40" stroke="#8E5232" strokeWidth="3">
          <ellipse cx="50" cy="86" rx="21" ry="9.5" transform="rotate(-14 50 86)" />
          <ellipse cx="150" cy="86" rx="21" ry="9.5" transform="rotate(14 150 86)" />
        </g>
        <g fill="#F2B9A0">
          <ellipse cx="52" cy="87" rx="12" ry="4.6" transform="rotate(-14 52 87)" />
          <ellipse cx="148" cy="87" rx="12" ry="4.6" transform="rotate(14 148 87)" />
        </g>
        <g fill="#EAD7B0" stroke="#CDB68A" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M73 64c0-9 4-15 10-15-1 6-1 11 1 16z" />
          <path d="M127 64c0-9-4-15-10-15 1 6 1 11-1 16z" />
        </g>
        <path d="M100 52c27 0 40 18 40 40 0 24-15 38-40 38s-40-14-40-38c0-22 13-40 40-40z" fill="#FFF6EA" stroke="#E2CDB5" strokeWidth="3.5" />
        <path d="M106 55c18 0 28 10 31 26-9 7-21 4-26-4-5-7-7-14-5-22z" fill="#B06A40" />
        <path d="M90 53c4-8 16-8 20 0-6 4-14 4-20 0z" fill="#B06A40" />
        <g display={show(mood === 'neutral')} className="char-blink" style={{ animationDelay: `${blinkDelay}s` }}>
          <ellipse cx="84" cy="88" rx="5" ry="6" fill="#1F2A1F" />
          <circle cx="85.8" cy="86" r="1.6" fill="#FFFFFF" />
          <ellipse cx="116" cy="88" rx="5" ry="6" fill="#1F2A1F" />
          <circle cx="117.8" cy="86" r="1.6" fill="#FFFFFF" />
        </g>
        <g display={show(mood === 'happy')} fill="none" stroke="#1F2A1F" strokeWidth="3" strokeLinecap="round">
          <path d="M78 89q6-7 12 0" />
          <path d="M110 89q6-7 12 0" />
        </g>
        <g display={show(mood === 'sleepy')} fill="none" stroke="#1F2A1F" strokeWidth="3" strokeLinecap="round">
          <path d="M79 88q5 4 10 0" />
          <path d="M111 88q5 4 10 0" />
          <path d="M146 40h9l-9 10h9" strokeWidth="2.6" />
          <path d="M160 26h6l-6 7h6" strokeWidth="2.2" />
        </g>
        <ellipse cx="73" cy="102" rx="6" ry="3.5" fill="#F4A6A0" opacity="0.6" />
        <ellipse cx="127" cy="102" rx="6" ry="3.5" fill="#F4A6A0" opacity="0.6" />
        <ellipse cx="100" cy="112" rx="28" ry="16" fill="#F3BFA6" stroke="#E2A58A" strokeWidth="2.5" />
        <ellipse cx="90" cy="110" rx="3.4" ry="4.2" fill="#9C5B48" />
        <ellipse cx="110" cy="110" rx="3.4" ry="4.2" fill="#9C5B48" />
        <path display={show(mood !== 'happy')} d="M94 120q6 4 12 0" fill="none" stroke="#9C5B48" strokeWidth="2.4" strokeLinecap="round" />
        <path display={show(mood === 'happy')} d="M92 119q8 8 16 0" fill="none" stroke="#9C5B48" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}

interface BilgeProps {
  size?: number
  pose?: 'stand' | 'wave'
  mood?: 'neutral' | 'happy'
  className?: string
  style?: CSSProperties
}

/** Bilge: rehber leylek. Genişlik size, yükseklik size × 1.2. */
export function Bilge({ size = 200, pose = 'stand', mood = 'neutral', className = '', style }: BilgeProps) {
  return (
    <svg viewBox="0 0 200 240" width={size} height={size * 1.2} aria-hidden="true" className={`char ${className}`} style={style}>
      <ellipse cx="106" cy="230" rx="46" ry="7" fill="#2E3C14" opacity="0.16" />
      <g fill="none" stroke="#E4572E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M98 176l-4 50" />
        <path d="M118 176l4 50" />
        <path d="M84 228h16" />
        <path d="M116 228h16" />
      </g>
      <path d="M140 150c20 4 32 16 36 30-14 2-30-4-42-16z" fill="#1F2A1F" />
      <path d="M100 124C96 108 92 96 92 80" fill="none" stroke="#D9D3C7" strokeWidth="27" strokeLinecap="round" />
      <path d="M100 124C96 108 92 96 92 80" fill="none" stroke="#FFFFFF" strokeWidth="21" strokeLinecap="round" />
      <ellipse cx="112" cy="150" rx="44" ry="33" fill="#FFFFFF" stroke="#D9D3C7" strokeWidth="3.5" />
      <g display={show(pose === 'stand')}>
        <path d="M112 130c26-6 46 8 50 30-6 18-30 22-46 14-10-12-12-30-4-44z" fill="#FFFFFF" stroke="#D9D3C7" strokeWidth="3" strokeLinejoin="round" />
        <path d="M132 170c12 2 24-2 30-10 0 10-8 18-20 20-6 0-10-4-10-10z" fill="#1F2A1F" />
      </g>
      <g display={show(pose === 'wave')} className="bilge-wave">
        <path d="M90 144C72 136 52 124 36 106C56 106 78 112 98 128Z" fill="#FFFFFF" stroke="#D9D3C7" strokeWidth="3" strokeLinejoin="round" />
        <path d="M36 106C44 108 52 112 58 116C50 118 42 116 36 112C34 110 34 107 36 106Z" fill="#1F2A1F" />
        <path d="M30 100c6 2 10 4 14 8" fill="none" stroke="#1F2A1F" strokeWidth="5" strokeLinecap="round" />
        <path d="M32 93c6 3 10 6 13 10" fill="none" stroke="#1F2A1F" strokeWidth="5" strokeLinecap="round" />
      </g>
      <path d="M77 98c14 8 30 8 38-2l2 12c-10 10-28 10-40 2z" fill="#2E6B2F" />
      <path d="M79 104c13 6 27 6 36-3" fill="none" stroke="#E9B949" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M102 108l10 22-9-1-7-19z" fill="#2E6B2F" />
      <circle cx="92" cy="64" r="21" fill="#FFFFFF" stroke="#D9D3C7" strokeWidth="3.5" />
      <path d="M84 66L28 88L90 76Z" fill="#E4572E" stroke="#C9461F" strokeWidth="2" strokeLinejoin="round" />
      <path d="M40 84l46-12" stroke="#C9461F" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      <g display={show(mood !== 'happy')} className="char-blink">
        <ellipse cx="86" cy="58" rx="4.2" ry="5" fill="#1F2A1F" />
        <circle cx="87.4" cy="56.4" r="1.4" fill="#FFFFFF" />
        <ellipse cx="103" cy="57" rx="3.6" ry="4.4" fill="#1F2A1F" />
        <circle cx="104.2" cy="55.6" r="1.2" fill="#FFFFFF" />
      </g>
      <g display={show(mood === 'happy')} fill="none" stroke="#1F2A1F" strokeWidth="2.6" strokeLinecap="round">
        <path d="M82 59.5q4-4.5 8 0" />
        <path d="M99.5 58.5q3.5-4 7 0" />
      </g>
      <g fill="none" stroke="#1F2A1F" strokeWidth="1.8">
        <circle cx="86" cy="58" r="8" />
        <circle cx="103" cy="57" r="7" />
        <path d="M94 57.5h2" />
      </g>
      <ellipse cx="102" cy="71" rx="5" ry="3" fill="#F4A6A0" opacity="0.6" />
    </svg>
  )
}
