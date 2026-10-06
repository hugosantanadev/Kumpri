import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { PageTitle } from '../components/PageTitle'
import { CONTACT_EMAIL, LEGAL_UPDATED_AT } from '../config'
import styles from './LegalPages.module.css'

function Article({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className={styles.article}>
      <PageTitle title={title} />
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.updated}>Atualizado em {LEGAL_UPDATED_AT}.</p>
      {children}
    </article>
  )
}

/** "pelo e-mail contato@..." ou, sem e-mail configurado, pelo canal de suporte da loja. */
function Contact() {
  return CONTACT_EMAIL ? (
    <>
      pelo e-mail <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </>
  ) : (
    <>pelo e-mail de suporte informado na página do app na loja</>
  )
}

export function PrivacyPage() {
  return (
    <Article title="Política de privacidade">
      <p>
        Esta política explica quais dados o app GasmTask guarda, para quê, com quem eles passam e como você controla
        tudo isso, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018). Em resumo:{' '}
        <strong>não vendemos dados, não temos anúncios e você pode baixar ou apagar tudo pelo próprio app.</strong>
      </p>

      <h2>Quais dados guardamos</h2>
      <ul>
        <li>
          <strong>Conta:</strong> nome, e-mail, fuso horário e a senha (guardada só como resumo criptográfico, nunca
          em texto).
        </li>
        <li>
          <strong>O que você faz no app:</strong> missões, metas, tarefas planejadas e concluídas (com o horário),
          moedas, XP, elo, títulos, coleção, quarto, baús, saídas da noite, preferências de lembrete e de ranking.
        </li>
        <li>
          <strong>Fotos de prova:</strong> só quando você escolhe tirar ou enviar uma foto ao concluir uma tarefa. Elas
          ficam no nosso servidor e só você vê.
        </li>
        <li>
          <strong>Leitura:</strong> título, autor, capa e páginas dos livros que você registra, e as dicas de livro
          recebidas.
        </li>
        <li>
          <strong>Convites:</strong> seu código de convite e, se você entrou com o código de alguém, a ligação com
          essa pessoa (ela vê só quantos amigos entraram, não quem).
        </li>
        <li>
          <strong>Registros técnicos:</strong> endereço IP e dados da requisição nos registros do servidor, por pouco
          tempo, para segurança e para corrigir erros.
        </li>
      </ul>
      <p>
        Não usamos ferramentas de análise de terceiros, rastreadores de anúncio nem cookies de publicidade. No celular,
        o app guarda só a sua sessão (num cofre do sistema) e as preferências de tema.
      </p>

      <h2>Para que usamos</h2>
      <ul>
        <li>Fazer o app funcionar: montar seu dia, calcular recompensas, sequência, elo e estatísticas (execução do contrato com você).</li>
        <li>Agendar lembretes no seu celular, se você permitir as notificações (consentimento).</li>
        <li>Manter a conta segura e evitar abusos (legítimo interesse).</li>
        <li>Mostrar seu nome, elo e título no ranking, se a opção "Aparecer no ranking" estiver ligada (você pode desligar no Perfil).</li>
      </ul>

      <h2>Com quem os dados passam</h2>
      <ul>
        <li>
          <strong>Hospedagem:</strong> os dados ficam em servidores de provedores de nuvem contratados para rodar o app
          e o banco de dados, que podem estar fora do Brasil. Eles só guardam e processam os dados para nós.
        </li>
        <li>
          <strong>Busca de livros:</strong> quando você busca um livro, o texto digitado vai direto do seu celular para
          a Open Library (Internet Archive), que devolve os resultados e as capas. Nada da sua conta vai junto.
        </li>
        <li>
          <strong>Links de livros:</strong> as dicas abrem a busca de uma loja (como a Amazon). Alguns links podem ter
          um código de afiliado: se você comprar, o GasmTask pode receber uma comissão, sem custo extra para você. O
          que acontece na loja segue a política dela.
        </li>
        <li>Autoridades, só quando a lei obrigar.</li>
      </ul>
      <p>Nunca vendemos, alugamos ou trocamos seus dados.</p>

      <h2>Por quanto tempo</h2>
      <p>
        Enquanto a conta existir. Ao excluir a conta, apagamos na hora todos os dados dela, inclusive as fotos de
        prova. Cópias de segurança do provedor podem manter dados por um período curto até serem substituídas.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Você pode confirmar quais dados temos, corrigi-los, levá-los para outro serviço e apagá-los. No app: o Perfil
        muda nome, fuso e ranking; "Baixar meus dados" entrega tudo num arquivo; "Excluir conta" apaga tudo (veja{' '}
        <Link to="/excluir-conta">como excluir a conta</Link>). Para qualquer outro pedido, fale com a gente{' '}
        <Contact />.
      </p>

      <h2>Segurança</h2>
      <p>
        A comunicação com o servidor é criptografada (HTTPS), as senhas são guardadas com bcrypt e as sessões usam
        tokens de curta duração, renovados de forma segura.
      </p>

      <h2>Crianças</h2>
      <p>O GasmTask não é destinado a menores de 13 anos.</p>

      <h2>Mudanças nesta política</h2>
      <p>
        Se a política mudar de forma importante, avisamos no app antes de a mudança valer. A data no topo mostra a
        última revisão.
      </p>
    </Article>
  )
}

