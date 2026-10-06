import { useEffect, useState } from 'react'
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native'

import type { BookTip, ReadingBook } from '@shared/api/types'
import { BOOK } from '@shared/game/pixel/art/scenery'
import { categoryColor } from '@shared/lib/categories'
import { plural } from '@shared/lib/days'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { Empty, ErrorBox, Loading } from '../../components/Feedback'
import { Field, FormAlert } from '../../components/Field'
import { ProgressBar } from '../../components/ProgressBar'
import { Screen } from '../../components/Screen'
import { Sheet } from '../../components/Sheet'
import { Text } from '../../components/Text'
import {
  coverUrl,
  useBookProgress,
  useBookSearch,
  useFinishBook,
  useReading,
  useRemoveBook,
  useStartBook,
  type FoundBook,
} from '../../features/books/booksApi'
import { PixelSprite } from '../../game/PixelSprite'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'

/** Leitura: o que está lendo (com a página), a estante dos terminados e as dicas de livro. */
export default function BooksScreen() {
  const reading = useReading()
  const [adding, setAdding] = useState(false)
  const [marking, setMarking] = useState<ReadingBook | null>(null)

  return (
    <Screen title="Livros" back onRefresh={() => reading.refetch()}>
      {reading.isPending && <Loading />}
      {reading.isError && <ErrorBox error={reading.error} onRetry={() => void reading.refetch()} />}
      {reading.data && (
        <>
          <View style={styles.section}>
            <Text variant="heading" accessibilityRole="header">
              Lendo agora
            </Text>
            {reading.data.reading.length === 0 && (
              <Empty title="Nenhum livro em andamento" text="Busque pelo título e marque a página quando ler." />
            )}
            {reading.data.reading.map((book) => (
              <ReadingCard key={book.id} book={book} onMark={() => setMarking(book)} />
            ))}
            {reading.data.reading.length < 3 && (
              <Button block onPress={() => setAdding(true)}>
                Começar um livro
              </Button>
            )}
          </View>

          <Shelf books={reading.data.shelf} />
          <Tips tips={reading.data.tips} />
          <Text variant="xs" tone="pencil">
            Busca e capas da Open Library. O Kindle não tem como mandar o progresso: marque a página aqui.
          </Text>
        </>
      )}

      <Sheet open={adding} title="Começar um livro" onClose={() => setAdding(false)}>
        {adding && <StartForm onDone={() => setAdding(false)} />}
      </Sheet>
      <Sheet open={marking !== null} title={marking?.title ?? ''} onClose={() => setMarking(null)}>
        {marking && <ProgressForm key={marking.id} book={marking} onDone={() => setMarking(null)} />}
      </Sheet>
    </Screen>
  )
}

function Cover({ uri, size = 'm' }: { uri: string | null; size?: 's' | 'm' }) {
  const { colors } = useTheme()
  const style = size === 'm' ? styles.coverM : styles.coverS
  if (!uri) {
    return (
      <View style={[style, styles.coverEmpty, { backgroundColor: colors.paperSunk, borderColor: colors.rule }]}>
        <PixelSprite sprite={BOOK} scale={size === 'm' ? 3 : 2} />
      </View>
    )
  }
  return <Image source={{ uri }} style={[style, { borderColor: colors.line }]} accessibilityIgnoresInvertColors />
}

function ReadingCard({ book, onMark }: { book: ReadingBook; onMark: () => void }) {
  const { colors } = useTheme()
  const finish = useFinishBook()
  const progress = book.totalPages ? book.currentPage / book.totalPages : 0
  return (
    <View style={[styles.card, { borderColor: colors.line, backgroundColor: colors.paperRaised }]}>
      <Cover uri={book.coverUrl} />
      <View style={styles.cardText}>
        <Text variant="bodyBold" numberOfLines={2}>
          {book.title}
        </Text>
        {book.author && (
          <Text variant="small" tone="pencil" numberOfLines={1}>
            {book.author}
          </Text>
        )}
        {book.totalPages ? (
          <>
            <ProgressBar value={progress} height={10} label={`Página ${book.currentPage} de ${book.totalPages}`} now={book.currentPage} max={book.totalPages} />
            <Text variant="xs" tone="pencil">
              Página {book.currentPage} de {book.totalPages} ({Math.round(progress * 100)}%)
            </Text>
          </>
        ) : (
          <Text variant="xs" tone="pencil">
            Página {book.currentPage}
          </Text>
        )}
        <View style={styles.row}>
          <Button small variant="secondary" onPress={onMark}>
            Marcar página
          </Button>
          <Button small variant="quiet" disabled={finish.isPending} onPress={() => finish.mutate(book.id)}>
            Terminei
          </Button>
        </View>
      </View>
    </View>
  )
}

