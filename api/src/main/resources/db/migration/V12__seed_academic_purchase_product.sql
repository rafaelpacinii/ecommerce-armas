INSERT INTO sim_produto (codigo, nome, exige_analise, preco_centavos, saldo, publicado)
VALUES ('kit-porta-copos-teste', 'Kit de porta-copos fictício', true, 3500, 0, true);

INSERT INTO sim_unidade (serial, produto_codigo, status)
SELECT 'KIT-TESTE-' || lpad(n::text, 4, '0'), 'kit-porta-copos-teste', 'DISPONIVEL'
FROM generate_series(1, 100) AS n;
