import { useMemo } from 'react'

import { dressCharacter } from '@shared/game/pixel/art/character'
import { CLOUD, ICONS, SUN, chestSprite, type IconName } from '@shared/game/pixel/art/scenery'

import { PageTitle } from '../components/PageTitle'
import { StoreButtons } from '../components/StoreButtons'
import { PixelIcon, PixelScene, Placed } from '../pixel/PixelSprite'
import { RoomScene } from '../pixel/RoomScene'
import styles from './LandingPage.module.css'

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'coin',
    title: 'Seu quarto evolui',
    text: 'Começa com um colchão no chão e um celular. Cada melhoria muda o quarto e rende mais moedas no que você treina.',
  },
  {
    icon: 'star',
    title: 'Corpo e carreira',
    text: 'Treinar deixa o personagem forte; estudar dá promoção, de estagiário a sênior, com salário por dia cumprido.',
  },
  {
    icon: 'flame',
    title: 'Dias seguidos',
    text: 'Cumpra as obrigatórias do dia e veja a sequência crescer. Metas da semana dão liberdade para escolher o dia.',
  },
  {
    icon: 'gem',
    title: 'Elo ranqueado',
    text: 'Do Ferro à Lenda: cada tarefa vale XP, e cada elo novo libera uma roupa que não se compra.',
  },
  {
    icon: 'chest',
    title: 'Baú e saída da noite',
    text: 'Dia cumprido, o personagem sai à noite e volta com uma história e um presente. Semana boa rende baú de ouro.',
  },
]

const DEMO_DECOR = ['poster_space', 'lamp_desk', 'plant_small', 'rug_round', 'chair_gamer', 'pet_cat']
const DEMO_EQUIPMENT = { COMPUTER: 3, DESK: 3, BED: 2, BOOKSHELF: 2, GYM: 1, PEACE: 1, ORGANIZER: 2 } as const

/** Página inicial do site: o que é o app, como funciona e onde baixar. */
export function LandingPage() {
  return (
    <div className={styles.landing}>
      <PageTitle title="Sua rotina vira um jogo" />
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroText}>
          <p className={styles.kicker}>App de produtividade com cara de jogo</p>
          <h1 id="hero-title" className={styles.headline}>
            Sua rotina vira um jogo.
          </h1>
          <p className={styles.lead}>
            Estudar, treinar, ler e dormir no horário valem XP, moedas e dias seguidos. Seu personagem sai do colchão
            no chão e chega a um quarto que dá orgulho.
          </p>
          <div className={styles.cta}>
            <StoreButtons />
          </div>
        </div>
        <HeroScene />
      </section>

      <section className={styles.section} aria-labelledby="how-title">
        <h2 id="how-title" className={styles.sectionTitle}>
          Como funciona
        </h2>
        <ol className={styles.steps}>
          <li>
            <strong>Monte suas missões.</strong> Dias fixos ("academia às 18h") ou meta da semana ("Java 3 vezes, eu
            escolho o dia"). Se preferir, comece por uma trilha pronta.
          </li>
          <li>
            <strong>Cumpra no dia.</strong> No horário ou com foto de prova, a recompensa é maior.
          </li>
          <li>
            <strong>Evolua.</strong> Veja semana a semana quanto treinou e estudou, e gaste as moedas no seu quarto.
          </li>
        </ol>
      </section>

      <section className={styles.section} aria-labelledby="features-title">
        <h2 id="features-title" className={styles.sectionTitle}>
          O que tem no jogo
        </h2>
        <ul className={styles.features}>
          {FEATURES.map((feature) => (
            <li key={feature.title} className={styles.feature}>
              <span className={styles.featureIcon} aria-hidden="true">
                <PixelIcon name={feature.icon} />
              </span>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureText}>{feature.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="room-title">
        <h2 id="room-title" className={styles.sectionTitle}>
          Seu quarto, do seu jeito
        </h2>
        <RoomScene
          equipment={DEMO_EQUIPMENT}
          items={DEMO_DECOR}
          wearing={['headphones_basic', 'hoodie_purple']}
          period="SUNSET"
          label="Um quarto montado no GasmTask, com computador, estante e um gato"
        />
      </section>

      <section className={styles.section} aria-labelledby="free-title">
        <h2 id="free-title" className={styles.sectionTitle}>
          Grátis para começar
        </h2>
        <ul className={styles.perks}>
          <li>Missões, metas da semana, sequência, elo e títulos</li>
          <li>Quarto, loja, baú semanal e saída da noite</li>
          <li>Leitura com estante, dicas de livro e estatísticas</li>
          <li>Lembretes no celular</li>
        </ul>
        <p className={styles.privacy}>
          Seus dados são seus: não vendemos dados, e dá para baixar tudo ou excluir a conta pelo próprio app.
        </p>
        <StoreButtons />
      </section>
    </div>
  )
}

/** Cena da capa: o mascote no gramado, o baú de ouro e moedas no ar. */
function HeroScene() {
  const player = useMemo(() => dressCharacter(['cap_red', 'scarf_knit']), [])
  const chest = useMemo(() => chestSprite('GOLD'), [])
  return (
    <div className={styles.sceneFrame}>
      <PixelScene width={96} height={48} className={styles.scene} label="O mascote do GasmTask ao lado de um baú de ouro">
        <rect width={96} height={18} fill="#73d6ff" />
        <rect y={18} width={96} height={14} fill="#9fe6ff" />
        <rect y={32} width={96} height={8} fill="#cdf5ff" />
        <Placed sprite={SUN} x={78} y={4} />
        <Placed sprite={CLOUD} x={6} y={7} className={styles.cloud} />
        <Placed sprite={CLOUD} x={44} y={14} className={styles.cloudSlow} />
        <rect y={39} width={96} height={1} fill="#1a1c2c" />
        <rect y={40} width={96} height={2} fill="#a7f070" />
        <rect y={42} width={96} height={6} fill="#38b764" />
        <Placed sprite={player} x={28} y={20} className={styles.hop} />
        <Placed sprite={chest} x={50} y={27} />
        <Placed sprite={ICONS.coin} x={54} y={14} className={styles.coinA} />
        <Placed sprite={ICONS.coin} x={64} y={9} className={styles.coinB} />
      </PixelScene>
    </div>
  )
}
