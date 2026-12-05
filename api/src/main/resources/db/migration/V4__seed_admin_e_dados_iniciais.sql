-- V4: Idempotent bootstrap of Brazilian Federative Units, IBGE capitals/hubs,
-- Initial Administrator (PBKDF2WithHmacSHA256 600k iterations), PCE Logistics and 3NF Catalog

-- 1. All 27 Brazilian States (1=CENTRO_OESTE, 2=NORTE, 3=NORDESTE, 4=SUDESTE, 5=SUL)
INSERT INTO estado (nome, sigla, regiao) VALUES
('Acre', 'AC', 2), ('Alagoas', 'AL', 3), ('Amapá', 'AP', 2), ('Amazonas', 'AM', 2),
('Bahia', 'BA', 3), ('Ceará', 'CE', 3), ('Distrito Federal', 'DF', 1), ('Espírito Santo', 'ES', 4),
('Goiás', 'GO', 1), ('Maranhão', 'MA', 3), ('Mato Grosso', 'MT', 1), ('Mato Grosso do Sul', 'MS', 1),
('Minas Gerais', 'MG', 4), ('Pará', 'PA', 2), ('Paraíba', 'PB', 3), ('Paraná', 'PR', 5),
('Pernambuco', 'PE', 3), ('Piauí', 'PI', 3), ('Rio de Janeiro', 'RJ', 4), ('Rio Grande do Norte', 'RN', 3),
('Rio Grande do Sul', 'RS', 5), ('Rondônia', 'RO', 2), ('Roraima', 'RR', 2), ('Santa Catarina', 'SC', 5),
('São Paulo', 'SP', 4), ('Sergipe', 'SE', 3), ('Tocantins', 'TO', 2)
ON CONFLICT (sigla) DO NOTHING;

-- 2. Official IBGE Capitals & Regional Hubs
INSERT INTO municipio (estado_id, nome, codigo_ibge) VALUES
((SELECT id FROM estado WHERE sigla='TO'), 'Palmas', '1721000'),
((SELECT id FROM estado WHERE sigla='TO'), 'Araguaína', '1702109'),
((SELECT id FROM estado WHERE sigla='TO'), 'Gurupi', '1709500'),
((SELECT id FROM estado WHERE sigla='TO'), 'Porto Nacional', '1718204'),
((SELECT id FROM estado WHERE sigla='TO'), 'Paraíso do Tocantins', '1716109'),
((SELECT id FROM estado WHERE sigla='DF'), 'Brasília', '5300108'),
((SELECT id FROM estado WHERE sigla='GO'), 'Goiânia', '5208707'),
((SELECT id FROM estado WHERE sigla='GO'), 'Anápolis', '5201108'),
((SELECT id FROM estado WHERE sigla='MT'), 'Cuiabá', '5103403'),
((SELECT id FROM estado WHERE sigla='MS'), 'Campo Grande', '5002704'),
((SELECT id FROM estado WHERE sigla='SP'), 'São Paulo', '3550308'),
((SELECT id FROM estado WHERE sigla='SP'), 'Guarulhos', '3518800'),
((SELECT id FROM estado WHERE sigla='SP'), 'Campinas', '3509502'),
((SELECT id FROM estado WHERE sigla='RJ'), 'Rio de Janeiro', '3304557'),
((SELECT id FROM estado WHERE sigla='MG'), 'Belo Horizonte', '3106200'),
((SELECT id FROM estado WHERE sigla='ES'), 'Vitória', '3205309'),
((SELECT id FROM estado WHERE sigla='RS'), 'Porto Alegre', '4314902'),
((SELECT id FROM estado WHERE sigla='RS'), 'São Leopoldo', '4318705'),
((SELECT id FROM estado WHERE sigla='PR'), 'Curitiba', '4106902'),
((SELECT id FROM estado WHERE sigla='SC'), 'Florianópolis', '4205407'),
((SELECT id FROM estado WHERE sigla='BA'), 'Salvador', '2927408'),
((SELECT id FROM estado WHERE sigla='PE'), 'Recife', '2611606'),
((SELECT id FROM estado WHERE sigla='CE'), 'Fortaleza', '2304400'),
((SELECT id FROM estado WHERE sigla='MA'), 'São Luís', '2111300'),
((SELECT id FROM estado WHERE sigla='PA'), 'Belém', '1501402'),
((SELECT id FROM estado WHERE sigla='AM'), 'Manaus', '1302603'),
((SELECT id FROM estado WHERE sigla='AC'), 'Rio Branco', '1200401'),
((SELECT id FROM estado WHERE sigla='AL'), 'Maceió', '2704302'),
((SELECT id FROM estado WHERE sigla='AP'), 'Macapá', '1600303'),
((SELECT id FROM estado WHERE sigla='PB'), 'João Pessoa', '2507507'),
((SELECT id FROM estado WHERE sigla='PI'), 'Teresina', '2211001'),
((SELECT id FROM estado WHERE sigla='RN'), 'Natal', '2408102'),
((SELECT id FROM estado WHERE sigla='RO'), 'Porto Velho', '1100205'),
((SELECT id FROM estado WHERE sigla='RR'), 'Boa Vista', '1400100'),
((SELECT id FROM estado WHERE sigla='SE'), 'Aracaju', '2800308')
ON CONFLICT (codigo_ibge) DO NOTHING;

