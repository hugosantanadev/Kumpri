import { memo, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Polygon, Rect } from 'react-native-svg'

import type { EquipmentTrack, Period } from '@shared/api/types'
import { CHARACTER_HEIGHT } from '@shared/game/pixel/art/character'
import { COFFEE_CUP } from '@shared/game/pixel/art/furniture'
import { windowSprite } from '@shared/game/pixel/art/scenery'
import { COFFEE_SPOT, FLOOR_Y, PLAYER_SPOT, ROOM_HEIGHT, ROOM_WIDTH, WINDOW_SPOT, roomLayout } from '@shared/game/pixel/room'
import { spriteSize } from '@shared/game/pixel/sprite'

import { useTheme } from '../theme/ThemeProvider'
import { PX, radius } from '../theme/tokens'
import { Avatar } from './Avatar'
import { PixelSprite, Placed } from './PixelSprite'

type Props = {
  /** Degrau de cada trilha de melhoria. */
  equipment: Record<EquipmentTrack, number>
  /** Códigos da decoração colocada no quarto. */
  items: readonly string[]
  wearing: readonly string[]
  period: Period
  strength?: number
  sleeping?: boolean
  /** Livros terminados: lombadas na prateleira da parede. */
  books?: number
  /** Café pronto no chão: tocar nele toma o café. */
  onCoffee?: () => void
  label?: string
}

const WALL = '#e9dcc4'
const WALL_STRIPE = '#e2d2b4'
const BASEBOARD = '#8a5a3c'
const FLOOR = '#b9824f'
const FLOOR_LINE = '#9c6a3e'

/**
 * O quarto desenhado: parede, janela com o céu do período, piso de tábuas, melhorias e decoração. O personagem
 * fica numa camada por cima (para respirar sem redesenhar o quarto) e, à noite, o quarto escurece e a
 * luminária, se houver, acende.
 */
export function RoomScene({
  equipment,
  items,
  wearing,
  period,
  strength,
  sleeping = false,
  books = 0,
  onCoffee,
  label = 'Ilustração do seu quarto',
}: Props) {
  const { colors } = useTheme()
  const [width, setWidth] = useState(0)
  const scale = width / ROOM_WIDTH
  const night = period === 'NIGHT'
  const equipmentKey = JSON.stringify(equipment)
  const itemsKey = items.join(',')
  const placements = useMemo(
    () => roomLayout({ equipment: JSON.parse(equipmentKey), items: itemsKey ? itemsKey.split(',') : [], books }),
    [equipmentKey, itemsKey, books],
  )
  const lamp = night ? placements.find((placement) => placement.key === 'decor-lamp_desk') : undefined

  const coffeeSize = spriteSize(COFFEE_CUP)

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width - PX * 2)}
      style={[styles.frame, { borderColor: colors.line, backgroundColor: WALL }]}
    >
      {width > 0 && (
        <View style={{ width, height: ROOM_HEIGHT * scale }} accessible accessibilityRole="image" accessibilityLabel={label}>
          <StaticRoom placements={placements} period={period} width={width} />
          <View
            style={{
              position: 'absolute',
              left: PLAYER_SPOT.x * scale,
              top: (PLAYER_SPOT.bottom - CHARACTER_HEIGHT) * scale,
            }}
          >
            <Avatar wearing={wearing} sleeping={sleeping} strength={strength} scale={scale} idle />
          </View>
          {night && <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.night]} />}
          {lamp && (
            <Svg
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
              width={width}
              height={ROOM_HEIGHT * scale}
              viewBox={`0 0 ${ROOM_WIDTH} ${ROOM_HEIGHT}`}
            >
              <Polygon
                points={`${lamp.x + 1},${lamp.y + 3} ${lamp.x + 7},${lamp.y + 3} ${lamp.x + 14},${lamp.y + spriteSize(lamp.sprite).height + 8} ${lamp.x - 6},${lamp.y + spriteSize(lamp.sprite).height + 8}`}
                fill="#ffcd75"
                opacity={0.22}
              />
              <Placed sprite={lamp.sprite} x={lamp.x} y={lamp.y} />
            </Svg>
          )}
        </View>
      )}
      {width > 0 && onCoffee && (
        <Pressable
          onPress={onCoffee}
          accessibilityRole="button"
          accessibilityLabel="Tomar o café: a próxima tarefa da hora seguinte rende uma moeda a mais"
          hitSlop={12}
          style={{
            position: 'absolute',
            left: COFFEE_SPOT.x * scale,
            top: (COFFEE_SPOT.bottom - coffeeSize.height) * scale,
          }}
        >
          <PixelSprite sprite={COFFEE_CUP} scale={scale} />
        </Pressable>
      )}
    </View>
  )
}

type StaticProps = { placements: ReturnType<typeof roomLayout>; period: Period; width: number }

/** O quarto sem o personagem: só é redesenhado quando muda o que tem nele ou a hora do dia. */
const StaticRoom = memo(function StaticRoom({ placements, period, width }: StaticProps) {
  const scale = width / ROOM_WIDTH
  return (
    <Svg width={width} height={ROOM_HEIGHT * scale} viewBox={`0 0 ${ROOM_WIDTH} ${ROOM_HEIGHT}`}>
      <Rect width={ROOM_WIDTH} height={FLOOR_Y} fill={WALL} />
      {Array.from({ length: ROOM_WIDTH / 8 }, (_, index) => (
        <Rect key={index} x={index * 8 + 2} y={0} width={3} height={FLOOR_Y} fill={WALL_STRIPE} />
      ))}
      <Rect y={FLOOR_Y - 2} width={ROOM_WIDTH} height={2} fill={BASEBOARD} />
      <Rect y={FLOOR_Y} width={ROOM_WIDTH} height={ROOM_HEIGHT - FLOOR_Y} fill={FLOOR} />
      {[54, 60, 66].map((y) => (
        <Rect key={y} y={y} width={ROOM_WIDTH} height={1} fill={FLOOR_LINE} />
      ))}
      {[18, 52, 90, 120, 34, 70, 106].map((x, index) => (
        <Rect key={x} x={x} y={index < 4 ? FLOOR_Y : 54} width={1} height={6} fill={FLOOR_LINE} />
      ))}
      <Placed sprite={windowSprite(period)} x={WINDOW_SPOT.x} y={WINDOW_SPOT.y} />
      {placements.map((placement) => (
        <Placed key={placement.key} sprite={placement.sprite} x={placement.x} y={placement.y} />
      ))}
    </Svg>
  )
})

const styles = StyleSheet.create({
  frame: { borderWidth: PX, borderRadius: radius.l, overflow: 'hidden' },
  night: { backgroundColor: '#1a1c2c', opacity: 0.32 },
})
