/* Sahne çizimleri. İlk sürüm tasarım tuvalinden (docs/design/varliklar/sahneler) dönüştürüldü;
   Bayram Yeri, Görev Panosu, Bereket Bahçesi ve bakım noktaları 1. revizyonda eklendi. */
import type { CSSProperties } from 'react'

interface ArtProps {
  width?: number | string
  height?: number | string
  className?: string
  style?: CSSProperties
  preserveAspectRatio?: string
}

/** sign: ahırın üstündeki tabelada yazan çiftlik adı. */
export function FarmBackground({ width = 390, height = 844, className, style, preserveAspectRatio, sign = '' }: ArtProps & { sign?: string }) {
  return (
    <svg viewBox="0 0 390 844" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <rect width="390" height="844" fill="#86C462" />
      <rect width="390" height="300" fill="#CFEAF6" />
      <circle cx="318" cy="118" r="54" fill="#F7E3A1" opacity="0.45" />
      <circle cx="318" cy="118" r="34" fill="#F7E3A1" />
      <g fill="#FFF9EE">
      <circle cx="70" cy="128" r="16" /><circle cx="92" cy="118" r="22" /><circle cx="116" cy="128" r="16" /><rect x="58" y="128" width="70" height="16" rx="8" />
      <circle cx="226" cy="178" r="12" /><circle cx="244" cy="170" r="17" /><circle cx="263" cy="178" r="12" /><rect x="216" y="178" width="58" height="12" rx="6" />
      </g>
      <path d="M0 262C60 230 128 232 186 252C246 272 312 236 390 246V330H0Z" fill="#B9DE9A" />
      <path d="M0 296C80 268 162 286 232 296C300 306 346 284 390 290V350H0Z" fill="#9BD077" />
      <g>
      <rect x="336" y="200" width="16" height="110" rx="6" fill="#8A5E0E" />
      <circle cx="344" cy="196" r="44" fill="#3E8A33" /><circle cx="318" cy="214" r="30" fill="#3E8A33" /><circle cx="370" cy="214" r="28" fill="#3E8A33" />
      <circle cx="338" cy="184" r="30" fill="#4E9F3D" /><circle cx="360" cy="200" r="22" fill="#4E9F3D" /><circle cx="318" cy="206" r="18" fill="#4E9F3D" />
      </g>
      <g>
      <polygon points="20,236 92,184 164,236" fill="#9C4A26" />
      <rect x="30" y="232" width="124" height="88" fill="#D9774B" />
      <rect x="30" y="232" width="124" height="8" fill="#B85F37" />
      <polygon points="14,240 92,180 170,240 162,246 92,192 22,246" fill="#7E3A1D" />
      <circle cx="92" cy="216" r="9" fill="#FFF9EE" />
      <rect x="70" y="262" width="44" height="58" rx="4" fill="#FFF9EE" />
      <path d="M74 266l36 50M110 266l-36 50" stroke="#D9774B" strokeWidth="4" />
      <rect x="40" y="237" width="104" height="22" rx="6" fill="#FFF9EE" stroke="#7E3A1D" strokeWidth="2.5" />
      <text x="92" y="253.5" textAnchor="middle" fontFamily="'Baloo 2', system-ui, sans-serif" fontWeight="800" fontSize="15" fill="#7E3A1D">{sign}</text>
      </g>
      <g fill="#E9B949" stroke="#C99A2E" strokeWidth="2.5">
      <rect x="160" y="290" width="44" height="30" rx="10" /><rect x="180" y="270" width="40" height="26" rx="9" />
      </g>
      <g stroke="#C99A2E" strokeWidth="2" strokeLinecap="round"><path d="M168 305h28M188 283h24" /></g>
      <g fill="#FFF9EE" stroke="#E3D5BC" strokeWidth="2">
      <rect x="230" y="306" width="160" height="7" rx="3.5" /><rect x="230" y="324" width="160" height="7" rx="3.5" />
      <rect x="236" y="296" width="10" height="44" rx="5" /><rect x="286" y="296" width="10" height="44" rx="5" /><rect x="336" y="296" width="10" height="44" rx="5" />
      </g>
      <ellipse cx="200" cy="520" rx="240" ry="70" fill="#93CC70" />
      <g fill="none" stroke="#6DB04E" strokeWidth="3" strokeLinecap="round">
      <path d="M24 372l4-10 4 10" /><path d="M180 352l4-10 4 10" /><path d="M366 396l4-10 4 10" /><path d="M30 560l4-10 4 10" /><path d="M356 570l4-10 4 10" /><path d="M120 600l4-10 4 10" /><path d="M290 610l4-10 4 10" />
      </g>
      <ellipse cx="195" cy="640" rx="200" ry="26" fill="#7DB95A" opacity="0.55" />
    </svg>
  )
}