-- 3. Pickup Units (Loja Matriz, Filial, Clube Conveniado, TECA Aeroportos)
INSERT INTO unidade_retirada (
    municipio_id, codigo_unidade, nome, tipo_unidade, cnpj, numero_cr_exercito,
    sigla_iata_aeroporto, telefone_contato, email_contato, horario_atendimento,
    cep, logradouro, numero, complemento, bairro, taxa_operacional_retirada, prazo_disponibilizacao_dias
) VALUES
((SELECT id FROM municipio WHERE codigo_ibge='1721000'), 'UNI-PMW-01', 'EcommerceArmas Matriz — Cofre Central Palmas', 1, '11222333000181', 'RM11-450192', NULL, '6332150100', 'cofre.pmw@ecommerce-armas.local', 'Seg a Sex, 09h às 18h (com agendamento CRAF/GT)', '77001090', 'Quadra 104 Sul, Avenida JK', '120', 'Sala Blindada 02', 'Plano Diretor Sul', 0.00, 1),
((SELECT id FROM municipio WHERE codigo_ibge='5300108'), 'UNI-BSB-01', 'Armaria Credenciada Brasília — Setor Policial', 2, '29138378000157', 'RM11-883401', NULL, '6133440200', 'retirada.bsb@ecommerce-armas.local', 'Seg a Sex, 09h às 17h', '70610410', 'SPO Área Especial Conjunto B', '15', NULL, 'Asa Sul', 0.00, 3),
((SELECT id FROM municipio WHERE codigo_ibge='5208707'), 'CLB-GYN-01', 'Clube de Tiro Conveniado Cerrado Tático', 3, '44990901000143', 'RM11-772110', NULL, '6232810900', 'armeiro@cerradotatico.local', 'Ter a Sáb, 08h às 17h', '74810100', 'Rodovia BR-153 Km 8', 'S/N', 'Estande Administrativo', 'Zona Suburbana', 85.00, 4),
((SELECT id FROM municipio WHERE codigo_ibge='3518800'), 'TECA-GRU-01', 'Terminal de Cargas Aéreas Controladas PCE — Aeroporto GRU', 4, '02012862000160', 'RM2-991045', 'GRU', '1124455000', 'pce.gru@cargascontroladas.local', 'Diariamente, 08h às 20h (Setor Artigos Restritos RBAC 175)', '07190100', 'Rodovia Hélio Smidt', 'S/N', 'TECA Galpão PCE', 'Cumbica', 149.90, 4),
((SELECT id FROM municipio WHERE codigo_ibge='5300108'), 'TECA-BSB-01', 'Terminal de Cargas Aéreas Controladas PCE — Aeroporto BSB', 4, '07575651000159', 'RM11-991204', 'BSB', '6133649000', 'pce.bsb@cargascontroladas.local', 'Seg a Sáb, 08h às 19h (Setor PCE RBAC 175)', '71608900', 'Lago Sul — Aeroporto Internacional JK', 'S/N', 'Terminal de Cargas', 'Lago Sul', 139.90, 4)
ON CONFLICT (codigo_unidade) DO NOTHING;

-- 4. Certified PCE Carriers (CR de Transporte de PCE vigente + ANAC RBAC 175 / Rodoviário Blindado)
INSERT INTO transportadora_pce (
    razao_social, nome_fantasia, cnpj, numero_cr_exercito, validade_cr_exercito,
    regiao_militar_vinculacao, modal_transporte, codigo_homologacao_anac,
    plano_seguranca_aprovado, rastreamento_satelital_ativo, url_rastreio_padrao,
    valor_base_frete, aliquota_seguro_percentual, prazo_medio_dias_uteis
) VALUES
('TransPCE Logística Blindada de Produtos Controlados S.A.', 'TransPCE Blindados Rodoviário', '33041260065290', 'RM2-604918', '2029-12-31', '2ª RM', 1, NULL, TRUE, TRUE, 'https://rastreio.transpce.invalid/guia/', 249.90, 1.80, 7),
('TAM Linhas Aéreas S.A. — Divisão Cargas Controladas PCE', 'LATAM Cargo PCE', '02012862000160', 'RM2-710294', '2029-06-30', '2ª RM', 2, 'ANAC-RBAC175-LATAM-2026', TRUE, TRUE, 'https://latamcargo.invalid/track/', 319.90, 1.50, 5),
('Azul Linhas Aéreas Brasileiras S.A. — Cargas Especiais PCE', 'Azul Cargo Express PCE', '09296295000160', 'RM2-819305', '2029-09-30', '2ª RM', 2, 'ANAC-RBAC175-AZUL-2026', TRUE, TRUE, 'https://azulcargo.invalid/rastreio/', 299.90, 1.50, 5)
ON CONFLICT (nome_fantasia) DO NOTHING;