function ProgressForm({ book, onDone }: { book: ReadingBook; onDone: () => void }) {
  const progress = useBookProgress()
  const remove = useRemoveBook()
  const [page, setPage] = useState(String(book.currentPage))
  const [total, setTotal] = useState(book.totalPages ? String(book.totalPages) : '')
  const error = progress.error ?? remove.error
  const pageNumber = Number(page)
  const totalNumber = total ? Number(total) : null

  return (
    <View style={styles.form}>
      <Field label="Página atual" keyboardType="number-pad" value={page} onChangeText={(text) => setPage(text.replace(/\D/g, '').slice(0, 5))} />
      <Field
        label="Total de páginas"
        keyboardType="number-pad"
        value={total}
        onChangeText={(text) => setTotal(text.replace(/\D/g, '').slice(0, 5))}
        hint="Corrija se a sua edição tiver outro número."
      />
      {error && <FormAlert>{asApiError(error).message}</FormAlert>}
      <Button
        block
        disabled={progress.isPending || page === ''}
        onPress={() => progress.mutate({ id: book.id, currentPage: pageNumber, totalPages: totalNumber }, { onSuccess: onDone })}
      >
        Salvar
      </Button>
      <Button variant="quiet" tone="danger" disabled={remove.isPending} onPress={() => remove.mutate(book.id, { onSuccess: onDone })}>
        Tirar da leitura
      </Button>
    </View>
  )
}

/** Busca o livro (Open Library) ou deixa digitar à mão. */
function StartForm({ onDone }: { onDone: () => void }) {
  const { colors } = useTheme()
  const start = useStartBook()
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [manual, setManual] = useState(false)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [pages, setPages] = useState('')
  const search = useBookSearch(debounced)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 450)
    return () => clearTimeout(timer)
  }, [query])

  const pick = (book: FoundBook) =>
    start.mutate(
      { title: book.title, author: book.author, workKey: book.workKey, coverId: book.coverId, totalPages: book.pages },
      { onSuccess: onDone },
    )

  if (manual) {
    return (
      <View style={styles.form}>
        <Field label="Título" value={title} onChangeText={setTitle} maxLength={200} />
        <Field label="Autor" value={author} onChangeText={setAuthor} maxLength={200} hint="Opcional." />
        <Field
          label="Total de páginas"
          keyboardType="number-pad"
          value={pages}
          onChangeText={(text) => setPages(text.replace(/\D/g, '').slice(0, 5))}
          hint="Opcional."
        />
        {start.error && <FormAlert>{asApiError(start.error).message}</FormAlert>}
        <Button
          block
          disabled={start.isPending || !title.trim()}
          onPress={() =>
            start.mutate(
              { title: title.trim(), author: author.trim() || null, workKey: null, coverId: null, totalPages: pages ? Number(pages) : null },
              { onSuccess: onDone },
            )
          }
        >
          Começar a ler
        </Button>
        <Button variant="quiet" onPress={() => setManual(false)}>
          Voltar para a busca
        </Button>
      </View>
    )
  }

  return (
    <View style={styles.form}>
      <Field label="Título ou autor" value={query} onChangeText={setQuery} placeholder="Ex.: Dom Casmurro" autoFocus returnKeyType="search" />
      {search.isFetching && <Loading label="Buscando…" />}
      {search.isError && <FormAlert>{asApiError(search.error).message}</FormAlert>}
      {start.error && <FormAlert>{asApiError(start.error).message}</FormAlert>}
      {search.data?.length === 0 && (
        <Text variant="small" tone="pencil">
          Nada encontrado. Tente outro termo ou digite o livro.
        </Text>
      )}
      {search.data?.map((book) => (
        <Pressable
          key={book.workKey}
          disabled={start.isPending}
          onPress={() => pick(book)}
          accessibilityRole="button"
          accessibilityLabel={`Começar ${book.title}${book.author ? `, de ${book.author}` : ''}`}
          style={({ pressed }) => [styles.result, { borderColor: colors.rule, backgroundColor: pressed ? colors.paperSunk : 'transparent' }]}
        >
          <Cover uri={coverUrl(book.coverId)} size="s" />
          <View style={styles.cardText}>
            <Text variant="bodyBold" numberOfLines={2}>
              {book.title}
            </Text>
            <Text variant="xs" tone="pencil" numberOfLines={1}>
              {[book.author, book.pages ? plural(book.pages, 'página', 'páginas') : null].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </Pressable>
      ))}
      <Button variant="quiet" onPress={() => setManual(true)}>
        Não achei: digitar o livro
      </Button>
    </View>
  )
}

