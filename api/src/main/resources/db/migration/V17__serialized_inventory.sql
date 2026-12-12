-- Keep the original invoice snapshots even after a fiscal reversal.
ALTER TABLE item_pedido ADD UNIQUE (id, arma_id);
ALTER TABLE exemplar_arma ADD UNIQUE (id, arma_id),
    ADD COLUMN reserva_item_id bigint,
    ADD FOREIGN KEY (reserva_item_id, arma_id) REFERENCES item_pedido(id, arma_id),
    ADD CHECK ((status_exemplar = 2) = (reserva_item_id IS NOT NULL));
CREATE INDEX idx_reserva_item ON exemplar_arma(reserva_item_id) WHERE reserva_item_id IS NOT NULL;
ALTER TABLE alocacao_exemplar_pedido DROP CONSTRAINT uk_alocacao_exemplar,
    ADD COLUMN encerrado_em timestamptz, ADD COLUMN arma_id bigint;
UPDATE alocacao_exemplar_pedido a SET arma_id = i.arma_id FROM item_pedido i WHERE i.id = a.item_pedido_id;
ALTER TABLE alocacao_exemplar_pedido ALTER COLUMN arma_id SET NOT NULL,
    ADD FOREIGN KEY (item_pedido_id, arma_id) REFERENCES item_pedido(id, arma_id),
    ADD FOREIGN KEY (exemplar_arma_id, arma_id) REFERENCES exemplar_arma(id, arma_id);
CREATE UNIQUE INDEX uk_alocacao_ativa ON alocacao_exemplar_pedido(exemplar_arma_id) WHERE encerrado_em IS NULL;

CREATE TABLE movimentacao_exemplar (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    exemplar_id bigint NOT NULL REFERENCES exemplar_arma(id),
    status_anterior integer CHECK (status_anterior BETWEEN 1 AND 5),
    status_novo integer NOT NULL CHECK (status_novo BETWEEN 1 AND 5),
    pedido_id bigint REFERENCES pedido(id),
    admin_id bigint REFERENCES administrador(id),
    motivo text NOT NULL CHECK (btrim(motivo) <> ''),
    ocorrido_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_mov_exemplar ON movimentacao_exemplar(exemplar_id, ocorrido_em DESC);
CREATE FUNCTION impedir_edicao_movimento() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Movimentação imutável' USING ERRCODE = '23514';
END $$;
CREATE TRIGGER movimento_imutavel BEFORE UPDATE OR DELETE OR TRUNCATE ON movimentacao_exemplar
FOR EACH STATEMENT EXECUTE FUNCTION impedir_edicao_movimento();

INSERT INTO movimentacao_exemplar(exemplar_id,status_novo,pedido_id,admin_id,motivo)
SELECT e.id,e.status_exemplar,i.pedido_id,a.alocado_por_admin_id,'Saldo inicial do cofre'
FROM exemplar_arma e LEFT JOIN alocacao_exemplar_pedido a ON a.exemplar_arma_id=e.id
LEFT JOIN item_pedido i ON i.id=a.item_pedido_id;

-- Convert outstanding quantity-only commitments in order of creation.
DO $$
DECLARE item record;
DECLARE total integer;
BEGIN
    IF EXISTS (SELECT FROM alocacao_exemplar_pedido a JOIN exemplar_arma e ON e.id=a.exemplar_arma_id
               WHERE e.status_exemplar NOT IN (3,4) OR e.numero_serie <> a.numero_serie_snapshot) THEN
        RAISE EXCEPTION 'Reconcile inconsistent legacy allocations before V17';
    END IF;
    FOR item IN SELECT i.* FROM item_pedido i JOIN pedido p ON p.id=i.pedido_id
        WHERE p.status IN (1,2,3) AND NOT EXISTS (SELECT FROM nota_fiscal_pedido n WHERE n.pedido_id=p.id)
        ORDER BY i.id
    LOOP
        WITH reserved AS (
            UPDATE exemplar_arma SET reserva_item_id=item.id,status_exemplar=2,versao=versao+1
            WHERE id IN (SELECT id FROM exemplar_arma WHERE arma_id=item.arma_id AND status_exemplar=1
                         ORDER BY id LIMIT item.quantidade) RETURNING id
        )
        INSERT INTO movimentacao_exemplar(exemplar_id,status_anterior,status_novo,pedido_id,motivo)
        SELECT id,1,2,item.pedido_id,'Reserva de pedido anterior à migração' FROM reserved;
        GET DIAGNOSTICS total = ROW_COUNT;
        IF total <> item.quantidade THEN
            RAISE EXCEPTION 'Insufficient stock for legacy item %', item.id;
        END IF;
    END LOOP;
END $$;
ALTER TABLE arma DROP COLUMN quantidade_estoque;
CREATE FUNCTION estoque_disponivel(bigint) RETURNS integer LANGUAGE sql STABLE AS $$
    SELECT count(*)::integer FROM exemplar_arma WHERE arma_id=$1 AND status_exemplar=1
$$;
