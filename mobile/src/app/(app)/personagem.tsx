import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { Attribute, AttributeStatus, CharacterView, TitleCode } from '@shared/api/types'
import { BUILD_LABEL, BUILD_LEVELS, buildFor } from '@shared/game/pixel/art/character'
import { BOOK, LAPTOP } from '@shared/game/pixel/art/scenery'
import { wornCodes } from '@shared/game/pixel/items'
import { ATTRIBUTE_LABELS, attributeColor, levelProgress, trainedBy } from '@shared/lib/attributes'
import { careerLine, nextCareerLine } from '@shared/lib/career'
import { SLOT_LABEL, STATE_LABEL } from '@shared/lib/collection'
import { isMasterTitle, nextTitle, titleLabel } from '@shared/lib/titles'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Feedback'
import { FormAlert } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { PixelBox } from '../../components/PixelBox'
import { ProgressBar } from '../../components/ProgressBar'
import { Screen } from '../../components/Screen'
import { Text } from '../../components/Text'
import { ItemSticker } from '../../features/store/ItemSticker'
import { useCharacter, useChooseTitle, useUnequip } from '../../features/store/storeApi'
import { Avatar } from '../../game/Avatar'
import { PixelSprite } from '../../game/PixelSprite'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'

/** O personagem: o que veste, o físico que o treino deu, os títulos e a ficha de atributos. */
export default function CharacterScreen() {
  const { colors } = useTheme()
  const character = useCharacter()
  const unequip = useUnequip()
  const choose = useChooseTitle()
  const error = character.error ?? unequip.error ?? choose.error

  return (
    <Screen title="Personagem" back onRefresh={() => character.refetch()}>
      {character.isPending && <Loading />}
      {error && <FormAlert>{asApiError(error).message}</FormAlert>}
      {character.data && (
        <>
          <Stage character={character.data} />
          <View style={[styles.career, { borderColor: colors.rule }]}>
            <Text variant="smallLabel" tone="pencil">
              CARREIRA
            </Text>
            <Text variant="bodyBold">{careerLine(character.data.career)}</Text>
            <Text variant="xs" tone="pencil">
              {nextCareerLine(character.data.career)
                ? `Próximo: ${nextCareerLine(character.data.career)}. Estudar treina a Inteligência.`
                : 'Topo da carreira.'}
            </Text>
          </View>
          <View>
            {character.data.slots.map(({ slot, item }) => (
              <View key={slot} style={[styles.slot, { borderColor: colors.rule }]}>
                {item ? <ItemSticker item={item.item} /> : <View style={[styles.emptySlot, { borderColor: colors.rule }]} />}
                <View style={styles.flex}>
                  <Text variant="smallLabel">{SLOT_LABEL[slot]}</Text>
                  <Text variant="small" tone="pencil">
                    {item ? item.item.name : 'Vazio'}
                  </Text>
                </View>
                {item && (
                  <Button variant="quiet" small disabled={unequip.isPending} onPress={() => unequip.mutate(slot)} label={`Tirar: ${item.item.name}`}>
                    Tirar
                  </Button>
                )}
              </View>
            ))}
          </View>
          <Button block variant="secondary" onPress={() => router.push({ pathname: '/loja', params: { visao: 'colecao' } })}>
            Trocar de roupa na coleção
          </Button>
          <TitlesSection character={character.data} pending={choose.isPending} onChoose={(code) => choose.mutate(code)} />
          <View style={styles.section}>
            <Text variant="heading" accessibilityRole="header">
              Ficha
            </Text>
            <Text variant="small" tone="pencil">
              Cada categoria de tarefa treina um atributo. Treino só soma.
            </Text>
            {character.data.attributes.map((status) => (
              <AttributeRow key={status.attribute} status={status} character={character.data} />
            ))}
          </View>
        </>
      )}
    </Screen>
  )
}

/** O personagem num palco de pixel, com o título, o físico e o que está fazendo agora. */
function Stage({ character }: { character: CharacterView }) {
  const { colors } = useTheme()
  const { state, activeTitle } = character
  const strength = character.attributes.find((status) => status.attribute === 'STRENGTH')?.level ?? 1
  const build = buildFor(strength)
  const nextBuild = (Object.entries(BUILD_LEVELS) as [keyof typeof BUILD_LEVELS, number][]).find(([, level]) => level > strength)
  const prop = state === 'AT_COMPUTER' ? LAPTOP : state === 'STUDYING' || state === 'READING' ? BOOK : null

  return (
    <PixelBox shadow="step" background={colors.paperSunk} contentStyle={styles.stage}>
      {activeTitle && (
        <View style={[styles.plate, { backgroundColor: isMasterTitle(activeTitle) ? colors.coin : colors.inverse }]}>
          <Text variant="tiny" color={isMasterTitle(activeTitle) ? colors.onBright : colors.onInverse}>
            {titleLabel(activeTitle)}
          </Text>
        </View>
      )}
      <View style={styles.figure}>
        <Avatar wearing={wornCodes(character)} sleeping={state === 'SLEEPING'} strength={strength} scale={8} idle label="Seu personagem" />
        {prop && <PixelSprite sprite={prop} scale={4} />}
      </View>
      <Text variant="small">
        Agora: <Text variant="smallBold">{STATE_LABEL[state].toLowerCase()}</Text>
      </Text>
      <Text variant="xs" tone="pencil" center>
        Físico: {BUILD_LABEL[build].toLowerCase()}
        {nextBuild ? ` · ${BUILD_LABEL[nextBuild[0]].toLowerCase()} na Força ${nextBuild[1]}` : ''}
      </Text>
    </PixelBox>
  )
}

