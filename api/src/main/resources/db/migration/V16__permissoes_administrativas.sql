CREATE TABLE administrador_permissao (
    administrador_id bigint NOT NULL REFERENCES administrador(id) ON DELETE CASCADE,
    permissao integer NOT NULL CHECK (permissao BETWEEN 1 AND 8),
    PRIMARY KEY (administrador_id, permissao)
);

INSERT INTO administrador_permissao (administrador_id, permissao)
SELECT id, p FROM administrador CROSS JOIN generate_series(1, 8) AS p;

CREATE TABLE convite_permissao (
    email varchar(254) NOT NULL REFERENCES convite_administrador(email) ON DELETE CASCADE,
    permissao integer NOT NULL CHECK (permissao BETWEEN 1 AND 8),
    PRIMARY KEY (email, permissao)
);
