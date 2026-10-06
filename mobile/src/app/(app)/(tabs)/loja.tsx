import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'

import type { InventoryItem, StoreItem, StoreItemCategory } from '@shared/api/types'
import { itemKind, SLOT_LABEL } from '@shared/lib/collection'
import { safeTimeZone } from '@shared/lib/datetime'
import { formatShortDate, plural, todayIso } from '@shared/lib/days'
import { SEASON_LABEL, seasonEndsOn } from '@shared/lib/seasons'

import { asApiError } from '../../../api/errors'
import { useCurrentUser } from '../../../auth/context'
import { Button } from '../../../components/Button'
import { Empty, ErrorBox, Loading } from '../../../components/Feedback'
import { Icon } from '../../../components/Icon'
import { PixelBox } from '../../../components/PixelBox'
import { Screen } from '../../../components/Screen'
import { Sheet } from '../../../components/Sheet'
import { Text } from '../../../components/Text'
import { ToggleGroup } from '../../../components/ToggleGroup'
import { PixelIcon } from '../../../game/PixelSprite'
import { EquipmentList } from '../../../features/store/EquipmentList'
import { ItemSticker } from '../../../features/store/ItemSticker'
import {
  useBuyFreeze,
  useCatalog,
  useEquip,
  useEquipment,
  useInventory,
  usePlaceItem,
  usePurchase,
  useRemoveItem,
  useStreak,
  useUnequip,
  useWallet,
} from '../../../features/store/storeApi'
import { useTheme } from '../../../theme/ThemeProvider'
import { radius, space } from '../../../theme/tokens'

type View_ = 'melhorias' | 'itens' | 'colecao'
type Filter = 'ALL' | Exclude<StoreItemCategory, 'EQUIPMENT'>

const VIEWS: readonly { value: View_; label: string }[] = [
  { value: 'melhorias', label: 'Melhorias' },
  { value: 'itens', label: 'Itens' },
  { value: 'colecao', label: 'Coleção' },
]

const FILTERS: readonly { value: Filter; label: string }[] = [
  { value: 'ALL', label: 'Tudo' },
  { value: 'DECORATION', label: 'Decoração' },
  { value: 'FURNITURE', label: 'Móveis' },
  { value: 'CHARACTER', label: 'Roupas' },
]

/** A Loja em três visões: melhorar o quarto (o que dá bônus), comprar estilo e ver o que já é seu. */
export default function StoreScreen() {
  const params = useLocalSearchParams<{ visao?: string }>()
  const view: View_ = params.visao === 'itens' || params.visao === 'colecao' ? params.visao : 'melhorias'
  const wallet = useWallet()
  const queryClient = useQueryClient()
  const balance = wallet.data?.balance ?? 0
  const { colors } = useTheme()

  return (
    <Screen
      tabs
      title="Loja"
      aside={
        wallet.data && (
          <View style={[styles.balance, { backgroundColor: colors.coin, borderColor: colors.line }]} accessible accessibilityLabel={`${balance} moedas`}>
            <PixelIcon name="coin" size={18} />
            <Text variant="label" color={colors.onBright}>
              {balance}
            </Text>
          </View>
        )
      }
      onRefresh={() =>
        Promise.all(['wallet', 'store', 'inventory', 'equipment', 'streak'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })))
      }
    >
      <ToggleGroup label="O que ver" value={view} options={VIEWS} onChange={(next) => router.setParams({ visao: next })} />
      {view === 'melhorias' && <EquipmentList balance={balance} />}
      {view === 'itens' && <Catalog balance={balance} />}
      {view === 'colecao' && <Collection />}
    </Screen>
  )
}

function Catalog({ balance }: { balance: number }) {
  const [filter, setFilter] = useState<Filter>('ALL')
  const catalog = useCatalog(filter === 'ALL' ? null : filter)
  const [buying, setBuying] = useState<StoreItem | null>(null)
  const items = catalog.data?.filter((item) => item.category !== 'EQUIPMENT') ?? []

  return (
    <>
      <FreezeCard balance={balance} />
      <Text variant="small" tone="pencil">
        Moedas vêm das tarefas concluídas. Cada item é único: depois de comprado, é seu para sempre.
      </Text>
      <ToggleGroup label="Categoria" value={filter} options={FILTERS} onChange={setFilter} />
      {catalog.isPending && <Loading label="Carregando a loja…" />}
      {catalog.isError && <ErrorBox error={catalog.error} onRetry={() => void catalog.refetch()} />}
      <View style={styles.grid}>
        {items.map((item) => (
          <StoreItemCard key={item.id} item={item} balance={balance} onBuy={() => setBuying(item)} />
        ))}
      </View>
      <Sheet open={buying !== null} title={buying ? `Comprar ${buying.name}?` : ''} onClose={() => setBuying(null)}>
        {buying && <PurchaseConfirm key={buying.id} item={buying} balance={balance} onDone={() => setBuying(null)} />}
      </Sheet>
    </>
  )
}

