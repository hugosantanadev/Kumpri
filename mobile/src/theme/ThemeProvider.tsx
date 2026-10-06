import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import * as SystemUI from 'expo-system-ui'

import { getItem, setItem } from '../lib/storage'
import { dark, light, type Palette } from './tokens'

/** Aparência: segue o sistema, ou fica sempre clara ou escura. Vale para este aparelho. */
export type ThemePreference = 'auto' | 'light' | 'dark'

type ThemeValue = {
  colors: Palette
  scheme: 'light' | 'dark'
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
}

const KEY = 'gasmtask-theme'
const ThemeContext = createContext<ThemeValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme()
  const [preference, setPreferenceState] = useState<ThemePreference>('auto')

  useEffect(() => {
    void getItem(KEY).then((saved) => {
      if (saved === 'light' || saved === 'dark') setPreferenceState(saved)
    })
  }, [])

  const scheme: 'light' | 'dark' = preference === 'auto' ? (system === 'dark' ? 'dark' : 'light') : preference
  const colors = scheme === 'dark' ? dark : light

  // Fundo da janela nativa (aparece atrás das telas durante transições e no teclado)
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.paper)
  }, [colors.paper])

  const value = useMemo<ThemeValue>(
    () => ({
      colors,
      scheme,
      preference,
      setPreference: (next) => {
        setPreferenceState(next)
        void setItem(KEY, next)
      },
    }),
    [colors, scheme, preference],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme precisa estar dentro de <ThemeProvider>')
  return value
}

/** Estilos que dependem das cores: recalculados só quando o tema muda. */
export function useThemedStyles<T>(factory: (colors: Palette) => T): T {
  const { colors } = useTheme()
  return useMemo(() => factory(colors), [colors, factory])
}
