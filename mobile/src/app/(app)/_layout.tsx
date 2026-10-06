import { Stack } from 'expo-router'

import { Celebration } from '../../features/rewards/Celebration'
import { RewardToast } from '../../features/rewards/RewardToast'
import { ReminderScheduler } from '../../features/reminders/ReminderScheduler'
import { useTheme } from '../../theme/ThemeProvider'

/** Telas com sessão: as abas, as telas empilhadas por cima delas e os avisos de recompensa. */
export default function AppLayout() {
  const { colors } = useTheme()
  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }} />
      <RewardToast />
      <Celebration />
      <ReminderScheduler />
    </>
  )
}
