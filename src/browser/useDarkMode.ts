import { useSyncExternalStore } from 'react'

export type ColorSchemePreference = 'light' | 'dark' | null

const COLOR_SCHEME_STORAGE_KEY = 'color-scheme'
const DARK_QUERY = '(prefers-color-scheme: dark)'
const LIGHT_THEME_COLOR = '#ffffff'
const DARK_THEME_COLOR = '#020618'

const listeners = new Set<() => void>()

function getMediaQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || !window.matchMedia) return null
  return window.matchMedia(DARK_QUERY)
}

function getSystemDark(): boolean {
  return getMediaQuery()?.matches ?? false
}

function readStoredPreference(): ColorSchemePreference {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)
    if (value === 'light' || value === 'dark') return value
  } catch {}
  return null
}

let storedPreference: ColorSchemePreference = readStoredPreference()
let systemDark: boolean = getSystemDark()

function getResolvedDark(): boolean {
  return storedPreference ? storedPreference === 'dark' : systemDark
}

function syncDocumentTheme(preference: ColorSchemePreference) {
  if (typeof document === 'undefined') return
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  const content = preference ?? 'light dark'
  if (meta) {
    meta.content = content
  }
  const lightThemeMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"][media="(prefers-color-scheme: light)"]',
  )
  const darkThemeMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"][media="(prefers-color-scheme: dark)"]',
  )
  if (preference === 'light') {
    if (lightThemeMeta) lightThemeMeta.content = LIGHT_THEME_COLOR
    if (darkThemeMeta) darkThemeMeta.content = LIGHT_THEME_COLOR
  } else if (preference === 'dark') {
    if (lightThemeMeta) lightThemeMeta.content = DARK_THEME_COLOR
    if (darkThemeMeta) darkThemeMeta.content = DARK_THEME_COLOR
  } else {
    if (lightThemeMeta) lightThemeMeta.content = LIGHT_THEME_COLOR
    if (darkThemeMeta) darkThemeMeta.content = DARK_THEME_COLOR
  }
}

syncDocumentTheme(storedPreference)

function emit() {
  for (const listener of listeners) listener()
}

if (typeof window !== 'undefined') {
  const mediaQuery = getMediaQuery()
  mediaQuery?.addEventListener('change', (event) => {
    systemDark = event.matches
    emit()
  })

  window.addEventListener('storage', (event) => {
    if (event.key !== COLOR_SCHEME_STORAGE_KEY && event.key !== null) return
    const next = readStoredPreference()
    if (next === storedPreference) return
    storedPreference = next
    syncDocumentTheme(next)
    emit()
  })
}

export function getColorSchemePreference(): ColorSchemePreference {
  return storedPreference
}

export function toggleColorScheme() {
  const target: 'light' | 'dark' = getResolvedDark() ? 'light' : 'dark'
  const system: 'light' | 'dark' = getSystemDark() ? 'dark' : 'light'
  const next: ColorSchemePreference = target === system ? null : target
  try {
    if (next === null) {
      window.localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY)
    } else {
      window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, next)
    }
  } catch {}
  storedPreference = next
  syncDocumentTheme(next)
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useDarkMode(): boolean {
  return useSyncExternalStore(subscribe, getResolvedDark, () => false)
}
