import { useQueryClient } from '@tanstack/react-query'

import { safeTimeZone } from '@shared/lib/datetime'
import { todayIso, weekStartOf } from '@shared/lib/days'

import { useCurrentUser } from '../../../auth/context'
import { Screen } from '../../../components/Screen'
import {
  HistorySection,
  MissionEvolutionSection,
  OverviewSection,
  TrainingSection,
  WeekSummarySection,
} from '../../../features/stats/StatsSections'
import { RecentPhotos } from '../../../features/proofs/RecentPhotos'

/** Evolução: as últimas fotos, a semana, cada missão (academia, estudos…), o treino dos atributos e os totais. */
export default function EvolutionScreen() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  const zone = safeTimeZone(user.timeZone)
  const currentWeek = weekStartOf(todayIso(zone))
  const firstWeek = weekStartOf(todayIso(zone, new Date(user.createdAt)))

  return (
    <Screen
      tabs
      title="Evolução"
      onRefresh={() => Promise.all(['stats', 'character', 'proofs'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })))}
    >
      <RecentPhotos />
      <WeekSummarySection currentWeek={currentWeek} firstWeek={firstWeek} />
      <MissionEvolutionSection />
      <TrainingSection />
      <HistorySection />
      <OverviewSection />
    </Screen>
  )
}
