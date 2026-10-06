import { useEffect, useState } from 'react'

/** A hora atual, atualizada a cada minuto (para o período do dia e o "agora" da agenda). */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}
