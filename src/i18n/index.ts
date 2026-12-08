import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import type { Lang } from '../core/types'
import { ar } from './ar'
import { en } from './en'
import { tr } from './tr'

void i18n.use(initReactI18next).init({
  resources: { tr: { translation: tr }, en: { translation: en }, ar: { translation: ar } },
  lng: 'tr',
  fallbackLng: 'tr',
  interpolation: { escapeValue: false },
  returnNull: false,
})

export const SPEECH_LANG: Record<Lang, string> = { tr: 'tr-TR', en: 'en-GB', ar: 'ar-SA' }

export function applyLanguage(lang: Lang) {
  if (i18n.language !== lang) void i18n.changeLanguage(lang)
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
}

export default i18n
