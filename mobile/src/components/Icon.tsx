import type { ReactNode } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import { useTheme } from '../theme/ThemeProvider'

/** Ícones de traço (navegação e ações). Os ícones do jogo (moeda, fogo, gema…) são pixel art: PixelIcon. */
const SHAPES = {
  today: (
    <>
      <Rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <Path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <Path d="m9 14.75 2 2 4-4" />
    </>
  ),
  stats: <Path d="M4 20h16M7 20v-6M12 20V7M17 20v-9" />,
  store: (
    <>
      <Path d="M5 8.5h14l-1.1 11a1.5 1.5 0 0 1-1.5 1.5H7.6a1.5 1.5 0 0 1-1.5-1.5L5 8.5Z" />
      <Path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
    </>
  ),
  ranking: <Path d="M3 20.5h18M9 20.5V9h6v11.5M4 20.5V14h5M15 16h5v4.5" />,
  profile: (
    <>
      <Circle cx="12" cy="8.5" r="3.75" />
      <Path d="M4.75 20.5c.9-3.7 3.7-5.75 7.25-5.75s6.35 2.05 7.25 5.75" />
    </>
  ),
  check: <Path d="m5 12.5 4.5 4.5L19 7.5" />,
  cross: <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  camera: (
    <>
      <Path d="M4 8.5h3.2L8.7 6h6.6l1.5 2.5H20v10H4z" />
      <Circle cx="12" cy="13.2" r="3.2" />
    </>
  ),
  image: (
    <>
      <Rect x="4" y="5" width="16" height="14" rx="1.5" />
      <Path d="m4 16 4.5-4.5 4 4 2.5-2.5L20 18" />
      <Circle cx="15.5" cy="9.5" r="1.5" />
    </>
  ),
  plus: <Path d="M12 5v14M5 12h14" />,
  minus: <Path d="M6.5 12h11" />,
  circle: <Circle cx="12" cy="12" r="5" />,
  trophy: (
    <>
      <Path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <Path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" />
      <Path d="M12 13v4M9 20h6M10 17h4v3h-4z" />
    </>
  ),
  lock: (
    <>
      <Rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  book: <Path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5zM12 6v13.5" />,
  sofa: (
    <>
      <Path d="M5 11V8.5A2.5 2.5 0 0 1 7.5 6h9A2.5 2.5 0 0 1 19 8.5V11" />
      <Path d="M3 12.5a1.5 1.5 0 0 1 3 0V14h12v-1.5a1.5 1.5 0 0 1 3 0V18H3zM5.5 18v2M18.5 18v2" />
    </>
  ),
  shirt: <Path d="M8 4 4 6.5 5.5 10 7.5 9V20h9V9l2 1L20 6.5 16 4c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z" />,
  chevronLeft: <Path d="m14.5 6-6 6 6 6" />,
  chevronRight: <Path d="m9.5 6 6 6-6 6" />,
  bell: (
    <>
      <Path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z" />
      <Path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  pencil: <Path d="m15.5 4.5 4 4L9 19H5v-4zM13.5 6.5l4 4" />,
  calendar: (
    <>
      <Rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <Path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  share: <Path d="M12 4v11M7.5 8.5 12 4l4.5 4.5M5 13v6.5h14V13" />,
  download: <Path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />,
  logout: <Path d="M14 4.5H5.5v15H14M10 12h10M16.5 8.5 20 12l-3.5 3.5" />,
  search: (
    <>
      <Circle cx="10.5" cy="10.5" r="6" />
      <Path d="m15 15 5 5" />
    </>
  ),
  external: <Path d="M13.5 4.5H19.5V10.5M19.5 4.5 11 13M10 5.5H4.5v14h14V14" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof SHAPES

type Props = { name: IconName; size?: number; color?: string; strokeWidth?: number }

export function Icon({ name, size = 22, color, strokeWidth = 2 }: Props) {
  const { colors } = useTheme()
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color ?? colors.ink}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {SHAPES[name]}
      </Svg>
    </View>
  )
}
