import { useEffect } from 'react'
import { AppState, Platform } from 'react-native'
import * as Notifications from 'expo-notifications'
import { useQuery } from '@tanstack/react-query'

import type { UpcomingReminder } from '@shared/api/types'
import { safeTimeZone } from '@shared/lib/datetime'
import { reminderText } from '@shared/lib/reminderText'

import { apiRequest } from '../../api/client'
import { useCurrentUser } from '../../auth/context'

/*
 * Lembretes no celular: o app pede ao servidor os avisos da próxima semana (tarefas, hora de dormir e de acordar)
 * e os agenda no próprio aparelho. Eles tocam mesmo com o app fechado. A cada vez que o app abre ou o plano muda,
 * a agenda é refeita do zero.
 */

const CHANNEL = 'lembretes'
const WEEK_HOURS = 168
/** O iPhone guarda no máximo 64 avisos agendados. */
const LIMIT = 60

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  })
}

/** Pede permissão para avisar (uma vez); devolve se pode. */
export async function enableNotifications(): Promise<boolean> {
  if (Platform.OS === 'web') return false
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Lembretes',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 120, 200],
      lightColor: '#3b5dc9',
    })
  }
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  if (!current.canAskAgain) return false
  return (await Notifications.requestPermissionsAsync()).granted
}

export async function notificationsAllowed(): Promise<boolean> {
  if (Platform.OS === 'web') return false
  return (await Notifications.getPermissionsAsync()).granted
}

async function schedule(reminders: UpcomingReminder[], zone: string) {
  if (!(await notificationsAllowed())) return
  await Notifications.cancelAllScheduledNotificationsAsync()
  const now = Date.now()
  for (const reminder of reminders.slice(0, LIMIT)) {
    const at = new Date(reminder.notifyAt)
    if (at.getTime() <= now) continue
    const { title, body } = reminderText(reminder, zone)
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { occurrenceId: reminder.occurrenceId } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
    })
  }
}

/** Fica montado enquanto há sessão; não desenha nada. */
export function ReminderScheduler() {
  const user = useCurrentUser()
  const zone = safeTimeZone(user.timeZone)
  const upcoming = useQuery({
    queryKey: ['reminders', 'week'],
    queryFn: ({ signal }) => apiRequest<UpcomingReminder[]>(`/reminders/upcoming?hours=${WEEK_HOURS}`, { signal }),
    enabled: Platform.OS !== 'web',
    refetchInterval: 60 * 60_000,
  })

  useEffect(() => {
    if (upcoming.data) void schedule(upcoming.data, zone).catch(() => undefined)
  }, [upcoming.data, zone])

  // Voltar ao app refaz a agenda (o plano pode ter mudado em outro aparelho)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') void upcoming.refetch()
    })
    return () => subscription.remove()
  }, [upcoming])

  return null
}
