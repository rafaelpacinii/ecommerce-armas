CREATE TABLE evento_mensageria_processado (
    id BIGSERIAL PRIMARY KEY,
    data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao TIMESTAMP,
    evento_id UUID NOT NULL,
    fila VARCHAR(80) NOT NULL,
    pedido_id BIGINT NOT NULL REFERENCES pedido(id) ON DELETE CASCADE,
    processado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_evento_mensageria_fila UNIQUE (evento_id, fila)
);

CREATE INDEX idx_evento_mensageria_pedido ON evento_mensageria_processado (pedido_id);
