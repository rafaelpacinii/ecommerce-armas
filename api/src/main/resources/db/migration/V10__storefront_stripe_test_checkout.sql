CREATE TABLE sim_checkout_stripe (
    pedido_id uuid PRIMARY KEY REFERENCES sim_pedido(id),
    sessao_id varchar(128) NOT NULL UNIQUE CHECK (sessao_id LIKE 'cs_test_%'),
    url text NOT NULL,
    intencao_id varchar(128) UNIQUE,
    estorno_id varchar(128) UNIQUE
);

UPDATE sim_produto SET nome = 'Estojo de proteção' WHERE codigo = 'estojo-demo';
UPDATE sim_produto SET nome = 'Miniatura de exposição' WHERE codigo = 'item-demo';
