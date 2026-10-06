import { ButtonLink } from '../components/Button'
import { PageTitle } from '../components/PageTitle'
import styles from './LegalPages.module.css'

export function NotFoundPage() {
  return (
    <article className={styles.article}>
      <PageTitle title="Página não encontrada" />
      <h1 className={styles.title}>Essa página não existe.</h1>
      <p>O endereço pode ter mudado. Volte para o começo.</p>
      <ButtonLink to="/">Ir para o início</ButtonLink>
    </article>
  )
}