/** Protetor de sequência: o único item que se gasta. Fica guardado e é usado sozinho num dia de falha. */
function FreezeCard({ balance }: { balance: number }) {
  const { colors } = useTheme()
  const streak = useStreak()
  const buy = useBuyFreeze()
  if (!streak.data) return null
  const { freezes, maxFreezes, freezePrice } = streak.data
  const full = freezes >= maxFreezes
  const missing = freezePrice - balance

  return (
    <PixelBox shadow="step" background={colors.streakSoft} contentStyle={styles.freeze}>
      <View style={styles.freezeTop}>
        <View style={[styles.freezeIcon, { borderColor: colors.line, backgroundColor: colors.penSoft }]}>
          <PixelIcon name="shield" size={28} />
        </View>
        <View style={styles.flex}>
          <Text variant="label">Protetor de sequência</Text>
          <Text variant="small">Salva sua sequência num dia em que faltar uma obrigatória. É usado sozinho, na virada do dia.</Text>
          <Text variant="xs" tone="pencil">
            Você tem {freezes} de {maxFreezes}
          </Text>
        </View>
      </View>
      {buy.error && (
        <Text variant="smallBold" tone="danger">
          {asApiError(buy.error).message}
        </Text>
      )}
      <View style={styles.freezeBuy}>
        <View style={styles.price}>
          <PixelIcon name="coin" size={18} />
          <Text variant="label">{freezePrice}</Text>
        </View>
        <Button
          small
          variant="secondary"
          disabled={full || missing > 0 || buy.isPending}
          onPress={() => buy.mutate()}
          label={`Comprar protetor de sequência por ${freezePrice} moedas`}
        >
          {full ? 'Cheio' : missing > 0 ? `Faltam ${missing}` : 'Comprar'}
        </Button>
      </View>
    </PixelBox>
  )
}

/** "Só até 02/11": itens de época saem da loja quando a época acaba. */
function SeasonTag({ item }: { item: StoreItem }) {
  const { colors } = useTheme()
  const user = useCurrentUser()
  const ends = item.season ? seasonEndsOn(item.season, todayIso(safeTimeZone(user.timeZone))) : null
  if (!item.season || !ends) return null
  return (
    <View style={[styles.seasonTag, { backgroundColor: colors.coinSoft, borderColor: colors.line }]}>
      <Text variant="xsBold">
        {SEASON_LABEL[item.season]} · só até {formatShortDate(ends)}
      </Text>
    </View>
  )
}

function StoreItemCard({ item, balance, onBuy }: { item: StoreItem; balance: number; onBuy: () => void }) {
  const { colors } = useTheme()
  const missing = item.price - balance
  return (
    <View
      style={[
        styles.card,
        { borderColor: colors.line, backgroundColor: colors.paperRaised, borderStyle: item.owned ? 'dashed' : 'solid' },
      ]}
    >
      <ItemSticker item={item} />
      <Text variant="label">{item.name}</Text>
      <Text variant="xs" tone="pencil">
        {itemKind(item)}
      </Text>
      {item.season && !item.owned && <SeasonTag item={item} />}
      <Text variant="small" style={styles.flex}>
        {item.description}
      </Text>
      <View style={styles.cardFooter}>
        <View style={styles.price}>
          <PixelIcon name="coin" size={16} />
          <Text variant="label">{item.price}</Text>
        </View>
        {item.owned ? (
          <View style={styles.price}>
            <Icon name="check" size={16} color={colors.doneStrong} strokeWidth={3} />
            <Text variant="xsBold" tone="doneStrong">
              Na coleção
            </Text>
          </View>
        ) : missing > 0 ? (
          <Text variant="xsBold" tone="pencil">
            Faltam {missing}
          </Text>
        ) : (
          <Button small onPress={onBuy} label={`Comprar ${item.name}`}>
            Comprar
          </Button>
        )}
      </View>
    </View>
  )
}