export function HomeBackground({ width = 390, height = 844, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 390 844" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <rect width="390" height="844" fill="#86C462" />
      <rect width="390" height="420" fill="#CFEAF6" />
      <circle cx="336" cy="300" r="50" fill="#F7E3A1" opacity="0.45" />
      <circle cx="336" cy="300" r="30" fill="#F7E3A1" />
      <g fill="#FFF9EE">
      <circle cx="40" cy="300" r="13" /><circle cx="58" cy="292" r="18" /><circle cx="77" cy="300" r="13" /><rect x="30" y="300" width="58" height="13" rx="6.5" />
      </g>
      <path d="M0 392C70 356 140 360 200 380C262 400 320 366 390 374V470H0Z" fill="#B9DE9A" />
      <path d="M0 430C84 402 170 420 240 430C306 440 350 418 390 424V480H0Z" fill="#9BD077" />
      <polygon points="16,412 71,372 126,412" fill="#9C4A26" />
      <rect x="22" y="408" width="98" height="64" fill="#D9774B" />
      <polygon points="10,416 71,368 132,416 125,421 71,378 17,421" fill="#7E3A1D" />
      <circle cx="71" cy="395" r="6" fill="#FFF9EE" />
      <rect x="54" y="430" width="34" height="42" rx="3" fill="#FFF9EE" />
      <path d="M57 433l28 36M85 433l-28 36" stroke="#D9774B" strokeWidth="3" />
      <rect y="466" width="390" height="90" fill="#E9B949" />
      <g stroke="#C99A2E" strokeWidth="2.5" strokeLinecap="round" fill="none">
      <path d="M14 470v-12M34 474v-14M54 470v-12M74 474v-14M94 470v-12M114 474v-14M134 470v-12M154 474v-14M174 470v-12M194 474v-14M214 470v-12M234 474v-14M254 470v-12M274 474v-14M294 470v-12M314 474v-14M334 470v-12M354 474v-14M374 470v-12" />
      <path d="M8 500h28M60 512h34M120 498h30M180 510h28M240 500h34M300 512h30M350 500h28" />
      </g>
    </svg>
  )
}

