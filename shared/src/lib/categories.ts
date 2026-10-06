import type { TaskCategory } from '../api/types'

export const CATEGORIES: ReadonlyArray<{ id: TaskCategory; label: string }> = [
  { id: 'STUDY', label: 'Estudo' },
  { id: 'READING', label: 'Leitura' },
  { id: 'SPIRITUALITY', label: 'Espiritualidade' },
  { id: 'EXERCISE', label: 'Exercício' },
  { id: 'SLEEP', label: 'Sono' },
  { id: 'PROJECT', label: 'Projeto' },
  { id: 'HOME', label: 'Casa' },
  { id: 'OTHER', label: 'Outros' },
]

export function categoryLabel(id: TaskCategory): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id
}

/** Cor de cada categoria (fita na borda da tarefa e cor do atributo que ela treina). */
export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  STUDY: '#3b5dc9',
  READING: '#e8558e',
  SPIRITUALITY: '#8d5ad1',
  EXERCISE: '#b13e53',
  SLEEP: '#41a6f6',
  PROJECT: '#38b764',
  HOME: '#f2a33a',
  OTHER: '#94b0c2',
}

export function categoryColor(id: TaskCategory): string {
  return CATEGORY_COLORS[id] ?? CATEGORY_COLORS.OTHER
}
