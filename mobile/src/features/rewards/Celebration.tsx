import { useEffect, useState } from 'react'
import { Animated, Dimensions, Easing, Linking, Modal, StyleSheet, View } from 'react-native'
import * as Haptics from 'expo-haptics'

import type { BookTip, Career, OpenedChest, RankRef, StoreItem, TitleCode } from '@shared/api/types'
import { wornCodes } from '@shared/game/pixel/items'
import { BOOK, LAPTOP, chestSprite } from '@shared/game/pixel/art/scenery'
import { momentsOf, type Moment } from '@shared/game/moments'
import { CAREER_LABEL } from '@shared/lib/career'
import { CHEST_LABEL, chestLook } from '@shared/lib/chest'
import { plural } from '@shared/lib/days'
import { rankLabel } from '@shared/lib/rank'
import { isMasterTitle, titleLabel, titleSentence } from '@shared/lib/titles'

import { Button } from '../../components/Button'
import { RankBadge } from '../../components/RankBadge'
import { Text } from '../../components/Text'
import { Avatar } from '../../game/Avatar'
import { PixelIcon, PixelSprite } from '../../game/PixelSprite'
import { onReward } from '../../game/rewardFeedback'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { useTheme } from '../../theme/ThemeProvider'
import { PX, radius, space } from '../../theme/tokens'
import { ItemSticker } from '../store/ItemSticker'
import { useCharacter, useChooseTitle } from '../store/storeApi'

/**
 * Comemoração em tela cheia: título novo ("Você é Mestre nos estudos"), subida de elo e baú aberto. Os momentos
 * entram numa fila e aparecem um por vez, com confete de pixel e uma vibração de vitória.
 */
export function Celebration() {
  const { colors } = useTheme()
  const [queue, setQueue] = useState<Moment[]>([])
  const current = queue[0]

  useEffect(() => onReward((event) => setQueue((items) => [...items, ...momentsOf(event)])), [])

  useEffect(() => {
    if (current) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined)
  }, [current])

  const next = () => setQueue((items) => items.slice(1))

  return (
    <Modal visible={!!current} transparent animationType="fade" onRequestClose={next} statusBarTranslucent>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        {current && (
          <View
            key={queue.length}
            accessibilityViewIsModal
            style={[styles.card, { backgroundColor: colors.paperRaised, borderColor: colors.line }]}
          >
            <Confetti />
            {current.kind === 'title' && <TitleMoment code={current.code} onDone={next} />}
            {current.kind === 'rank' && <RankMoment rank={current.rank} items={current.items} onDone={next} />}
            {current.kind === 'chest' && <ChestMoment result={current.result} onDone={next} />}
            {current.kind === 'career' && <CareerMoment career={current.career} salary={current.salary} onDone={next} />}
            {current.kind === 'book' && <BookMoment tip={current.tip} onDone={next} />}
          </View>
        )}
      </View>
    </Modal>
  )
}

const CONFETTI_COLORS = ['#ffcd75', '#3b5dc9', '#38b764', '#ef7d57', '#e8558e', '#73eff7']

