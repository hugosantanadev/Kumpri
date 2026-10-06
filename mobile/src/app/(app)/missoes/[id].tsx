import { useLocalSearchParams } from 'expo-router'

import { ErrorBox, Loading } from '../../../components/Feedback'
import { Screen } from '../../../components/Screen'
import { MissionForm } from '../../../features/missions/MissionForm'
import { useMission } from '../../../features/missions/missionsApi'

export default function EditMissionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const mission = useMission(id)
  return (
    <Screen title="Editar missão" back>
      {mission.isPending && <Loading />}
      {mission.isError && <ErrorBox error={mission.error} onRetry={() => void mission.refetch()} />}
      {mission.data && <MissionForm key={mission.data.id} mission={mission.data} />}
    </Screen>
  )
}
