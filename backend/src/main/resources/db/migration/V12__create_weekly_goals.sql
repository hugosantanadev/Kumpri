-- Metas da semana: missões "N vezes por semana" sem dias fixos. A pessoa põe a meta no dia ("Fazer hoje") e a
-- cobrança é no fim da semana: bateu, ganha bônus; ficou abaixo, perde XP por vez que faltou.

ALTER TABLE tasks ADD COLUMN weekly_target INTEGER;
ALTER TABLE tasks ADD CONSTRAINT ck_tasks_weekly_target CHECK (weekly_target IS NULL OR weekly_target BETWEEN 1 AND 7);
-- Meta da semana é sempre obrigatória; o que passa da meta vira extra na própria ocorrência
ALTER TABLE tasks ADD CONSTRAINT ck_tasks_weekly_target_kind CHECK (weekly_target IS NULL OR kind = 'MANDATORY');

-- Opções de uma missão ("Treino": academia ou cardio). Ao concluir, a pessoa diz qual fez.
CREATE TABLE task_options (
    id       UUID        PRIMARY KEY,
    task_id  UUID        NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
    name     VARCHAR(40) NOT NULL,
    position INTEGER     NOT NULL,
    CONSTRAINT uq_task_options_task_name UNIQUE (task_id, name)
);

-- goal: a ocorrência veio de uma meta da semana (não conta para o dia cumprido e não é perdida: se não for feita,
-- sai do dia). option_*: a opção escolhida ao concluir; o nome fica guardado mesmo se a opção sair da missão.
ALTER TABLE task_occurrences
    ADD COLUMN goal        BOOLEAN     NOT NULL DEFAULT FALSE,
    ADD COLUMN option_id   UUID        REFERENCES task_options (id) ON DELETE SET NULL,
    ADD COLUMN option_name VARCHAR(40);

-- Resultado de cada meta em cada semana fechada; a linha é a garantia de que a cobrança acontece uma vez só
CREATE TABLE weekly_goal_results (
    id         UUID        PRIMARY KEY,
    user_id    UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    task_id    UUID        NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
    week_start DATE        NOT NULL,
    title      VARCHAR(60) NOT NULL,
    target     INTEGER     NOT NULL,
    done       INTEGER     NOT NULL,
    xp         INTEGER     NOT NULL,
    coins      INTEGER     NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_weekly_goal_results_task_week UNIQUE (task_id, week_start),
    CONSTRAINT ck_weekly_goal_results_monday CHECK (EXTRACT(ISODOW FROM week_start) = 1)
);

CREATE INDEX ix_weekly_goal_results_user_week ON weekly_goal_results (user_id, week_start);

-- O resultado entra nos extratos de XP e de moedas, uma vez só
ALTER TABLE xp_events ADD COLUMN goal_result_id UUID REFERENCES weekly_goal_results (id) ON DELETE SET NULL;
ALTER TABLE xp_events DROP CONSTRAINT ck_xp_events_reason;
ALTER TABLE xp_events ADD CONSTRAINT ck_xp_events_reason CHECK (reason IN
    ('TASK_COMPLETED', 'DAY_FULFILLED', 'TASK_MISSED', 'BACKFILL', 'CHALLENGE_COMPLETED', 'CHEST_OPENED',
     'WEEKLY_GOAL'));
CREATE UNIQUE INDEX uq_xp_events_goal_result ON xp_events (goal_result_id) WHERE goal_result_id IS NOT NULL;

ALTER TABLE coin_transactions ADD COLUMN goal_result_id UUID REFERENCES weekly_goal_results (id) ON DELETE SET NULL;
ALTER TABLE coin_transactions DROP CONSTRAINT ck_coin_transactions_reason;
ALTER TABLE coin_transactions ADD CONSTRAINT ck_coin_transactions_reason CHECK (reason IN
    ('TASK_REWARD', 'ON_TIME_BONUS', 'PROOF_BONUS', 'PURCHASE', 'CHALLENGE_REWARD', 'STREAK_FREEZE', 'CHEST_REWARD',
     'EQUIPMENT_BONUS', 'WEEKLY_GOAL'));
CREATE UNIQUE INDEX uq_coin_transactions_goal_result ON coin_transactions (goal_result_id) WHERE goal_result_id IS NOT NULL;
