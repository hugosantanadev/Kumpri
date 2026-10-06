import { memo, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { G, Rect } from 'react-native-svg'

import { ICONS, type IconName } from '@shared/game/pixel/art/scenery'
import { spriteSize, toRuns, type Sprite } from '@shared/game/pixel/sprite'

/*
 * Desenho de pixel art: cada faixa de pixels da mesma cor vira um retângulo. Os retângulos passam um fio
 * (0,04 pixel da arte) da borda para não aparecer emenda entre linhas quando a escala não é inteira.
 */
const SEAM = 0.04

export const SpriteRuns = memo(function SpriteRuns({ sprite }: { sprite: Sprite }) {
  const runs = useMemo(() => toRuns(sprite), [sprite])
  return runs.map((run) => (
    <Rect key={`${run.x}-${run.y}`} x={run.x} y={run.y} width={run.width + SEAM} height={1 + SEAM} fill={run.color} />
  ))
})

type Props = {
  sprite: Sprite
  /** Tamanho de cada pixel da arte, em pontos de tela. */
  scale?: number
  /** Ou uma largura fixa, com a altura proporcional. */
  width?: number
  /** Ou o maior tamanho que cabe num quadrado desse lado. */
  fit?: number
  style?: StyleProp<ViewStyle>
  /** Sem rótulo o desenho é decorativo e fica fora do leitor de tela. */
  label?: string
}

export const PixelSprite = memo(function PixelSprite({ sprite, scale = 4, width, fit, style, label }: Props) {
  const size = spriteSize(sprite)
  const pixel = fit ? fit / Math.max(size.width, size.height) : width ? width / size.width : scale
  // As propriedades de acessibilidade ficam na View: o Svg não as repassa no Android nem no navegador
  return (
    <View
      style={style}
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
    >
      <Svg width={size.width * pixel} height={size.height * pixel} viewBox={`0 0 ${size.width} ${size.height}`}>
        <SpriteRuns sprite={sprite} />
      </Svg>
    </View>
  )
})

/** Ícone do placar (moeda, fogo, gema…) do tamanho do texto ao lado. */
export function PixelIcon({ name, size = 20 }: { name: IconName; size?: number }) {
  const sprite = ICONS[name]
  const box = spriteSize(sprite)
  const pixel = size / Math.max(box.width, box.height)
  return <PixelSprite sprite={sprite} scale={pixel} />
}

/** Um desenho dentro de uma cena maior (um só Svg), com o canto de cima à esquerda em (x, y). */
export function Placed({ sprite, x, y }: { sprite: Sprite; x: number; y: number }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <SpriteRuns sprite={sprite} />
    </G>
  )
}
