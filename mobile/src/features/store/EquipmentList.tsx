import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { EquipmentStatus } from '@shared/api/types'
import { EQUIPMENT_ART } from '@shared/game/pixel/art/equipment'
import { categoryColor, categoryLabel } from '@shared/lib/categories'
import { plural } from '@shared/lib/days'
import { STARTER_LABEL, TRACK_LABEL, TRACK_ORDER, bonusText } from '@shared/lib/equipment'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { ErrorBox, Loading } from '../../components/Feedback'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { Text } from '../../components/Text'
import { PixelIcon, PixelSprite } from '../../game/PixelSprite'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { ItemSticker } from './ItemSticker'
import { useEquipment, usePurchase } from './storeApi'

/**
 * Melhorias do quarto: uma linha por trilha, com o que você tem agora, o bônus e o próximo degrau. Comprar troca
 * o móvel no quarto e aumenta as moedas das tarefas daquela categoria.
 */
export function EquipmentList({ balance }: { balance: number }) {
  const equipment = useEquipment()
  const [upgrading, setUpgrading] = useState<EquipmentStatus | null>(null)

  if (equipment.isPending) return <Loading label="Carregando as melhorias…" />
  if (equipment.isError) return <ErrorBox error={equipment.error} onRetry={() => void equipment.refetch()} />
  const tracks = [...equipment.data].sort((a, b) => TRACK_ORDER.indexOf(a.track) - TRACK_ORDER.indexOf(b.track))

  return (
    <>
      <Text variant="small" tone="pencil">
        Cada melhoria muda o quarto e rende moedas a mais nas tarefas da categoria dela.
      </Text>
      <View style={styles.list}>
        {tracks.map((status) => (
          <TrackRow key={status.track} status={status} balance={balance} onUpgrade={() => setUpgrading(status)} />
        ))}
      </View>
      <Sheet open={upgrading !== null} title={upgrading?.next ? `Comprar ${upgrading.next.name}?` : ''} onClose={() => setUpgrading(null)}>
        {upgrading && <UpgradeConfirm key={upgrading.track} status={upgrading} balance={balance} onDone={() => setUpgrading(null)} />}
      </Sheet>
    </>
  )
}

function TrackRow({ status, balance, onUpgrade }: { status: EquipmentStatus; balance: number; onUpgrade: () => void }) {
  const { colors } = useTheme()
  const art = EQUIPMENT_ART[status.track][status.tier]
  const missing = status.next ? status.next.price - balance : 0
  const [category] = status.categories
  const tape = categoryColor(category)

  return (
    <View style={[styles.track, { borderColor: colors.line, borderLeftColor: tape, backgroundColor: colors.paperRaised }]}>
      <View style={[styles.art, { borderColor: colors.line, backgroundColor: colors.paperSunk }]}>
        {art ? <PixelSprite sprite={art} fit={46} /> : <Text variant="title" tone="pencil">?</Text>}
      </View>
      <View style={styles.text}>
        <Text variant="label">
          {TRACK_LABEL[status.track]}{' '}
          <Text variant="xsBold" tone="pencil">
            {status.categories.map(categoryLabel).join(' e ')}
          </Text>
        </Text>
        <Text variant="smallBold">{status.current?.name ?? STARTER_LABEL[status.track]}</Text>
        <Text variant="xs" tone="pencil">
          {status.coinBonus > 0 ? bonusText(status.coinBonus, status.categories) : 'Sem bônus ainda'}
        </Text>
        <View style={styles.steps} accessible accessibilityLabel={`Degrau ${status.tier} de 3`}>
          {[1, 2, 3].map((step) => (
            <View
              key={step}
              style={[styles.step, { borderColor: colors.line, backgroundColor: step <= status.tier ? tape : colors.paperSunk }]}
            />
          ))}
        </View>
      </View>
      {status.next ? (
        <Button
          small
          variant={missing > 0 ? 'secondary' : 'primary'}
          onPress={onUpgrade}
          label={`Melhorar ${TRACK_LABEL[status.track]}: ${status.next.name} por ${status.next.price} moedas`}
        >
          <PixelIcon name="coin" size={16} />
          <Text variant="label" color={missing > 0 ? colors.ink : colors.onPen}>
            {status.next.price}
          </Text>
        </Button>
      ) : (
        <View style={styles.done}>
          <Icon name="check" size={18} color={colors.doneStrong} strokeWidth={3} />
          <Text variant="xsBold" tone="doneStrong">
            Completa
          </Text>
        </View>
      )}
    </View>
  )
}

function UpgradeConfirm({ status, balance, onDone }: { status: EquipmentStatus; balance: number; onDone: () => void }) {
  const purchase = usePurchase()
  const next = status.next
  if (!next) return null
  const missing = next.price - balance
  return (
    <View style={styles.confirm}>
      <View style={styles.confirmItem}>
        <ItemSticker item={next} size="l" />
        <View style={styles.text}>
          <Text>{next.description}</Text>
          <Text variant="bodyBold" tone="doneStrong">
            {bonusText(status.nextBonus ?? 0, status.categories)}
          </Text>
        </View>
      </View>
      <Text variant="small" tone="pencil">
        {missing > 0
          ? `Faltam ${plural(missing, 'moeda', 'moedas')}. Conclua tarefas e volte aqui.`
          : `Custa ${plural(next.price, 'moeda', 'moedas')}. Depois da compra, sobram ${plural(balance - next.price, 'moeda', 'moedas')}.`}
      </Text>
      {purchase.error && (
        <Text variant="smallBold" tone="danger" accessibilityRole="alert">
          {asApiError(purchase.error).message}
        </Text>
      )}
      <Button block disabled={missing > 0 || purchase.isPending} onPress={() => purchase.mutate(next, { onSuccess: onDone })}>
        {`Comprar por ${next.price}`}
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: space[2] },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[3],
    borderWidth: 2,
    borderLeftWidth: 6,
    borderRadius: radius.m,
  },
  art: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: radius.s },
  text: { flex: 1, gap: 2 },
  steps: { flexDirection: 'row', gap: 3, marginTop: 2 },
  step: { width: 14, height: 8, borderWidth: 2 },
  done: { alignItems: 'center', gap: 2 },
  confirm: { gap: space[3] },
  confirmItem: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
})
