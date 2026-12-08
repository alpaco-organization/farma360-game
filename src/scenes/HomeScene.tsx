import { useTranslation } from 'react-i18next'
import { Bilge, Koyun, Tavuk } from '../assets/characters'
import { Icon } from '../assets/icons'
import { HomeBackground, Medallion } from '../assets/scenes'
import { MAX_PROFILES, useGame } from '../store/gameStore'
import { useUI } from '../store/uiStore'
import { sfx } from '../systems/feedback'
import { AvatarFace } from '../ui/parts'
import { DESIGN_H, useStage } from '../ui/Stage'

export function HomeScene() {
  const { t } = useTranslation()
  const { h } = useStage()
  const profiles = useGame((s) => s.profiles)
  const activeId = useGame((s) => s.activeId)
  const sound = useGame((s) => s.settings.sound)
  const { selectProfile, addProfile, setSettings } = useGame.getState()
  const { go, setGate } = useUI.getState()

  // Kısa ekranlarda logo küçülür, konuşma balonu gizlenir.
  const medScale = Math.max(0.6, Math.min(1, (h - 364 - 180 - 50) / 240))
  const showBubble = h >= 780
  const bottomOf = (top: number, height: number) => DESIGN_H - top - height
  // Çiftliğin adı iki renkle yazılır: harfler yeşil, sondaki rakamlar başak sarısı ("Farma" + "360").
  const title = t('app.title')
  const cut = title.search(/\d+$/)
  const brand = cut > 0 ? { word: title.slice(0, cut), digits: title.slice(cut) } : { word: title, digits: '' }

  return (
    <div className="screen" style={{ background: '#CFEAF6' }}>
      <HomeBackground style={{ position: 'absolute', left: 0, bottom: 0 }} />

      <button className="icon-btn lg" aria-label={sound ? t('menu.soundOff') : t('menu.soundOn')} aria-pressed={!sound} style={{ position: 'absolute', insetInlineStart: 16, top: 16 }} onClick={() => setSettings({ sound: !sound })}>
        <Icon name={sound ? 'listen' : 'mute'} size={26} />
      </button>
      <button
        className="icon-btn lg"
        aria-label={t('menu.parents')}
        style={{ position: 'absolute', insetInlineEnd: 16, top: 16 }}
        onClick={() => {
          sfx.tap()
          setGate({ open: true, input: '', error: false, a: 0 })
        }}
      >
        <Icon name="lock" size={24} />
      </button>

      <div style={{ position: 'absolute', left: 75, top: 40, width: 240, height: 240, transform: `scale(${medScale})`, transformOrigin: 'top center' }}>
        <Medallion style={{ position: 'absolute', left: 0, top: 0 }} />
        <div style={{ position: 'absolute', left: 0, top: 58, width: 240, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <span style={{ color: '#C99A2E' }}>
            <Icon name="basak" size={28} />
          </span>
          <h1 className="display" style={{ fontWeight: 800, lineHeight: 0.96, textAlign: 'center' }}>
            <span dir="ltr" style={{ display: 'block', fontSize: 39, color: 'var(--grass-700)', whiteSpace: 'nowrap' }}>
              {brand.word}
              <span style={{ color: 'var(--wheat-700)' }}>{brand.digits}</span>
            </span>
            <span style={{ display: 'block', marginTop: 4, fontSize: 29, color: 'var(--wheat-700)' }}>{t('app.sub')}</span>
          </h1>
        </div>
      </div>

      {showBubble && (
        <div style={{ position: 'absolute', left: 40, bottom: bottomOf(300, 64), width: 230, padding: '10px 14px', background: '#FFFFFF', borderRadius: 20, boxShadow: 'var(--shadow-card)', fontSize: 17, fontWeight: 700, lineHeight: 1.3, zIndex: 2 }}>
          {t('guide.welcome')}
          <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true" style={{ position: 'absolute', right: -12, top: 22 }}>
            <path d="M0 2C8 6 14 10 18 18C10 16 4 14 0 14Z" fill="#FFFFFF" />
          </svg>
        </div>
      )}
      <div role="img" aria-label={t('guide.welcome')} style={{ position: 'absolute', left: 226, bottom: bottomOf(300, 180) }}>
        <Bilge size={150} pose="wave" mood="happy" />
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', left: 116, bottom: bottomOf(398, 92) }}>
        <Koyun size={92} mood="happy" />
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', left: 14, bottom: bottomOf(440, 60) }}>
        <Tavuk size={60} mood="happy" blinkDelay={1.4} />
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 296, padding: '24px 24px 28px', background: 'var(--cream-50)', borderRadius: '32px 32px 0 0', boxShadow: '0 -6px 24px rgba(60, 40, 10, 0.12)', display: 'flex', flexDirection: 'column', gap: 16, zIndex: 3 }}>
        <h2 className="display" style={{ fontWeight: 700, fontSize: 22, lineHeight: '28px' }}>
          {t('profile.title')}
        </h2>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {profiles.map((p) => {
            const selected = p.id === activeId
            const name = t(`profile.${p.avatar}`)
            return (
              <button
                key={p.id}
                aria-label={selected ? t('profile.selectedAria', { name }) : t('profile.aria', { name })}
                aria-pressed={selected}
                onClick={() => {
                  sfx.select()
                  selectProfile(p.id)
                }}
                style={{ width: 72, border: 0, background: 'none', padding: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
              >
                <span style={{ position: 'relative', width: 64, height: 64, display: 'block' }}>
                  <span style={{ position: 'absolute', inset: 0, borderRadius: 32, boxShadow: selected ? '0 0 0 4px var(--wheat-500)' : 'none', transition: 'box-shadow 200ms' }}>
                    <AvatarFace avatar={p.avatar} />
                  </span>
                  {selected && (
                    <span style={{ position: 'absolute', insetInlineEnd: -6, top: -6, width: 24, height: 24, borderRadius: 12, background: 'var(--grass-700)', color: 'var(--cream-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 3px var(--cream-50)' }}>
                      <Icon name="check" size={14} strokeWidth={3.2} />
                    </span>
                  )}
                </span>
                <span style={{ fontSize: 16, fontWeight: selected ? 700 : 400 }}>{name}</span>
              </button>
            )
          })}
          {profiles.length < MAX_PROFILES && (
            <button
              aria-label={t('profile.addAria')}
              onClick={() => {
                sfx.select()
                addProfile()
              }}
              style={{ width: 72, border: 0, background: 'none', padding: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--ink-600)' }}
            >
              <span style={{ width: 64, height: 64, borderRadius: 32, border: '3px dashed #C9BFA8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="plus" size={26} strokeWidth={2.4} />
              </span>
              <span style={{ fontSize: 16 }}>{t('profile.add')}</span>
            </button>
          )}
          {Array.from({ length: Math.max(0, MAX_PROFILES - profiles.length - 1) }).map((_, i) => (
            <span key={`gap-${i}`} style={{ width: 72 }} aria-hidden="true" />
          ))}
        </div>
        <button
          className="btn btn-primary btn-block"
          style={{ marginTop: 4, fontSize: 24 }}
          onClick={() => {
            sfx.select()
            go('farm')
          }}
        >
          <Icon name="play" size={26} />
          {t('menu.start')}
        </button>
      </div>
    </div>
  )
}
