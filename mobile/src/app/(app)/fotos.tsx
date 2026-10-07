import { StyleSheet, View } from 'react-native'

import type { ProofFeedItem } from '@shared/api/types'
import { categoryColor, categoryLabel } from '@shared/lib/categories'
import { safeTimeZone } from '@shared/lib/datetime'
import { addDays, formatDay, todayIso } from '@shared/lib/days'

import { useCurrentUser } from '../../auth/context'
import { Button } from '../../components/Button'
import { Empty, ErrorBox, Loading } from '../../components/Feedback'
import { Screen } from '../../components/Screen'
import { Section } from '../../components/Section'
import { Text } from '../../components/Text'
import { ProofThumb } from '../../features/proofs/ProofThumb'
import { useProofFeed } from '../../features/proofs/proofsApi'
import { space } from '../../theme/tokens'

/** Junta as fotos pelo dia da tarefa, mantendo a ordem (mais nova primeiro). */
function byDay(items: ProofFeedItem[]): { date: string; items: ProofFeedItem[] }[] {
  const groups: { date: string; items: ProofFeedItem[] }[] = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (last?.date === item.date) last.items.push(item)
    else groups.push({ date: item.date, items: [item] })
  }
  return groups
}

/**
 * Diário de fotos: tudo o que a pessoa provou com foto (o treino, o estudo, a leitura…), dia por dia, para ver a
 * evolução ao longo do tempo.
 */
export default function PhotosScreen() {
  const user = useCurrentUser()
  const zone = safeTimeZone(user.timeZone)
  const today = todayIso(zone)
  const feed = useProofFeed()
  const items = feed.data?.pages.flatMap((page) => page.content) ?? []
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: zone })

  const dayTitle = (date: string) => (date === today ? 'Hoje' : date === addDays(today, -1) ? 'Ontem' : formatDay(date))

  return (
    <Screen title="Fotos" back onRefresh={() => feed.refetch()}>
      <Text variant="small" tone="pencil">
        Cada foto que você manda ao concluir uma tarefa fica guardada aqui, dia por dia.
      </Text>
      {feed.isPending && <Loading label="Carregando as fotos…" />}
      {feed.isError && <ErrorBox error={feed.error} onRetry={() => void feed.refetch()} />}
      {feed.data && items.length === 0 && (
        <Empty title="Nenhuma foto ainda." text="Ao concluir uma tarefa, use Tirar foto ou Da galeria e a prova aparece aqui." />
      )}
      {byDay(items).map((group) => (
        <Section key={group.date} title={dayTitle(group.date)} aside={group.items.length > 1 ? `${group.items.length} fotos` : undefined}>
          {group.items.map((item) => (
            <View key={item.occurrenceId} style={styles.entry}>
              <ProofThumb occurrenceId={item.occurrenceId} label={`Foto de ${item.title}`} style={styles.photo} />
              <View style={styles.caption}>
                <View style={[styles.tape, { backgroundColor: categoryColor(item.category) }]} />
                <View style={styles.flex}>
                  <Text variant="bodyBold" numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text variant="xs" tone="pencil">
                    {[categoryLabel(item.category), item.optionName, time.format(new Date(item.completedAt))]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </Section>
      ))}
      {feed.hasNextPage && (
        <Button variant="secondary" disabled={feed.isFetchingNextPage} onPress={() => void feed.fetchNextPage()}>
          {feed.isFetchingNextPage ? 'Carregando…' : 'Ver mais antigas'}
        </Button>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  entry: { gap: space[2] },
  photo: { width: '100%', aspectRatio: 4 / 3 },
  caption: { flexDirection: 'row', gap: space[2] },
  tape: { width: 4, borderRadius: 2 },
})