-- Coverage UFs for TransPCE Rodoviário (Centro-Oeste, Sudeste, Sul e TO) & Air Cargo (Todas as UFs)
INSERT INTO transportadora_pce_uf (transportadora_pce_id, estado_id)
SELECT t.id, e.id FROM transportadora_pce t CROSS JOIN estado e
WHERE t.nome_fantasia IN ('LATAM Cargo PCE', 'Azul Cargo Express PCE')
ON CONFLICT DO NOTHING;

INSERT INTO transportadora_pce_uf (transportadora_pce_id, estado_id)
SELECT t.id, e.id FROM transportadora_pce t CROSS JOIN estado e
WHERE t.nome_fantasia = 'TransPCE Blindados Rodoviário'
  AND e.sigla IN ('TO', 'DF', 'GO', 'MT', 'MS', 'SP', 'RJ', 'MG', 'ES', 'PR', 'SC', 'RS')
ON CONFLICT DO NOTHING;

-- 5. Idempotent Bootstrap of Initial Administrator (admin@ecommerce-armas.local / Admin@Armas2026!)
INSERT INTO pessoa (rg_uf_id, nome_completo, cpf, rg_numero, rg_orgao_expedidor, data_nascimento, ativo, versao)
SELECT (SELECT id FROM estado WHERE sigla = 'TO'),
       'Administrador Armeiro Chefe',
       '52998224725',
       '1099283',
       'SSP-TO',
       DATE '1988-04-15',
       TRUE,
       0
WHERE NOT EXISTS (SELECT 1 FROM pessoa WHERE cpf = '52998224725');

INSERT INTO administrador (id, unidade_retirada_id, matricula_interna, cargo, credencial_armeiro_pf, data_admissao, alcada_estorno_financeiro)
SELECT p.id,
       (SELECT id FROM unidade_retirada WHERE codigo_unidade = 'UNI-PMW-01'),
       'ADM-0001',
       1,
       'PF-ARM-2026-00194',
       DATE '2026-01-10',
       TRUE
FROM pessoa p
WHERE p.cpf = '52998224725'
  AND NOT EXISTS (SELECT 1 FROM administrador a WHERE a.id = p.id);

INSERT INTO usuario (pessoa_id, email_login, senha_hash, email_verificado, troca_senha_obrigatoria, status_conta, versao)
SELECT p.id,
       'admin@ecommerce-armas.local',
       'pbkdf2-sha256-email-v1$600000$QXJtYXNWcHNTZWVkMjAyNg==$TscxpTiKZGprQKH4IEsiEYhMVOmY+KDqta/HuYg1ER4=',
       TRUE,
       TRUE,
       1,
       0
FROM pessoa p
WHERE p.cpf = '52998224725'
  AND NOT EXISTS (SELECT 1 FROM usuario u WHERE u.email_login = 'admin@ecommerce-armas.local');

INSERT INTO usuario_perfil (usuario_id, perfil_usuario)
SELECT u.id, perf.id
FROM usuario u
CROSS JOIN (VALUES (1), (2)) AS perf(id)
WHERE u.email_login = 'admin@ecommerce-armas.local'
ON CONFLICT DO NOTHING;

-- 6. 3NF Firearm Engineering Catalog Seeds
INSERT INTO pais (nome, sigla_iso, codigo_bacen) VALUES
('Brasil', 'BR', '1058'),
('Áustria', 'AT', '0728'),
('Estados Unidos', 'US', '2496'),
('Itália', 'IT', '3867'),
('República Tcheca', 'CZ', '7919'),
('Alemanha', 'DE', '0230')
ON CONFLICT (sigla_iso) DO NOTHING;