/** Bayram Yeri: bayram çadırı, paylaşım masası, flamalar ve uzakta köy silüeti. */
export function BayramBackground({ width = 390, height = 360, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 390 360" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <rect width="390" height="360" fill="#FDEBCB" />
      <circle cx="330" cy="92" r="40" fill="#F7E3A1" opacity="0.5" />
      <circle cx="330" cy="92" r="24" fill="#F7E3A1" />
      <g fill="#FFF9EE">
      <circle cx="58" cy="118" r="12" /><circle cx="75" cy="110" r="17" /><circle cx="94" cy="118" r="12" /><rect x="48" y="118" width="56" height="12" rx="6" />
      </g>
      <path d="M0 214C60 188 130 194 190 206C250 218 320 192 390 200V250H0Z" fill="#F4DDB3" />
      <g fill="#EBCB98">
      <rect x="104" y="190" width="72" height="34" />
      <path d="M116 190a24 24 0 0 1 48 0z" />
      <rect x="182" y="152" width="9" height="72" />
      <rect x="180" y="174" width="13" height="4" rx="1" />
      <polygon points="182,152 186.5,137 191,152" />
      <rect x="139" y="158" width="2" height="9" /><circle cx="140" cy="157" r="2.5" />
      </g>
      <g fill="#F7E7C6"><rect x="118" y="202" width="8" height="12" rx="4" /><rect x="136" y="202" width="8" height="12" rx="4" /><rect x="154" y="202" width="8" height="12" rx="4" /></g>
      <rect x="30" y="178" width="12" height="70" rx="5" fill="#8A5E0E" />
      <circle cx="36" cy="160" r="34" fill="#3E8A33" /><circle cx="12" cy="176" r="22" fill="#3E8A33" /><circle cx="62" cy="176" r="22" fill="#3E8A33" />
      <circle cx="32" cy="152" r="23" fill="#4E9F3D" /><circle cx="58" cy="166" r="15" fill="#4E9F3D" />
      <path d="M0 240C70 228 150 232 200 236C260 240 330 230 390 234V360H0Z" fill="#B9DE9A" />
      <path d="M0 268C90 254 170 262 240 266C310 270 350 260 390 262V360H0Z" fill="#9BD077" />
      <path d="M236 360C244 318 262 286 282 262C300 286 322 318 334 360Z" fill="#F3E6CC" />
      <g fill="none" stroke="#6DB04E" strokeWidth="3" strokeLinecap="round"><path d="M70 296l4-10 4 10" /><path d="M150 322l4-10 4 10" /><path d="M368 300l4-10 4 10" /></g>
      <rect x="204" y="170" width="7" height="92" rx="3" fill="#8A5E0E" />
      <rect x="351" y="170" width="7" height="92" rx="3" fill="#8A5E0E" />
      <rect x="211" y="178" width="140" height="78" fill="#FBEED6" />
      <polygon points="281,116 192.0,172 221.7,172" fill="#D9774B" /><polygon points="281,116 221.7,172 251.3,172" fill="#FFF9EE" /><polygon points="281,116 251.3,172 281.0,172" fill="#D9774B" /><polygon points="281,116 281.0,172 310.7,172" fill="#FFF9EE" /><polygon points="281,116 310.7,172 340.3,172" fill="#D9774B" /><polygon points="281,116 340.3,172 370.0,172" fill="#FFF9EE" />
      <polygon points="281,116 192,172 370,172" fill="none" stroke="#B85F37" strokeWidth="2" strokeLinejoin="round" />
      <path d="M192.0 172h29.7v6a14.83 10 0 0 1 -29.7 0z" fill="#C2623A" /><path d="M221.7 172h29.7v6a14.83 10 0 0 1 -29.7 0z" fill="#F3E2C4" /><path d="M251.3 172h29.7v6a14.83 10 0 0 1 -29.7 0z" fill="#C2623A" /><path d="M281.0 172h29.7v6a14.83 10 0 0 1 -29.7 0z" fill="#F3E2C4" /><path d="M310.7 172h29.7v6a14.83 10 0 0 1 -29.7 0z" fill="#C2623A" /><path d="M340.3 172h29.7v6a14.83 10 0 0 1 -29.7 0z" fill="#F3E2C4" />
      <path d="M281 116V94" stroke="#8A5E0E" strokeWidth="3" strokeLinecap="round" />
      <polygon points="281,94 300,100 281,106" fill="#E9B949" />
      <rect x="224" y="226" width="114" height="9" rx="3" fill="#B97A47" />
      <rect x="230" y="235" width="102" height="22" fill="#FFF9EE" />
      <path d="M230 246h102" stroke="#E9B949" strokeWidth="4" />
      <g>
      <rect x="238" y="210" width="20" height="16" rx="3" fill="#FFF3DF" stroke="#D3C19E" strokeWidth="2" /><path d="M248 210v16M238 217h20" stroke="#D9774B" strokeWidth="2.5" />
      <rect x="270" y="206" width="22" height="20" rx="3" fill="#FFF3DF" stroke="#D3C19E" strokeWidth="2" /><path d="M281 206v20M270 215h22" stroke="#D9774B" strokeWidth="2.5" />
      <rect x="304" y="210" width="20" height="16" rx="3" fill="#FFF3DF" stroke="#D3C19E" strokeWidth="2" /><path d="M314 210v16M304 217h20" stroke="#D9774B" strokeWidth="2.5" />
      </g>
      <g>
      <path d="M222 178v12" stroke="#8A5E0E" strokeWidth="2" /><rect x="216" y="190" width="12" height="15" rx="4" fill="#F6D98B" stroke="#C99A2E" strokeWidth="2" />
      <path d="M340 178v12" stroke="#8A5E0E" strokeWidth="2" /><rect x="334" y="190" width="12" height="15" rx="4" fill="#F6D98B" stroke="#C99A2E" strokeWidth="2" />
      </g>
      <path d="M0 36Q195 92 390 36" fill="none" stroke="#8A5E0E" strokeWidth="2.5" />
      <path d="M4.5 37.3L25.5 42.8L15.0 62.1Z" fill="#E9B949" />
      <path d="M34.5 45.0L55.5 49.7L45.0 69.4Z" fill="#4E9F3D" />
      <path d="M64.5 51.5L85.5 55.2L75.0 75.4Z" fill="#D9774B" />
      <path d="M94.5 56.6L115.5 59.3L105.0 80.0Z" fill="#1F6FA8" />
      <path d="M124.5 60.3L145.5 62.2L135.0 83.3Z" fill="#E9B949" />
      <path d="M154.5 62.8L175.5 63.7L165.0 85.3Z" fill="#4E9F3D" />
      <path d="M184.5 63.9L205.5 63.9L195.0 86.0Z" fill="#D9774B" />
      <path d="M214.5 63.7L235.5 62.8L225.0 85.3Z" fill="#1F6FA8" />
      <path d="M244.5 62.2L265.5 60.3L255.0 83.3Z" fill="#E9B949" />
      <path d="M274.5 59.3L295.5 56.6L285.0 80.0Z" fill="#4E9F3D" />
      <path d="M304.5 55.2L325.5 51.5L315.0 75.4Z" fill="#D9774B" />
      <path d="M334.5 49.7L355.5 45.0L345.0 69.4Z" fill="#1F6FA8" />
      <path d="M364.5 42.8L385.5 37.3L375.0 62.1Z" fill="#E9B949" />
    </svg>
  )
}

