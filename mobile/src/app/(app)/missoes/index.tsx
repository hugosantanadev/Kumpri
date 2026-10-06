import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { Mission } from '@shared/api/types'
import { categoryColor, categoryLabel } from '@shared/lib/categories'
import { plural } from '@shared/lib/days'

import { Button } from '../../../components/Button'
import { Empty, ErrorBox, Loading } from '../../../components/Feedback'
import { Icon } from '../../../components/Icon'
import { Screen } from '../../../components/Screen'
import { Text } from '../../../components/Text'
import { ToggleGroup } from '../../../components/ToggleGroup'
import { scheduleSummary, useMissions } from '../../../features/missions/missionsApi'
import { useTheme } from '../../../theme/ThemeProvider'
import { radius, space } from '../../../theme/tokens'

const VIEWS = [
  { value: 'active', label: 'Ativas' },
  { value: 'archived', label: 'Arquivadas' },
] as const

function repeatText(mission: Mission): string {
  return mission.weeklyTarget ? `${mission.weeklyTarget}× por semana, você escolhe o dia` : scheduleSummary(mission.schedule)
}

/** Lista das missões: o que se repete toda semana. Tocar abre a edição. */
export default function MissionsScreen() {
  const { colors } = useTheme()
  const [view, setView] = useState<'active' | 'archived'>('active')
  const missions = useMissions(view === 'archived')

  return (
    <Screen title="Missões" back onRefresh={() => missions.refetch()}>
      <Text tone="pencil">O que você quer fazer e quantas vezes. O plano de cada semana é montado a partir daqui.</Text>
      <View style={styles.actions}>
        <Button block onPress={() => router.push('/missoes/nova')}>
          Nova missão
        </Button>
        <Button block variant="secondary" onPress={() => router.push('/trilhas')}>
          Trilhas prontas
        </Button>
      </View>
      <ToggleGroup label="Quais missões" value={view} options={VIEWS} onChange={setView} />

      {missions.isPending && <Loading />}
      {missions.isError && <ErrorBox error={missions.error} onRetry={() => void missions.refetch()} />}
      {missions.data?.length === 0 && (
        <Empty
          title={view === 'archived' ? 'Nenhuma missão arquivada' : 'Nenhuma missão ainda'}
          text={view === 'archived' ? undefined : 'Comece por algo como "Estudar Java, 3 vezes por semana".'}
        />
      )}
      <View style={styles.list}>
        {missions.data?.map((mission) => (
          <Pressable
            key={mission.id}
            disabled={mission.archived}
            onPress={() => router.push({ pathname: '/missoes/[id]', params: { id: mission.id } })}
            accessibilityRole={mission.archived ? undefined : 'button'}
            style={({ pressed }) => [
              styles.card,
              {
                borderColor: colors.line,
                borderLeftColor: categoryColor(mission.category),
                backgroundColor: pressed ? colors.paperSunk : colors.paperRaised,
              },
            ]}
          >
            <View style={styles.cardText}>
              <Text variant="bodyBold">{mission.name}</Text>
              <Text variant="small">{repeatText(mission)}</Text>
              <Text variant="xs" tone="pencil">
                {categoryLabel(mission.category)} · {mission.kind === 'MANDATORY' ? 'obrigatória' : 'extra'} ·{' '}
                {plural(mission.points, 'ponto', 'pontos')}
                {mission.options.length > 0 ? ` · ${mission.options.map((option) => option.name).join(' ou ')}` : ''}
                {mission.requiresProof ? ' · pede foto' : ''}
              </Text>
            </View>
            {!mission.archived && <Icon name="chevronRight" size={20} color={colors.pencil} />}
          </Pressable>
        ))}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { gap: space[3] },
  actions: { gap: space[2] },
  card: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderWidth: 2, borderLeftWidth: 6, borderRadius: radius.m },
  cardText: { flex: 1, gap: 2 },
})