const ATTRIBUTE_ORDER: Attribute[] = ['INTELLIGENCE', 'STRENGTH', 'WISDOM', 'SPIRIT', 'VITALITY', 'CREATIVITY', 'DISCIPLINE']

/** Títulos ganhos treinando atributos; tocar num ganho passa a exibi-lo no topo do dia e no ranking. */
function TitlesSection({ character, pending, onChoose }: { character: CharacterView; pending: boolean; onChoose: (code: TitleCode | null) => void }) {
  const { colors } = useTheme()
  const unlocked = character.titles.filter((title) => title.unlocked).length
  return (
    <View style={styles.section}>
      <View style={styles.titlesHead}>
        <Text variant="heading" accessibilityRole="header" style={styles.flex}>
          Títulos
        </Text>
        <Text variant="smallBold" tone="pencil">
          {unlocked} de {character.titles.length}
        </Text>
      </View>
      <Text variant="small" tone="pencil">
        Treine um atributo até os níveis 3, 6 e 10 para ganhar os títulos dele. Toque num título ganho para exibi-lo.
      </Text>
      {ATTRIBUTE_ORDER.map((attribute) => (
        <View key={attribute} style={styles.titleGroup}>
          <Text variant="xsBold" tone="pencil">
            {ATTRIBUTE_LABELS[attribute].toUpperCase()}
          </Text>
          <View style={styles.titles}>
            {character.titles
              .filter((title) => title.attribute === attribute)
              .map((title) => {
                const active = character.activeTitle === title.code
                const master = isMasterTitle(title.code)
                if (!title.unlocked) {
                  return (
                    <View
                      key={title.code}
                      style={[styles.title, { borderColor: colors.rule, borderStyle: 'dashed' }]}
                      accessible
                      accessibilityLabel={`${titleLabel(title.code)}, ainda não ganho`}
                    >
                      <Icon name="lock" size={14} color={colors.pencil} />
                      <Text variant="xs" tone="pencil">
                        Nv {title.level}
                      </Text>
                    </View>
                  )
                }
                return (
                  <Pressable
                    key={title.code}
                    disabled={pending}
                    onPress={() => onChoose(active ? null : title.code)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.title,
                      {
                        borderColor: colors.line,
                        backgroundColor: active ? colors.pen : master ? colors.coinSoft : colors.paperRaised,
                      },
                    ]}
                  >
                    <Text variant="xsBold" color={active ? colors.onPen : colors.ink}>
                      {titleLabel(title.code)}
                    </Text>
                  </Pressable>
                )
              })}
          </View>
        </View>
      ))}
      {character.activeTitle && (
        <Button variant="quiet" disabled={pending} onPress={() => onChoose(null)}>
          Não mostrar título
        </Button>
      )}
    </View>
  )
}

function AttributeRow({ status, character }: { status: AttributeStatus; character: CharacterView }) {
  const name = ATTRIBUTE_LABELS[status.attribute]
  const next = nextTitle(character.titles, status.attribute)
  return (
    <View style={styles.attribute}>
      <View style={styles.attributeHead}>
        <Text variant="smallLabel" style={styles.flex}>
          {name}
        </Text>
        <Text variant="smallLabel">Nv {status.level}</Text>
      </View>
      <ProgressBar value={levelProgress(status)} color={attributeColor(status)} height={10} label={`${name}: nível ${status.level}`} />
      <Text variant="xs" tone="pencil">
        {trainedBy(status)} · {status.xp}/{status.nextLevelXp} XP
        {next ? ` · ${titleLabel(next.code)} no nível ${next.level}` : ''}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stage: { alignItems: 'center', gap: space[2], padding: space[4] },
  plate: { paddingHorizontal: space[3], paddingVertical: space[1], borderRadius: radius.s },
  figure: { flexDirection: 'row', alignItems: 'flex-end', gap: space[2] },
  slot: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2], borderBottomWidth: 1 },
  emptySlot: { width: 44, height: 44, borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.s },
  section: { gap: space[3] },
  career: { gap: 2, paddingVertical: space[2], borderBottomWidth: 1 },
  titlesHead: { flexDirection: 'row', alignItems: 'center' },
  titleGroup: { gap: space[1] },
  titles: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  title: { flexDirection: 'row', alignItems: 'center', gap: space[1], paddingHorizontal: space[3], paddingVertical: space[1], borderWidth: 2, borderRadius: radius.m },
  attribute: { gap: space[1] },
  attributeHead: { flexDirection: 'row', alignItems: 'center' },
})
