import { useEffect, useMemo, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { dressCharacter } from '@shared/game/pixel/art/character'

import { useReducedMotion } from '../lib/useReducedMotion'
import { PixelSprite } from './PixelSprite'

type Props = {
  /** Códigos dos itens vestidos. */
  wearing: readonly string[]
  sleeping?: boolean
  /** Nível de Força: muda o físico (magrinho → forte). */
  strength?: number
  scale?: number
  /** Respira em dois quadros, como num jogo antigo. */
  idle?: boolean
  label?: string
}

/** O personagem do jogador, com as roupas que veste e o físico que o treino deu. */
export function Avatar({ wearing, sleeping = false, strength = 1, scale = 4, idle = false, label }: Props) {
  const key = wearing.join(',')
  const sprite = useMemo(
    () => dressCharacter(key ? key.split(',') : [], { sleeping, strength }),
    [key, sleeping, strength],
  )
  const reduced = useReducedMotion()
  const [hop] = useState(() => new Animated.Value(0))

  useEffect(() => {
    if (!idle || reduced) return
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 0, delay: 600, useNativeDriver: true, easing: Easing.step0 }),
        Animated.timing(hop, { toValue: 0, duration: 0, delay: 600, useNativeDriver: true, easing: Easing.step0 }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [idle, reduced, hop])

  return (
    <Animated.View style={{ transform: [{ translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -scale] }) }] }}>
      <PixelSprite sprite={sprite} scale={scale} label={label} />
    </Animated.View>
  )
}
