/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Endereço do app na Google Play; vazio mostra "em breve". */
  readonly VITE_PLAY_STORE_URL?: string
  /** Endereço do app na App Store; vazio mostra "em breve". */
  readonly VITE_APP_STORE_URL?: string
  /** E-mail de contato e de pedidos de dados (LGPD). */
  readonly VITE_CONTACT_EMAIL?: string
}
