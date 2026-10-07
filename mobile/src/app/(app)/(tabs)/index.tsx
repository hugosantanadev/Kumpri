import { useEffect, useState } from 'react'
import { router } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'

import type { Occurrence, Period, Today } from '@shared/api/types'
import { wornCodes } from '@shared/game/pixel/items'
import { describeDay, hourIn, safeTimeZone, timeOfDay } from '@shared/lib/datetime'
import { sameRank } from '@shared/lib/rank'

import { useCurrentUser } from '../../../auth/context'
import { ErrorBox, Loading } from '../../../components/Feedback'
import { Screen } from '../../../components/Screen'
import { Section } from '../../../components/Section'
import { ChestCard } from '../../../features/chest/ChestCard'
import { StartCard } from '../../../features/journeys/StartCard'
import { OutingCard } from '../../../features/outing/OutingCard'
import { useCharacter } from '../../../features/store/storeApi'
import { ChallengesPanel } from '../../../features/today/ChallengesPanel'
import { CompleteSheet } from '../../../features/today/CompleteSheet'
import { RoomHero } from '../../../features/today/RoomHero'
import { Agenda, dayCount } from '../../../features/today/TodayParts'
import { WeeklyGoals } from '../../../features/today/WeeklyGoals'
import { useToday } from '../../../features/today/todayApi'
import { readSeenRank, writeSeenRank } from '../../../game/rankMemory'
import { publishReward } from '../../../game/rewardFeedback'
import { useNow } from '../../../lib/useNow'

const GREETINGS: Record<Period, string> = {
  MORNING: 'Bom dia',
  AFTERNOON: 'Boa tarde',
  SUNSET: 'Boa tarde',
  NIGHT: 'Boa noite',
}

/**
 * A tela Hoje, em blocos separados: o quarto; o que há para pegar (saída da noite, baú), só quando existe; o
 * caderno do dia; as metas da semana; e os desafios. Elo e sequência ficam no Ranking.
 */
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
        Promise.all(['today', 'room', 'equipment', 'character'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })))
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
  const { done, total } = dayCount(data)

  return (
    <>
      <StartCard />
      {(data.pendingOuting || data.pendingChest) && (
        <Section title="Para pegar">
          {data.pendingOuting && <OutingCard outing={data.pendingOuting} />}
          {data.pendingChest && <ChestCard chest={data.pendingChest} />}
        </Section>
      )}

      <Section
        title="Hoje"
        aside={total > 0 ? `${done} de ${total} feitas` : undefined}
        action={{ label: 'Semana', onPress: () => router.push('/semana') }}
      >
        <Agenda data={data} period={period} nextId={next?.id ?? null} onSelect={onSelect} />
      </Section>

      {data.weeklyGoals.length > 0 && (
        <Section title="Metas da semana" action={{ label: 'Missões', onPress: () => router.push('/missoes') }}>
          <WeeklyGoals data={data} onSelect={onSelect} />
        </Section>
      )}

      {data.challenges.length > 0 && (
        <Section
          title="Desafios do dia"
          aside={`${data.challenges.filter((challenge) => challenge.completed).length} de ${data.challenges.length}`}
        >
          <ChallengesPanel challenges={data.challenges} />
        </Section>
      )}
    </>
  )
}
