import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useQueryClient } from '@tanstack/react-query'

import type { Occurrence, Period, Today } from '@shared/api/types'
import { describeDay, hourIn, safeTimeZone, timeOfDay } from '@shared/lib/datetime'
import { addDays, weekStartOf } from '@shared/lib/days'
import { sameRank } from '@shared/lib/rank'

import { useCurrentUser } from '../../../auth/context'
import { ErrorBox, Loading } from '../../../components/Feedback'
import { Screen } from '../../../components/Screen'
import { Text } from '../../../components/Text'
import { PixelIcon } from '../../../game/PixelSprite'
import { readSeenRank, writeSeenRank } from '../../../game/rankMemory'
import { publishReward } from '../../../game/rewardFeedback'
import { wornCodes } from '@shared/game/pixel/items'
import { useNow } from '../../../lib/useNow'
import { ChestCard, ChestProgress } from '../../../features/chest/ChestCard'
import { StartCard } from '../../../features/journeys/StartCard'
import { OutingCard } from '../../../features/outing/OutingCard'
import { useWeekSummary } from '../../../features/stats/statsApi'
import { useCharacter } from '../../../features/store/storeApi'
import { ChallengesPanel } from '../../../features/today/ChallengesPanel'
import { CompleteSheet } from '../../../features/today/CompleteSheet'
import { WeeklyGoals } from '../../../features/today/WeeklyGoals'
import { RoomHero } from '../../../features/today/RoomHero'
import { Scoreboard } from '../../../features/today/Scoreboard'
import { Agenda, NextCard, ProgressPanel, QuickActions } from '../../../features/today/TodayParts'
import { useToday } from '../../../features/today/todayApi'
import { space } from '../../../theme/tokens'

const GREETINGS: Record<Period, string> = {
  MORNING: 'Bom dia',
  AFTERNOON: 'Boa tarde',
  SUNSET: 'Boa tarde',
  NIGHT: 'Boa noite',
}

export default function TodayScreen() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  const now = useNow()
  const zone = safeTimeZone(user.timeZone)
  const today = useToday()
  const character = useCharacter()
  const [selected, setSelected] = useState<Occurrence | null>(null)
  const day = describeDay(now, zone)
  const period: Period = timeOfDay(hourIn(zone, now))
  const firstName = user.displayName.trim().split(/\s+/)[0]
  const data = today.data
  // O painel mostra a versão mais nova da tarefa (depois de concluir, a lista é recarregada)
  const current = selected && data ? (data.occurrences.find((o) => o.id === selected.id) ?? selected) : selected
  const rank = data?.rank
  const strength = character.data?.attributes.find((status) => status.attribute === 'STRENGTH')?.level ?? 1

  // Elo que mudou sem uma conclusão no meio (caiu na virada do dia): avisa uma vez
  useEffect(() => {
    if (!rank) return
    void readSeenRank(user.id).then((seen) => {
      writeSeenRank(user.id, rank)
      if (seen && !sameRank(seen, rank)) publishReward({ kind: 'rank', from: seen, to: rank })
    })
  }, [rank, user.id])

  return (
    <Screen
      tabs
      onRefresh={() =>
        Promise.all(
          ['today', 'room', 'equipment', 'character', 'stats'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
        )
      }
    >
      <RoomHero
        period={period}
        greeting={`${GREETINGS[period]}, ${firstName}.`}
        dateLabel={`Hoje, ${day.weekday}, ${day.day} de ${day.month} de ${day.year}`}
        dateShort={`${day.weekday}, ${day.day} de ${day.month}`}
        wearing={wornCodes(character.data)}
        state={character.data?.state ?? 'IDLE'}
        strength={strength}
        spices={data?.spices}
        title={character.data?.activeTitle ?? user.activeTitle}
      />
      {today.isPending && <Loading label="Carregando o dia…" />}
      {today.isError && <ErrorBox error={today.error} onRetry={() => void today.refetch()} />}
      {data && <DayContent data={data} period={period} onSelect={setSelected} />}
      <CompleteSheet occurrence={current} isToday onClose={() => setSelected(null)} />
    </Screen>
  )
}

function DayContent({ data, period, onSelect }: { data: Today; period: Period; onSelect: (o: Occurrence) => void }) {
  const next = data.occurrences.find((o) => o.id === data.nextOccurrenceId) ?? null
  const summary = useWeekSummary(weekStartOf(data.date))

  return (
    <>
      <Scoreboard data={data} />
      {data.streak.lastFrozenDate === addDays(data.date, -1) && (
        <View style={styles.frozen}>
          <PixelIcon name="shield" size={16} />
          <Text variant="smallBold">Seu protetor salvou a sequência ontem.</Text>
        </View>
      )}
      <StartCard />
      {data.pendingOuting && <OutingCard outing={data.pendingOuting} />}
      {data.pendingChest && <ChestCard chest={data.pendingChest} />}
      <ProgressPanel data={data} />
      {next && <NextCard next={next} onSelect={onSelect} />}
      <Agenda data={data} period={period} nextId={next?.id ?? null} onSelect={onSelect} />
      <WeeklyGoals data={data} onSelect={onSelect} />
      <QuickActions />
      <ChallengesPanel challenges={data.challenges} />
      {summary.data && <ChestProgress summary={summary.data} />}
    </>
  )
}

const styles = StyleSheet.create({
  frozen: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
})
