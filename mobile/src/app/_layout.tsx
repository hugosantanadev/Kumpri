import { useEffect } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { AtkinsonHyperlegibleNext_400Regular } from '@expo-google-fonts/atkinson-hyperlegible-next/400Regular'
import { AtkinsonHyperlegibleNext_700Bold } from '@expo-google-fonts/atkinson-hyperlegible-next/700Bold'
import { PixelifySans_500Medium } from '@expo-google-fonts/pixelify-sans/500Medium'
import { PixelifySans_700Bold } from '@expo-google-fonts/pixelify-sans/700Bold'

import { AuthProvider } from '../auth/AuthProvider'
import { useAuth } from '../auth/context'
import { SessionScreen } from '../features/session/SessionScreen'
import { queryClient } from '../lib/queryClient'
import { ThemeProvider, useTheme } from '../theme/ThemeProvider'

void SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PixelifySans_500Medium,
    PixelifySans_700Bold,
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_700Bold,
  })

  if (!fontsLoaded) return null
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}

/** Sem sessão, só as telas de entrada; com sessão, só o app. Enquanto confere a sessão, a tela de abertura. */
function RootNavigator() {
  const { state } = useAuth()
  const { colors, scheme } = useTheme()
  const ready = state.status === 'authenticated' || state.status === 'anonymous'

  useEffect(() => {
    if (state.status !== 'checking') void SplashScreen.hideAsync()
  }, [state.status])

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {ready ? (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
          <Stack.Protected guard={state.status === 'authenticated'}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>
          <Stack.Protected guard={state.status === 'anonymous'}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      ) : (
        <SessionScreen />
      )}
    </>
  )
}
