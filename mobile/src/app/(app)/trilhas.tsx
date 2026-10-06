import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { Journey, JourneyStart } from '@shared/api/types'
import { categoryColor } from '@shared/lib/categories'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { ErrorBox, Loading } from '../../components/Feedback'
import { FormAlert } from '../../components/Field'
import { PixelBox } from '../../components/PixelBox'
import { Screen } from '../../components/Screen'
import { Text } from '../../components/Text'
import { useJourneys, useStartJourney } from '../../features/journeys/journeysApi'
import { scheduleSummary } from '../../features/missions/missionsApi'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'

/** Trilhas prontas: escolha um objetivo e as missões dele são criadas de uma vez. Dá para editar depois. */
export default function JourneysScreen() {
  const journeys = useJourneys()
  const start = useStartJourney()
  const [result, setResult] = useState<{ journey: Journey; start: JourneyStart } | null>(null)

  return (
    <Screen title="Trilhas" back>
      <Text tone="pencil">Escolha um objetivo e as missões dele entram no seu plano. Dá para mudar tudo depois em Missões.</Text>
      {journeys.isPending && <Loading />}
      {journeys.isError && <ErrorBox error={journeys.error} onRetry={() => void journeys.refetch()} />}
      {start.error && <FormAlert>{asApiError(start.error).message}</FormAlert>}

      {result && (
        <PixelBox shadow="step" contentStyle={styles.done}>
          <Text variant="heading">{result.journey.name}: pronto!</Text>
          <Text>
            {result.start.created.length > 0
              ? `Criadas: ${result.start.created.map((mission) => mission.name).join(', ')}.`
              : 'Nenhuma missão nova.'}
          </Text>
          {result.start.skipped.length > 0 && (
            <Text variant="small" tone="pencil">
              Ficaram de fora (já existiam ou o dia estava cheio): {result.start.skipped.join(', ')}.
            </Text>
          )}
          {result.start.bookTip && (
            <Text variant="small">
              De presente, uma dica de livro: <Text variant="smallBold">{result.start.bookTip.title}</Text>. Está em Livros.
            </Text>
          )}
          <Button block onPress={() => router.replace('/')}>
            Ver o meu dia
          </Button>
        </PixelBox>
      )}

      {journeys.data?.map((journey) => (
        <JourneyCard
          key={journey.code}
          journey={journey}
          busy={start.isPending}
          onStart={() => start.mutate(journey.code, { onSuccess: (data) => setResult({ journey, start: data }) })}
        />
      ))}
    </Screen>
  )
}

function JourneyCard({ journey, busy, onStart }: { journey: Journey; busy: boolean; onStart: () => void }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.card, { borderColor: colors.line, borderLeftColor: categoryColor(journey.category), backgroundColor: colors.paperRaised }]}>
      <Text variant="heading">{journey.name}</Text>
      <Text variant="small" tone="pencil">
        {journey.pitch}
      </Text>
      <View style={styles.missions}>
        {journey.missions.map((mission) => (
          <Text key={mission.name} variant="small">
            • <Text variant="smallBold">{mission.name}</Text>
            {' — '}
            {mission.weeklyTarget ? `${mission.weeklyTarget}× por semana, você escolhe o dia` : scheduleSummary(mission.schedule)}
            {mission.kind === 'EXTRA' ? ' (extra)' : ''}
            {mission.options.length > 0 ? ` (${mission.options.join(' ou ')})` : ''}
          </Text>
        ))}
      </View>
      <Button small disabled={busy} onPress={onStart} label={`Começar a trilha ${journey.name}`}>
        Começar esta trilha
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: space[2], padding: space[3], borderWidth: 2, borderLeftWidth: 6, borderRadius: radius.m },
  missions: { gap: 2 },
  done: { gap: space[2], padding: space[4] },
})
