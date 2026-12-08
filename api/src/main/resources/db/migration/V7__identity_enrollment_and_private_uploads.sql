-- Replace publicly distributed realm identities. Historical local records retain their IDs.
UPDATE usuario SET identidade_subject = '00000000-0000-4000-8000-000000000003',
    email_verificado = false WHERE identidade_subject = '00000000-0000-4000-8000-000000000001';
UPDATE usuario SET status_conta = 4 WHERE identidade_subject = '00000000-0000-4000-8000-000000000002';
-- Previous registration asserted verification without checking a mailbox.
ALTER TABLE usuario ALTER COLUMN email_verificado SET DEFAULT false;
UPDATE usuario SET email_verificado = false WHERE email_verificado;
ALTER TABLE evento_webhook_pagamento DROP CONSTRAINT ck_webhook_status;
ALTER TABLE evento_webhook_pagamento ADD CONSTRAINT ck_webhook_status CHECK (status_processamento IN (1, 2, 3, 4));

CREATE TABLE convite_administrador (
    email varchar(254) PRIMARY KEY,
    codigo_hash varchar(64) NOT NULL,
    expira_em timestamptz NOT NULL,
    tentativas integer NOT NULL CHECK (tentativas >= 0),
    emissor_id bigint NOT NULL REFERENCES administrador(id)
);
CREATE TABLE anexo_privado (
    chave varchar(160) PRIMARY KEY,
    pedido_id bigint NOT NULL REFERENCES pedido(id),
    usuario_id bigint NOT NULL REFERENCES usuario(id)
);

-- Legacy approvals do not distinguish automatic registration from a staff review.
UPDATE credencial_habilitacao SET status_validacao=2 WHERE status_validacao=3;
