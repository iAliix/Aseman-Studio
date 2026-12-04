import { useEffect, useLayoutEffect, useState } from 'react'

export const accents = [
  { value: 'iris', label: 'Iris' },
  { value: 'blue', label: 'Blue' },
  { value: 'glacier', label: 'Glacier' },
  { value: 'jade', label: 'Jade' },
  { value: 'amber', label: 'Amber' },
  { value: 'coral', label: 'Coral' },
  { value: 'orchid', label: 'Orchid' }
] as const

export interface Preferences {
  appearance: 'dark' | 'light' | 'system'
  accent: (typeof accents)[number]['value']
  density: 'comfortable' | 'compact'
  collapsed: boolean
  notifications: boolean
  insightNotifications: boolean
}

const key = 'aseman-studio.preferences'
const defaults: Preferences = {
  appearance: 'dark',
  accent: 'iris',
  density: 'comfortable',
  collapsed: false,
  notifications: true,
  insightNotifications: true
}

export function useStoredState<T>(storageKey: string, initial: T): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? (JSON.parse(saved) as T) : initial
    } catch {
      return initial
    }
  })

  function update(next: T): void {
    setValue(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Preferences remain usable for the current session when storage is unavailable.
    }
  }

  return [value, update]
}

export function usePreferences(): [
  Preferences,
  (next: Partial<Preferences>) => void,
  'dark' | 'light'
] {
  const [saved, write] = useStoredState(key, defaults)
  const prefs = { ...defaults, ...saved }
  const [systemDark, setSystemDark] = useState(
    () => matchMedia('(prefers-color-scheme: dark)').matches
  )
  const theme = prefs.appearance === 'system' ? (systemDark ? 'dark' : 'light') : prefs.appearance

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const change = (event: MediaQueryListEvent): void => setSystemDark(event.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.dataset.theme = theme
    root.dataset.accent = prefs.accent
    root.dataset.density = prefs.density
    root.dataset.platform = window.studio?.platform
    window.studio?.setAppearance(theme)
  }, [theme, prefs.accent, prefs.density])

  return [prefs, (next) => write({ ...prefs, ...next }), theme]
}
