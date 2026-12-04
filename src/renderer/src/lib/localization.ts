import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import en from '@/locales/en.json'
import fa from '@/locales/fa.json'

export const languages = [
  { value: 'en', label: 'English', lang: 'en' },
  { value: 'fa', label: 'فارسی', lang: 'fa' }
] as const

export type Language = (typeof languages)[number]['value']
const languageKey = 'aseman-studio.language'

function savedLanguage(): Language {
  try {
    return localStorage.getItem(languageKey) === 'fa' ? 'fa' : 'en'
  } catch {
    return 'en'
  }
}

function applyLanguage(language: string): void {
  document.documentElement.lang = language
  document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr'
  document.title = language === 'fa' ? fa.brand : en.brand
}

const initialLanguage = savedLanguage()
applyLanguage(initialLanguage)
void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fa: { translation: fa } },
  lng: initialLanguage,
  fallbackLng: 'en',
  supportedLngs: ['en', 'fa'],
  initAsync: false,
  interpolation: { escapeValue: false }
})

i18n.on('languageChanged', (language) => {
  applyLanguage(language)
  try {
    localStorage.setItem(languageKey, language)
  } catch {
    // Language switching is available for the session even if storage is unavailable.
  }
})

export function changeLanguage(language: Language): void {
  void i18n.changeLanguage(language)
}

export function useLocale(): {
  t: typeof i18n.t
  language: Language
  direction: 'ltr' | 'rtl'
} {
  const { t, i18n } = useTranslation()
  const language = i18n.resolvedLanguage === 'fa' ? 'fa' : 'en'
  return { t, language, direction: language === 'fa' ? 'rtl' : 'ltr' }
}

export function formatNumber(
  value: number,
  language: Language,
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(language, options).format(value)
}

export function formatDuration(seconds: number, language: Language): string {
  const minutes = formatNumber(Math.floor(seconds / 60), language, { useGrouping: false })
  const remainder = formatNumber(seconds % 60, language, { minimumIntegerDigits: 2 })
  return `${minutes}:${remainder}`
}

export const demoYear = 2026

export function demoDate(value: string): Date {
  const [month, day] = value.split(' ')
  return new Date(Date.UTC(demoYear, month === 'Apr' ? 3 : 4, Number(day)))
}

export function dateFormatter(
  language: Language,
  options: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US', {
    timeZone: 'UTC',
    ...options
  })
}

export function formatDemoDay(day: string, language: Language, includeYear = false): string {
  return dateFormatter(language, {
    month: 'short',
    day: 'numeric',
    year: includeYear ? 'numeric' : undefined
  }).format(demoDate(day))
}

export function formatDemoTime(time: string, language: Language): string {
  const [clock, period] = time.split(' ')
  const [hour, minute] = clock.split(':').map(Number)
  return dateFormatter(language, { hour: 'numeric', minute: '2-digit', hour12: true }).format(
    Date.UTC(demoYear, 0, 1, (hour % 12) + (period === 'PM' ? 12 : 0), minute)
  )
}
