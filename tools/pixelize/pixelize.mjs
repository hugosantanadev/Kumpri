import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'
import { lerImagem, pixelize, readHexPalette } from './lib.mjs'

const USO = `Uso:
  node pixelize.mjs <entrada.png|jpg> --largura <n> --altura <n> --saida <arquivo.png> [--paleta <arquivo.hex>] [--tolerancia <n>] [--altura-objeto <n>] [--preencher]`

function falhar(mensagem) {
  console.error(`Erro: ${mensagem}`)
  console.error(USO)
  process.exit(1)
}

function lerArgumentos(argv) {
  const opcoes = {}
  let entrada = null
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg.startsWith('--')) {
      const nome = arg.slice(2)
      if (
        !['largura', 'altura', 'saida', 'paleta', 'tolerancia', 'altura-objeto', 'preencher'].includes(
          nome,
        )
      ) {
        falhar(`opção desconhecida: ${arg}`)
      }
      if (nome === 'preencher') {
        opcoes[nome] = true
        continue
      }
      const valor = argv[i + 1]
      if (valor === undefined || valor.startsWith('--')) {
        falhar(`falta o valor de ${arg}`)
      }
      opcoes[nome] = valor
      i++
    } else if (entrada === null) {
      entrada = arg
    } else {
      falhar(`argumento a mais: ${arg}`)
    }
  }
  return { entrada, opcoes }
}

function inteiroPositivo(texto, nome) {
  const n = Number(texto)
  if (!Number.isInteger(n) || n <= 0) {
    falhar(`${nome} precisa ser um número inteiro maior que zero`)
  }
  return n
}

const { entrada, opcoes } = lerArgumentos(process.argv.slice(2))
if (entrada === null) falhar('falta o arquivo de entrada')
if (opcoes.largura === undefined) falhar('falta --largura')
if (opcoes.altura === undefined) falhar('falta --altura')
if (opcoes.saida === undefined) falhar('falta --saida')

const largura = inteiroPositivo(opcoes.largura, '--largura')
const altura = inteiroPositivo(opcoes.altura, '--altura')

let tolerancia
if (opcoes.tolerancia !== undefined) {
  tolerancia = Number(opcoes.tolerancia)
  if (!Number.isFinite(tolerancia) || tolerancia < 0) {
    falhar('--tolerancia precisa ser um número maior ou igual a zero')
  }
}

let alturaObjeto
if (opcoes['altura-objeto'] !== undefined) {
  alturaObjeto = inteiroPositivo(opcoes['altura-objeto'], '--altura-objeto')
}
const preencher = opcoes.preencher === true

const aqui = path.dirname(fileURLToPath(import.meta.url))
const caminhoPaleta = opcoes.paleta ?? path.join(aqui, 'palettes', 'resurrect-64.hex')

try {
  const paleta = readHexPalette(fs.readFileSync(caminhoPaleta, 'utf8'))
  const imagem = lerImagem(fs.readFileSync(entrada), entrada)
  const resultado = pixelize(imagem, {
    largura,
    altura,
    paleta,
    tolerancia,
    alturaObjeto,
    preencher,
  })
  const png = new PNG({ width: resultado.width, height: resultado.height })
  png.data = Buffer.from(resultado.data)
  fs.mkdirSync(path.dirname(opcoes.saida), { recursive: true })
  fs.writeFileSync(opcoes.saida, PNG.sync.write(png))
  console.log(`Salvo ${opcoes.saida} (${resultado.width}x${resultado.height})`)
} catch (erro) {
  falhar(erro.message)
}