export function TermsPage() {
  return (
    <Article title="Termos de uso">
      <p>Ao criar uma conta no GasmTask, você concorda com estes termos.</p>

      <h2>O serviço</h2>
      <p>
        O GasmTask é um app de produtividade com elementos de jogo: você planeja tarefas, conclui e ganha recompensas
        dentro do app. Podemos melhorar, mudar ou encerrar funções, sempre buscando avisar com antecedência quando a
        mudança for grande.
      </p>

      <h2>Sua conta</h2>
      <ul>
        <li>Use informações verdadeiras e guarde sua senha. Você responde pelo que acontece na sua conta.</li>
        <li>Uma conta por pessoa. Contas criadas só para tirar vantagem de convites ou do ranking podem ser removidas.</li>
        <li>Você pode excluir a conta quando quiser, pelo app.</li>
      </ul>

      <h2>Uso aceitável</h2>
      <ul>
        <li>Não tente burlar as regras do jogo, o ranking ou a segurança do serviço.</li>
        <li>Não envie fotos com conteúdo ilegal, de outras pessoas sem permissão ou ofensivo.</li>
        <li>Não use nomes ofensivos ou que se passem por outra pessoa.</li>
      </ul>

      <h2>Moedas, XP e itens</h2>
      <p>
        Moedas, XP, elos, títulos e itens são recompensas virtuais dentro do app. Eles não têm valor em dinheiro, não
        são vendidos, não podem ser trocados por dinheiro nem transferidos para outra conta.
      </p>

      <h2>Planos</h2>
      <p>
        Hoje o GasmTask é gratuito. Se um plano pago for lançado, as condições (preço, período de teste e
        cancelamento) serão mostradas antes de qualquer cobrança, que será feita pela loja de aplicativos.
      </p>

      <h2>Links de terceiros</h2>
      <p>
        As dicas de livro abrem lojas de terceiros e podem ter código de afiliado. O que acontece nessas lojas segue os
        termos delas.
      </p>

      <h2>Responsabilidade</h2>
      <p>
        O GasmTask ajuda a organizar a rotina, mas não substitui orientação médica, de treino ou profissional.
        Fazemos o possível para o serviço funcionar sempre, mas ele pode ficar fora do ar por manutenção ou falhas.
      </p>

      <h2>Dados pessoais</h2>
      <p>
        O tratamento dos seus dados segue a <Link to="/privacidade">Política de privacidade</Link>.
      </p>

      <h2>Lei e contato</h2>
      <p>
        Estes termos seguem a lei brasileira. Dúvidas, fale com a gente <Contact />.
      </p>
    </Article>
  )
}

export function DeleteAccountPage() {
  return (
    <Article title="Como excluir sua conta">
      <p>
        Você pode excluir a sua conta do <strong>GasmTask</strong> a qualquer momento. A exclusão é definitiva e apaga
        todos os dados da conta.
      </p>

      <h2>Pelo app (o jeito mais rápido)</h2>
      <ol>
        <li>Abra o GasmTask e entre na sua conta.</li>
        <li>
          Toque na aba <strong>Perfil</strong> e desça até <strong>Conta</strong>.
        </li>
        <li>
          Toque em <strong>Excluir conta</strong>, digite sua senha e confirme em <strong>Excluir para sempre</strong>.
        </li>
      </ol>
      <p>Antes, se quiser, toque em "Baixar meus dados" para guardar uma cópia de tudo.</p>

      <h2>Sem acesso ao app</h2>
      <p>
        Peça a exclusão <Contact />, escrevendo do mesmo e-mail da conta. Confirmamos que a conta é sua e apagamos em
        até 15 dias.
      </p>

      <h2>O que é apagado</h2>
      <ul>
        <li>Conta, nome, e-mail e senha.</li>
        <li>Missões, tarefas, histórico, estatísticas, moedas, XP, elo, títulos, coleção, quarto e baús.</li>
        <li>Fotos de prova, registro de leitura, dicas de livro, saídas da noite e preferências de lembrete.</li>
        <li>Sessões abertas em todos os aparelhos.</li>
      </ul>
      <p>
        Nada fica guardado depois da exclusão, a não ser por um período curto nas cópias de segurança do provedor de
        hospedagem, até elas serem substituídas. Se você convidou amigos, as contas deles continuam; só a ligação com a
        sua deixa de existir.
      </p>
    </Article>
  )
}