function PurchaseConfirm({ item, balance, onDone }: { item: StoreItem; balance: number; onDone: () => void }) {
  const purchase = usePurchase()
  return (
    <View style={styles.confirm}>
      <View style={styles.confirmItem}>
        <ItemSticker item={item} size="l" />
        <Text style={styles.flex}>{item.description}</Text>
      </View>
      <Text variant="small" tone="pencil">
        Custa {plural(item.price, 'moeda', 'moedas')}. Depois da compra, sobram {plural(balance - item.price, 'moeda', 'moedas')}.
      </Text>
      {purchase.error && (
        <Text variant="smallBold" tone="danger">
          {asApiError(purchase.error).message}
        </Text>
      )}
      <Button block disabled={purchase.isPending} onPress={() => purchase.mutate(item, { onSuccess: onDone })}>
        {`Comprar por ${item.price}`}
      </Button>
    </View>
  )
}

function Collection() {
  const inventory = useInventory()
  if (inventory.isPending) return <Loading label="Carregando sua coleção…" />
  if (inventory.isError) return <ErrorBox error={inventory.error} onRetry={() => void inventory.refetch()} />
  if (inventory.data.length === 0) {
    return <Empty title="Sua coleção está vazia." text="Conclua tarefas, junte moedas e escolha algo na loja. A caneca custa só 5." />
  }
  return (
    <>
      <View style={styles.list}>
        {inventory.data.map((owned) => (
          <CollectionItem key={owned.id} owned={owned} />
        ))}
      </View>
      <View style={styles.links}>
        <Button variant="secondary" small onPress={() => router.push('/quarto')}>
          Ver o quarto
        </Button>
        <Button variant="secondary" small onPress={() => router.push('/personagem')}>
          Ver o personagem
        </Button>
      </View>
    </>
  )
}

function CollectionItem({ owned }: { owned: InventoryItem }) {
  const { colors } = useTheme()
  const equipment = useEquipment()
  const place = usePlaceItem()
  const remove = useRemoveItem()
  const equip = useEquip()
  const unequip = useUnequip()
  const busy = place.isPending || remove.isPending || equip.isPending || unequip.isPending
  const error = place.error ?? remove.error ?? equip.error ?? unequip.error
  const { item } = owned
  const currentTier = item.track ? equipment.data?.find((status) => status.track === item.track)?.tier : undefined
  const where = item.track
    ? currentTier !== undefined && item.tier !== null && item.tier < currentTier
      ? 'Substituída por uma melhor'
      : 'No quarto'
    : owned.inRoom
      ? 'No quarto'
      : owned.equippedSlot
        ? `Vestido: ${SLOT_LABEL[owned.equippedSlot].toLowerCase()}`
        : 'Guardado'

  return (
    <View style={[styles.owned, { borderColor: colors.line, backgroundColor: colors.paperRaised }]}>
      <ItemSticker item={item} />
      <View style={styles.flex}>
        <Text variant="label">{item.name}</Text>
        <Text variant="xs" tone="pencil">
          {itemKind(item)}. {where}.
        </Text>
        {error && (
          <Text variant="xsBold" tone="danger">
            {asApiError(error).message}
          </Text>
        )}
      </View>
      {item.track ? null : item.slot === null ? (
        <Button
          small
          variant={owned.inRoom ? 'secondary' : 'primary'}
          disabled={busy}
          onPress={() => (owned.inRoom ? remove.mutate(owned.id) : place.mutate(owned.id))}
          label={`${owned.inRoom ? 'Tirar do quarto' : 'Colocar no quarto'}: ${item.name}`}
        >
          {owned.inRoom ? 'Tirar' : 'Colocar'}
        </Button>
      ) : (
        <Button
          small
          variant={owned.equippedSlot ? 'secondary' : 'primary'}
          disabled={busy}
          onPress={() => {
            if (!item.slot) return
            if (owned.equippedSlot) unequip.mutate(item.slot)
            else equip.mutate({ slot: item.slot, inventoryItemId: owned.id })
          }}
          label={`${owned.equippedSlot ? 'Tirar' : 'Vestir'}: ${item.name}`}
        >
          {owned.equippedSlot ? 'Tirar' : 'Vestir'}
        </Button>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space[3], minHeight: 36, borderWidth: 2, borderBottomWidth: 5, borderRadius: radius.m },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  card: { width: '47%', flexGrow: 1, gap: 4, padding: space[3], borderWidth: 2, borderRadius: radius.m },
  cardFooter: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space[2], marginTop: space[2] },
  price: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seasonTag: { alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 1, borderWidth: 1, borderRadius: 4 },
  freeze: { padding: space[3], gap: space[3] },
  freezeTop: { flexDirection: 'row', gap: space[3] },
  freezeIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: radius.s },
  freezeBuy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  confirm: { gap: space[3] },
  confirmItem: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  list: { gap: space[2] },
  owned: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderWidth: 2, borderRadius: radius.m },
  links: { flexDirection: 'row', gap: space[3] },
})
