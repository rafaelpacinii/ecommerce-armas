UPDATE sim_produto
SET publicado = false
WHERE codigo = 'kit-porta-copos-teste';

DELETE FROM sim_unidade AS unidade
WHERE unidade.produto_codigo = 'kit-porta-copos-teste'
  AND unidade.status = 'DISPONIVEL'
  AND unidade.pedido_id IS NULL
  AND unidade.serial IN (
      SELECT 'KIT-TESTE-' || lpad(n::text, 4, '0')
      FROM generate_series(1, 100) AS n
  )
  AND NOT EXISTS (
      SELECT 1 FROM sim_item AS item WHERE item.produto_codigo = unidade.produto_codigo
  );

DELETE FROM sim_produto AS produto
WHERE produto.codigo = 'kit-porta-copos-teste'
  AND NOT EXISTS (
      SELECT 1 FROM sim_item AS item WHERE item.produto_codigo = produto.codigo
  )
  AND NOT EXISTS (
      SELECT 1 FROM sim_unidade AS unidade WHERE unidade.produto_codigo = produto.codigo
  );
