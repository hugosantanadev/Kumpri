-- Desafios de hábito, marcados pela própria pessoa: ficar sem celular, meditar, ler um versículo, beber água,
-- aprender algo novo, caminhar e agradecer.
ALTER TABLE daily_challenges DROP CONSTRAINT ck_daily_challenges_code;
ALTER TABLE daily_challenges ADD CONSTRAINT ck_daily_challenges_code CHECK (code IN
    ('EARLY_BIRD', 'ON_TIME', 'PHOTO', 'EXTRA_MILE', 'VARIETY', 'FULL_DAY', 'MARATHON',
     'NO_PHONE', 'MEDITATE', 'BIBLE_VERSE', 'WATER', 'LEARN', 'WALK', 'GRATITUDE'));
