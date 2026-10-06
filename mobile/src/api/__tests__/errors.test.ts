import { describe, expect, it } from '@jest/globals'

import { ApiError, asApiError, messageFor } from '../errors'

describe('mensagens de erro da API', () => {
  it('usa o texto do app para códigos conhecidos e o do servidor quando ele é mais específico', () => {
    expect(messageFor('INSUFFICIENT_COINS')).toContain('Faltam moedas')
    expect(messageFor('DAILY_LIMIT_REACHED', 'Limite de 10 obrigatórias por dia atingido na segunda.')).toBe(
      'Limite de 10 obrigatórias por dia atingido na segunda.',
    )
    expect(messageFor('CODIGO_NOVO', 'Texto do servidor.')).toBe('Texto do servidor.')
    expect(messageFor('CODIGO_NOVO')).toContain('Tente de novo')
  })

  it('transforma qualquer falha em ApiError, e falha de rede vira NETWORK_ERROR', () => {
    const known = new ApiError(409, 'CHEST_ALREADY_OPENED', 'Esse baú já foi aberto.')
    expect(asApiError(known)).toBe(known)
    const network = asApiError(new TypeError('Network request failed'))
    expect(network.code).toBe('NETWORK_ERROR')
    expect(network.status).toBe(0)
  })
})
