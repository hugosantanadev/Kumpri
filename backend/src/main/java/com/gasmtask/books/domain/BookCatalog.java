package com.gasmtask.books.domain;

import java.util.List;
import java.util.Optional;

import com.gasmtask.task.domain.TaskCategory;

/**
 * Catálogo curado das dicas de livro, por categoria de tarefa (o que a pessoa treina). Os textos são nossos; o
 * link de compra é montado na hora, com a tag de afiliado quando configurada. Os códigos são estáveis: ficam
 * gravados nas dicas já dadas.
 */
public final class BookCatalog {

    public static final List<Book> BOOKS = List.of(
            // Estudo
            new Book("deep_work", "Trabalho focado", "Cal Newport", TaskCategory.STUDY,
                    "Como estudar sem distração e render mais em menos horas."),
            new Book("mindset", "Mindset", "Carol S. Dweck", TaskCategory.STUDY,
                    "Por que acreditar que dá para aprender muda o quanto você aprende."),
            new Book("pragmatic_programmer", "O programador pragmático", "Andrew Hunt e David Thomas",
                    TaskCategory.STUDY, "Hábitos de quem programa bem, do primeiro emprego em diante."),
            new Book("clean_code", "Código limpo", "Robert C. Martin", TaskCategory.STUDY,
                    "Escrever código que outra pessoa (e você daqui a um mês) entende."),
            // Exercício
            new Book("born_to_run", "Nascido para correr", "Christopher McDougall", TaskCategory.EXERCISE,
                    "Uma aventura que dá vontade de calçar o tênis amanhã cedo."),
            new Book("murakami_running", "Do que eu falo quando eu falo de corrida", "Haruki Murakami",
                    TaskCategory.EXERCISE, "Um escritor conta como a corrida virou parte da rotina dele."),
            new Book("grit", "Garra", "Angela Duckworth", TaskCategory.EXERCISE,
                    "Persistência pesa mais que talento, e dá para treinar."),
            // Leitura
            new Book("dom_casmurro", "Dom Casmurro", "Machado de Assis", TaskCategory.READING,
                    "O clássico brasileiro que todo mundo discute: Capitu traiu ou não?"),
            new Book("little_prince", "O Pequeno Príncipe", "Antoine de Saint-Exupéry", TaskCategory.READING,
                    "Curto, para ler numa noite e lembrar por anos."),
            new Book("nineteen_eighty_four", "1984", "George Orwell", TaskCategory.READING,
                    "A distopia que inventou o Grande Irmão."),
            new Book("sapiens", "Sapiens", "Yuval Noah Harari", TaskCategory.READING,
                    "A história da humanidade contada de um jeito que prende."),
            new Book("how_to_read", "Como ler livros", "Mortimer J. Adler e Charles Van Doren",
                    TaskCategory.READING, "Um guia para tirar mais de cada livro que você lê."),
            // Espiritualidade
            new Book("meditations", "Meditações", "Marco Aurélio", TaskCategory.SPIRITUALITY,
                    "As anotações de um imperador sobre manter a calma."),
            new Book("search_for_meaning", "Em busca de sentido", "Viktor E. Frankl", TaskCategory.SPIRITUALITY,
                    "Sobre encontrar propósito até nos piores momentos."),
            new Book("power_of_now", "O poder do agora", "Eckhart Tolle", TaskCategory.SPIRITUALITY,
                    "Um convite para sair da cabeça e voltar ao presente."),
            // Sono
            new Book("why_we_sleep", "Por que nós dormimos", "Matthew Walker", TaskCategory.SLEEP,
                    "O que o sono faz pelo corpo e pela memória, e como dormir melhor."),
            new Book("breath", "Respire", "James Nestor", TaskCategory.SLEEP,
                    "Como a respiração mexe com o sono, a energia e a saúde."),
            // Projeto
            new Book("steal_like_an_artist", "Roube como um artista", "Austin Kleon", TaskCategory.PROJECT,
                    "Dez ideias rápidas para destravar a criatividade."),
            new Book("war_of_art", "A guerra da arte", "Steven Pressfield", TaskCategory.PROJECT,
                    "Como vencer a resistência que impede de começar."),
            new Book("lean_startup", "A startup enxuta", "Eric Ries", TaskCategory.PROJECT,
                    "Testar a ideia pequena antes de apostar alto."),
            // Casa e outros
            new Book("atomic_habits", "Hábitos atômicos", "James Clear", TaskCategory.HOME,
                    "Mudanças pequenas que somam resultados grandes."),
            new Book("tidying_up", "A mágica da arrumação", "Marie Kondo", TaskCategory.HOME,
                    "Arrumar de uma vez e manter arrumado."),
            new Book("essentialism", "Essencialismo", "Greg McKeown", TaskCategory.HOME,
                    "Fazer menos coisas, e melhor."),
            new Book("power_of_habit", "O poder do hábito", "Charles Duhigg", TaskCategory.OTHER,
                    "Como os hábitos funcionam e como trocar um por outro."),
            new Book("rich_dad", "Pai rico, pai pobre", "Robert T. Kiyosaki", TaskCategory.OTHER,
                    "Primeiras ideias sobre dinheiro que a escola não ensina."),
            new Book("richest_man_babylon", "O homem mais rico da Babilônia", "George S. Clason",
                    TaskCategory.OTHER, "Lições de poupar e investir contadas como parábolas."));

    private BookCatalog() {
    }

    public static Optional<Book> byCode(String code) {
        return BOOKS.stream().filter(book -> book.code().equals(code)).findFirst();
    }

    /** Os livros de uma categoria, na ordem do catálogo (do mais acessível ao mais denso). */
    public static List<Book> of(TaskCategory category) {
        return BOOKS.stream().filter(book -> book.category() == category).toList();
    }

    public record Book(String code, String title, String author, TaskCategory category, String pitch) {
    }
}
