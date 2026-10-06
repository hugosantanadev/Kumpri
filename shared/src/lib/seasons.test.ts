import { describe, expect, it } from 'vitest'

import { seasonEndsOn } from './seasons'

describe('épocas', () => {
  it('diz até quando o item de época fica à venda, inclusive no Natal que vira o ano', () => {
    expect(seasonEndsOn('HALLOWEEN', '2026-10-20')).toBe('2026-11-02')
    expect(seasonEndsOn('HALLOWEEN', '2026-10-06')).toBeNull()
    expect(seasonEndsOn('CHRISTMAS', '2026-12-24')).toBe('2027-01-06')
    expect(seasonEndsOn('CHRISTMAS', '2027-01-03')).toBe('2027-01-06')
    expect(seasonEndsOn('BACK_TO_SCHOOL', '2026-07-20')).toBe('2026-08-10')
  })
})
