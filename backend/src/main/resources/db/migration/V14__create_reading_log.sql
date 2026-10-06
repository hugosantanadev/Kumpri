-- Leitura: o livro que a pessoa está lendo (busca na Open Library, que é aberta), a página atual e os terminados,
-- que viram lombadas na estante do quarto. O Kindle não tem API pública: o progresso é registrado à mão.

CREATE TABLE reading_books (
    id           UUID         PRIMARY KEY,
    user_id      UUID         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    title        VARCHAR(200) NOT NULL,
    author       VARCHAR(200),
    work_key     VARCHAR(40),
    cover_id     BIGINT,
    total_pages  INTEGER,
    current_page INTEGER      NOT NULL,
    status       VARCHAR(10)  NOT NULL,
    started_at   TIMESTAMPTZ  NOT NULL,
    finished_at  TIMESTAMPTZ,
    version      BIGINT       NOT NULL,
    CONSTRAINT ck_reading_books_status CHECK (status IN ('READING', 'FINISHED')),
    CONSTRAINT ck_reading_books_finished CHECK ((status = 'FINISHED') = (finished_at IS NOT NULL)),
    CONSTRAINT ck_reading_books_pages CHECK (total_pages IS NULL OR total_pages BETWEEN 1 AND 20000),
    CONSTRAINT ck_reading_books_current CHECK (current_page >= 0 AND (total_pages IS NULL OR current_page <= total_pages))
);

CREATE INDEX ix_reading_books_user ON reading_books (user_id, status, started_at DESC);
