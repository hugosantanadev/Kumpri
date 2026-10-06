import type { Career, CareerStatus } from '../api/types'

/** Nível de Inteligência de cada cargo e o salário por dia cumprido (espelha o servidor). */
const LADDER: readonly { code: Career; level: number; salary: number }[] = [
  { code: 'STUDENT', level: 1, salary: 0 },
  { code: 'INTERN', level: 3, salary: 3 },
  { code: 'JUNIOR', level: 5, salary: 6 },
  { code: 'MID', level: 7, salary: 10 },
  { code: 'SENIOR', level: 10, salary: 15 },
]

export function careerFor(intelligenceLevel: number): { code: Career; salary: number } {
  return [...LADDER].reverse().find((step) => intelligenceLevel >= step.level) ?? LADDER[0]
}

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
