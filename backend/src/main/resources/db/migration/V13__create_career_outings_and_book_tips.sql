-- Carreira, saída da noite e dicas de livro.
--
-- Carreira: o cargo vem do nível de Inteligência e paga salário na virada de cada dia cumprido (uma vez por dia).
-- Saída da noite: no dia cumprido o personagem sai e volta de manhã com uma história e um presente para pegar.
-- Dicas de livro: do catálogo curado (no código), ganhas a cada nível de Sabedoria e em algumas saídas.

CREATE TABLE night_outings (
    id           UUID        PRIMARY KEY,
    user_id      UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    outing_date  DATE        NOT NULL,
    destination  VARCHAR(12) NOT NULL,
    story        INTEGER     NOT NULL,
    coins        INTEGER     NOT NULL,
    item_code    VARCHAR(40),
    book_code    VARCHAR(40),
    collected_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_night_outings_user_date UNIQUE (user_id, outing_date),
    CONSTRAINT ck_night_outings_destination CHECK (destination IN
        ('LIBRARY', 'GYM', 'BOOKSTORE', 'PARK', 'ROOFTOP', 'OFFICE', 'MARKET', 'SQUARE')),
    CONSTRAINT ck_night_outings_coins CHECK (coins >= 0)
);

CREATE INDEX ix_night_outings_user_pending ON night_outings (user_id, outing_date DESC) WHERE collected_at IS NULL;

CREATE TABLE book_tips (
    id         UUID        PRIMARY KEY,
    user_id    UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    book_code  VARCHAR(40) NOT NULL,
    reason     VARCHAR(12) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_book_tips_user_book UNIQUE (user_id, book_code),
    CONSTRAINT ck_book_tips_reason CHECK (reason IN ('WISDOM', 'OUTING', 'WELCOME'))
);

-- Salário (um por dia cumprido) e o presente da saída (um por saída) entram no extrato de moedas
ALTER TABLE coin_transactions ADD COLUMN event_date DATE;
ALTER TABLE coin_transactions ADD COLUMN outing_id UUID REFERENCES night_outings (id) ON DELETE SET NULL;
ALTER TABLE coin_transactions DROP CONSTRAINT ck_coin_transactions_reason;
ALTER TABLE coin_transactions ADD CONSTRAINT ck_coin_transactions_reason CHECK (reason IN
    ('TASK_REWARD', 'ON_TIME_BONUS', 'PROOF_BONUS', 'PURCHASE', 'CHALLENGE_REWARD', 'STREAK_FREEZE', 'CHEST_REWARD',
     'EQUIPMENT_BONUS', 'WEEKLY_GOAL', 'SALARY', 'OUTING'));
ALTER TABLE coin_transactions ADD CONSTRAINT ck_coin_transactions_salary_day
    CHECK ((reason = 'SALARY') = (event_date IS NOT NULL));
CREATE UNIQUE INDEX uq_coin_transactions_day_reason ON coin_transactions (user_id, event_date, reason)
    WHERE event_date IS NOT NULL;
CREATE UNIQUE INDEX uq_coin_transactions_outing ON coin_transactions (outing_id) WHERE outing_id IS NOT NULL;
