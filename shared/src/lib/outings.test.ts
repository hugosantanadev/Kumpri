import { describe, expect, it } from 'vitest'

import { CAREER_LABEL, careerFor, careerLine, nextCareerLine } from './career'
import { destinationLabel, outingStory } from './outings'

describe('saída da noite', () => {
  it('tem história para cada destino e índice, sem quebrar fora da faixa', () => {
    expect(outingStory('LIBRARY', 0)).toContain('biblioteca')
    expect(outingStory('GYM', 5)).toBe(outingStory('GYM', 2))
    expect(outingStory('PARK', -1)).toBe(outingStory('PARK', 2))
  })

  it('chama o trabalho de estágio no começo da carreira', () => {
    expect(destinationLabel('OFFICE', 'INTERN')).toBe('Estágio')
    expect(destinationLabel('OFFICE', 'JUNIOR')).toBe('Trabalho')
    expect(destinationLabel('GYM')).toBe('Academia')
  })
})

describe('carreira', () => {
  it('descreve o cargo, o salário e o próximo degrau', () => {
    expect(careerLine({ code: 'STUDENT', salary: 0, next: 'INTERN', nextLevel: 3, nextSalary: 3 })).toBe('Estudante')
    expect(careerLine({ code: 'JUNIOR', salary: 6, next: 'MID', nextLevel: 7, nextSalary: 10 })).toBe(
      'Júnior · 6 moedas por dia cumprido',
    )
    expect(nextCareerLine({ code: 'SENIOR', salary: 15, next: null, nextLevel: null, nextSalary: null })).toBeNull()
    expect(Object.keys(CAREER_LABEL)).toHaveLength(5)
    expect(careerFor(2).code).toBe('STUDENT')
    expect(careerFor(5)).toEqual({ code: 'JUNIOR', level: 5, salary: 6 })
    expect(careerFor(12).code).toBe('SENIOR')
  })
})