export function NightBackground({ width = 390, height = 844, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 390 844" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <defs>
      <pattern id="sekizKose" width="48" height="48" patternUnits="userSpaceOnUse">
      <rect x="18" y="18" width="12" height="12" fill="#342A5F" />
      <polygon points="24,15.5 32.5,24 24,32.5 15.5,24" fill="#342A5F" />
      </pattern>
      </defs>
      <rect width="390" height="844" fill="#2B2350" />
      <rect width="390" height="844" fill="url(#sekizKose)" />
      <g fill="#F6E7B8">
      <circle cx="40" cy="96" r="1.8" /><circle cx="352" cy="120" r="2.2" /><circle cx="280" cy="636" r="1.6" /><circle cx="120" cy="640" r="1.8" />
      <circle cx="350" cy="560" r="2" /><circle cx="22" cy="560" r="1.6" /><circle cx="230" cy="660" r="1.4" />
      <path d="M210 600l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" /><path d="M60 600l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" />
      </g>
      <circle cx="330" cy="600" r="26" fill="#F6E7B8" />
      <circle cx="341" cy="592" r="23" fill="#2B2350" />
      <path d="M0 720h40v-30l20-16 20 16v30h40v-50a20 20 0 0 1 40 0v50h24v-36l28-22 28 22v36h30c0-40 20-66 50-66s50 26 50 66h20V844H0Z" fill="#211A40" />
    </svg>
  )
}

