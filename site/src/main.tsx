import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/pixelify-sans'
import './styles/tokens.css'
import './styles/global.css'

import { Layout } from './components/Layout'
import { DeleteAccountPage, PrivacyPage, TermsPage } from './pages/LegalPages'
import { LandingPage } from './pages/LandingPage'
import { NotFoundPage } from './pages/NotFoundPage'

/**
 * Site de divulgação do app GasmTask: a página inicial e os textos que as lojas pedem (privacidade, termos e
 * como excluir a conta). O app em si é só para celular.
 */
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/privacidade', element: <PrivacyPage /> },
      { path: '/termos', element: <TermsPage /> },
      { path: '/excluir-conta', element: <DeleteAccountPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root não encontrado no index.html')

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
