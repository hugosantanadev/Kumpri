import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** "Reduzir movimento" do sistema: as animações do jogo param quando está ligado. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced)
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced)
    return () => subscription.remove()
  }, [])
  return reduced
}
