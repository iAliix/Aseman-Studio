export {}

declare global {
  interface Window {
    studio?: {
      platform: string
      setAppearance: (appearance: 'light' | 'dark') => void
    }
  }
}
