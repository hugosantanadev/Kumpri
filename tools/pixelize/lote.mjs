import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'
import { lerImagem, pixelize, planejarLote, readHexPalette } from './lib.mjs'

const aqui = path.dirname(fileURLToPath(import.meta.url))
const config = JSON.parse(fs.readFileSync(path.join(aqui, 'sprites.json'), 'utf8'))
const pastaEntrada = path.join(aqui, 'entrada')
const pastaSaida = path.resolve(aqui, config.saida)
const paleta = readHexPalette(
  fs.readFileSync(path.join(aqui, 'palettes', 'resurrect-64.hex'), 'utf8'),
)

fs.mkdirSync(pastaEntrada, { recursive: true })
const arquivos = fs.readdirSync(pastaEntrada)
const { fazer, faltando, ignorados } = planejarLote(config.sprites, arquivos)

let prontos = 0
let comErro = 0
for (const { sprite, arquivo } of fazer) {
  try {
    const imagem = lerImagem(fs.readFileSync(path.join(pastaEntrada, arquivo)), arquivo)
    const resultado = pixelize(imagem, {
      largura: sprite.largura,
      altura: sprite.altura,
      paleta,
      alturaObjeto: sprite.alturaObjeto,
      preencher: sprite.preencher === true,
    })
    const png = new PNG({ width: resultado.width, height: resultado.height })
    png.data = Buffer.from(resultado.data)
    const destino = path.join(pastaSaida, sprite.pasta, `${sprite.nome}.png`)
    fs.mkdirSync(path.dirname(destino), { recursive: true })
    fs.writeFileSync(destino, PNG.sync.write(png))
    console.log(`OK ${sprite.pasta}/${sprite.nome}.png`)
    prontos++
  } catch (erro) {
    console.log(`ERRO ${arquivo}: ${erro.message}`)
    comErro++
  }
}
for (const arquivo of ignorados) {
  console.log(`IGNORADO ${arquivo} (nome fora da lista de docs/prompts-sprites.md)`)
}
console.log(
  `Prontos: ${prontos} | Com erro: ${comErro} | Faltando: ${faltando.length} de ${config.sprites.length}`,
)
process.exit(comErro > 0 ? 1 : 0)
