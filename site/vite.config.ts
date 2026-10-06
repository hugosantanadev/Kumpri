import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * Site de divulgação do app. A arte em pixel vem de ../shared (o mesmo código do app do celular), pelo apelido
 * @shared. Em produção o site vai dentro da imagem do backend, na mesma origem da API.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@shared': fileURLToPath(new URL('../shared/src', import.meta.url)) },
  },
  server: {
    // O shared fica fora da pasta do site
    fs: { allow: ['..'] },
  },
})
