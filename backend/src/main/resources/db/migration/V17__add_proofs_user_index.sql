-- Diário de fotos e exclusão da conta filtram as provas pelo dono
CREATE INDEX ix_proofs_user ON proofs (user_id);
