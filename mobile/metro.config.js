// O app usa código da pasta shared/ (regras, tipos da API e pixel art), que fica fora do projeto: o Metro
// precisa observá-la. Os imports "@shared/..." vêm do tsconfig (paths), que o Expo já respeita.
const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
config.watchFolders = [path.resolve(__dirname, '../shared')]

module.exports = config
