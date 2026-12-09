ALTER TABLE convite_administrador ADD COLUMN enviado_por_email boolean NOT NULL DEFAULT false;

CREATE TABLE desafio_email (
    id uuid PRIMARY KEY,
    usuario_id bigint NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    finalidade varchar(16) NOT NULL CHECK (finalidade IN ('ACESSO', 'RECUPERACAO', 'EMAIL')),
    email_atual varchar(254) NOT NULL,
    destino varchar(254) NOT NULL,
    token_hash varchar(64) NOT NULL,
    codigo_hash varchar(64),
    criado_em timestamptz NOT NULL,
    expira_em timestamptz NOT NULL,
    usado_em timestamptz,
    tentativas integer NOT NULL CHECK (tentativas BETWEEN 0 AND 5),
    UNIQUE (usuario_id, finalidade)
);
