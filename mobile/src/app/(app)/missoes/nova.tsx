import { MissionForm } from '../../../features/missions/MissionForm'
import { Screen } from '../../../components/Screen'

export default function NewMissionScreen() {
  return (
    <Screen title="Nova missão" back>
      <MissionForm />
    </Screen>
  )
}
