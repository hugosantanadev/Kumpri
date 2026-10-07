import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import { Section } from '../../components/Section'
import { space } from '../../theme/tokens'
import { ProofThumb } from './ProofThumb'
import { useProofFeed } from './proofsApi'

const SHOWN = 3

/** As três últimas fotos de prova, lado a lado; tocar abre o diário com todas. Some se ainda não houver foto. */
export function RecentPhotos() {
  const feed = useProofFeed(SHOWN)
  const items = feed.data?.pages[0]?.content ?? []
  if (items.length === 0) return null
  const open = () => router.push('/fotos')

  return (
    <Section title="Suas fotos" action={{ label: 'Ver todas', onPress: open }}>
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel="Abrir o diário de fotos" style={styles.row}>
        {items.map((item) => (
          <ProofThumb key={item.occurrenceId} occurrenceId={item.occurrenceId} label={`Foto de ${item.title}`} style={styles.thumb} />
        ))}
        {Array.from({ length: SHOWN - items.length }, (_, index) => (
          <View key={index} style={styles.thumb} />
        ))}
      </Pressable>
    </Section>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[2] },
  thumb: { flex: 1, aspectRatio: 1 },
})
