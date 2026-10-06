import type { Career, OutingDestination } from '../api/types'

export const DESTINATION_LABEL: Record<OutingDestination, string> = {
  LIBRARY: 'Biblioteca',
  GYM: 'Academia',
  BOOKSTORE: 'Livraria',
  PARK: 'Parque',
  ROOFTOP: 'Terraço',
  OFFICE: 'Trabalho',
  MARKET: 'Feira',
  SQUARE: 'Praça',
}

/** Três histórias curtas por destino; o servidor escolhe qual (0, 1 ou 2). */
const STORIES: Record<OutingDestination, readonly string[]> = {
  LIBRARY: [
    'Passou a noite na biblioteca e achou um caderno de exercícios esquecido numa mesa. Resolveu metade.',
    'Ficou até o último aviso de fechamento. A bibliotecária já sabe o seu nome.',
    'Encontrou uma turma estudando para a mesma prova e trocou resumos até tarde.',
  ],
  GYM: [
    'Foi treinar à noite e alguém pediu para revezar o aparelho. Saiu de lá com um parceiro de treino.',
    'Bateu o recorde de flexões e ninguém viu. Ainda assim, valeu.',
    'O professor corrigiu a postura no agachamento. Amanhã vai doer, do jeito bom.',
  ],
  BOOKSTORE: [
    'Entrou na livraria só para olhar e saiu com uma lista de cinco livros.',
    'Achou um sebo escondido numa galeria. O dono contou a história de cada estante.',
    'Leu o primeiro capítulo de pé, no corredor, e perdeu a noção da hora.',
  ],
  PARK: [
    'Caminhou pelo parque sem fone, só ouvindo os grilos. Voltou com a cabeça leve.',
    'Sentou num banco para respirar e ficou vendo a lua aparecer atrás das árvores.',
    'Encontrou um grupo meditando na grama e ficou para os dez minutos finais.',
  ],
  ROOFTOP: [
    'Subiu no terraço para ver as estrelas e contou três satélites passando.',
    'Ficou no terraço com um chá, vendo a cidade apagar as luzes uma por uma.',
    'Deitou numa canga no terraço e quase dormiu ali mesmo.',
  ],
  OFFICE: [
    'Ficou até mais tarde ajeitando o projeto e deixou tudo pronto para amanhã.',
    'Ajudou um colega a achar um erro chato. Ganhou um café e um obrigado.',
    'Apresentou uma ideia pequena na reunião da noite, e ela foi aprovada.',
  ],
  MARKET: [
    'Passou na feira da noite e voltou com frutas, um pastel e uma promoção de vassoura.',
    'O feirante deu uma laranja de brinde só pelo bom humor.',
    'Comprou temperos novos e já planejou a marmita da semana.',
  ],
  SQUARE: [
    'Deu uma volta na praça e parou para ver uma roda de violão.',
    'Encontrou um amigo antigo no banco da praça. Conversaram até as luzes acenderem.',
    'Tomou um sorvete na praça e ficou olhando o movimento, sem pressa nenhuma.',
  ],
}

/** O destino de "trabalho" muda de nome com a carreira: estágio no começo, trabalho depois. */
export function destinationLabel(destination: OutingDestination, career?: Career): string {
  if (destination === 'OFFICE' && (career === undefined || career === 'STUDENT' || career === 'INTERN')) return 'Estágio'
  return DESTINATION_LABEL[destination]
}

export function outingStory(destination: OutingDestination, story: number): string {
  const options = STORIES[destination]
  return options[((story % options.length) + options.length) % options.length]
}
