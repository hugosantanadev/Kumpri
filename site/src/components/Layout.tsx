import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router'

import { CONTACT_EMAIL } from '../config'
import styles from './Layout.module.css'
import { StoreButtons } from './StoreButtons'
import { Wordmark } from './Wordmark'

/** Moldura do site: a marca no topo (com os botões das lojas) e os links legais no rodapé. */
export function Layout() {
  const { pathname } = useLocation()

  // Página nova começa do topo
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={styles.top}>
        <Link to="/" className={styles.home} aria-label="GasmTask, página inicial">
          <Wordmark />
        </Link>
        {pathname !== '/' && <StoreButtons compact />}
      </header>
      <main id="conteudo" className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <Wordmark />
        <nav className={styles.links} aria-label="Informações">
          <Link to="/privacidade">Privacidade</Link>
          <Link to="/termos">Termos de uso</Link>
          <Link to="/excluir-conta">Excluir conta</Link>
          {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`}>Contato</a>}
        </nav>
        <p className={styles.note}>Arte e personagens originais do GasmTask.</p>
      </footer>
    </div>
  )
}