export function Medallion({ width = 240, height = 240, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 240 240" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <path d="M120 8L152 40H200V88L232 120L200 152V200H152L120 232L88 200H40V152L8 120L40 88V40H88Z" fill="#FFF9EE" stroke="#E9B949" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="120" cy="120" r="78" fill="none" stroke="#F7E3A1" strokeWidth="3" />
    </svg>
  )
}

export function BereketTree({ width = 130, height = 140, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 130 140" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <ellipse cx="65" cy="132" rx="44" ry="6" fill="#2E3C14" opacity="0.14" />
      <path d="M58 132V92h14v40z" fill="#8A5E0E" />
      <path d="M65 104l-18-14M66 98l16-12" stroke="#8A5E0E" strokeWidth="6" strokeLinecap="round" />
      <circle cx="65" cy="58" r="40" fill="#3E8A33" /><circle cx="34" cy="72" r="24" fill="#3E8A33" /><circle cx="98" cy="72" r="24" fill="#3E8A33" />
      <circle cx="58" cy="48" r="28" fill="#4E9F3D" /><circle cx="88" cy="60" r="18" fill="#4E9F3D" /><circle cx="34" cy="66" r="15" fill="#4E9F3D" />
      <g fill="#E9B949" stroke="#B9862A" strokeWidth="1.5"><circle cx="46" cy="44" r="6" /><circle cx="80" cy="38" r="6" /><circle cx="96" cy="74" r="6" /><circle cx="30" cy="78" r="6" /><circle cx="64" cy="76" r="6" /></g>
    </svg>
  )
}

export function SharingArt({ width = 216, height = 118, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 216 118" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <rect width="216" height="118" rx="18" fill="#FDEBCB" />
      <circle cx="182" cy="28" r="13" fill="#F7E3A1" />
      <path d="M0 94c40-14 78-14 108-6s68 10 108-4V118H0Z" fill="#B9DE9A" />
      <rect x="18" y="62" width="44" height="34" fill="#FFF3DF" stroke="#E3CDB8" strokeWidth="2" /><polygon points="13,64 40,43 67,64" fill="#B85F37" /><rect x="34" y="76" width="12" height="20" rx="2" fill="#B07A4A" />
      <rect x="154" y="62" width="44" height="34" fill="#FFF3DF" stroke="#E3CDB8" strokeWidth="2" /><polygon points="149,64 176,43 203,64" fill="#B85F37" /><rect x="170" y="76" width="12" height="20" rx="2" fill="#B07A4A" />
      <rect x="86" y="62" width="44" height="34" rx="6" fill="#E9D3A8" stroke="#C9A872" strokeWidth="2.5" />
      <path d="M108 62v34M86 79h44" stroke="#9C4A26" strokeWidth="2.5" />
      <path d="M108 60c-5-9-14-5-9 0 2.5 2 6.5 2 9 0zm0 0c5-9 14-5 9 0-2.5 2-6.5 2-9 0z" fill="none" stroke="#9C4A26" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M108 38s-8-5-8-11a4.5 4.5 0 0 1 8-2.8 4.5 4.5 0 0 1 8 2.8c0 6-8 11-8 11z" fill="#D9677B" />
    </svg>
  )
}