INSERT INTO marca (pais_origem_id, nome, razao_social, cnpj, numero_cr_exercito, descricao, site_oficial, email_suporte, ano_fundacao, garantia_padrao_meses, fabricante_nacional) VALUES
((SELECT id FROM pais WHERE sigla_iso='BR'), 'Taurus Armas', 'Taurus Armas S.A.', '92781335000102', 'RM3-000101', 'Fabricante nacional referência em pistolas, revólveres e armas táticas.', 'https://www.taurusarmas.com.br', 'sac@taurus.com.br', 1939, 12, TRUE),
((SELECT id FROM pais WHERE sigla_iso='BR'), 'CBC', 'Companhia Brasileira de Cartuchos', '57494031000163', 'RM2-000205', 'Tradicional fabricante nacional de carabinas, rifles, espingardas e munições.', 'https://www.cbc.com.br', 'atendimento@cbc.com.br', 1926, 12, TRUE),
((SELECT id FROM pais WHERE sigla_iso='BR'), 'Imbel', 'Indústria de Material Bélico do Brasil', '00444232000139', 'RM4-000010', 'Empresa estratégica de defesa fabricante das clássicas plataformas 1911/MD2 e IA2.', 'https://www.imbel.gov.br', 'sac@imbel.gov.br', 1975, 24, TRUE),
((SELECT id FROM pais WHERE sigla_iso='AT'), 'Glock', 'Glock Ges.m.b.H.', NULL, 'IMP-GLK-9012', 'Referência mundial austríaca em pistolas Striker-Fired com sistema Safe Action.', 'https://eu.glock.com', 'support@glock.eu', 1963, 24, FALSE),
((SELECT id FROM pais WHERE sigla_iso='CZ'), 'CZ', 'Česká zbrojovka a.s.', NULL, 'IMP-CZU-4410', 'Engenharia tcheca consagrada em tiro desportivo IPSC e defesa.', 'https://www.czub.cz', 'info@czub.cz', 1936, 24, FALSE)
ON CONFLICT (nome) DO NOTHING;

