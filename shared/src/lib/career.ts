import type { Career, CareerStatus } from '../api/types'

export const CAREER_LABEL: Record<Career, string> = {
  STUDENT: 'Estudante',
  INTERN: 'Estagiário',
  JUNIOR: 'Júnior',
  MID: 'Pleno',
  SENIOR: 'Sênior',
}

/** "Júnior · 6 moedas por dia cumprido" ou, sem salário, "Estudante". */
export function careerLine(career: CareerStatus): string {
  const label = CAREER_LABEL[career.code]
  return career.salary > 0 ? `${label} · ${career.salary} moedas por dia cumprido` : label
}

/** "Estagiário na Inteligência 3 (3 moedas por dia)"; null no topo. */
export function nextCareerLine(career: CareerStatus): string | null {
  if (!career.next || career.nextLevel === null) return null
  return `${CAREER_LABEL[career.next]} na Inteligência ${career.nextLevel} (${career.nextSalary ?? 0} moedas por dia)`
}