export function PersonNeedy({ width = 90, height = 72, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 18 90 72" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <path d="M6 90c0-20 12-30 30-30s30 10 30 30z" fill="#5E8C61" />
      <path d="M20 44c0-13 7-22 16-22s16 9 16 22v10c-4 5-10 7-16 7s-12-2-16-7z" fill="#1F6FA8" />
      <circle cx="36" cy="44" r="11" fill="#D9A57B" />
      <circle cx="32" cy="43" r="1.6" fill="#1F2A1F" /><circle cx="40" cy="43" r="1.6" fill="#1F2A1F" />
      <path d="M32.5 48q3.5 3 7 0" fill="none" stroke="#7A4A33" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M50 90c0-13 7-20 17-20s17 7 17 20z" fill="#E9B949" />
      <circle cx="67" cy="58" r="10" fill="#E2B48C" />
      <path d="M57 56c0-8 5-12 10-12s10 4 10 12c-3-3-6-4-10-4s-7 1-10 4z" fill="#3B2A20" />
      <circle cx="63.5" cy="59" r="1.5" fill="#1F2A1F" /><circle cx="70.5" cy="59" r="1.5" fill="#1F2A1F" />
      <path d="M64 63q3 2.5 6 0" fill="none" stroke="#7A4A33" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function PersonNeighbor({ width = 90, height = 72, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 18 90 72" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <path d="M12 90c0-20 13-30 31-30s31 10 31 30z" fill="#D9774B" />
      <path d="M36 54h14v8c-2 3-12 3-14 0z" fill="#F1C8A5" />
      <circle cx="43" cy="42" r="14" fill="#F1C8A5" />
      <path d="M29 40c0-10 6-16 14-16s14 6 14 15c-6-3-22-3-28 1z" fill="#5F6B7C" />
      <path d="M27 39c8-4 24-4 34 0l4 2c-12 2-28 2-38-2z" fill="#4C5666" />
      <path d="M30 44c-1 3-1 6 1 8M56 44c1 3 1 6-1 8" stroke="#B9B2A8" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="38" cy="45" r="1.7" fill="#1F2A1F" /><circle cx="48" cy="45" r="1.7" fill="#1F2A1F" />
      <path d="M38.5 51q4.5 3.5 9 0" fill="none" stroke="#8A5A50" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="34" cy="50" rx="3" ry="1.8" fill="#F4A6A0" opacity="0.6" /><ellipse cx="52" cy="50" rx="3" ry="1.8" fill="#F4A6A0" opacity="0.6" />
    </svg>
  )
}

export function PersonFamily({ width = 90, height = 72, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 18 90 72" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <path d="M4 90c0-20 12-30 30-30s30 10 30 30z" fill="#7B5EA7" />
      <path d="M17 44c0-13 7-22 17-22s17 9 17 22v12c-4 5-10 7-17 7s-13-2-17-7z" fill="#FFFFFF" stroke="#E3D5BC" strokeWidth="1.5" />
      <g fill="#E9B949"><circle cx="24" cy="36" r="1.6" /><circle cx="34" cy="28" r="1.6" /><circle cx="44" cy="36" r="1.6" /><circle cx="22" cy="50" r="1.6" /><circle cx="46" cy="50" r="1.6" /></g>
      <circle cx="34" cy="45" r="11" fill="#F1C8A5" />
      <path d="M29 43.5q2-2 4 0M35 43.5q2-2 4 0" fill="none" stroke="#1F2A1F" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M30.5 49.5q3.5 3 7 0" fill="none" stroke="#8A5A50" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="28" cy="48.5" rx="2.6" ry="1.6" fill="#F4A6A0" opacity="0.7" /><ellipse cx="40" cy="48.5" rx="2.6" ry="1.6" fill="#F4A6A0" opacity="0.7" />
      <path d="M54 90c0-13 7-20 16-20s16 7 16 20z" fill="#4E9F3D" />
      <circle cx="70" cy="58" r="10" fill="#B97F57" />
      <path d="M60 57c0-9 5-13 10-13s10 4 10 13c-2-4-6-6-10-6s-8 2-10 6z" fill="#1F1712" />
      <path d="M79 54c4 2 5 7 3 11" stroke="#1F1712" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="66.5" cy="59" r="1.5" fill="#1F2A1F" /><circle cx="73.5" cy="59" r="1.5" fill="#1F2A1F" />
      <path d="M67 63q3 2.5 6 0" fill="none" stroke="#5A3420" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function Parcel({ width = 40, height = 36, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 40 36" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <rect x="3" y="9" width="34" height="24" rx="5" fill="#E9D3A8" stroke="#C9A872" strokeWidth="2" /><path d="M20 9v24M3 20h34" stroke="#9C4A26" strokeWidth="2" /><path d="M20 8c-4-7-11-4-7 0 2 1.5 5 1.5 7 0zm0 0c4-7 11-4 7 0-2 1.5-5 1.5-7 0z" fill="none" stroke="#9C4A26" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function BasketArt({ width = 86, height = 46, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 86 46" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <path d="M8 14h70l-7 28H15z" fill="#C98B4A" stroke="#A86B3C" strokeWidth="2.5" strokeLinejoin="round" /><path d="M12 24h62M14 33h58M28 14l3 28M43 14v28M58 14l-3 28" stroke="#A86B3C" strokeWidth="2" /><rect x="4" y="8" width="78" height="9" rx="4.5" fill="#B07A3F" />
    </svg>
  )
}

/** Görev Panosu'nun üstü: gökyüzü ve panonun ahşap saçağı. Alt kenarı panonun tahtasına oturur. */
export function QuestsRoof({ width = 390, height = 150, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 390 150" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <rect width="390" height="150" fill="#CFEAF6" />
      <circle cx="58" cy="50" r="34" fill="#F7E3A1" opacity="0.45" /><circle cx="58" cy="50" r="21" fill="#F7E3A1" />
      <g fill="#FFF9EE"><circle cx="150" cy="56" r="11" /><circle cx="166" cy="49" r="15" /><circle cx="183" cy="56" r="11" /><rect x="141" y="56" width="50" height="11" rx="5.5" /></g>
      <path d="M0 96C70 76 140 82 200 92C262 102 320 84 390 90V150H0Z" fill="#B9DE9A" />
      <polygon points="-12,150 34,92 356,92 402,150" fill="#B85F37" />
      <path d="M69.8 102L34.0 143M105.6 102L80.0 143M141.3 102L126.0 143M177.1 102L172.0 143M212.9 102L218.0 143M248.7 102L264.0 143M284.4 102L310.0 143M320.2 102L356.0 143" stroke="#9C4A26" strokeWidth="2" opacity="0.6" />
      <polygon points="34,92 356,92 364,102 26,102" fill="#9C4A26" />
      <rect x="0" y="143" width="390" height="7" fill="#7E3A1D" />
    </svg>
  )
}

/** Bereket Bahçesi: albümün üst sahnesi. Ağaç ayrı çizilir. */
export function GardenBackground({ width = 390, height = 270, className, style, preserveAspectRatio }: ArtProps) {
  return (
    <svg viewBox="0 0 390 270" width={width} height={height} className={className} style={style} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <rect width="390" height="270" fill="#FBE3E6" />
      <circle cx="322" cy="70" r="46" fill="#FFF3DC" opacity="0.7" /><circle cx="322" cy="70" r="28" fill="#FFF3DC" />
      <g fill="#FFF9EE"><circle cx="236" cy="52" r="10" /><circle cx="251" cy="45" r="14" /><circle cx="267" cy="52" r="10" /><rect x="227" y="52" width="48" height="10" rx="5" /></g>
      <path d="M0 196C60 168 130 170 190 186C250 202 320 178 390 186V270H0Z" fill="#C9E6AE" />
      <path d="M0 226C80 204 170 214 240 222C310 230 350 216 390 218V270H0Z" fill="#9BD077" />
      <g fill="#FFF9EE" stroke="#E3D5BC" strokeWidth="2">
      <rect x="282" y="236" width="112" height="6" rx="3" /><rect x="282" y="251" width="112" height="6" rx="3" />
      <rect x="292" y="227" width="9" height="38" rx="4.5" /><rect x="326" y="227" width="9" height="38" rx="4.5" /><rect x="360" y="227" width="9" height="38" rx="4.5" />
      </g>
      <g><circle cx="216" cy="244" r="4" fill="#D9677B" /><circle cx="216" cy="244" r="1.6" fill="#FFF3DC" /><circle cx="238" cy="252" r="4" fill="#E9B949" /><circle cx="238" cy="252" r="1.6" fill="#FFF9EE" /><circle cx="24" cy="250" r="4" fill="#E9B949" /><circle cx="24" cy="250" r="1.6" fill="#FFF9EE" /><circle cx="252" cy="240" r="3.4" fill="#FFFFFF" /><circle cx="196" cy="256" r="3.4" fill="#FFFFFF" /></g>
      <g fill="none" stroke="#6DB04E" strokeWidth="3" strokeLinecap="round"><path d="M180 238l4-10 4 10" /><path d="M262 258l4-10 4 10" /></g>
    </svg>
  )
}

/* Bakım noktaları (110 × 60). Hayvan arkasında durur; çizim hayvanın ayaklarını örter. */
export function FeederArt({ width = 110, height = 60, className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 110 60" width={width} height={height} className={className} style={style} aria-hidden="true">
      <ellipse cx="55" cy="55" rx="50" ry="5" fill="#2E3C14" opacity="0.16" />
      <rect x="14" y="40" width="9" height="16" rx="3" fill="#8A552E" /><rect x="87" y="40" width="9" height="16" rx="3" fill="#8A552E" />
      <g className="st-move">
      <path d="M12 23C18 6 36 1 52 8C66 0 90 4 98 23Z" fill="#E9B949" stroke="#C99A2E" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M28 17l5-9M44 15l3-10M62 14l4-9M78 17l6-8M36 21l2-6M70 21l3-6" stroke="#C99A2E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <path d="M5 21h100l-9 27a4 4 0 0 1-4 3H18a4 4 0 0 1-4-3z" fill="#B97A47" />
      <path d="M5 21h100l-2 7H7z" fill="#8A552E" />
    </svg>
  )
}

export function TroughArt({ width = 110, height = 60, className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 110 60" width={width} height={height} className={className} style={style} aria-hidden="true">
      <ellipse cx="55" cy="55" rx="50" ry="5" fill="#2E3C14" opacity="0.16" />
      <rect x="14" y="40" width="9" height="16" rx="3" fill="#8A552E" /><rect x="87" y="40" width="9" height="16" rx="3" fill="#8A552E" />
      <path d="M5 16h100l-9 32a4 4 0 0 1-4 3H18a4 4 0 0 1-4-3z" fill="#B97A47" />
      <ellipse cx="55" cy="16" rx="50" ry="9" fill="#8A552E" />
      <ellipse cx="55" cy="16" rx="44" ry="6.5" fill="#9ED8F5" />
      <path d="M28 15q9-3.5 18 0" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.85" />
      <ellipse className="st-move" cx="66" cy="17" rx="12" ry="2.6" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.8" />
    </svg>
  )
}

export function TubArt({ width = 110, height = 60, className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 110 60" width={width} height={height} className={className} style={style} aria-hidden="true">
      <ellipse cx="55" cy="55" rx="50" ry="5" fill="#2E3C14" opacity="0.16" />
      <path d="M7 16h96l-7 31a6 6 0 0 1-6 5H20a6 6 0 0 1-6-5z" fill="#B97A47" />
      <path d="M30 18v33M55 18v34M80 18v33" stroke="#A86B3C" strokeWidth="2" />
      <path d="M10 29h90M13 43h84" stroke="#7C8A93" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="55" cy="16" rx="49" ry="9" fill="#8A552E" />
      <ellipse cx="55" cy="16" rx="43" ry="6.5" fill="#BFE6F8" />
      <g className="st-move" fill="#FFFFFF">
      <circle cx="24" cy="13" r="8" /><circle cx="38" cy="9" r="9.5" /><circle cx="54" cy="11" r="8.5" /><circle cx="70" cy="8" r="9.5" /><circle cx="86" cy="13" r="8" />
      </g>
      <g fill="none" stroke="#9ED8F5" strokeWidth="1.6"><circle cx="38" cy="8" r="3" /><circle cx="72" cy="6" r="2.4" /><circle cx="56" cy="12" r="2" /></g>
    </svg>
  )
}
