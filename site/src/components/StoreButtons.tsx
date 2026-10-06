import { APP_STORE_URL, PLAY_STORE_URL } from '../config'
import styles from './StoreButtons.module.css'

type Store = { name: string; url: string | null; detail: string }

const STORES: Store[] = [
  { name: 'Google Play', url: PLAY_STORE_URL, detail: 'Android' },
  { name: 'App Store', url: APP_STORE_URL, detail: 'iPhone' },
]

/**
 * Botões das lojas. Sem o endereço configurado (o app ainda não foi publicado lá), aparece "em breve" no lugar
 * do link.
 */
export function StoreButtons({ compact = false }: { compact?: boolean }) {
  const stores = compact ? STORES.filter((store) => store.url) : STORES
  if (stores.length === 0) return null
  return (
    <div className={`${styles.stores} ${compact ? styles.compact : ''}`}>
      {stores.map((store) =>
        store.url ? (
          <a key={store.name} className={styles.store} href={store.url} target="_blank" rel="noreferrer">
            <span className={styles.small}>Baixar na</span>
            <span className={styles.name}>{store.name}</span>
          </a>
        ) : (
          <span key={store.name} className={`${styles.store} ${styles.soon}`} aria-label={`${store.name}: em breve`}>
            <span className={styles.small}>Em breve · {store.detail}</span>
            <span className={styles.name}>{store.name}</span>
          </span>
        ),
      )}
    </div>
  )
}
