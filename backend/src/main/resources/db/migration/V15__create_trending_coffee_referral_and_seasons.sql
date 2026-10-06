-- Temperos: categoria em alta, café no quarto, pet por indicação e itens de época.

-- Café no quarto: concluir no horário deixa um café pronto; tomar o café dá um bônus na próxima tarefa da hora
-- seguinte. Uma linha por pessoa.
CREATE TABLE coffee_breaks (
    user_id      UUID        PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    ready_until  TIMESTAMPTZ,
    active_until TIMESTAMPTZ,
    version      BIGINT      NOT NULL
);

-- Indicação: cada pessoa tem um código; quem entra com ele fica ligado a quem convidou. Quando a pessoa
-- convidada cumpre o primeiro dia, quem convidou ganha um pet para o quarto (uma vez por convidado).
ALTER TABLE users ADD COLUMN referral_code VARCHAR(8);
UPDATE users SET referral_code = upper(substr(replace(id::text, '-', ''), 1, 8));
ALTER TABLE users ALTER COLUMN referral_code SET NOT NULL;
CREATE UNIQUE INDEX uq_users_referral_code ON users (referral_code);
ALTER TABLE users ADD COLUMN referred_by UUID REFERENCES users (id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN referral_rewarded BOOLEAN NOT NULL DEFAULT FALSE;
CREATE INDEX ix_users_referred_by ON users (referred_by) WHERE referred_by IS NOT NULL;

-- Itens de época: só aparecem na loja dentro da janela da época; quem comprou fica com eles para sempre
ALTER TABLE store_items ADD COLUMN season VARCHAR(16);
ALTER TABLE store_items ADD CONSTRAINT ck_store_items_season
    CHECK (season IS NULL OR season IN ('BACK_TO_SCHOOL', 'CARNIVAL', 'HALLOWEEN', 'CHRISTMAS'));

INSERT INTO store_items (id, code, name, description, category, slot, price, available, asset_key, sort_order, season) VALUES
    (gen_random_uuid(), 'school_backpack', 'Mochila nova', 'Cheia de cadernos em branco. Volta às aulas!', 'DECORATION', NULL, 20, TRUE, 'decoration.school_backpack.v1', 300, 'BACK_TO_SCHOOL'),
    (gen_random_uuid(), 'carnival_garland', 'Varal de serpentina', 'Confete e serpentina na parede do quarto.', 'DECORATION', NULL, 25, TRUE, 'decoration.carnival_garland.v1', 310, 'CARNIVAL'),
    (gen_random_uuid(), 'pumpkin_lantern', 'Abóbora iluminada', 'Sorri no escuro durante a semana do Halloween.', 'DECORATION', NULL, 30, TRUE, 'decoration.pumpkin_lantern.v1', 320, 'HALLOWEEN'),
    (gen_random_uuid(), 'xmas_tree', 'Arvorezinha de Natal', 'Pequena, com pisca-pisca e uma estrela no topo.', 'DECORATION', NULL, 40, TRUE, 'decoration.xmas_tree.v1', 330, 'CHRISTMAS');

-- Pets: fora da loja (available = false), ganhos por indicação
INSERT INTO store_items (id, code, name, description, category, slot, price, available, asset_key, sort_order) VALUES
    (gen_random_uuid(), 'pet_cat', 'Gato', 'Chegou porque um amigo seu cumpriu o primeiro dia.', 'DECORATION', NULL, 0, FALSE, 'pet.cat.v1', 400),
    (gen_random_uuid(), 'pet_dog', 'Cachorro', 'Veio com o segundo amigo que você trouxe.', 'DECORATION', NULL, 0, FALSE, 'pet.dog.v1', 410);

-- Os bônus de categoria em alta e do café entram no extrato como as outras partes da recompensa
ALTER TABLE coin_transactions DROP CONSTRAINT ck_coin_transactions_reason;
ALTER TABLE coin_transactions ADD CONSTRAINT ck_coin_transactions_reason CHECK (reason IN
    ('TASK_REWARD', 'ON_TIME_BONUS', 'PROOF_BONUS', 'PURCHASE', 'CHALLENGE_REWARD', 'STREAK_FREEZE', 'CHEST_REWARD',
     'EQUIPMENT_BONUS', 'WEEKLY_GOAL', 'SALARY', 'OUTING', 'TRENDING_BONUS', 'COFFEE_BONUS'));
