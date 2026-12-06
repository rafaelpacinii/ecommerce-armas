-- V5: Seed 8th firearm (CZ Shadow 2), brand SVG logos, WebP firearm galleries,
-- and demo CAC customer (cliente.cac@ecommerce-armas.local / Cliente@Armas2026!)

-- 1. Brand Vector Logos (/images/marcas/*.svg)
UPDATE marca SET logomarca_url = '/images/marcas/taurus.svg' WHERE nome = 'Taurus Armas' AND (logomarca_url IS NULL OR logomarca_url = '');
UPDATE marca SET logomarca_url = '/images/marcas/cbc.svg'    WHERE nome = 'CBC'          AND (logomarca_url IS NULL OR logomarca_url = '');
UPDATE marca SET logomarca_url = '/images/marcas/imbel.svg'  WHERE nome = 'Imbel'        AND (logomarca_url IS NULL OR logomarca_url = '');
UPDATE marca SET logomarca_url = '/images/marcas/glock.svg'  WHERE nome = 'Glock'        AND (logomarca_url IS NULL OR logomarca_url = '');
UPDATE marca SET logomarca_url = '/images/marcas/cz.svg'     WHERE nome = 'CZ'           AND (logomarca_url IS NULL OR logomarca_url = '');

-- 2. Additional Optical Sight System for CZ Shadow 2
INSERT INTO sistema_mira (modelo, fabricante, tipo_mira, compativel_red_dot, padrao_footprint_optico) VALUES
('CZ Competition Fibra Óptica Vermelha + Alça Serrilhada', 'CZ', 2, FALSE, NULL)
ON CONFLICT (modelo) DO NOTHING;

-- 3. 8th Seeded Firearm: CZ Shadow 2 9x19mm (Uso Restrito — Tiro Desportivo IPSC)
INSERT INTO arma (
    marca_id, categoria_id, calibre_id, pais_fabricacao_id,
    material_armacao_id, material_cano_ferrolho_id, acabamento_id, sistema_mira_id,
    sku, nome, modelo_comercial, descricao,
    especie, classificacao_legal, regime_funcionamento, sistema_acao, tipo_alimentacao,
    tipo_alma, quantidade_raias, sentido_raias, capacidade_tiros, qtd_carregadores_inclusos,
    comprimento_cano_mm, comprimento_cano_pol, comprimento_total_mm, altura_mm, largura_mm,
    peso_desmuniciada_gramas, peso_gatilho_gf, possui_trilho_picatinny, destreza,
    codigo_produto_pce, codigo_ncm, preco, quantidade_estoque, garantia_meses, destaque, ordem_destaque
) VALUES (
    (SELECT id FROM marca WHERE nome='CZ'),
    (SELECT id FROM categoria_arma WHERE slug='pistolas'),
    (SELECT id FROM calibre WHERE codigo_nominal='9x19mm'),
    (SELECT id FROM pais WHERE sigla_iso='CZ'),
    (SELECT id FROM material_construcao WHERE nome='Aço Carbono Forjado SAE 4140'),
    (SELECT id FROM material_construcao WHERE nome='Aço Carbono Forjado SAE 4140'),
    (SELECT id FROM acabamento_superficial WHERE nome='Cerakote Graphene Tactical Black'),
    (SELECT id FROM sistema_mira WHERE modelo='CZ Competition Fibra Óptica Vermelha + Alça Serrilhada'),
    'CZ-SHADOW2-9MM', 'Pistola CZ Shadow 2 9x19mm Urban/Black Competition (Uso Restrito)', 'Shadow 2 9mm',
    'Pistola de competição IPSC de referência mundial em calibre 9x19mm (Uso Restrito — requer habilitação compatível), armação integral em aço com empunhadura em alumínio anodizado, gatilho SA/DA de altíssima precisão e 3 carregadores de 19 tiros.',
    1, 2, 2, 3, 1, 1, 6, 1, 19, 3, 120.0, '4.72 pol', 217.0, 157.0, 34.0, 1330.00, 1500, TRUE, 3,
    'PCE-9020-CZS', '9302.00.00', 16890.00, 2, 24, TRUE, 6
)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO arma_seguranca (arma_id, mecanismo_seguranca)
SELECT a.id, m.id FROM arma a CROSS JOIN (VALUES (1), (3)) AS m(id)
WHERE a.sku = 'CZ-SHADOW2-9MM' ON CONFLICT DO NOTHING;

INSERT INTO arma_perfil_adquirente (arma_id, categoria_adquirente)
SELECT a.id, p.id FROM arma a CROSS JOIN (VALUES (4), (5), (7), (8)) AS p(id)
WHERE a.sku = 'CZ-SHADOW2-9MM' ON CONFLICT DO NOTHING;

INSERT INTO exemplar_arma (arma_id, numero_serie, codigo_rastreio_sinar, lote_fabricacao, ano_fabricacao, localizacao_cofre_loja, status_exemplar, data_entrada_estoque) VALUES
((SELECT id FROM arma WHERE sku='CZ-SHADOW2-9MM'), 'CZS290041', 'SINAR-IMP-2026-00101', 'LT-CZ-26S2', 2026, 'COFRE-RESTRITO-02', 1, DATE '2026-03-25'),
((SELECT id FROM arma WHERE sku='CZ-SHADOW2-9MM'), 'CZS290042', 'SINAR-IMP-2026-00102', 'LT-CZ-26S2', 2026, 'COFRE-RESTRITO-02', 1, DATE '2026-03-25')
ON CONFLICT (numero_serie) DO NOTHING;

-- 4. Firearm Product Gallery Images (/images/armas/*.webp)
INSERT INTO imagem_arma (arma_id, url, texto_alternativo, ordem, capa) VALUES
((SELECT id FROM arma WHERE sku='TAU-G3C-380-TORO'), '/images/armas/tau-g3c-380-toro-01.webp', 'Pistola Taurus G3c T.O.R.O. .380 ACP — perfil lateral', 0, TRUE),
((SELECT id FROM arma WHERE sku='TAU-G3C-380-TORO'), '/images/armas/tau-g3c-380-toro-02.webp', 'Pistola Taurus G3c T.O.R.O. .380 ACP — detalhe ferrolho e carregadores', 1, FALSE),
((SELECT id FROM arma WHERE sku='TAU-RT856-38-3IN'), '/images/armas/tau-rt856-38-3in-01.webp', 'Revólver Taurus RT 856 .38 SPL 3 polegadas Inox Fosco', 0, TRUE),
((SELECT id FROM arma WHERE sku='IMB-MD2LX-380'), '/images/armas/imb-md2lx-380-01.webp', 'Pistola Imbel .380 GC MD2 LX aço forjado', 0, TRUE),
((SELECT id FROM arma WHERE sku='CBC-PUMA-357-20IN'), '/images/armas/cbc-puma-357-20in-01.webp', 'Carabina Puma .357 Magnum Cano Octogonal 20 polegadas Inox', 0, TRUE),
((SELECT id FROM arma WHERE sku='CBC-MIL30-12GA-19'), '/images/armas/cbc-mil30-12ga-19-01.webp', 'Espingarda CBC Military 3.0 RT Calibre 12 GA Pump', 0, TRUE),
((SELECT id FROM arma WHERE sku='CBC-7022-WAY-22LR'), '/images/armas/cbc-7022-way-22lr-01.webp', 'Rifle Semiautomático CBC 7022 Way .22 LR', 0, TRUE),
((SELECT id FROM arma WHERE sku='GLK-G19-GEN5-MOS-9MM'), '/images/armas/glk-g19-gen5-mos-9mm-01.webp', 'Pistola Glock G19 Gen5 MOS 9x19mm — perfil lateral', 0, TRUE),
((SELECT id FROM arma WHERE sku='GLK-G19-GEN5-MOS-9MM'), '/images/armas/glk-g19-gen5-mos-9mm-02.webp', 'Pistola Glock G19 Gen5 MOS 9x19mm — detalhe plataforma MOS', 1, FALSE),
((SELECT id FROM arma WHERE sku='CZ-SHADOW2-9MM'), '/images/armas/cz-shadow2-9mm-01.webp', 'Pistola CZ Shadow 2 9x19mm Competition', 0, TRUE)
ON CONFLICT (arma_id, ordem) DO NOTHING;

-- 5. Demo CAC Client (cliente.cac@ecommerce-armas.local / Cliente@Armas2026!)
-- Valid CPF: 11144477735 | Category: 4 (ATIRADOR_DESPORTIVO_NIVEL_3 — eligible for Uso Permitido & Uso Restrito)
INSERT INTO pessoa (rg_uf_id, nome_completo, cpf, rg_numero, rg_orgao_expedidor, data_nascimento, ativo, versao)
SELECT (SELECT id FROM estado WHERE sigla = 'TO'),
       'Carlos Eduardo Nogueira (CAC Nível 3)',
       '11144477735',
       '2418902',
       'SSP-TO',
       DATE '1986-09-20',
       TRUE,
       0
WHERE NOT EXISTS (SELECT 1 FROM pessoa WHERE cpf = '11144477735');

INSERT INTO cliente (id, nome_mae, ocupacao_licita, categoria_adquirente, maioridade_confirmada_em)
SELECT p.id,
       'Maria Helena Nogueira',
       'Engenheiro Civil / Atirador Desportivo CR',
       4,
       TIMESTAMPTZ '2026-03-01T12:00:00Z'
FROM pessoa p
WHERE p.cpf = '11144477735'
  AND NOT EXISTS (SELECT 1 FROM cliente c WHERE c.id = p.id);

INSERT INTO telefone_pessoa (pessoa_id, ddd, numero, tipo_telefone, principal)
SELECT p.id, '63', '992418800', 1, TRUE
FROM pessoa p
WHERE p.cpf = '11144477735'
ON CONFLICT (pessoa_id, ddd, numero) DO NOTHING;

INSERT INTO usuario (pessoa_id, email_login, senha_hash, email_verificado, troca_senha_obrigatoria, status_conta, versao)
SELECT p.id,
       'cliente.cac@ecommerce-armas.local',
       'pbkdf2-sha256-email-v1$600000$QXJtYXNDYWNTZWVkMjAyNg==$29hkcFIDuPW/FV/5nQQW39ItjQ72aHusjB1vSld1NM4=',
       TRUE,
       FALSE,
       1,
       0
FROM pessoa p
WHERE p.cpf = '11144477735'
  AND NOT EXISTS (SELECT 1 FROM usuario u WHERE u.email_login = 'cliente.cac@ecommerce-armas.local');

INSERT INTO usuario_perfil (usuario_id, perfil_usuario)
SELECT u.id, 3
FROM usuario u
WHERE u.email_login = 'cliente.cac@ecommerce-armas.local'
ON CONFLICT DO NOTHING;

-- Approved CR Credential with DSA for demo CAC client
INSERT INTO credencial_habilitacao (
    cliente_id, tipo_credencial, numero_credencial, orgao_emissor,
    uf_ou_regiao_militar, data_emissao, data_validade,
    possui_dsa_acervo, principal, status_validacao, versao
)
SELECT c.id, 1, 'RM11-2026-998120', 2, '11ª RM', DATE '2025-01-15', DATE '2028-01-15', TRUE, TRUE, 3, 0
FROM cliente c
JOIN pessoa p ON p.id = c.id
WHERE p.cpf = '11144477735'
ON CONFLICT (cliente_id, tipo_credencial, numero_credencial) DO NOTHING;

-- Primary Safe-Storage Address (DSA) in Palmas/TO for demo CAC client
INSERT INTO endereco (
    cliente_id, municipio_id, apelido, destinatario, cep, logradouro, numero,
    complemento, bairro, tipo_endereco, possui_cofre_homologado, principal
)
SELECT c.id,
       (SELECT id FROM municipio WHERE codigo_ibge = '1721000'),
       'Residência Principal — Cofre DSA',
       'Carlos Eduardo Nogueira',
       '77001090',
       'Quadra 104 Sul, Rua SE 07',
       '42',
       'Casa com Cofre Biométrico Classe II',
       'Plano Diretor Sul',
       1,
       TRUE,
       TRUE
FROM cliente c
JOIN pessoa p ON p.id = c.id
WHERE p.cpf = '11144477735'
  AND NOT EXISTS (SELECT 1 FROM endereco e WHERE e.cliente_id = c.id);