INSERT INTO categoria_arma (nome, slug, descricao, porte_arma, ordem_exibicao) VALUES
('Pistolas', 'pistolas', 'Armas curtas semiautomáticas alimentadas por carregador destacável.', 1, 1),
('Revólveres', 'revolveres', 'Armas curtas de repetição com tambor rotativo de alta confiabilidade mecânica.', 1, 2),
('Carabinas e Rifles', 'carabinas-e-rifles', 'Armas longas portáteis de alma raiada para tiro desportivo, defesa rural e emprego tático.', 2, 3),
('Espingardas', 'espingardas', 'Armas longas portáteis de alma lisa para defesa residencial, tiro ao prato e serviço.', 2, 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO calibre (codigo_nominal, nome_comercial, equivalencia_metrica, diametro_nominal_mm, comprimento_estojo_mm, energia_referencia_joules, velocidade_referencia_ms, tipo_ignicao, tipo_alma_compativel, classificacao_padrao, descricao) VALUES
('.380 ACP', '.380 Auto', '9x17mm Browning Short', 9.00, 17.30, 270, 295, 1, 1, 1, 'Calibre de porte de Uso Permitido (<= 407 J conforme Decreto 11.615/2023).'),
('.38 SPL', '.38 Special', '9x29mmR', 9.10, 29.30, 310, 275, 1, 1, 1, 'Calibre clássico para revólveres de Uso Permitido (<= 407 J).'),
('.22 LR', '.22 Long Rifle', '5.6x15mmR', 5.60, 15.60, 185, 365, 2, 1, 1, 'Fogo circular de Uso Permitido em armas curtas e carabinas de repetição ou semiautomáticas (Dec. 12.345/2024).'),
('12 GA', 'Calibre 12 Gauge', '18.5x76mm Magnum', 18.53, 76.00, 2450, 405, 1, 2, 1, 'Calibre de alma lisa de Uso Permitido em espingardas pump/repetição (<= 12 GA).'),
('.357 Magnum', '.357 S&W Magnum', '9x33mmR', 9.10, 32.80, 780, 440, 1, 1, 1, 'Uso Permitido em carabinas de repetição por alavanca (<= 1.620 J); Uso Restrito em armas curtas (> 407 J).'),
('9x19mm', '9mm Luger / Parabellum', '9x19mm NATO', 9.02, 19.15, 515, 360, 1, 1, 2, 'Calibre de Uso Restrito sob o Decreto 11.615/2023 (> 407 J na boca do cano).')
ON CONFLICT (codigo_nominal) DO NOTHING;

INSERT INTO material_construcao (nome, categoria_material, resistencia_corrosao_alta, descricao) VALUES
('Polímero de Alta Resistência com Fibra de Vidro', 3, TRUE, 'Chassi polimérico leve de engenharia tática resistente a impactos e intempéries.'),
('Aço Carbono Forjado SAE 4140', 1, FALSE, 'Aço liga tratado termicamente para ferrolhos, canos e armações clássicas.'),
('Aço Inoxidável 416 Escovado', 2, TRUE, 'Liga inoxidável resistente à oxidação por suor e maresia.'),
('Alumínio Aeronáutico 7075-T6', 4, TRUE, 'Receptor estrutural leve usinado em CNC com alta rigidez mecânica.'),
('Madeira de Lei Nogueira Selecionada', 5, FALSE, 'Coronha e telha tradicionais com zigrinado antiderrapante.')
ON CONFLICT (nome) DO NOTHING;

INSERT INTO acabamento_superficial (nome, cor_predominante, tipo_tratamento, resistente_abrasao) VALUES
('Oxidado Preto Fosco Tenifer', 'Preto Fosco', 'Nitretação gasosa carbo-nitretada', TRUE),
('Inox Fosco Acetinado', 'Prata Acetinado', 'Jateamento de microesferas em aço inox', TRUE),
('Cerakote Graphene Tactical Black', 'Grafite Escuro', 'Revestimento cerâmico enriquecido com grafeno', TRUE),
('DLC nDLC Matte Black', 'Preto Profundo', 'Diamond-Like Carbon por deposição física', TRUE)
ON CONFLICT (nome) DO NOTHING;

INSERT INTO sistema_mira (modelo, fabricante, tipo_mira, compativel_red_dot, padrao_footprint_optico) VALUES
('Taurus T.O.R.O. 3 Pontos Serrilhada', 'Taurus', 6, TRUE, 'Holosun K / RMSc / RMR com placas'),
('Mira Fixa Rampa e Entalhe Revólver', 'Taurus', 1, FALSE, NULL),
('Alça Regulável Buckhorn e Massa Latão', 'CBC / Rossi', 4, FALSE, NULL),
('Fibra Óptica Ghost Ring c/ Trilho Picatinny', 'CBC', 2, TRUE, 'Picatinny MIL-STD-1913'),
('Imbel 3 Pontos Combat Aço', 'Imbel', 1, FALSE, NULL),
('Glock MOS Modular Optic System', 'Glock', 6, TRUE, 'Glock MOS Adapter Plates')
ON CONFLICT (modelo) DO NOTHING;

-- 7. Seeded Firearms (Armas de Uso Permitido e Uso Restrito)
INSERT INTO arma (
    marca_id, categoria_id, calibre_id, pais_fabricacao_id,
    material_armacao_id, material_cano_ferrolho_id, acabamento_id, sistema_mira_id,
    sku, nome, modelo_comercial, descricao,
    especie, classificacao_legal, regime_funcionamento, sistema_acao, tipo_alimentacao,
    tipo_alma, quantidade_raias, sentido_raias, capacidade_tiros, qtd_carregadores_inclusos,
    comprimento_cano_mm, comprimento_cano_pol, comprimento_total_mm, altura_mm, largura_mm,
    peso_desmuniciada_gramas, peso_gatilho_gf, possui_trilho_picatinny, destreza,
    codigo_produto_pce, codigo_ncm, preco, quantidade_estoque, garantia_meses, destaque, ordem_destaque
) VALUES
(
    (SELECT id FROM marca WHERE nome='Taurus Armas'),
    (SELECT id FROM categoria_arma WHERE slug='pistolas'),
    (SELECT id FROM calibre WHERE codigo_nominal='.380 ACP'),
    (SELECT id FROM pais WHERE sigla_iso='BR'),
    (SELECT id FROM material_construcao WHERE nome='Polímero de Alta Resistência com Fibra de Vidro'),
    (SELECT id FROM material_construcao WHERE nome='Aço Carbono Forjado SAE 4140'),
    (SELECT id FROM acabamento_superficial WHERE nome='Oxidado Preto Fosco Tenifer'),
    (SELECT id FROM sistema_mira WHERE modelo='Taurus T.O.R.O. 3 Pontos Serrilhada'),
    'TAU-G3C-380-TORO', 'Pistola Taurus G3c T.O.R.O. .380 ACP Preta', 'G3c T.O.R.O.',
    'Pistola subcompacta de Uso Permitido em calibre .380 ACP, ferrolho preparado para mira óptica Red Dot (T.O.R.O.), gatilho de 3ª geração com rearmamento em segundo estágio e 3 carregadores de 12 tiros.',
    1, 1, 2, 4, 1, 1, 6, 1, 12, 3, 83.0, '3.26 pol', 160.0, 129.5, 32.0, 620.00, 2400, TRUE, 1,
    'PCE-1020-380', '9302.00.00', 5890.00, 3, 12, TRUE, 1
),
(
    (SELECT id FROM marca WHERE nome='Taurus Armas'),
    (SELECT id FROM categoria_arma WHERE slug='revolveres'),
    (SELECT id FROM calibre WHERE codigo_nominal='.38 SPL'),
    (SELECT id FROM pais WHERE sigla_iso='BR'),
    (SELECT id FROM material_construcao WHERE nome='Aço Inoxidável 416 Escovado'),
    (SELECT id FROM material_construcao WHERE nome='Aço Inoxidável 416 Escovado'),
    (SELECT id FROM acabamento_superficial WHERE nome='Inox Fosco Acetinado'),
    (SELECT id FROM sistema_mira WHERE modelo='Mira Fixa Rampa e Entalhe Revólver'),
    'TAU-RT856-38-3IN', 'Revólver Taurus RT 856 .38 SPL 3" 6 Tiros Inox Fosco', 'RT 856 3"',
    'Revólver compacto de 6 tiros em aço inoxidável fosco para defesa residencial e posse civil SINARM, ação simples e dupla suave e barra de percussão.',
    2, 1, 1, 3, 2, 1, 6, 1, 6, 0, 76.2, '3.0 pol', 198.0, 122.0, 36.0, 680.00, 2900, FALSE, 3,
    'PCE-1010-38S', '9302.00.00', 5290.00, 2, 12, TRUE, 2
),
(
    (SELECT id FROM marca WHERE nome='Imbel'),
    (SELECT id FROM categoria_arma WHERE slug='pistolas'),
    (SELECT id FROM calibre WHERE codigo_nominal='.380 ACP'),
    (SELECT id FROM pais WHERE sigla_iso='BR'),
    (SELECT id FROM material_construcao WHERE nome='Aço Carbono Forjado SAE 4140'),
    (SELECT id FROM material_construcao WHERE nome='Aço Carbono Forjado SAE 4140'),
    (SELECT id FROM acabamento_superficial WHERE nome='Oxidado Preto Fosco Tenifer'),
    (SELECT id FROM sistema_mira WHERE modelo='Imbel 3 Pontos Combat Aço'),
    'IMB-MD2LX-380', 'Pistola Imbel .380 GC MD2 LX Grande Capacidade', 'GC MD2 LX',
    'Clássica plataforma 1911 nacional de alta capacidade (19+1 tiros) inteiramente em aço forjado, cano pesado sem bucha e extrema precisão para tiro desportivo e defesa.',
    1, 1, 2, 1, 1, 1, 6, 2, 19, 3, 128.0, '5.0 pol', 218.0, 140.0, 35.0, 1140.00, 2100, FALSE, 3,
    'PCE-1025-380', '9302.00.00', 7650.00, 2, 24, TRUE, 3
),
(
    (SELECT id FROM marca WHERE nome='CBC'),
    (SELECT id FROM categoria_arma WHERE slug='carabinas-e-rifles'),
    (SELECT id FROM calibre WHERE codigo_nominal='.357 Magnum'),
    (SELECT id FROM pais WHERE sigla_iso='BR'),
    (SELECT id FROM material_construcao WHERE nome='Madeira de Lei Nogueira Selecionada'),
    (SELECT id FROM material_construcao WHERE nome='Aço Inoxidável 416 Escovado'),
    (SELECT id FROM acabamento_superficial WHERE nome='Inox Fosco Acetinado'),
    (SELECT id FROM sistema_mira WHERE modelo='Alça Regulável Buckhorn e Massa Latão'),
    'CBC-PUMA-357-20IN', 'Carabina Puma .357 Magnum Cano Octogonal 20" Inox', 'Puma Lever Action 20"',
    'Carabina de repetição por alavanca consagrada no tiro desportivo e defesa rural, classificada como Uso Permitido (energia <= 1.620 J em arma longa raiada de repetição), capacidade de 10+1 disparos.',
    3, 1, 1, 1, 3, 1, 6, 1, 10, 0, 508.0, '20.0 pol', 950.0, 190.0, 44.0, 3150.00, 2200, FALSE, 3,
    'PCE-2010-357', '9303.30.00', 8490.00, 2, 12, TRUE, 4
),
(
    (SELECT id FROM marca WHERE nome='CBC'),
    (SELECT id FROM categoria_arma WHERE slug='espingardas'),
    (SELECT id FROM calibre WHERE codigo_nominal='12 GA'),
    (SELECT id FROM pais WHERE sigla_iso='BR'),
    (SELECT id FROM material_construcao WHERE nome='Alumínio Aeronáutico 7075-T6'),
    (SELECT id FROM material_construcao WHERE nome='Aço Carbono Forjado SAE 4140'),
    (SELECT id FROM acabamento_superficial WHERE nome='Cerakote Graphene Tactical Black'),
    (SELECT id FROM sistema_mira WHERE modelo='Fibra Óptica Ghost Ring c/ Trilho Picatinny'),
    'CBC-MIL30-12GA-19', 'Espingarda CBC Military 3.0 RT Calibre 12 GA 19" Pump', 'Military 3.0 RT 19"',
    'Espingarda de repetição Pump Action em calibre 12 GA (Uso Permitido), coronha retrátil com sistema de absorção de recuo, trilho Picatinny superior e capacidade 6+1.',
    5, 1, 1, 1, 3, 2, NULL, 3, 6, 0, 482.6, '19.0 pol', 995.0, 200.0, 52.0, 3350.00, 2600, TRUE, 3,
    'PCE-2050-12G', '9303.20.00', 6790.00, 2, 12, FALSE, NULL
),
(
    (SELECT id FROM marca WHERE nome='CBC'),
    (SELECT id FROM categoria_arma WHERE slug='carabinas-e-rifles'),
    (SELECT id FROM calibre WHERE codigo_nominal='.22 LR'),
    (SELECT id FROM pais WHERE sigla_iso='BR'),
    (SELECT id FROM material_construcao WHERE nome='Polímero de Alta Resistência com Fibra de Vidro'),
    (SELECT id FROM material_construcao WHERE nome='Aço Carbono Forjado SAE 4140'),
    (SELECT id FROM acabamento_superficial WHERE nome='Oxidado Preto Fosco Tenifer'),
    (SELECT id FROM sistema_mira WHERE modelo='Fibra Óptica Ghost Ring c/ Trilho Picatinny'),
    'CBC-7022-WAY-22LR', 'Rifle Semiautomático CBC 7022 Way .22 LR 18"', '7022 Way',
    'Carabina semiautomática em calibre .22 LR classificada como Uso Permitido (Decreto 12.345/2024), leve, precisa e ideal para iniciação no tiro desportivo.',
    4, 1, 2, 1, 1, 1, 8, 1, 10, 2, 457.0, '18.0 pol', 940.0, 185.0, 42.0, 1950.00, 2300, TRUE, 3,
    'PCE-2022-22L', '9303.20.00', 3190.00, 3, 12, FALSE, NULL
),
(
    (SELECT id FROM marca WHERE nome='Glock'),
    (SELECT id FROM categoria_arma WHERE slug='pistolas'),
    (SELECT id FROM calibre WHERE codigo_nominal='9x19mm'),
    (SELECT id FROM pais WHERE sigla_iso='AT'),
    (SELECT id FROM material_construcao WHERE nome='Polímero de Alta Resistência com Fibra de Vidro'),
    (SELECT id FROM material_construcao WHERE nome='Aço Carbono Forjado SAE 4140'),
    (SELECT id FROM acabamento_superficial WHERE nome='DLC nDLC Matte Black'),
    (SELECT id FROM sistema_mira WHERE modelo='Glock MOS Modular Optic System'),
    'GLK-G19-GEN5-MOS-9MM', 'Pistola Glock G19 Gen5 MOS 9x19mm (Uso Restrito)', 'G19 Gen5 MOS',
    'Pistola austríaca de 5ª geração em calibre 9x19mm (Uso Restrito — requer habilitação compatível: Agente de Segurança, Militar ou Atirador de Alto Rendimento Nível 3), cano Glock Marksman Barrel e revestimento nDLC.',
    1, 2, 2, 4, 1, 1, 6, 1, 15, 3, 102.0, '4.02 pol', 185.0, 128.0, 34.0, 670.00, 2600, TRUE, 3,
    'PCE-9019-GLK', '9302.00.00', 12490.00, 2, 24, TRUE, 5
)
ON CONFLICT (sku) DO NOTHING;

-- Safety mechanisms per firearm
INSERT INTO arma_seguranca (arma_id, mecanismo_seguranca)
SELECT a.id, m.id FROM arma a CROSS JOIN (VALUES (1), (2), (3), (4)) AS m(id)
WHERE a.sku = 'TAU-G3C-380-TORO' ON CONFLICT DO NOTHING;

INSERT INTO arma_seguranca (arma_id, mecanismo_seguranca)
SELECT a.id, m.id FROM arma a CROSS JOIN (VALUES (1)) AS m(id)
WHERE a.sku = 'TAU-RT856-38-3IN' ON CONFLICT DO NOTHING;

INSERT INTO arma_seguranca (arma_id, mecanismo_seguranca)
SELECT a.id, m.id FROM arma a CROSS JOIN (VALUES (1), (3), (6)) AS m(id)
WHERE a.sku = 'IMB-MD2LX-380' ON CONFLICT DO NOTHING;

INSERT INTO arma_seguranca (arma_id, mecanismo_seguranca)
SELECT a.id, m.id FROM arma a CROSS JOIN (VALUES (1), (3)) AS m(id)
WHERE a.sku IN ('CBC-PUMA-357-20IN', 'CBC-MIL30-12GA-19', 'CBC-7022-WAY-22LR') ON CONFLICT DO NOTHING;

INSERT INTO arma_seguranca (arma_id, mecanismo_seguranca)
SELECT a.id, m.id FROM arma a CROSS JOIN (VALUES (1), (2), (4)) AS m(id)
WHERE a.sku = 'GLK-G19-GEN5-MOS-9MM' ON CONFLICT DO NOTHING;

-- Eligible buyer profiles: USO_PERMITIDO (1..8) vs USO_RESTRITO (4, 5, 7, 8)
INSERT INTO arma_perfil_adquirente (arma_id, categoria_adquirente)
SELECT a.id, p.id FROM arma a CROSS JOIN (VALUES (1), (2), (3), (4), (5), (6), (7), (8)) AS p(id)
WHERE a.classificacao_legal = 1 ON CONFLICT DO NOTHING;

INSERT INTO arma_perfil_adquirente (arma_id, categoria_adquirente)
SELECT a.id, p.id FROM arma a CROSS JOIN (VALUES (4), (5), (7), (8)) AS p(id)
WHERE a.classificacao_legal = 2 ON CONFLICT DO NOTHING;

-- Serialized Vault Units (ExemplarArma matching Arma.quantidade_estoque)
INSERT INTO exemplar_arma (arma_id, numero_serie, codigo_rastreio_sinar, lote_fabricacao, ano_fabricacao, localizacao_cofre_loja, status_exemplar, data_entrada_estoque) VALUES
((SELECT id FROM arma WHERE sku='TAU-G3C-380-TORO'), 'TBR90411A', 'SINAR-BR-2026-00011', 'LT-TAU-26A', 2026, 'COFRE-A-GAV-01', 1, DATE '2026-02-10'),
((SELECT id FROM arma WHERE sku='TAU-G3C-380-TORO'), 'TBR90412A', 'SINAR-BR-2026-00012', 'LT-TAU-26A', 2026, 'COFRE-A-GAV-01', 1, DATE '2026-02-10'),
((SELECT id FROM arma WHERE sku='TAU-G3C-380-TORO'), 'TBR90413A', 'SINAR-BR-2026-00013', 'LT-TAU-26A', 2026, 'COFRE-A-GAV-01', 1, DATE '2026-02-10'),
((SELECT id FROM arma WHERE sku='TAU-RT856-38-3IN'), 'RBR55201B', 'SINAR-BR-2026-00021', 'LT-TAU-26B', 2026, 'COFRE-A-GAV-02', 1, DATE '2026-02-15'),
((SELECT id FROM arma WHERE sku='TAU-RT856-38-3IN'), 'RBR55202B', 'SINAR-BR-2026-00022', 'LT-TAU-26B', 2026, 'COFRE-A-GAV-02', 1, DATE '2026-02-15'),
((SELECT id FROM arma WHERE sku='IMB-MD2LX-380'), 'IMB1911088', 'SINAR-BR-2026-00031', 'LT-IMB-26C', 2026, 'COFRE-A-GAV-03', 1, DATE '2026-03-01'),
((SELECT id FROM arma WHERE sku='IMB-MD2LX-380'), 'IMB1911089', 'SINAR-BR-2026-00032', 'LT-IMB-26C', 2026, 'COFRE-A-GAV-03', 1, DATE '2026-03-01'),
((SELECT id FROM arma WHERE sku='CBC-PUMA-357-20IN'), 'PUM3570191', 'SINAR-BR-2026-00041', 'LT-CBC-26D', 2026, 'COFRE-B-RACK-01', 1, DATE '2026-03-05'),
((SELECT id FROM arma WHERE sku='CBC-PUMA-357-20IN'), 'PUM3570192', 'SINAR-BR-2026-00042', 'LT-CBC-26D', 2026, 'COFRE-B-RACK-01', 1, DATE '2026-03-05'),
((SELECT id FROM arma WHERE sku='CBC-MIL30-12GA-19'), 'MIL1200771', 'SINAR-BR-2026-00051', 'LT-CBC-26E', 2026, 'COFRE-B-RACK-02', 1, DATE '2026-03-10'),
((SELECT id FROM arma WHERE sku='CBC-MIL30-12GA-19'), 'MIL1200772', 'SINAR-BR-2026-00052', 'LT-CBC-26E', 2026, 'COFRE-B-RACK-02', 1, DATE '2026-03-10'),
((SELECT id FROM arma WHERE sku='CBC-7022-WAY-22LR'), 'WAY2200311', 'SINAR-BR-2026-00061', 'LT-CBC-26F', 2026, 'COFRE-B-RACK-03', 1, DATE '2026-03-12'),
((SELECT id FROM arma WHERE sku='CBC-7022-WAY-22LR'), 'WAY2200312', 'SINAR-BR-2026-00062', 'LT-CBC-26F', 2026, 'COFRE-B-RACK-03', 1, DATE '2026-03-12'),
((SELECT id FROM arma WHERE sku='CBC-7022-WAY-22LR'), 'WAY2200313', 'SINAR-BR-2026-00063', 'LT-CBC-26F', 2026, 'COFRE-B-RACK-03', 1, DATE '2026-03-12'),
((SELECT id FROM arma WHERE sku='GLK-G19-GEN5-MOS-9MM'), 'BGAT91001', 'SINAR-IMP-2026-00091', 'LT-GLK-AT5', 2026, 'COFRE-RESTRITO-01', 1, DATE '2026-03-20'),
((SELECT id FROM arma WHERE sku='GLK-G19-GEN5-MOS-9MM'), 'BGAT91002', 'SINAR-IMP-2026-00092', 'LT-GLK-AT5', 2026, 'COFRE-RESTRITO-01', 1, DATE '2026-03-20')
ON CONFLICT (numero_serie) DO NOTHING;

-- Promotional Coupon Seed
INSERT INTO cupom (codigo, descricao, tipo_desconto, valor_desconto, valor_minimo_pedido, limite_usos, quantidade_usada, valido_de, valido_ate, ativo)
VALUES ('TIROLEGAL5', '5% de desconto institucional para aquisição documentada', 1, 5.00, 3000.00, 200, 0, TIMESTAMPTZ '2026-01-01T00:00:00Z', TIMESTAMPTZ '2028-12-31T23:59:59Z', TRUE)
ON CONFLICT (codigo) DO NOTHING;
