-- V6: Migrate authentication to Keycloak OAuth 2.0 / OIDC (Backend-Mediated)
-- Enforces academic requirement: zero user passwords or password hashes stored in PostgreSQL.

UPDATE usuario
SET identidade_subject = '00000000-0000-4000-8000-000000000001',
    troca_senha_obrigatoria = FALSE
WHERE LOWER(email_login) = 'admin@ecommerce-armas.local';

UPDATE usuario
SET identidade_subject = '00000000-0000-4000-8000-000000000002',
    troca_senha_obrigatoria = FALSE
WHERE LOWER(email_login) = 'cliente.cac@ecommerce-armas.local';

ALTER TABLE usuario DROP COLUMN IF EXISTS senha_hash;