const SPINE_COLORS = ['#b13e53', '#3b5dc9', '#38b764', '#ef7d57', '#5d275d', '#257179', '#e8a33d']

/** A estante: cada livro terminado vira uma lombada (a mesma estante aparece no quarto). */
function Shelf({ books }: { books: ReadingBook[] }) {
  const { colors } = useTheme()
  return (
    <View style={styles.section}>
      <Text variant="heading" accessibilityRole="header">
        Estante
      </Text>
      {books.length === 0 ? (
        <Text variant="small" tone="pencil">
          Os livros que você terminar ficam aqui e na estante do quarto.
        </Text>
      ) : (
        <>
          <View
            style={[styles.shelf, { borderBottomColor: colors.line }]}
            accessible
            accessibilityLabel={`${plural(books.length, 'livro terminado', 'livros terminados')}`}
          >
            {books.slice(0, 24).map((book, index) => (
              <View
                key={book.id}
                style={[
                  styles.spine,
                  { backgroundColor: SPINE_COLORS[index % SPINE_COLORS.length], borderColor: colors.line, height: 40 + ((index * 7) % 14) },
                ]}
              />
            ))}
          </View>
          <Text variant="small" tone="pencil">
            {plural(books.length, 'livro terminado', 'livros terminados')}: {books.slice(0, 5).map((book) => book.title).join(', ')}
            {books.length > 5 ? '…' : ''}
          </Text>
        </>
      )}
    </View>
  )
}

function Tips({ tips }: { tips: BookTip[] }) {
  const { colors } = useTheme()
  return (
    <View style={styles.section}>
      <Text variant="heading" accessibilityRole="header">
        Dicas de livro
      </Text>
      {tips.length === 0 ? (
        <Text variant="small" tone="pencil">
          A cada nível de Sabedoria (tarefas de leitura) e em algumas saídas da noite, chega uma dica.
        </Text>
      ) : (
        tips.map((tip) => (
          <View key={tip.code} style={[styles.tip, { borderColor: colors.rule, borderLeftColor: categoryColor(tip.category) }]}>
            <View style={styles.cardText}>
              <Text variant="bodyBold">{tip.title}</Text>
              <Text variant="xs" tone="pencil">
                {tip.author}
              </Text>
              <Text variant="small">{tip.pitch}</Text>
            </View>
            <Button small variant="secondary" onPress={() => void Linking.openURL(tip.link)} label={`Ver ${tip.title}`}>
              Ver
            </Button>
          </View>
        ))
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  form: { gap: space[4] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2], flexWrap: 'wrap' },
  card: { flexDirection: 'row', gap: space[3], padding: space[3], borderWidth: 2, borderRadius: radius.m },
  cardText: { flex: 1, gap: space[1] },
  coverM: { width: 64, height: 96, borderWidth: 2, borderRadius: radius.s },
  coverS: { width: 40, height: 60, borderWidth: 2, borderRadius: radius.s },
  coverEmpty: { alignItems: 'center', justifyContent: 'center' },
  result: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[2], borderWidth: 1, borderRadius: radius.m },
  shelf: { flexDirection: 'row', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2, paddingBottom: 2, borderBottomWidth: 4 },
  spine: { width: 12, borderWidth: 2, borderRadius: 1 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderWidth: 2, borderLeftWidth: 6, borderRadius: radius.m },
})