/** Confete de pixel caindo por trás do conteúdo; para com "reduzir movimento". */
function Confetti() {
  const reduced = useReducedMotion()
  const [fall] = useState(() => new Animated.Value(0))
  const height = Dimensions.get('window').height * 0.7

  useEffect(() => {
    if (reduced) return
    const loop = Animated.loop(Animated.timing(fall, { toValue: 1, duration: 2200, easing: Easing.linear, useNativeDriver: true }))
    loop.start()
    return () => loop.stop()
  }, [reduced, fall])

  if (reduced) return null
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: 18 }, (_, index) => {
        const offset = (index % 6) / 6
        return (
          <Animated.View
            key={index}
            style={[
              styles.piece,
              {
                left: `${(index * 37) % 100}%`,
                backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
                transform: [
                  {
                    translateY: fall.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-20 + offset * height, height - 20 + offset * height],
                    }),
                  },
                  { rotate: fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${180 + index * 20}deg`] }) },
                ],
              },
            ]}
          />
        )
      })}
    </View>
  )
}

function Kicker({ text }: { text: string }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.kicker, { backgroundColor: colors.coin, borderColor: colors.line }]}>
      <Text variant="smallLabel" color={colors.onBright}>
        {text.toUpperCase()}
      </Text>
    </View>
  )
}

function TitleMoment({ code, onDone }: { code: TitleCode; onDone: () => void }) {
  const { colors } = useTheme()
  const character = useCharacter()
  const choose = useChooseTitle()
  const master = isMasterTitle(code)
  const strength = character.data?.attributes.find((status) => status.attribute === 'STRENGTH')?.level
  return (
    <>
      <Kicker text={master ? 'Título máximo!' : 'Título novo!'} />
      <View style={styles.stage}>
        <Avatar wearing={wornCodes(character.data)} strength={strength} scale={6} idle />
      </View>
      <Text variant="hero" center accessibilityRole="header">
        {titleSentence(code)}
      </Text>
      <View style={[styles.banner, { backgroundColor: master ? colors.coin : colors.penSoft, borderColor: colors.line }]}>
        <PixelIcon name="star" size={20} />
        <Text variant="heading" color={master ? colors.onBright : colors.ink}>
          {titleLabel(code)}
        </Text>
      </View>
      <Text variant="small" tone="pencil" center>
        Seu título aparece no topo do dia e no ranking.
      </Text>
      <View style={styles.actions}>
        <Button block disabled={choose.isPending} onPress={() => choose.mutate(code, { onSuccess: onDone })}>
          Usar este título
        </Button>
        <Button block variant="quiet" onPress={onDone}>
          Agora não
        </Button>
      </View>
    </>
  )
}

function RankMoment({ rank, items, onDone }: { rank: RankRef; items: StoreItem[]; onDone: () => void }) {
  return (
    <>
      <Kicker text="Ranqueada" />
      <View style={styles.stage}>
        <RankBadge rank={rank} size="l" showLabel={false} />
      </View>
      <Text variant="hero" center accessibilityRole="header">
        Subiu para {rankLabel(rank)}!
      </Text>
      {items.map((item) => (
        <ItemLine key={item.code} item={item} />
      ))}
      <View style={styles.actions}>
        <Button block onPress={onDone}>
          Continuar
        </Button>
      </View>
    </>
  )
}

function ChestMoment({ result, onDone }: { result: OpenedChest; onDone: () => void }) {
  const { colors } = useTheme()
  return (
    <>
      <Kicker text={CHEST_LABEL[result.chest.tier]} />
      <View style={styles.stage}>
        <PixelSprite sprite={chestSprite(chestLook(result.chest.tier), true)} scale={7} />
      </View>
      <Text variant="hero" center accessibilityRole="header">
        Baú aberto!
      </Text>
      <View style={styles.loot}>
        <View style={[styles.lootItem, { borderColor: colors.line, backgroundColor: colors.paperSunk }]}>
          <PixelIcon name="coin" size={20} />
          <Text variant="heading">+{plural(result.coins, 'moeda', 'moedas')}</Text>
        </View>
        <View style={[styles.lootItem, { borderColor: colors.line, backgroundColor: colors.paperSunk }]}>
          <PixelIcon name="gem" size={20} />
          <Text variant="heading">+{result.xp.gained} XP</Text>
        </View>
      </View>
      {result.item && <ItemLine item={result.item} />}
      {result.xp.promoted && (
        <Text variant="small" tone="pencil" center>
          E você subiu para {rankLabel(result.xp.status)}!
        </Text>
      )}
      <View style={styles.actions}>
        <Button block onPress={onDone}>
          Pegar tudo
        </Button>
      </View>
    </>
  )
}

function CareerMoment({ career, salary, onDone }: { career: Career; salary: number; onDone: () => void }) {
  const character = useCharacter()
  const strength = character.data?.attributes.find((status) => status.attribute === 'STRENGTH')?.level
  return (
    <>
      <Kicker text="Promoção!" />
      <View style={[styles.stage, styles.row]}>
        <Avatar wearing={wornCodes(character.data)} strength={strength} scale={6} idle />
        <PixelSprite sprite={LAPTOP} scale={4} />
      </View>
      <Text variant="hero" center accessibilityRole="header">
        Agora você é {CAREER_LABEL[career]}!
      </Text>
      <Text center>
        A cada dia cumprido entra um salário de <Text variant="bodyBold">{plural(salary, 'moeda', 'moedas')}</Text>.
      </Text>
      <View style={styles.actions}>
        <Button block onPress={onDone}>
          Continuar
        </Button>
      </View>
    </>
  )
}

function BookMoment({ tip, onDone }: { tip: BookTip; onDone: () => void }) {
  return (
    <>
      <Kicker text="Dica de livro" />
      <View style={styles.stage}>
        <PixelSprite sprite={BOOK} scale={7} />
      </View>
      <Text variant="title" center accessibilityRole="header">
        {tip.title}
      </Text>
      <Text variant="small" tone="pencil" center>
        {tip.author}
      </Text>
      <Text center>{tip.pitch}</Text>
      <View style={styles.actions}>
        <Button block onPress={() => void Linking.openURL(tip.link)}>
          Ver o livro
        </Button>
        <Button block variant="quiet" onPress={onDone}>
          Guardar a dica
        </Button>
      </View>
    </>
  )
}

function ItemLine({ item }: { item: StoreItem }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.itemLine, { borderColor: colors.rule }]}>
      <ItemSticker item={item} />
      <Text style={styles.flex}>
        <Text variant="bodyBold">{item.name}</Text> foi para a sua coleção
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[4] },
  card: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    paddingTop: space[6],
    borderWidth: PX,
    borderBottomWidth: 8,
    borderRadius: radius.l,
    overflow: 'hidden',
  },
  piece: { position: 'absolute', top: 0, width: 8, height: 8 },
  kicker: { paddingHorizontal: space[2], paddingVertical: 2, borderWidth: 2, borderRadius: radius.s },
  stage: { minHeight: 144, alignItems: 'center', justifyContent: 'center' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderWidth: PX,
    borderRadius: radius.m,
  },
  loot: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[2] },
  lootItem: { flexDirection: 'row', alignItems: 'center', gap: space[1], paddingHorizontal: space[3], paddingVertical: space[1], borderWidth: 2, borderRadius: radius.m },
  itemLine: { flexDirection: 'row', alignItems: 'center', gap: space[3], alignSelf: 'stretch', padding: space[2], borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.m },
  actions: { alignSelf: 'stretch', gap: space[1], marginTop: space[2] },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: space[2] },
})
