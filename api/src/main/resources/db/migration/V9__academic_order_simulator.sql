CREATE TABLE sim_produto (
    codigo varchar(40) PRIMARY KEY,
    nome varchar(120) NOT NULL,
    exige_analise boolean NOT NULL,
    preco_centavos integer NOT NULL CHECK (preco_centavos > 0),
    saldo integer NOT NULL CHECK (saldo >= 0)
);

CREATE TABLE sim_pedido (
    id uuid PRIMARY KEY,
    cliente_id bigint NOT NULL REFERENCES usuario(id),
    perfil varchar(24) NOT NULL,
    modalidade varchar(24) NOT NULL,
    etapa varchar(48) NOT NULL,
    pagamento varchar(24) NOT NULL,
    criado_em timestamptz NOT NULL,
    expira_em timestamptz NOT NULL,
    atualizado_em timestamptz NOT NULL,
    nota varchar(48),
    horario varchar(24),
    CONSTRAINT sim_pedido_modalidade CHECK (modalidade IN ('ENTREGA_PADRAO','ENTREGA_APOS_ANALISE','RETIRADA'))
);
CREATE INDEX sim_pedido_cliente ON sim_pedido(cliente_id, criado_em DESC, id);
CREATE INDEX sim_pedido_fila ON sim_pedido(etapa, atualizado_em DESC, id);

CREATE TABLE sim_item (
    pedido_id uuid NOT NULL REFERENCES sim_pedido(id) ON DELETE CASCADE,
    produto_codigo varchar(40) NOT NULL REFERENCES sim_produto(codigo),
    quantidade integer NOT NULL CHECK (quantidade BETWEEN 1 AND 5),
    preco_centavos integer NOT NULL CHECK (preco_centavos > 0),
    PRIMARY KEY (pedido_id, produto_codigo)
);

CREATE TABLE sim_unidade (
    serial varchar(32) PRIMARY KEY,
    produto_codigo varchar(40) NOT NULL REFERENCES sim_produto(codigo),
    status varchar(16) NOT NULL CHECK (status IN ('DISPONIVEL','RESERVADA','FATURADA','CONCLUIDA')),
    pedido_id uuid,
    FOREIGN KEY (pedido_id, produto_codigo) REFERENCES sim_item(pedido_id, produto_codigo),
    CHECK ((status = 'DISPONIVEL') = (pedido_id IS NULL))
);
CREATE INDEX sim_unidade_disponivel ON sim_unidade(produto_codigo, serial) WHERE status = 'DISPONIVEL';
CREATE INDEX sim_unidade_pedido ON sim_unidade(pedido_id) WHERE pedido_id IS NOT NULL;

CREATE TABLE sim_documento (
    pedido_id uuid NOT NULL REFERENCES sim_pedido(id) ON DELETE CASCADE,
    etapa varchar(16) NOT NULL CHECK (etapa IN ('INICIAL','REGISTRO')),
    versao integer NOT NULL CHECK (versao > 0),
    amostra varchar(24) NOT NULL CHECK (amostra IN ('LEGIVEL','ILEGIVEL')),
    decisao varchar(16) NOT NULL CHECK (decisao IN ('PENDENTE','ACEITO','CORRIGIR')),
    motivo varchar(300),
    autor_id bigint REFERENCES usuario(id),
    enviado_em timestamptz NOT NULL,
    revisado_em timestamptz,
    PRIMARY KEY (pedido_id, etapa, versao),
    CHECK ((decisao = 'CORRIGIR') = (motivo IS NOT NULL))
);

CREATE TABLE sim_evento (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pedido_id uuid NOT NULL REFERENCES sim_pedido(id) ON DELETE CASCADE,
    autor_id bigint REFERENCES usuario(id),
    autor_tipo varchar(16) NOT NULL,
    anterior varchar(48),
    atual varchar(48) NOT NULL,
    descricao varchar(300) NOT NULL,
    ocorrido_em timestamptz NOT NULL
);
CREATE INDEX sim_evento_pedido ON sim_evento(pedido_id, id);

INSERT INTO sim_produto VALUES
    ('estojo-demo', 'Estojo de treinamento fictício', false, 4500, 200),
    ('item-demo', 'Item fictício sujeito a análise', true, 20000, 0);
INSERT INTO sim_unidade(serial, produto_codigo, status)
SELECT 'SIM-UN-' || lpad(n::text, 4, '0'), 'item-demo', 'DISPONIVEL'
FROM generate_series(1, 100) AS n;
