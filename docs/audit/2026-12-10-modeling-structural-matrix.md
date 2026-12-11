# Diagram traceability matrix

Snapshot of the working tree on 2026-12-10. Line numbers point to the PlantUML source. Each entry lists the corresponding Java declaration or PostgreSQL catalog evidence, or a discrepancy. Repeated elements are counted once per diagram occurrence.

**OK** matches the checked representation. **DRIFT** has a counterpart with a different contract. **MISSING** lacks the modeled counterpart. **PARTIAL** confirms an association or behavior with a weaker guarantee or a different owner. For a Java member, OK means a matching declaration. For a SQL column, it covers the type, nullability and explicitly drawn key tags. These checks do not establish execution of each member or all deployment profiles.

## banco-de-dados

[PlantUML source](../modelagem/banco-de-dados.puml)

### estado

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [16](../modelagem/banco-de-dados.puml#L16) | `estado` | OK | PostgreSQL catalog · [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java) |
| [17](../modelagem/banco-de-dados.puml#L17) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [19](../modelagem/banco-de-dados.puml#L19) | `* nome : varchar(100)` | OK | `character varying(100)` required |
| [20](../modelagem/banco-de-dados.puml#L20) | `* sigla : char(2) <<UK>>` | DRIFT | `character varying(2)` required, UK |
| [21](../modelagem/banco-de-dados.puml#L21) | `* regiao : integer <<enum>>` | OK | `integer` required |

### municipio

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [24](../modelagem/banco-de-dados.puml#L24) | `municipio` | OK | PostgreSQL catalog · [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java) |
| [25](../modelagem/banco-de-dados.puml#L25) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [27](../modelagem/banco-de-dados.puml#L27) | `* estado_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [28](../modelagem/banco-de-dados.puml#L28) | `* nome : varchar(150)` | OK | `character varying(150)` required |
| [29](../modelagem/banco-de-dados.puml#L29) | `* codigo_ibge : varchar(7) <<UK>>` | OK | `character varying(7)` required, UK |

### pessoa

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [32](../modelagem/banco-de-dados.puml#L32) | `pessoa` | OK | PostgreSQL catalog · [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java) |
| [33](../modelagem/banco-de-dados.puml#L33) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [35](../modelagem/banco-de-dados.puml#L35) | `rg_uf_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [36](../modelagem/banco-de-dados.puml#L36) | `* nome_completo : varchar(150)` | OK | `character varying(150)` required |
| [37](../modelagem/banco-de-dados.puml#L37) | `* cpf : varchar(11) <<UK>>` | OK | `character varying(11)` required, UK |
| [38](../modelagem/banco-de-dados.puml#L38) | `rg_numero : varchar(20)` | OK | `character varying(20)` nullable |
| [39](../modelagem/banco-de-dados.puml#L39) | `rg_orgao_expedidor : varchar(20)` | OK | `character varying(20)` nullable |
| [40](../modelagem/banco-de-dados.puml#L40) | `* data_nascimento : date` | OK | `date` required |
| [41](../modelagem/banco-de-dados.puml#L41) | `* ativo : boolean` | OK | `boolean` required |
| [42](../modelagem/banco-de-dados.puml#L42) | `* versao : bigint` | OK | `bigint` required |

### usuario

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [45](../modelagem/banco-de-dados.puml#L45) | `usuario` | OK | PostgreSQL catalog · [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java) |
| [46](../modelagem/banco-de-dados.puml#L46) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [48](../modelagem/banco-de-dados.puml#L48) | `* pessoa_id : bigint <<FK, UK>>` | OK | `bigint` required, FK, UK |
| [49](../modelagem/banco-de-dados.puml#L49) | `* email_login : varchar(254) <<UK>>` | OK | `character varying(254)` required, UK |
| [50](../modelagem/banco-de-dados.puml#L50) | `identidade_subject : varchar(255) <<UK>>` | OK | `character varying(255)` nullable, UK |
| [51](../modelagem/banco-de-dados.puml#L51) | `senha_hash : varchar(255)` | MISSING | No column after V1–V13. |
| [52](../modelagem/banco-de-dados.puml#L52) | `* email_verificado : boolean` | OK | `boolean` required |
| [53](../modelagem/banco-de-dados.puml#L53) | `* status_conta : integer <<enum>>` | OK | `integer` required |
| [54](../modelagem/banco-de-dados.puml#L54) | `ultimo_login_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [55](../modelagem/banco-de-dados.puml#L55) | `* versao : bigint` | OK | `bigint` required |

### usuario_perfil

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [58](../modelagem/banco-de-dados.puml#L58) | `usuario_perfil` | OK | PostgreSQL catalog |
| [59](../modelagem/banco-de-dados.puml#L59) | `* usuario_id : bigint <<PK, FK>>` | OK | `bigint` required, FK, PK |
| [60](../modelagem/banco-de-dados.puml#L60) | `* perfil_usuario : integer <<PK, enum>>` | OK | `integer` required, PK |

### telefone_pessoa

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [63](../modelagem/banco-de-dados.puml#L63) | `telefone_pessoa` | OK | PostgreSQL catalog · [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java) |
| [64](../modelagem/banco-de-dados.puml#L64) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [66](../modelagem/banco-de-dados.puml#L66) | `* pessoa_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [67](../modelagem/banco-de-dados.puml#L67) | `* ddd : varchar(2)` | OK | `character varying(2)` required |
| [68](../modelagem/banco-de-dados.puml#L68) | `* numero : varchar(9)` | OK | `character varying(9)` required |
| [69](../modelagem/banco-de-dados.puml#L69) | `* tipo_telefone : integer <<enum>>` | OK | `integer` required |
| [70](../modelagem/banco-de-dados.puml#L70) | `* principal : boolean` | OK | `boolean` required |
| [72](../modelagem/banco-de-dados.puml#L72) | `UNIQUE (pessoa_id, ddd, numero)` | OK | `UNIQUE (pessoa_id, ddd, numero)` |

### cliente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [75](../modelagem/banco-de-dados.puml#L75) | `cliente` | OK | PostgreSQL catalog · [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java) |
| [76](../modelagem/banco-de-dados.puml#L76) | `* id : bigint <<PK, FK pessoa.id>>` | OK | `bigint` required, FK, PK, UK |
| [78](../modelagem/banco-de-dados.puml#L78) | `nome_mae : varchar(150)` | OK | `character varying(150)` nullable |
| [79](../modelagem/banco-de-dados.puml#L79) | `ocupacao_licita : varchar(120)` | OK | `character varying(120)` nullable |
| [80](../modelagem/banco-de-dados.puml#L80) | `* categoria_adquirente : integer <<enum>>` | OK | `integer` required |
| [81](../modelagem/banco-de-dados.puml#L81) | `maioridade_confirmada_em : timestamptz` | OK | `timestamp with time zone` nullable |

### administrador

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [84](../modelagem/banco-de-dados.puml#L84) | `administrador` | OK | PostgreSQL catalog · [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java) |
| [85](../modelagem/banco-de-dados.puml#L85) | `* id : bigint <<PK, FK pessoa.id>>` | OK | `bigint` required, FK, PK, UK |
| [87](../modelagem/banco-de-dados.puml#L87) | `unidade_retirada_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [88](../modelagem/banco-de-dados.puml#L88) | `* matricula_interna : varchar(30) <<UK>>` | OK | `character varying(30)` required, UK |
| [89](../modelagem/banco-de-dados.puml#L89) | `* cargo : integer <<enum>>` | OK | `integer` required |
| [90](../modelagem/banco-de-dados.puml#L90) | `credencial_armeiro_pf : varchar(40) <<UK>>` | OK | `character varying(40)` nullable, UK |
| [91](../modelagem/banco-de-dados.puml#L91) | `* data_admissao : date` | OK | `date` required |
| [92](../modelagem/banco-de-dados.puml#L92) | `* alcada_estorno_financeiro : boolean` | OK | `boolean` required |

### credencial_habilitacao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [95](../modelagem/banco-de-dados.puml#L95) | `credencial_habilitacao` | OK | PostgreSQL catalog · [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java) |
| [96](../modelagem/banco-de-dados.puml#L96) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [98](../modelagem/banco-de-dados.puml#L98) | `* cliente_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [99](../modelagem/banco-de-dados.puml#L99) | `* tipo_credencial : integer <<enum>>` | OK | `integer` required |
| [100](../modelagem/banco-de-dados.puml#L100) | `* numero_credencial : varchar(40)` | OK | `character varying(40)` required |
| [101](../modelagem/banco-de-dados.puml#L101) | `* orgao_emissor : integer <<enum>>` | OK | `integer` required |
| [102](../modelagem/banco-de-dados.puml#L102) | `* uf_ou_regiao_militar : varchar(20)` | OK | `character varying(20)` required |
| [103](../modelagem/banco-de-dados.puml#L103) | `* data_emissao : date` | OK | `date` required |
| [104](../modelagem/banco-de-dados.puml#L104) | `data_validade : date` | OK | `date` nullable |
| [105](../modelagem/banco-de-dados.puml#L105) | `* possui_dsa_acervo : boolean` | OK | `boolean` required |
| [106](../modelagem/banco-de-dados.puml#L106) | `* principal : boolean` | OK | `boolean` required |
| [107](../modelagem/banco-de-dados.puml#L107) | `* status_validacao : integer <<enum>>` | OK | `integer` required |
| [108](../modelagem/banco-de-dados.puml#L108) | `* versao : bigint` | OK | `bigint` required |
| [110](../modelagem/banco-de-dados.puml#L110) | `UNIQUE (cliente_id, tipo_credencial, numero_credencial)` | OK | `UNIQUE (cliente_id, tipo_credencial, numero_credencial)` |

### endereco

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [113](../modelagem/banco-de-dados.puml#L113) | `endereco` | OK | PostgreSQL catalog · [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java) |
| [114](../modelagem/banco-de-dados.puml#L114) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [116](../modelagem/banco-de-dados.puml#L116) | `* cliente_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [117](../modelagem/banco-de-dados.puml#L117) | `* municipio_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [118](../modelagem/banco-de-dados.puml#L118) | `* apelido : varchar(60)` | OK | `character varying(60)` required |
| [119](../modelagem/banco-de-dados.puml#L119) | `* destinatario : varchar(150)` | OK | `character varying(150)` required |
| [120](../modelagem/banco-de-dados.puml#L120) | `* cep : varchar(8)` | OK | `character varying(8)` required |
| [121](../modelagem/banco-de-dados.puml#L121) | `* logradouro : varchar(200)` | OK | `character varying(200)` required |
| [122](../modelagem/banco-de-dados.puml#L122) | `* numero : varchar(20)` | OK | `character varying(20)` required |
| [123](../modelagem/banco-de-dados.puml#L123) | `complemento : varchar(100)` | OK | `character varying(100)` nullable |
| [124](../modelagem/banco-de-dados.puml#L124) | `* bairro : varchar(100)` | OK | `character varying(100)` required |
| [125](../modelagem/banco-de-dados.puml#L125) | `* tipo_endereco : integer <<enum>>` | OK | `integer` required |
| [126](../modelagem/banco-de-dados.puml#L126) | `* possui_cofre_homologado : boolean` | OK | `boolean` required |
| [127](../modelagem/banco-de-dados.puml#L127) | `* principal : boolean` | OK | `boolean` required |
| [129](../modelagem/banco-de-dados.puml#L129) | `UNIQUE (cliente_id) WHERE principal = true` | OK | `UNIQUE (cliente_id) WHERE (principal = true)` |

### pais

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [132](../modelagem/banco-de-dados.puml#L132) | `pais` | OK | PostgreSQL catalog · [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java) |
| [133](../modelagem/banco-de-dados.puml#L133) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [135](../modelagem/banco-de-dados.puml#L135) | `* nome : varchar(100) <<UK>>` | OK | `character varying(100)` required, UK |
| [136](../modelagem/banco-de-dados.puml#L136) | `* sigla_iso : char(2) <<UK>>` | DRIFT | `character varying(2)` required, UK |
| [137](../modelagem/banco-de-dados.puml#L137) | `codigo_bacen : varchar(10)` | OK | `character varying(10)` nullable |

### marca

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [140](../modelagem/banco-de-dados.puml#L140) | `marca` | OK | PostgreSQL catalog · [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java) |
| [141](../modelagem/banco-de-dados.puml#L141) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [143](../modelagem/banco-de-dados.puml#L143) | `* pais_origem_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [144](../modelagem/banco-de-dados.puml#L144) | `* nome : varchar(100) <<UK, UK lower(nome)>>` | OK | `character varying(100)` required, UK |
| [145](../modelagem/banco-de-dados.puml#L145) | `* razao_social : varchar(150)` | OK | `character varying(150)` required |
| [146](../modelagem/banco-de-dados.puml#L146) | `cnpj : varchar(14) <<UK>>` | OK | `character varying(14)` nullable, UK |
| [147](../modelagem/banco-de-dados.puml#L147) | `numero_cr_exercito : varchar(30)` | OK | `character varying(30)` nullable |
| [148](../modelagem/banco-de-dados.puml#L148) | `logomarca_url : varchar(2048)` | OK | `character varying(2048)` nullable |
| [149](../modelagem/banco-de-dados.puml#L149) | `descricao : varchar(1000)` | OK | `character varying(1000)` nullable |
| [150](../modelagem/banco-de-dados.puml#L150) | `site_oficial : varchar(500)` | OK | `character varying(500)` nullable |
| [151](../modelagem/banco-de-dados.puml#L151) | `email_suporte : varchar(254)` | OK | `character varying(254)` nullable |
| [152](../modelagem/banco-de-dados.puml#L152) | `telefone_suporte : varchar(20)` | OK | `character varying(20)` nullable |
| [153](../modelagem/banco-de-dados.puml#L153) | `ano_fundacao : integer` | OK | `integer` nullable |
| [154](../modelagem/banco-de-dados.puml#L154) | `* garantia_padrao_meses : integer` | OK | `integer` required |
| [155](../modelagem/banco-de-dados.puml#L155) | `* fabricante_nacional : boolean` | OK | `boolean` required |
| [156](../modelagem/banco-de-dados.puml#L156) | `* ativo : boolean` | OK | `boolean` required |
| [157](../modelagem/banco-de-dados.puml#L157) | `* versao : bigint` | OK | `bigint` required |

### categoria_arma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [160](../modelagem/banco-de-dados.puml#L160) | `categoria_arma` | OK | PostgreSQL catalog · [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java) |
| [161](../modelagem/banco-de-dados.puml#L161) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [163](../modelagem/banco-de-dados.puml#L163) | `* nome : varchar(100) <<UK, UK lower(nome)>>` | OK | `character varying(100)` required, UK |
| [164](../modelagem/banco-de-dados.puml#L164) | `* slug : varchar(120) <<UK>>` | OK | `character varying(120)` required, UK |
| [165](../modelagem/banco-de-dados.puml#L165) | `descricao : varchar(500)` | OK | `character varying(500)` nullable |
| [166](../modelagem/banco-de-dados.puml#L166) | `* porte_arma : integer <<enum>>` | OK | `integer` required |
| [167](../modelagem/banco-de-dados.puml#L167) | `* ordem_exibicao : integer` | OK | `integer` required |
| [168](../modelagem/banco-de-dados.puml#L168) | `* ativo : boolean` | OK | `boolean` required |
| [169](../modelagem/banco-de-dados.puml#L169) | `* versao : bigint` | OK | `bigint` required |

### calibre

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [172](../modelagem/banco-de-dados.puml#L172) | `calibre` | OK | PostgreSQL catalog · [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java) |
| [173](../modelagem/banco-de-dados.puml#L173) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [175](../modelagem/banco-de-dados.puml#L175) | `* codigo_nominal : varchar(40) <<UK, UK lower>>` | OK | `character varying(40)` required, UK |
| [176](../modelagem/banco-de-dados.puml#L176) | `* nome_comercial : varchar(100)` | OK | `character varying(100)` required |
| [177](../modelagem/banco-de-dados.puml#L177) | `equivalencia_metrica : varchar(60)` | OK | `character varying(60)` nullable |
| [178](../modelagem/banco-de-dados.puml#L178) | `* diametro_nominal_mm : numeric(6,2)` | OK | `numeric(6,2)` required |
| [179](../modelagem/banco-de-dados.puml#L179) | `comprimento_estojo_mm : numeric(6,2)` | OK | `numeric(6,2)` nullable |
| [180](../modelagem/banco-de-dados.puml#L180) | `* energia_referencia_joules : integer` | OK | `integer` required |
| [181](../modelagem/banco-de-dados.puml#L181) | `velocidade_referencia_ms : integer` | OK | `integer` nullable |
| [182](../modelagem/banco-de-dados.puml#L182) | `* tipo_ignicao : integer <<enum>>` | OK | `integer` required |
| [183](../modelagem/banco-de-dados.puml#L183) | `* tipo_alma_compativel : integer <<enum>>` | OK | `integer` required |
| [184](../modelagem/banco-de-dados.puml#L184) | `* classificacao_padrao : integer <<enum>>` | OK | `integer` required |
| [185](../modelagem/banco-de-dados.puml#L185) | `descricao : varchar(500)` | OK | `character varying(500)` nullable |
| [186](../modelagem/banco-de-dados.puml#L186) | `* ativo : boolean` | OK | `boolean` required |
| [187](../modelagem/banco-de-dados.puml#L187) | `* versao : bigint` | OK | `bigint` required |

### material_construcao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [190](../modelagem/banco-de-dados.puml#L190) | `material_construcao` | OK | PostgreSQL catalog · [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java) |
| [191](../modelagem/banco-de-dados.puml#L191) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [193](../modelagem/banco-de-dados.puml#L193) | `* nome : varchar(100) <<UK, UK lower(nome)>>` | OK | `character varying(100)` required, UK |
| [194](../modelagem/banco-de-dados.puml#L194) | `* categoria_material : integer <<enum>>` | OK | `integer` required |
| [195](../modelagem/banco-de-dados.puml#L195) | `* resistencia_corrosao_alta : boolean` | OK | `boolean` required |
| [196](../modelagem/banco-de-dados.puml#L196) | `descricao : varchar(400)` | OK | `character varying(400)` nullable |
| [197](../modelagem/banco-de-dados.puml#L197) | `* ativo : boolean` | OK | `boolean` required |
| [198](../modelagem/banco-de-dados.puml#L198) | `* versao : bigint` | OK | `bigint` required |

### acabamento_superficial

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [201](../modelagem/banco-de-dados.puml#L201) | `acabamento_superficial` | OK | PostgreSQL catalog · [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java) |
| [202](../modelagem/banco-de-dados.puml#L202) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [204](../modelagem/banco-de-dados.puml#L204) | `* nome : varchar(100) <<UK, UK lower(nome)>>` | OK | `character varying(100)` required, UK |
| [205](../modelagem/banco-de-dados.puml#L205) | `* cor_predominante : varchar(50)` | OK | `character varying(50)` required |
| [206](../modelagem/banco-de-dados.puml#L206) | `* tipo_tratamento : varchar(80)` | OK | `character varying(80)` required |
| [207](../modelagem/banco-de-dados.puml#L207) | `* resistente_abrasao : boolean` | OK | `boolean` required |
| [208](../modelagem/banco-de-dados.puml#L208) | `* ativo : boolean` | OK | `boolean` required |
| [209](../modelagem/banco-de-dados.puml#L209) | `* versao : bigint` | OK | `bigint` required |

### sistema_mira

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [212](../modelagem/banco-de-dados.puml#L212) | `sistema_mira` | OK | PostgreSQL catalog · [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java) |
| [213](../modelagem/banco-de-dados.puml#L213) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [215](../modelagem/banco-de-dados.puml#L215) | `* modelo : varchar(100) <<UK, UK lower(modelo)>>` | OK | `character varying(100)` required, UK |
| [216](../modelagem/banco-de-dados.puml#L216) | `* fabricante : varchar(100)` | OK | `character varying(100)` required |
| [217](../modelagem/banco-de-dados.puml#L217) | `* tipo_mira : integer <<enum>>` | OK | `integer` required |
| [218](../modelagem/banco-de-dados.puml#L218) | `* compativel_red_dot : boolean` | OK | `boolean` required |
| [219](../modelagem/banco-de-dados.puml#L219) | `padrao_footprint_optico : varchar(80)` | OK | `character varying(80)` nullable |
| [220](../modelagem/banco-de-dados.puml#L220) | `* ativo : boolean` | OK | `boolean` required |
| [221](../modelagem/banco-de-dados.puml#L221) | `* versao : bigint` | OK | `bigint` required |

### acessorio

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [224](../modelagem/banco-de-dados.puml#L224) | `acessorio` | MISSING | No table after V1–V13. |
| [225](../modelagem/banco-de-dados.puml#L225) | `* id : bigint <<PK, identity>>` | MISSING | No column after V1–V13. |
| [227](../modelagem/banco-de-dados.puml#L227) | `* sku : varchar(50) <<UK>>` | MISSING | No column after V1–V13. |
| [228](../modelagem/banco-de-dados.puml#L228) | `* nome : varchar(160)` | MISSING | No column after V1–V13. |
| [229](../modelagem/banco-de-dados.puml#L229) | `* preco : numeric(12,2)` | MISSING | No column after V1–V13. |
| [230](../modelagem/banco-de-dados.puml#L230) | `* quantidade_estoque : integer` | MISSING | No column after V1–V13. |

### arma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [233](../modelagem/banco-de-dados.puml#L233) | `arma` | OK | PostgreSQL catalog · [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [234](../modelagem/banco-de-dados.puml#L234) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [236](../modelagem/banco-de-dados.puml#L236) | `* marca_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [237](../modelagem/banco-de-dados.puml#L237) | `* categoria_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [238](../modelagem/banco-de-dados.puml#L238) | `* calibre_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [239](../modelagem/banco-de-dados.puml#L239) | `* pais_fabricacao_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [240](../modelagem/banco-de-dados.puml#L240) | `* material_armacao_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [241](../modelagem/banco-de-dados.puml#L241) | `* material_cano_ferrolho_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [242](../modelagem/banco-de-dados.puml#L242) | `* acabamento_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [243](../modelagem/banco-de-dados.puml#L243) | `sistema_mira_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [244](../modelagem/banco-de-dados.puml#L244) | `* sku : varchar(50) <<UK>>` | OK | `character varying(50)` required, UK |
| [245](../modelagem/banco-de-dados.puml#L245) | `* nome : varchar(160)` | OK | `character varying(160)` required |
| [246](../modelagem/banco-de-dados.puml#L246) | `* modelo_comercial : varchar(100)` | OK | `character varying(100)` required |
| [247](../modelagem/banco-de-dados.puml#L247) | `* descricao : text` | OK | `text` required |
| [248](../modelagem/banco-de-dados.puml#L248) | `* especie : integer <<enum>>` | OK | `integer` required |
| [249](../modelagem/banco-de-dados.puml#L249) | `* classificacao_legal : integer <<enum>>` | OK | `integer` required |
| [250](../modelagem/banco-de-dados.puml#L250) | `* regime_funcionamento : integer <<enum>>` | OK | `integer` required |
| [251](../modelagem/banco-de-dados.puml#L251) | `* sistema_acao : integer <<enum>>` | OK | `integer` required |
| [252](../modelagem/banco-de-dados.puml#L252) | `* tipo_alimentacao : integer <<enum>>` | OK | `integer` required |
| [253](../modelagem/banco-de-dados.puml#L253) | `* tipo_alma : integer <<enum>>` | OK | `integer` required |
| [254](../modelagem/banco-de-dados.puml#L254) | `quantidade_raias : integer` | OK | `integer` nullable |
| [255](../modelagem/banco-de-dados.puml#L255) | `* sentido_raias : integer <<enum>>` | OK | `integer` required |
| [256](../modelagem/banco-de-dados.puml#L256) | `* capacidade_tiros : integer` | OK | `integer` required |
| [257](../modelagem/banco-de-dados.puml#L257) | `* qtd_carregadores_inclusos : integer` | OK | `integer` required |
| [258](../modelagem/banco-de-dados.puml#L258) | `* comprimento_cano_mm : numeric(6,1)` | OK | `numeric(6,1)` required |
| [259](../modelagem/banco-de-dados.puml#L259) | `* comprimento_cano_pol : varchar(20)` | OK | `character varying(20)` required |
| [260](../modelagem/banco-de-dados.puml#L260) | `* comprimento_total_mm : numeric(6,1)` | OK | `numeric(6,1)` required |
| [261](../modelagem/banco-de-dados.puml#L261) | `altura_mm : numeric(6,1)` | OK | `numeric(6,1)` nullable |
| [262](../modelagem/banco-de-dados.puml#L262) | `largura_mm : numeric(6,1)` | OK | `numeric(6,1)` nullable |
| [263](../modelagem/banco-de-dados.puml#L263) | `* peso_desmuniciada_gramas : numeric(8,2)` | OK | `numeric(8,2)` required |
| [264](../modelagem/banco-de-dados.puml#L264) | `peso_gatilho_gf : integer` | OK | `integer` nullable |
| [265](../modelagem/banco-de-dados.puml#L265) | `* possui_trilho_picatinny : boolean` | OK | `boolean` required |
| [266](../modelagem/banco-de-dados.puml#L266) | `* destreza : integer <<enum>>` | OK | `integer` required |
| [267](../modelagem/banco-de-dados.puml#L267) | `codigo_produto_pce : varchar(40)` | OK | `character varying(40)` nullable |
| [268](../modelagem/banco-de-dados.puml#L268) | `* codigo_ncm : varchar(12)` | OK | `character varying(12)` required |
| [269](../modelagem/banco-de-dados.puml#L269) | `* preco : numeric(12,2)` | OK | `numeric(12,2)` required |
| [270](../modelagem/banco-de-dados.puml#L270) | `* quantidade_estoque : integer` | OK | `integer` required |
| [271](../modelagem/banco-de-dados.puml#L271) | `* garantia_meses : integer` | OK | `integer` required |
| [272](../modelagem/banco-de-dados.puml#L272) | `* destaque : boolean` | OK | `boolean` required |
| [273](../modelagem/banco-de-dados.puml#L273) | `ordem_destaque : integer` | OK | `integer` nullable |
| [274](../modelagem/banco-de-dados.puml#L274) | `* ativo : boolean` | OK | `boolean` required |
| [275](../modelagem/banco-de-dados.puml#L275) | `* versao : bigint` | OK | `bigint` required |

### arma_seguranca

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [278](../modelagem/banco-de-dados.puml#L278) | `arma_seguranca` | OK | PostgreSQL catalog |
| [279](../modelagem/banco-de-dados.puml#L279) | `* arma_id : bigint <<PK, FK>>` | OK | `bigint` required, FK, PK |
| [280](../modelagem/banco-de-dados.puml#L280) | `* mecanismo_seguranca : integer <<PK, enum>>` | OK | `integer` required, PK |

### arma_perfil_adquirente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [283](../modelagem/banco-de-dados.puml#L283) | `arma_perfil_adquirente` | OK | PostgreSQL catalog |
| [284](../modelagem/banco-de-dados.puml#L284) | `* arma_id : bigint <<PK, FK>>` | OK | `bigint` required, FK, PK |
| [285](../modelagem/banco-de-dados.puml#L285) | `* categoria_adquirente : integer <<PK, enum>>` | OK | `integer` required, PK |

### exemplar_arma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [288](../modelagem/banco-de-dados.puml#L288) | `exemplar_arma` | OK | PostgreSQL catalog · [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java) |
| [289](../modelagem/banco-de-dados.puml#L289) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [291](../modelagem/banco-de-dados.puml#L291) | `* arma_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [292](../modelagem/banco-de-dados.puml#L292) | `* numero_serie : varchar(60) <<UK>>` | OK | `character varying(60)` required, UK |
| [293](../modelagem/banco-de-dados.puml#L293) | `codigo_rastreio_sinar : varchar(60) <<UK>>` | OK | `character varying(60)` nullable, UK |
| [294](../modelagem/banco-de-dados.puml#L294) | `* lote_fabricacao : varchar(50)` | OK | `character varying(50)` required |
| [295](../modelagem/banco-de-dados.puml#L295) | `* ano_fabricacao : integer` | OK | `integer` required |
| [296](../modelagem/banco-de-dados.puml#L296) | `nota_fiscal_entrada : varchar(44)` | OK | `character varying(44)` nullable |
| [297](../modelagem/banco-de-dados.puml#L297) | `localizacao_cofre_loja : varchar(60)` | OK | `character varying(60)` nullable |
| [298](../modelagem/banco-de-dados.puml#L298) | `* status_exemplar : integer <<enum>>` | OK | `integer` required |
| [299](../modelagem/banco-de-dados.puml#L299) | `* data_entrada_estoque : date` | OK | `date` required |
| [300](../modelagem/banco-de-dados.puml#L300) | `* versao : bigint` | OK | `bigint` required |

### imagem_arma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [303](../modelagem/banco-de-dados.puml#L303) | `imagem_arma` | OK | PostgreSQL catalog · [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java) |
| [304](../modelagem/banco-de-dados.puml#L304) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [306](../modelagem/banco-de-dados.puml#L306) | `* arma_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [307](../modelagem/banco-de-dados.puml#L307) | `* url : varchar(2048)` | OK | `character varying(2048)` required |
| [308](../modelagem/banco-de-dados.puml#L308) | `* texto_alternativo : varchar(200)` | OK | `character varying(200)` required |
| [309](../modelagem/banco-de-dados.puml#L309) | `* ordem : integer` | OK | `integer` required |
| [310](../modelagem/banco-de-dados.puml#L310) | `* capa : boolean` | OK | `boolean` required |
| [312](../modelagem/banco-de-dados.puml#L312) | `UNIQUE (arma_id, ordem)` | OK | `UNIQUE (arma_id, ordem)` |

### imagem_r2_exclusao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [315](../modelagem/banco-de-dados.puml#L315) | `imagem_r2_exclusao` | OK | PostgreSQL catalog · [ChaveImagemR2.java](../../api/src/main/java/br/unitins/tp2/model/ChaveImagemR2.java) |
| [316](../modelagem/banco-de-dados.puml#L316) | `* chave : varchar(80) <<PK>>` | DRIFT | `character varying(120)` required, PK, UK |
| [317](../modelagem/banco-de-dados.puml#L317) | `* reservado_em : timestamptz` | OK | `timestamp with time zone` required |

### desejo

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [320](../modelagem/banco-de-dados.puml#L320) | `desejo` | OK | PostgreSQL catalog · [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java) |
| [321](../modelagem/banco-de-dados.puml#L321) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [323](../modelagem/banco-de-dados.puml#L323) | `cliente_id : bigint <<FK>>` | DRIFT | `bigint` required, FK |
| [324](../modelagem/banco-de-dados.puml#L324) | `* identidade_subject : varchar(255)` | MISSING | No column after V1–V13. |
| [325](../modelagem/banco-de-dados.puml#L325) | `* arma_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [327](../modelagem/banco-de-dados.puml#L327) | `UNIQUE (identidade_subject, arma_id)` | MISSING | No equivalent constraint or index declaration in the catalog. |

### transportadora_pce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [330](../modelagem/banco-de-dados.puml#L330) | `transportadora_pce` | OK | PostgreSQL catalog · [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java) |
| [331](../modelagem/banco-de-dados.puml#L331) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [333](../modelagem/banco-de-dados.puml#L333) | `* razao_social : varchar(150)` | OK | `character varying(150)` required |
| [334](../modelagem/banco-de-dados.puml#L334) | `* nome_fantasia : varchar(100) <<UK, UK lower>>` | OK | `character varying(100)` required, UK |
| [335](../modelagem/banco-de-dados.puml#L335) | `* cnpj : varchar(14) <<UK>>` | OK | `character varying(14)` required, UK |
| [336](../modelagem/banco-de-dados.puml#L336) | `* numero_cr_exercito : varchar(30) <<UK>>` | OK | `character varying(30)` required, UK |
| [337](../modelagem/banco-de-dados.puml#L337) | `* validade_cr_exercito : date` | OK | `date` required |
| [338](../modelagem/banco-de-dados.puml#L338) | `* regiao_militar_vinculacao : varchar(20)` | OK | `character varying(20)` required |
| [339](../modelagem/banco-de-dados.puml#L339) | `* modal_transporte : integer <<enum>>` | OK | `integer` required |
| [340](../modelagem/banco-de-dados.puml#L340) | `codigo_homologacao_anac : varchar(40)` | OK | `character varying(40)` nullable |
| [341](../modelagem/banco-de-dados.puml#L341) | `* plano_seguranca_aprovado : boolean` | OK | `boolean` required |
| [342](../modelagem/banco-de-dados.puml#L342) | `* rastreamento_satelital_ativo : boolean` | OK | `boolean` required |
| [343](../modelagem/banco-de-dados.puml#L343) | `url_rastreio_padrao : varchar(500)` | OK | `character varying(500)` nullable |
| [344](../modelagem/banco-de-dados.puml#L344) | `* valor_base_frete : numeric(12,2)` | OK | `numeric(12,2)` required |
| [345](../modelagem/banco-de-dados.puml#L345) | `* aliquota_seguro_percentual : numeric(5,2)` | OK | `numeric(5,2)` required |
| [346](../modelagem/banco-de-dados.puml#L346) | `* prazo_medio_dias_uteis : integer` | OK | `integer` required |
| [347](../modelagem/banco-de-dados.puml#L347) | `* ativo : boolean` | OK | `boolean` required |
| [348](../modelagem/banco-de-dados.puml#L348) | `* versao : bigint` | OK | `bigint` required |

### transportadora_pce_uf

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [351](../modelagem/banco-de-dados.puml#L351) | `transportadora_pce_uf` | OK | PostgreSQL catalog |
| [352](../modelagem/banco-de-dados.puml#L352) | `* transportadora_pce_id : bigint <<PK, FK>>` | OK | `bigint` required, FK, PK |
| [353](../modelagem/banco-de-dados.puml#L353) | `* estado_id : bigint <<PK, FK>>` | OK | `bigint` required, FK, PK |

### unidade_retirada

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [356](../modelagem/banco-de-dados.puml#L356) | `unidade_retirada` | OK | PostgreSQL catalog · [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java) |
| [357](../modelagem/banco-de-dados.puml#L357) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [359](../modelagem/banco-de-dados.puml#L359) | `* municipio_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [360](../modelagem/banco-de-dados.puml#L360) | `* codigo_unidade : varchar(30) <<UK>>` | OK | `character varying(30)` required, UK |
| [361](../modelagem/banco-de-dados.puml#L361) | `* nome : varchar(150)` | OK | `character varying(150)` required |
| [362](../modelagem/banco-de-dados.puml#L362) | `* tipo_unidade : integer <<enum>>` | OK | `integer` required |
| [363](../modelagem/banco-de-dados.puml#L363) | `* cnpj : varchar(14)` | OK | `character varying(14)` required |
| [364](../modelagem/banco-de-dados.puml#L364) | `* numero_cr_exercito : varchar(30)` | OK | `character varying(30)` required |
| [365](../modelagem/banco-de-dados.puml#L365) | `sigla_iata_aeroporto : char(3)` | DRIFT | `character varying(3)` nullable |
| [366](../modelagem/banco-de-dados.puml#L366) | `* telefone_contato : varchar(20)` | OK | `character varying(20)` required |
| [367](../modelagem/banco-de-dados.puml#L367) | `* email_contato : varchar(254)` | OK | `character varying(254)` required |
| [368](../modelagem/banco-de-dados.puml#L368) | `* horario_atendimento : varchar(150)` | OK | `character varying(150)` required |
| [369](../modelagem/banco-de-dados.puml#L369) | `* cep : varchar(8)` | OK | `character varying(8)` required |
| [370](../modelagem/banco-de-dados.puml#L370) | `* logradouro : varchar(200)` | OK | `character varying(200)` required |
| [371](../modelagem/banco-de-dados.puml#L371) | `* numero : varchar(20)` | OK | `character varying(20)` required |
| [372](../modelagem/banco-de-dados.puml#L372) | `complemento : varchar(100)` | OK | `character varying(100)` nullable |
| [373](../modelagem/banco-de-dados.puml#L373) | `* bairro : varchar(100)` | OK | `character varying(100)` required |
| [374](../modelagem/banco-de-dados.puml#L374) | `* taxa_operacional_retirada : numeric(12,2)` | OK | `numeric(12,2)` required |
| [375](../modelagem/banco-de-dados.puml#L375) | `* prazo_disponibilizacao_dias : integer` | OK | `integer` required |
| [376](../modelagem/banco-de-dados.puml#L376) | `* ativo : boolean` | OK | `boolean` required |
| [377](../modelagem/banco-de-dados.puml#L377) | `* versao : bigint` | OK | `bigint` required |

### cupom

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [380](../modelagem/banco-de-dados.puml#L380) | `cupom` | OK | PostgreSQL catalog · [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java) |
| [381](../modelagem/banco-de-dados.puml#L381) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [383](../modelagem/banco-de-dados.puml#L383) | `* codigo : varchar(40) <<UK>>` | OK | `character varying(40)` required, UK |
| [384](../modelagem/banco-de-dados.puml#L384) | `descricao : varchar(300)` | OK | `character varying(300)` nullable |
| [385](../modelagem/banco-de-dados.puml#L385) | `* tipo_desconto : integer <<enum>>` | OK | `integer` required |
| [386](../modelagem/banco-de-dados.puml#L386) | `* valor_desconto : numeric(12,2)` | OK | `numeric(12,2)` required |
| [387](../modelagem/banco-de-dados.puml#L387) | `* valor_minimo_pedido : numeric(12,2)` | OK | `numeric(12,2)` required |
| [388](../modelagem/banco-de-dados.puml#L388) | `limite_usos : integer` | OK | `integer` nullable |
| [389](../modelagem/banco-de-dados.puml#L389) | `* quantidade_usada : integer` | OK | `integer` required |
| [390](../modelagem/banco-de-dados.puml#L390) | `* valido_de : timestamptz` | OK | `timestamp with time zone` required |
| [391](../modelagem/banco-de-dados.puml#L391) | `* valido_ate : timestamptz` | OK | `timestamp with time zone` required |
| [392](../modelagem/banco-de-dados.puml#L392) | `* ativo : boolean` | OK | `boolean` required |
| [393](../modelagem/banco-de-dados.puml#L393) | `* versao : bigint` | OK | `bigint` required |

### pedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [396](../modelagem/banco-de-dados.puml#L396) | `pedido` | OK | PostgreSQL catalog · [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [397](../modelagem/banco-de-dados.puml#L397) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [399](../modelagem/banco-de-dados.puml#L399) | `* cliente_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [400](../modelagem/banco-de-dados.puml#L400) | `transportadora_pce_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [401](../modelagem/banco-de-dados.puml#L401) | `unidade_retirada_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [402](../modelagem/banco-de-dados.puml#L402) | `cupom_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [403](../modelagem/banco-de-dados.puml#L403) | `* codigo_pedido : varchar(30) <<UK>>` | OK | `character varying(30)` required, UK |
| [404](../modelagem/banco-de-dados.puml#L404) | `* chave_checkout : uuid <<UK>>` | OK | `uuid` required, UK |
| [405](../modelagem/banco-de-dados.puml#L405) | `* requisicao_hash : varchar(64)` | OK | `character varying(64)` required |
| [406](../modelagem/banco-de-dados.puml#L406) | `* status : integer <<enum>>` | OK | `integer` required |
| [407](../modelagem/banco-de-dados.puml#L407) | `* modalidade_entrega : integer <<enum>>` | OK | `integer` required |
| [408](../modelagem/banco-de-dados.puml#L408) | `* valor_desconto : numeric(12,2)` | OK | `numeric(12,2)` required |
| [409](../modelagem/banco-de-dados.puml#L409) | `codigo_cupom_snapshot : varchar(40)` | OK | `character varying(40)` nullable |
| [410](../modelagem/banco-de-dados.puml#L410) | `* frete : numeric(12,2)` | OK | `numeric(12,2)` required |
| [411](../modelagem/banco-de-dados.puml#L411) | `* valor_seguro_pce : numeric(12,2)` | OK | `numeric(12,2)` required |
| [412](../modelagem/banco-de-dados.puml#L412) | `* prazo_estimado_dias_uteis : integer` | OK | `integer` required |
| [413](../modelagem/banco-de-dados.puml#L413) | `transportadora_snapshot : varchar(150)` | OK | `character varying(150)` nullable |
| [414](../modelagem/banco-de-dados.puml#L414) | `unidade_retirada_snapshot : varchar(150)` | OK | `character varying(150)` nullable |
| [415](../modelagem/banco-de-dados.puml#L415) | `codigo_rastreio : varchar(80)` | OK | `character varying(80)` nullable |
| [416](../modelagem/banco-de-dados.puml#L416) | `* declaracao_termos_aceita : boolean` | OK | `boolean` required |
| [417](../modelagem/banco-de-dados.puml#L417) | `* criado_em : timestamptz` | OK | `timestamp with time zone` required |
| [418](../modelagem/banco-de-dados.puml#L418) | `* expira_pagamento_em : timestamptz` | OK | `timestamp with time zone` required |
| [419](../modelagem/banco-de-dados.puml#L419) | `retirada_agendada_para : timestamptz` | MISSING | No column after V1–V13. |
| [420](../modelagem/banco-de-dados.puml#L420) | `pago_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [421](../modelagem/banco-de-dados.puml#L421) | `liberado_logistica_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [422](../modelagem/banco-de-dados.puml#L422) | `entregue_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [423](../modelagem/banco-de-dados.puml#L423) | `recebedor_nome_titular : varchar(150)` | OK | `character varying(150)` nullable |
| [424](../modelagem/banco-de-dados.puml#L424) | `recebedor_cpf_verificado : varchar(11)` | OK | `character varying(11)` nullable |
| [425](../modelagem/banco-de-dados.puml#L425) | `estornado_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [426](../modelagem/banco-de-dados.puml#L426) | `motivo_cancelamento_estorno : varchar(300)` | OK | `character varying(300)` nullable |
| [427](../modelagem/banco-de-dados.puml#L427) | `* versao : bigint` | OK | `bigint` required |
| [429](../modelagem/banco-de-dados.puml#L429) | `* guarda_destinatario_titular : varchar(150)` | OK | `character varying(150)` required |
| [430](../modelagem/banco-de-dados.puml#L430) | `* guarda_cpf_titular : varchar(11)` | OK | `character varying(11)` required |
| [431](../modelagem/banco-de-dados.puml#L431) | `* guarda_cep : varchar(8)` | OK | `character varying(8)` required |
| [432](../modelagem/banco-de-dados.puml#L432) | `* guarda_logradouro : varchar(200)` | OK | `character varying(200)` required |
| [433](../modelagem/banco-de-dados.puml#L433) | `* guarda_numero : varchar(20)` | OK | `character varying(20)` required |
| [434](../modelagem/banco-de-dados.puml#L434) | `guarda_complemento : varchar(100)` | OK | `character varying(100)` nullable |
| [435](../modelagem/banco-de-dados.puml#L435) | `* guarda_bairro : varchar(100)` | OK | `character varying(100)` required |
| [436](../modelagem/banco-de-dados.puml#L436) | `* guarda_municipio : varchar(150)` | OK | `character varying(150)` required |
| [437](../modelagem/banco-de-dados.puml#L437) | `* guarda_uf : char(2)` | DRIFT | `character varying(2)` required |

### item_pedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [440](../modelagem/banco-de-dados.puml#L440) | `item_pedido` | OK | PostgreSQL catalog · [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java) |
| [441](../modelagem/banco-de-dados.puml#L441) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [443](../modelagem/banco-de-dados.puml#L443) | `* pedido_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [444](../modelagem/banco-de-dados.puml#L444) | `acessorio_id : bigint <<FK>>` | MISSING | No column after V1–V13. |
| [445](../modelagem/banco-de-dados.puml#L445) | `arma_id : bigint <<FK>>` | DRIFT | `bigint` required, FK |
| [446](../modelagem/banco-de-dados.puml#L446) | `* sku_snapshot : varchar(50)` | OK | `character varying(50)` required |
| [447](../modelagem/banco-de-dados.puml#L447) | `* nome_produto_snapshot : varchar(160)` | MISSING | No column after V1–V13. |
| [448](../modelagem/banco-de-dados.puml#L448) | `modelo_snapshot : varchar(100)` | DRIFT | `character varying(100)` required |
| [449](../modelagem/banco-de-dados.puml#L449) | `marca_snapshot : varchar(100)` | DRIFT | `character varying(100)` required |
| [450](../modelagem/banco-de-dados.puml#L450) | `calibre_snapshot : varchar(40)` | DRIFT | `character varying(40)` required |
| [451](../modelagem/banco-de-dados.puml#L451) | `classificacao_legal_snapshot : integer <<enum>>` | DRIFT | `integer` required |
| [452](../modelagem/banco-de-dados.puml#L452) | `acabamento_snapshot : varchar(100)` | DRIFT | `character varying(100)` required |
| [453](../modelagem/banco-de-dados.puml#L453) | `* quantidade : integer` | OK | `integer` required |
| [454](../modelagem/banco-de-dados.puml#L454) | `* preco_unitario : numeric(12,2)` | OK | `numeric(12,2)` required |
| [456](../modelagem/banco-de-dados.puml#L456) | `CHECK (num_nonnulls(arma_id, acessorio_id) = 1)` | MISSING | No equivalent constraint or index declaration in the catalog. |
| [457](../modelagem/banco-de-dados.puml#L457) | `UNIQUE (pedido_id, arma_id)` | OK | `UNIQUE (pedido_id, arma_id)` |
| [458](../modelagem/banco-de-dados.puml#L458) | `UNIQUE (pedido_id, acessorio_id)` | MISSING | No equivalent constraint or index declaration in the catalog. |

### alocacao_exemplar_pedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [461](../modelagem/banco-de-dados.puml#L461) | `alocacao_exemplar_pedido` | OK | PostgreSQL catalog · [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java) |
| [462](../modelagem/banco-de-dados.puml#L462) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [464](../modelagem/banco-de-dados.puml#L464) | `* item_pedido_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [465](../modelagem/banco-de-dados.puml#L465) | `* exemplar_arma_id : bigint <<FK>>` | OK | `bigint` required, FK, UK |
| [466](../modelagem/banco-de-dados.puml#L466) | `conferido_por_admin_id : bigint <<FK>>` | MISSING | No column after V1–V13. |
| [467](../modelagem/banco-de-dados.puml#L467) | `* numero_serie_snapshot : varchar(60)` | OK | `character varying(60)` required |
| [468](../modelagem/banco-de-dados.puml#L468) | `* alocado_em : timestamptz` | OK | `timestamp with time zone` required |
| [469](../modelagem/banco-de-dados.puml#L469) | `liberada_em : timestamptz` | MISSING | No column after V1–V13. |
| [471](../modelagem/banco-de-dados.puml#L471) | `UNIQUE (exemplar_arma_id) WHERE liberada_em IS NULL` | MISSING | No equivalent constraint or index declaration in the catalog. |

### processo_conformidade

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [474](../modelagem/banco-de-dados.puml#L474) | `processo_conformidade` | OK | PostgreSQL catalog · [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) |
| [475](../modelagem/banco-de-dados.puml#L475) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [477](../modelagem/banco-de-dados.puml#L477) | `* pedido_id : bigint <<FK, UK>>` | OK | `bigint` required, FK, UK |
| [478](../modelagem/banco-de-dados.puml#L478) | `analista_admin_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [479](../modelagem/banco-de-dados.puml#L479) | `* protocolo_interno : varchar(30) <<UK>>` | OK | `character varying(30)` required, UK |
| [480](../modelagem/banco-de-dados.puml#L480) | `* orgao_regulador : integer <<enum>>` | OK | `integer` required |
| [481](../modelagem/banco-de-dados.puml#L481) | `* fase_atual : integer <<enum>>` | OK | `integer` required |
| [482](../modelagem/banco-de-dados.puml#L482) | `protocolo_venda_48h : varchar(50)` | OK | `character varying(50)` nullable |
| [483](../modelagem/banco-de-dados.puml#L483) | `venda_comunicada_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [484](../modelagem/banco-de-dados.puml#L484) | `prazo_limite_48h : timestamptz` | OK | `timestamp with time zone` nullable |
| [485](../modelagem/banco-de-dados.puml#L485) | `aprovado_entrega_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [486](../modelagem/banco-de-dados.puml#L486) | `parecer_geral : varchar(1000)` | OK | `character varying(1000)` nullable |
| [487](../modelagem/banco-de-dados.puml#L487) | `* versao : bigint` | OK | `bigint` required |

### documento_conformidade

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [490](../modelagem/banco-de-dados.puml#L490) | `documento_conformidade` | OK | PostgreSQL catalog · [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java) |
| [491](../modelagem/banco-de-dados.puml#L491) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [493](../modelagem/banco-de-dados.puml#L493) | `* processo_conformidade_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [494](../modelagem/banco-de-dados.puml#L494) | `avaliado_por_admin_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [495](../modelagem/banco-de-dados.puml#L495) | `* tipo_documento : integer <<enum>>` | OK | `integer` required |
| [496](../modelagem/banco-de-dados.puml#L496) | `* numero_documento : varchar(60)` | OK | `character varying(60)` required |
| [497](../modelagem/banco-de-dados.puml#L497) | `* orgao_emissor : integer <<enum>>` | OK | `integer` required |
| [498](../modelagem/banco-de-dados.puml#L498) | `uf_emissora : char(2)` | DRIFT | `character varying(2)` nullable |
| [499](../modelagem/banco-de-dados.puml#L499) | `* data_emissao : date` | OK | `date` required |
| [500](../modelagem/banco-de-dados.puml#L500) | `data_validade : date` | OK | `date` nullable |
| [501](../modelagem/banco-de-dados.puml#L501) | `arquivo_url : varchar(2048)` | OK | `character varying(2048)` nullable |
| [502](../modelagem/banco-de-dados.puml#L502) | `nome_arquivo : varchar(255)` | OK | `character varying(255)` nullable |
| [503](../modelagem/banco-de-dados.puml#L503) | `mime_type : varchar(80)` | OK | `character varying(80)` nullable |
| [504](../modelagem/banco-de-dados.puml#L504) | `* status_validacao : integer <<enum>>` | OK | `integer` required |
| [505](../modelagem/banco-de-dados.puml#L505) | `* numero_envio : integer` | MISSING | No column after V1–V13. |
| [506](../modelagem/banco-de-dados.puml#L506) | `substitui_documento_id : bigint <<FK, UK>>` | MISSING | No column after V1–V13. |
| [507](../modelagem/banco-de-dados.puml#L507) | `motivo_rejeicao : varchar(500)` | OK | `character varying(500)` nullable |
| [508](../modelagem/banco-de-dados.puml#L508) | `* submetido_em : timestamptz` | OK | `timestamp with time zone` required |
| [509](../modelagem/banco-de-dados.puml#L509) | `avaliado_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [510](../modelagem/banco-de-dados.puml#L510) | `* versao : bigint` | OK | `bigint` required |
| [512](../modelagem/banco-de-dados.puml#L512) | `UNIQUE (processo_conformidade_id, tipo_documento, numero_envio)` | MISSING | No equivalent constraint or index declaration in the catalog. |

### nota_fiscal_pedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [515](../modelagem/banco-de-dados.puml#L515) | `nota_fiscal_pedido` | OK | PostgreSQL catalog · [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java) |
| [516](../modelagem/banco-de-dados.puml#L516) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [518](../modelagem/banco-de-dados.puml#L518) | `* pedido_id : bigint <<FK, UK>>` | OK | `bigint` required, FK, UK |
| [519](../modelagem/banco-de-dados.puml#L519) | `* emitida_por_admin_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [520](../modelagem/banco-de-dados.puml#L520) | `* numero_nota : varchar(20)` | OK | `character varying(20)` required |
| [521](../modelagem/banco-de-dados.puml#L521) | `* serie_nota : varchar(10)` | OK | `character varying(10)` required |
| [522](../modelagem/banco-de-dados.puml#L522) | `* chave_acesso_nfe : char(44) <<UK>>` | DRIFT | `character varying(44)` required, UK |
| [523](../modelagem/banco-de-dados.puml#L523) | `codigo_autenticidade : varchar(60)` | OK | `character varying(60)` nullable |
| [524](../modelagem/banco-de-dados.puml#L524) | `* cfop : varchar(10)` | OK | `character varying(10)` required |
| [525](../modelagem/banco-de-dados.puml#L525) | `* valor_produtos : numeric(12,2)` | OK | `numeric(12,2)` required |
| [526](../modelagem/banco-de-dados.puml#L526) | `* valor_total_nota : numeric(12,2)` | OK | `numeric(12,2)` required |
| [527](../modelagem/banco-de-dados.puml#L527) | `* emitida_em : timestamptz` | OK | `timestamp with time zone` required |
| [528](../modelagem/banco-de-dados.puml#L528) | `danfe_url : varchar(2048)` | OK | `character varying(2048)` nullable |

### guia_trafego_logistica

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [531](../modelagem/banco-de-dados.puml#L531) | `guia_trafego_logistica` | OK | PostgreSQL catalog · [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java) |
| [532](../modelagem/banco-de-dados.puml#L532) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [534](../modelagem/banco-de-dados.puml#L534) | `* pedido_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [535](../modelagem/banco-de-dados.puml#L535) | `conferida_por_admin_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [536](../modelagem/banco-de-dados.puml#L536) | `* numero_guia : varchar(50) <<UK>>` | OK | `character varying(50)` required, UK |
| [537](../modelagem/banco-de-dados.puml#L537) | `* tipo_guia : integer <<enum>>` | OK | `integer` required |
| [538](../modelagem/banco-de-dados.puml#L538) | `* orgao_emissor : integer <<enum>>` | OK | `integer` required |
| [539](../modelagem/banco-de-dados.puml#L539) | `* codigo_verificacao : varchar(60)` | OK | `character varying(60)` required |
| [540](../modelagem/banco-de-dados.puml#L540) | `* origem_trajeto : varchar(255)` | OK | `character varying(255)` required |
| [541](../modelagem/banco-de-dados.puml#L541) | `* destino_acervo : varchar(255)` | OK | `character varying(255)` required |
| [542](../modelagem/banco-de-dados.puml#L542) | `* numeros_serie_acobertados : varchar(300)` | OK | `character varying(300)` required |
| [543](../modelagem/banco-de-dados.puml#L543) | `* valida_de : date` | OK | `date` required |
| [544](../modelagem/banco-de-dados.puml#L544) | `* valida_ate : date` | OK | `date` required |
| [545](../modelagem/banco-de-dados.puml#L545) | `* arma_desmuniciada_confirmada : boolean` | OK | `boolean` required |
| [546](../modelagem/banco-de-dados.puml#L546) | `arquivo_guia_url : varchar(2048)` | OK | `character varying(2048)` nullable |
| [547](../modelagem/banco-de-dados.puml#L547) | `conferida_em : timestamptz` | OK | `timestamp with time zone` nullable |

### pagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [550](../modelagem/banco-de-dados.puml#L550) | `pagamento` | OK | PostgreSQL catalog · [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java) |
| [551](../modelagem/banco-de-dados.puml#L551) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [553](../modelagem/banco-de-dados.puml#L553) | `* pedido_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [554](../modelagem/banco-de-dados.puml#L554) | `* chave_idempotencia : uuid <<UK>>` | OK | `uuid` required, UK |
| [555](../modelagem/banco-de-dados.puml#L555) | `* provedor : integer <<enum>>` | OK | `integer` required |
| [556](../modelagem/banco-de-dados.puml#L556) | `* forma : integer <<enum>>` | OK | `integer` required |
| [557](../modelagem/banco-de-dados.puml#L557) | `* status : integer <<enum>>` | OK | `integer` required |
| [558](../modelagem/banco-de-dados.puml#L558) | `* valor : numeric(18,2)` | OK | `numeric(18,2)` required |
| [559](../modelagem/banco-de-dados.puml#L559) | `* valor_centavos : bigint` | OK | `bigint` required |
| [560](../modelagem/banco-de-dados.puml#L560) | `* moeda : char(3)` | DRIFT | `character varying(3)` required |
| [561](../modelagem/banco-de-dados.puml#L561) | `stripe_payment_intent_id : varchar(120) <<UK>>` | OK | `character varying(120)` nullable, UK |
| [562](../modelagem/banco-de-dados.puml#L562) | `stripe_checkout_session_id : varchar(120) <<UK>>` | OK | `character varying(120)` nullable, UK |
| [563](../modelagem/banco-de-dados.puml#L563) | `stripe_charge_id : varchar(120)` | OK | `character varying(120)` nullable |
| [564](../modelagem/banco-de-dados.puml#L564) | `stripe_refund_id : varchar(120)` | OK | `character varying(120)` nullable |
| [565](../modelagem/banco-de-dados.puml#L565) | `bandeira_cartao : varchar(30)` | OK | `character varying(30)` nullable |
| [566](../modelagem/banco-de-dados.puml#L566) | `ultimos_quatro_digitos : char(4)` | DRIFT | `character varying(4)` nullable |
| [567](../modelagem/banco-de-dados.puml#L567) | `comprovante_url : varchar(2048)` | OK | `character varying(2048)` nullable |
| [568](../modelagem/banco-de-dados.puml#L568) | `codigo_erro_gateway : varchar(80)` | OK | `character varying(80)` nullable |
| [569](../modelagem/banco-de-dados.puml#L569) | `processado_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [570](../modelagem/banco-de-dados.puml#L570) | `estornado_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [571](../modelagem/banco-de-dados.puml#L571) | `* versao : bigint` | OK | `bigint` required |
| [573](../modelagem/banco-de-dados.puml#L573) | `UNIQUE (pedido_id) WHERE status IN (1, 2, 3)` | OK | `UNIQUE (pedido_id) WHERE (status = ANY (ARRAY[1, 2, 3]))` |

### evento_webhook_pagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [576](../modelagem/banco-de-dados.puml#L576) | `evento_webhook_pagamento` | OK | PostgreSQL catalog · [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java) |
| [577](../modelagem/banco-de-dados.puml#L577) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [579](../modelagem/banco-de-dados.puml#L579) | `pagamento_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [580](../modelagem/banco-de-dados.puml#L580) | `* provedor : integer <<enum>>` | OK | `integer` required |
| [581](../modelagem/banco-de-dados.puml#L581) | `* evento_externo_id : varchar(120)` | OK | `character varying(120)` required |
| [582](../modelagem/banco-de-dados.puml#L582) | `* tipo_evento : varchar(80)` | OK | `character varying(80)` required |
| [583](../modelagem/banco-de-dados.puml#L583) | `* assinatura_valida : boolean` | OK | `boolean` required |
| [584](../modelagem/banco-de-dados.puml#L584) | `* payload_hash : varchar(64)` | OK | `character varying(64)` required |
| [585](../modelagem/banco-de-dados.puml#L585) | `* status_processamento : integer <<enum>>` | OK | `integer` required |
| [586](../modelagem/banco-de-dados.puml#L586) | `* recebido_em : timestamptz` | OK | `timestamp with time zone` required |
| [587](../modelagem/banco-de-dados.puml#L587) | `processado_em : timestamptz` | OK | `timestamp with time zone` nullable |
| [589](../modelagem/banco-de-dados.puml#L589) | `UNIQUE (provedor, evento_externo_id)` | OK | `UNIQUE (provedor, evento_externo_id)` |

### evento_pedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [592](../modelagem/banco-de-dados.puml#L592) | `evento_pedido` | OK | PostgreSQL catalog · [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java) |
| [593](../modelagem/banco-de-dados.puml#L593) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [595](../modelagem/banco-de-dados.puml#L595) | `* pedido_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [596](../modelagem/banco-de-dados.puml#L596) | `responsavel_admin_id : bigint <<FK>>` | OK | `bigint` nullable, FK |
| [597](../modelagem/banco-de-dados.puml#L597) | `status_anterior : integer <<enum>>` | MISSING | No column after V1–V13. |
| [598](../modelagem/banco-de-dados.puml#L598) | `* origem : varchar(30)` | MISSING | No column after V1–V13. |
| [599](../modelagem/banco-de-dados.puml#L599) | `* status : integer <<enum>>` | OK | `integer` required |
| [600](../modelagem/banco-de-dados.puml#L600) | `* ocorrido_em : timestamptz` | OK | `timestamp with time zone` required |
| [601](../modelagem/banco-de-dados.puml#L601) | `* etapa : varchar(80)` | OK | `character varying(80)` required |
| [602](../modelagem/banco-de-dados.puml#L602) | `* descricao : varchar(300)` | OK | `character varying(300)` required |

### avaliacao_arma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [605](../modelagem/banco-de-dados.puml#L605) | `avaliacao_arma` | OK | PostgreSQL catalog · [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java) |
| [606](../modelagem/banco-de-dados.puml#L606) | `* id : bigint <<PK, identity>>` | OK | `bigint` required, PK, UK, identity |
| [608](../modelagem/banco-de-dados.puml#L608) | `* arma_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [609](../modelagem/banco-de-dados.puml#L609) | `* cliente_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [610](../modelagem/banco-de-dados.puml#L610) | `* pedido_id : bigint <<FK>>` | OK | `bigint` required, FK |
| [611](../modelagem/banco-de-dados.puml#L611) | `* nota : integer` | OK | `integer` required |
| [612](../modelagem/banco-de-dados.puml#L612) | `titulo : varchar(120)` | OK | `character varying(120)` nullable |
| [613](../modelagem/banco-de-dados.puml#L613) | `comentario : varchar(2000)` | OK | `character varying(2000)` nullable |
| [614](../modelagem/banco-de-dados.puml#L614) | `* visivel : boolean` | OK | `boolean` required |
| [615](../modelagem/banco-de-dados.puml#L615) | `* versao : bigint` | OK | `bigint` required |
| [617](../modelagem/banco-de-dados.puml#L617) | `UNIQUE (cliente_id, arma_id)` | OK | `UNIQUE (cliente_id, arma_id)` |

### Relationships

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [620](../modelagem/banco-de-dados.puml#L620) | `estado \|\|--\|{ municipio : contem` | PARTIAL | `municipio.estado_id → estado.id` · FK does not enforce a child row for every parent |
| [621](../modelagem/banco-de-dados.puml#L621) | `estado \|o--o{ pessoa : uf_rg` | OK | `pessoa.rg_uf_id → estado.id` |
| [622](../modelagem/banco-de-dados.puml#L622) | `pessoa \|\|--\|\| usuario : conta` | PARTIAL | `usuario.pessoa_id → pessoa.id` · FK does not enforce a child row for every parent |
| [623](../modelagem/banco-de-dados.puml#L623) | `usuario \|\|--\|{ usuario_perfil : perfis` | PARTIAL | `usuario_perfil.usuario_id → usuario.id` · FK does not enforce a child row for every parent |
| [624](../modelagem/banco-de-dados.puml#L624) | `pessoa \|\|--o{ telefone_pessoa : contatos` | OK | `telefone_pessoa.pessoa_id → pessoa.id` |
| [625](../modelagem/banco-de-dados.puml#L625) | `pessoa \|\|--o\| cliente : heranca_joined` | OK | `cliente.id → pessoa.id` |
| [626](../modelagem/banco-de-dados.puml#L626) | `pessoa \|\|--o\| administrador : heranca_joined` | OK | `administrador.id → pessoa.id` |
| [627](../modelagem/banco-de-dados.puml#L627) | `unidade_retirada \|o--o{ administrador : lota` | OK | `administrador.unidade_retirada_id → unidade_retirada.id` |
| [628](../modelagem/banco-de-dados.puml#L628) | `cliente \|\|--o{ credencial_habilitacao : habilita` | OK | `credencial_habilitacao.cliente_id → cliente.id` |
| [629](../modelagem/banco-de-dados.puml#L629) | `cliente \|\|--\|{ endereco : guarda` | PARTIAL | `endereco.cliente_id → cliente.id` · FK does not enforce a child row for every parent |
| [630](../modelagem/banco-de-dados.puml#L630) | `municipio \|\|--o{ endereco : localiza` | OK | `endereco.municipio_id → municipio.id` |
| [631](../modelagem/banco-de-dados.puml#L631) | `cliente \|o--o{ desejo : favorita` | PARTIAL | `desejo.cliente_id → cliente.id` · parent optionality differs |
| [632](../modelagem/banco-de-dados.puml#L632) | `arma \|\|--o{ desejo : desejada` | OK | `desejo.arma_id → arma.id` |
| [634](../modelagem/banco-de-dados.puml#L634) | `pais \|\|--o{ marca : origem` | OK | `marca.pais_origem_id → pais.id` |
| [635](../modelagem/banco-de-dados.puml#L635) | `pais \|\|--o{ arma : fabricada_em` | OK | `arma.pais_fabricacao_id → pais.id` |
| [636](../modelagem/banco-de-dados.puml#L636) | `marca \|\|--o{ arma : fabrica` | OK | `arma.marca_id → marca.id` |
| [637](../modelagem/banco-de-dados.puml#L637) | `categoria_arma \|\|--o{ arma : classifica` | OK | `arma.categoria_id → categoria_arma.id` |
| [638](../modelagem/banco-de-dados.puml#L638) | `calibre \|\|--o{ arma : camara` | OK | `arma.calibre_id → calibre.id` |
| [639](../modelagem/banco-de-dados.puml#L639) | `material_construcao \|\|--o{ arma : armacao` | OK | `arma.material_armacao_id → material_construcao.id` |
| [640](../modelagem/banco-de-dados.puml#L640) | `material_construcao \|\|--o{ arma : cano_ferrolho` | OK | `arma.material_cano_ferrolho_id → material_construcao.id` |
| [641](../modelagem/banco-de-dados.puml#L641) | `acabamento_superficial \|\|--o{ arma : reveste` | OK | `arma.acabamento_id → acabamento_superficial.id` |
| [642](../modelagem/banco-de-dados.puml#L642) | `sistema_mira \|o--o{ arma : equipa` | OK | `arma.sistema_mira_id → sistema_mira.id` |
| [643](../modelagem/banco-de-dados.puml#L643) | `arma \|\|--\|{ arma_seguranca : possui` | PARTIAL | `arma_seguranca.arma_id → arma.id` · FK does not enforce a child row for every parent |
| [644](../modelagem/banco-de-dados.puml#L644) | `arma \|\|--\|{ arma_perfil_adquirente : habilita` | PARTIAL | `arma_perfil_adquirente.arma_id → arma.id` · FK does not enforce a child row for every parent |
| [645](../modelagem/banco-de-dados.puml#L645) | `arma \|\|--o{ exemplar_arma : serializa` | OK | `exemplar_arma.arma_id → arma.id` |
| [646](../modelagem/banco-de-dados.puml#L646) | `arma \|\|--o{ imagem_arma : exibe` | OK | `imagem_arma.arma_id → arma.id` |
| [648](../modelagem/banco-de-dados.puml#L648) | `transportadora_pce \|\|--\|{ transportadora_pce_uf : cobre` | PARTIAL | `transportadora_pce_uf.transportadora_pce_id → transportadora_pce.id` · FK does not enforce a child row for every parent |
| [649](../modelagem/banco-de-dados.puml#L649) | `estado \|\|--o{ transportadora_pce_uf : uf` | OK | `transportadora_pce_uf.estado_id → estado.id` |
| [650](../modelagem/banco-de-dados.puml#L650) | `municipio \|\|--o{ unidade_retirada : sedia` | OK | `unidade_retirada.municipio_id → municipio.id` |
| [652](../modelagem/banco-de-dados.puml#L652) | `cliente \|\|--o{ pedido : realiza` | OK | `pedido.cliente_id → cliente.id` |
| [653](../modelagem/banco-de-dados.puml#L653) | `transportadora_pce \|o--o{ pedido : transporta` | OK | `pedido.transportadora_pce_id → transportadora_pce.id` |
| [654](../modelagem/banco-de-dados.puml#L654) | `unidade_retirada \|o--o{ pedido : disponibiliza` | OK | `pedido.unidade_retirada_id → unidade_retirada.id` |
| [655](../modelagem/banco-de-dados.puml#L655) | `cupom \|o--o{ pedido : desconta` | OK | `pedido.cupom_id → cupom.id` |
| [656](../modelagem/banco-de-dados.puml#L656) | `pedido \|\|--\|{ item_pedido : contem` | PARTIAL | `item_pedido.pedido_id → pedido.id` · FK does not enforce a child row for every parent |
| [657](../modelagem/banco-de-dados.puml#L657) | `arma \|o--o{ item_pedido : serializado` | PARTIAL | `item_pedido.arma_id → arma.id` · parent optionality differs |
| [658](../modelagem/banco-de-dados.puml#L658) | `acessorio \|o--o{ item_pedido : simples` | MISSING | No matching foreign key after V1–V13. |
| [659](../modelagem/banco-de-dados.puml#L659) | `item_pedido \|\|--o{ alocacao_exemplar_pedido : aloca` | OK | `alocacao_exemplar_pedido.item_pedido_id → item_pedido.id` |
| [660](../modelagem/banco-de-dados.puml#L660) | `exemplar_arma \|\|--o{ alocacao_exemplar_pedido : vincula` | PARTIAL | `alocacao_exemplar_pedido.exemplar_arma_id → exemplar_arma.id` · child uniqueness differs |
| [661](../modelagem/banco-de-dados.puml#L661) | `administrador \|o--o{ alocacao_exemplar_pedido : conferido_por` | PARTIAL | `alocacao_exemplar_pedido.alocado_por_admin_id → administrador.id` · parent optionality differs |
| [662](../modelagem/banco-de-dados.puml#L662) | `pedido \|\|--o\| processo_conformidade : audita` | OK | `processo_conformidade.pedido_id → pedido.id` |
| [663](../modelagem/banco-de-dados.puml#L663) | `administrador \|o--o{ processo_conformidade : analisa` | OK | `processo_conformidade.analista_admin_id → administrador.id` |
| [664](../modelagem/banco-de-dados.puml#L664) | `processo_conformidade \|\|--o{ documento_conformidade : anexa` | OK | `documento_conformidade.processo_conformidade_id → processo_conformidade.id` |
| [665](../modelagem/banco-de-dados.puml#L665) | `administrador \|o--o{ documento_conformidade : avalia` | OK | `documento_conformidade.avaliado_por_admin_id → administrador.id` |
| [666](../modelagem/banco-de-dados.puml#L666) | `documento_conformidade \|o--o\| documento_conformidade : substitui` | MISSING | No matching foreign key after V1–V13. |
| [667](../modelagem/banco-de-dados.puml#L667) | `pedido \|\|--o\| nota_fiscal_pedido : fatura` | OK | `nota_fiscal_pedido.pedido_id → pedido.id` |
| [668](../modelagem/banco-de-dados.puml#L668) | `administrador \|\|--o{ nota_fiscal_pedido : emite` | OK | `nota_fiscal_pedido.emitida_por_admin_id → administrador.id` |
| [669](../modelagem/banco-de-dados.puml#L669) | `pedido \|\|--o{ guia_trafego_logistica : acoberta` | OK | `guia_trafego_logistica.pedido_id → pedido.id` |
| [670](../modelagem/banco-de-dados.puml#L670) | `administrador \|o--o{ guia_trafego_logistica : confere` | OK | `guia_trafego_logistica.conferida_por_admin_id → administrador.id` |
| [671](../modelagem/banco-de-dados.puml#L671) | `pedido \|\|--o{ pagamento : cobra` | OK | `pagamento.pedido_id → pedido.id` |
| [672](../modelagem/banco-de-dados.puml#L672) | `pagamento \|o--o{ evento_webhook_pagamento : reconcilia` | OK | `evento_webhook_pagamento.pagamento_id → pagamento.id` |
| [673](../modelagem/banco-de-dados.puml#L673) | `pedido \|\|--\|{ evento_pedido : historico` | PARTIAL | `evento_pedido.pedido_id → pedido.id` · FK does not enforce a child row for every parent |
| [674](../modelagem/banco-de-dados.puml#L674) | `administrador \|o--o{ evento_pedido : registra` | OK | `evento_pedido.responsavel_admin_id → administrador.id` |
| [675](../modelagem/banco-de-dados.puml#L675) | `cliente \|\|--o{ avaliacao_arma : avalia` | OK | `avaliacao_arma.cliente_id → cliente.id` |
| [676](../modelagem/banco-de-dados.puml#L676) | `arma \|\|--o{ avaliacao_arma : recebe` | OK | `avaliacao_arma.arma_id → arma.id` |
| [677](../modelagem/banco-de-dados.puml#L677) | `pedido \|\|--o{ avaliacao_arma : comprova` | OK | `avaliacao_arma.pedido_id → pedido.id` |

### Schema elements outside the drawing

Tables in the migrated schema without a matching block.

`anexo_privado`, `convite_administrador`, `desafio_email`, `sim_checkout_stripe`, `sim_documento`, `sim_evento`, `sim_item`, `sim_pedido`, `sim_produto`, `sim_unidade`

Columns in modeled tables that are omitted by the drawing. Several are shared audit fields covered by the legend.

- `acabamento_superficial` · `data_alteracao`, `data_cadastro`
- `alocacao_exemplar_pedido` · `alocado_por_admin_id`, `data_alteracao`, `data_cadastro`
- `arma` · `data_alteracao`, `data_cadastro`
- `avaliacao_arma` · `data_alteracao`, `data_cadastro`
- `calibre` · `data_alteracao`, `data_cadastro`
- `categoria_arma` · `data_alteracao`, `data_cadastro`
- `credencial_habilitacao` · `data_alteracao`, `data_cadastro`
- `cupom` · `data_alteracao`, `data_cadastro`
- `desejo` · `data_alteracao`, `data_cadastro`
- `documento_conformidade` · `data_alteracao`, `data_cadastro`
- `endereco` · `data_alteracao`, `data_cadastro`
- `estado` · `data_alteracao`, `data_cadastro`
- `evento_pedido` · `data_alteracao`, `data_cadastro`
- `evento_webhook_pagamento` · `data_alteracao`, `data_cadastro`
- `exemplar_arma` · `data_alteracao`, `data_cadastro`
- `guia_trafego_logistica` · `data_alteracao`, `data_cadastro`
- `imagem_arma` · `data_alteracao`, `data_cadastro`
- `item_pedido` · `data_alteracao`, `data_cadastro`, `nome_arma_snapshot`
- `marca` · `data_alteracao`, `data_cadastro`
- `material_construcao` · `data_alteracao`, `data_cadastro`
- `municipio` · `data_alteracao`, `data_cadastro`
- `nota_fiscal_pedido` · `data_alteracao`, `data_cadastro`
- `pagamento` · `data_alteracao`, `data_cadastro`, `stripe_client_secret`
- `pais` · `data_alteracao`, `data_cadastro`
- `pedido` · `data_alteracao`, `data_cadastro`
- `pessoa` · `data_alteracao`, `data_cadastro`
- `processo_conformidade` · `data_alteracao`, `data_cadastro`
- `sistema_mira` · `data_alteracao`, `data_cadastro`
- `telefone_pessoa` · `data_alteracao`, `data_cadastro`
- `transportadora_pce` · `data_alteracao`, `data_cadastro`
- `unidade_retirada` · `data_alteracao`, `data_cadastro`
- `usuario` · `data_alteracao`, `data_cadastro`, `troca_senha_obrigatoria`

## classes-01-usuarios-pessoas

[PlantUML source](../modelagem/classes-01-usuarios-pessoas.puml)

### DefaultEntity

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [18](../modelagem/classes-01-usuarios-pessoas.puml#L18) | `DefaultEntity` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L13) · referenced by [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java), [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) |
| [19](../modelagem/classes-01-usuarios-pessoas.puml#L19) | `- id : Long` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L16) |
| [20](../modelagem/classes-01-usuarios-pessoas.puml#L20) | `- dataCadastro : LocalDateTime` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L19) |
| [21](../modelagem/classes-01-usuarios-pessoas.puml#L21) | `- dataAlteracao : LocalDateTime [0..1]` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L22) |
| [22](../modelagem/classes-01-usuarios-pessoas.puml#L22) | `+ registrarDataCadastro() : void` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L25) · `void registrarDataCadastro()` |
| [23](../modelagem/classes-01-usuarios-pessoas.puml#L23) | `+ registrarDataAlteracao() : void` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L30) · `void registrarDataAlteracao()` |

### Pessoa

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [26](../modelagem/classes-01-usuarios-pessoas.puml#L26) | `Pessoa` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L22) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [ConviteAdministradorService.java](../../api/src/main/java/br/unitins/tp2/service/ConviteAdministradorService.java) |
| [27](../modelagem/classes-01-usuarios-pessoas.puml#L27) | `- nomeCompleto : String` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L28) |
| [28](../modelagem/classes-01-usuarios-pessoas.puml#L28) | `- cpf : String` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L31) |
| [29](../modelagem/classes-01-usuarios-pessoas.puml#L29) | `- rgNumero : String [0..1]` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L34) |
| [30](../modelagem/classes-01-usuarios-pessoas.puml#L30) | `- rgOrgaoExpedidor : String [0..1]` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L37) |
| [31](../modelagem/classes-01-usuarios-pessoas.puml#L31) | `- dataNascimento : LocalDate` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L40) |
| [32](../modelagem/classes-01-usuarios-pessoas.puml#L32) | `- ativo : Boolean` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L43) |
| [33](../modelagem/classes-01-usuarios-pessoas.puml#L33) | `- versao : Long <<Version>>` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L47) |

### Usuario

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [36](../modelagem/classes-01-usuarios-pessoas.puml#L36) | `Usuario` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L20) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [PedidoCatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoCatalogoService.java) |
| [37](../modelagem/classes-01-usuarios-pessoas.puml#L37) | `- emailLogin : String` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L26) |
| [38](../modelagem/classes-01-usuarios-pessoas.puml#L38) | `- identidadeSubject : String [0..1]` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L29) |
| [39](../modelagem/classes-01-usuarios-pessoas.puml#L39) | `- senhaHash : String [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [40](../modelagem/classes-01-usuarios-pessoas.puml#L40) | `- emailVerificado : Boolean` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L32) |
| [41](../modelagem/classes-01-usuarios-pessoas.puml#L41) | `- statusConta : StatusContaUsuario` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L38) |
| [42](../modelagem/classes-01-usuarios-pessoas.puml#L42) | `- ultimoLoginEm : Instant [0..1]` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L41) |
| [43](../modelagem/classes-01-usuarios-pessoas.puml#L43) | `- perfis : Set<PerfilUsuario>` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L51) |
| [44](../modelagem/classes-01-usuarios-pessoas.puml#L44) | `- versao : Long <<Version>>` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L45) |
| [45](../modelagem/classes-01-usuarios-pessoas.puml#L45) | `+ possuiPerfil(perfil : PerfilUsuario) : boolean` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L52) · `boolean possuiPerfil(PerfilUsuario perfil)` |

### TelefonePessoa

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [48](../modelagem/classes-01-usuarios-pessoas.puml#L48) | `TelefonePessoa` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L11) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java) |
| [49](../modelagem/classes-01-usuarios-pessoas.puml#L49) | `- ddd : String` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L17) |
| [50](../modelagem/classes-01-usuarios-pessoas.puml#L50) | `- numero : String` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L20) |
| [51](../modelagem/classes-01-usuarios-pessoas.puml#L51) | `- tipoTelefone : TipoTelefone` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L23) |
| [52](../modelagem/classes-01-usuarios-pessoas.puml#L52) | `- principal : Boolean` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L26) |

### Cliente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [55](../modelagem/classes-01-usuarios-pessoas.puml#L55) | `Cliente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L19) · referenced by [KeycloakIdentityService.java](../../api/src/main/java/br/unitins/tp2/service/KeycloakIdentityService.java), [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java) |
| [56](../modelagem/classes-01-usuarios-pessoas.puml#L56) | `- nomeMae : String [0..1]` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L21) |
| [57](../modelagem/classes-01-usuarios-pessoas.puml#L57) | `- ocupacaoLicita : String [0..1]` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L24) |
| [58](../modelagem/classes-01-usuarios-pessoas.puml#L58) | `- categoriaAdquirente : CategoriaAdquirente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L27) |
| [59](../modelagem/classes-01-usuarios-pessoas.puml#L59) | `- maioridadeConfirmadaEm : Instant [0..1]` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L30) |
| [60](../modelagem/classes-01-usuarios-pessoas.puml#L60) | `+ possuiIdadeMinimaLegal(hoje : LocalDate) : boolean` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L39) · `boolean possuiIdadeMinimaLegal(LocalDate hoje)` |

### Administrador

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [63](../modelagem/classes-01-usuarios-pessoas.puml#L63) | `Administrador` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L14) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [DesafioEmailService.java](../../api/src/main/java/br/unitins/tp2/service/DesafioEmailService.java) |
| [64](../modelagem/classes-01-usuarios-pessoas.puml#L64) | `- matriculaInterna : String` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L20) |
| [65](../modelagem/classes-01-usuarios-pessoas.puml#L65) | `- cargo : CargoAdministrativo` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L23) |
| [66](../modelagem/classes-01-usuarios-pessoas.puml#L66) | `- credencialArmeiroPf : String [0..1]` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L26) |
| [67](../modelagem/classes-01-usuarios-pessoas.puml#L67) | `- dataAdmissao : LocalDate` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L29) |
| [68](../modelagem/classes-01-usuarios-pessoas.puml#L68) | `- alcadaEstornoFinanceiro : Boolean` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L32) |

### CredencialHabilitacao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [71](../modelagem/classes-01-usuarios-pessoas.puml#L71) | `CredencialHabilitacao` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L13) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [72](../modelagem/classes-01-usuarios-pessoas.puml#L72) | `- tipoCredencial : TipoCredencialHabilitacao` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L19) |
| [73](../modelagem/classes-01-usuarios-pessoas.puml#L73) | `- numeroCredencial : String` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L22) |
| [74](../modelagem/classes-01-usuarios-pessoas.puml#L74) | `- orgaoEmissor : OrgaoRegulador` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L25) |
| [75](../modelagem/classes-01-usuarios-pessoas.puml#L75) | `- ufOuRegiaoMilitar : String` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L28) |
| [76](../modelagem/classes-01-usuarios-pessoas.puml#L76) | `- dataEmissao : LocalDate` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L31) |
| [77](../modelagem/classes-01-usuarios-pessoas.puml#L77) | `- dataValidade : LocalDate [0..1]` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L34) |
| [78](../modelagem/classes-01-usuarios-pessoas.puml#L78) | `- possuiDeclaracaoSegurancaAcervo : Boolean` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L37) |
| [79](../modelagem/classes-01-usuarios-pessoas.puml#L79) | `- principal : Boolean` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L40) |
| [80](../modelagem/classes-01-usuarios-pessoas.puml#L80) | `- statusValidacao : StatusValidacaoDocumento` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L43) |
| [81](../modelagem/classes-01-usuarios-pessoas.puml#L81) | `- versao : Long <<Version>>` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L47) |

### Endereco

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [84](../modelagem/classes-01-usuarios-pessoas.puml#L84) | `Endereco` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L11) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [85](../modelagem/classes-01-usuarios-pessoas.puml#L85) | `- apelido : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L21) |
| [86](../modelagem/classes-01-usuarios-pessoas.puml#L86) | `- destinatario : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L24) |
| [87](../modelagem/classes-01-usuarios-pessoas.puml#L87) | `- cep : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L27) |
| [88](../modelagem/classes-01-usuarios-pessoas.puml#L88) | `- logradouro : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L30) |
| [89](../modelagem/classes-01-usuarios-pessoas.puml#L89) | `- numero : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L33) |
| [90](../modelagem/classes-01-usuarios-pessoas.puml#L90) | `- complemento : String [0..1]` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L36) |
| [91](../modelagem/classes-01-usuarios-pessoas.puml#L91) | `- bairro : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L39) |
| [92](../modelagem/classes-01-usuarios-pessoas.puml#L92) | `- tipoEndereco : TipoEnderecoCliente` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L42) |
| [93](../modelagem/classes-01-usuarios-pessoas.puml#L93) | `- possuiCofreHomologado : Boolean` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L45) |
| [94](../modelagem/classes-01-usuarios-pessoas.puml#L94) | `- principal : Boolean` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L48) |

### Municipio

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [97](../modelagem/classes-01-usuarios-pessoas.puml#L97) | `Municipio` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L11) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [ViaCepService.java](../../api/src/main/java/br/unitins/tp2/service/ViaCepService.java) |
| [98](../modelagem/classes-01-usuarios-pessoas.puml#L98) | `- nome : String` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L17) |
| [99](../modelagem/classes-01-usuarios-pessoas.puml#L99) | `- codigoIbge : String` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L20) |

### Estado

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [102](../modelagem/classes-01-usuarios-pessoas.puml#L102) | `Estado` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L9) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [ViaCepService.java](../../api/src/main/java/br/unitins/tp2/service/ViaCepService.java) |
| [103](../modelagem/classes-01-usuarios-pessoas.puml#L103) | `- nome : String` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L11) |
| [104](../modelagem/classes-01-usuarios-pessoas.puml#L104) | `- sigla : String` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L14) |
| [105](../modelagem/classes-01-usuarios-pessoas.puml#L105) | `- regiao : Regiao` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L17) |

### UnidadeRetirada

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [108](../modelagem/classes-01-usuarios-pessoas.puml#L108) | `UnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L13) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [109](../modelagem/classes-01-usuarios-pessoas.puml#L109) | `- codigoUnidade : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L19) |
| [110](../modelagem/classes-01-usuarios-pessoas.puml#L110) | `- nome : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L22) |
| [111](../modelagem/classes-01-usuarios-pessoas.puml#L111) | `- tipoUnidade : TipoUnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L25) |
| [112](../modelagem/classes-01-usuarios-pessoas.puml#L112) | `- numeroCrExercito : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L31) |

### PerfilUsuario

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [115](../modelagem/classes-01-usuarios-pessoas.puml#L115) | `PerfilUsuario` | OK | [PerfilUsuario.java](../../api/src/main/java/br/unitins/tp2/model/PerfilUsuario.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/PerfilUsuarioConverter.java) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [ConviteAdministradorService.java](../../api/src/main/java/br/unitins/tp2/service/ConviteAdministradorService.java) |
| [116](../modelagem/classes-01-usuarios-pessoas.puml#L116) | `ADMINISTRADOR (1, "Administrador")` | OK | [PerfilUsuario.java](../../api/src/main/java/br/unitins/tp2/model/PerfilUsuario.java#L7) |
| [117](../modelagem/classes-01-usuarios-pessoas.puml#L117) | `ARMEIRO_COMPLIANCE (2, "Armeiro / Compliance")` | DRIFT | [PerfilUsuario.java](../../api/src/main/java/br/unitins/tp2/model/PerfilUsuario.java#L8) · `ARMEIRO_COMPLIANCE(2, "Armeiro / Analista de Compliance")` |
| [118](../modelagem/classes-01-usuarios-pessoas.puml#L118) | `CLIENTE (3, "Cliente Comprador")` | OK | [PerfilUsuario.java](../../api/src/main/java/br/unitins/tp2/model/PerfilUsuario.java#L9) |

### StatusContaUsuario

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [121](../modelagem/classes-01-usuarios-pessoas.puml#L121) | `StatusContaUsuario` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusContaUsuarioConverter.java) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [DesafioEmailService.java](../../api/src/main/java/br/unitins/tp2/service/DesafioEmailService.java) |
| [122](../modelagem/classes-01-usuarios-pessoas.puml#L122) | `ATIVA (1, "Ativa")` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L7) |
| [123](../modelagem/classes-01-usuarios-pessoas.puml#L123) | `PENDENTE_VERIFICACAO (2, "Pendente de verificação")` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L8) |
| [124](../modelagem/classes-01-usuarios-pessoas.puml#L124) | `BLOQUEADA (3, "Bloqueada")` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L9) |
| [125](../modelagem/classes-01-usuarios-pessoas.puml#L125) | `INATIVA (4, "Inativa")` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L10) |

### CargoAdministrativo

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [128](../modelagem/classes-01-usuarios-pessoas.puml#L128) | `CargoAdministrativo` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/CargoAdministrativoConverter.java) · referenced by [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java) |
| [129](../modelagem/classes-01-usuarios-pessoas.puml#L129) | `ADMINISTRADOR_GERAL (1, "Administrador Geral")` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L7) |
| [130](../modelagem/classes-01-usuarios-pessoas.puml#L130) | `ARMEIRO_CREDENCIADO_PF (2, "Armeiro Credenciado PF")` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L8) |
| [131](../modelagem/classes-01-usuarios-pessoas.puml#L131) | `ANALISTA_COMPLIANCE_PCE (3, "Analista de Compliance PCE")` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L9) |
| [132](../modelagem/classes-01-usuarios-pessoas.puml#L132) | `OPERADOR_COFRE_LOGISTICA (4, "Operador de Cofre e Logística")` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L10) |

### CategoriaAdquirente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [135](../modelagem/classes-01-usuarios-pessoas.puml#L135) | `CategoriaAdquirente` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/CategoriaAdquirenteConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java) |
| [136](../modelagem/classes-01-usuarios-pessoas.puml#L136) | `CIDADAO_POSSE_SINARM (1, "Cidadão civil - Posse SINARM")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L7) |
| [137](../modelagem/classes-01-usuarios-pessoas.puml#L137) | `CAC_ATIRADOR_NIVEL_1 (2, "Atirador Desportivo - Nível 1")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L8) |
| [138](../modelagem/classes-01-usuarios-pessoas.puml#L138) | `CAC_ATIRADOR_NIVEL_2 (3, "Atirador Desportivo - Nível 2")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L9) |
| [139](../modelagem/classes-01-usuarios-pessoas.puml#L139) | `CAC_ATIRADOR_NIVEL_3 (4, "Atirador Desportivo - Nível 3")` | DRIFT | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L10) · `CAC_ATIRADOR_NIVEL_3(4, "Atirador Desportivo - Nível 3 / Alto Rendimento")` |
| [140](../modelagem/classes-01-usuarios-pessoas.puml#L140) | `CAC_CACADOR (5, "Caçador excepcional")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L11) |
| [141](../modelagem/classes-01-usuarios-pessoas.puml#L141) | `CAC_COLECIONADOR (6, "Colecionador")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L12) |
| [142](../modelagem/classes-01-usuarios-pessoas.puml#L142) | `AGENTE_SEGURANCA_PUBLICA (7, "Agente de Segurança Pública")` | DRIFT | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L13) · `AGENTE_SEGURANCA_PUBLICA(7, "Agente de Segurança Pública / Magistratura")` |
| [143](../modelagem/classes-01-usuarios-pessoas.puml#L143) | `MILITAR_FORCAS_ARMADAS (8, "Militar das Forças Armadas")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L14) |

### TipoCredencialHabilitacao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [146](../modelagem/classes-01-usuarios-pessoas.puml#L146) | `TipoCredencialHabilitacao` | OK | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoCredencialHabilitacaoConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [147](../modelagem/classes-01-usuarios-pessoas.puml#L147) | `CADASTRO_SINARM_PF (1, "Cadastro SINARM - PF")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L7) · `CADASTRO_SINARM_PF(1, "Cadastro SINARM - Polícia Federal")` |
| [148](../modelagem/classes-01-usuarios-pessoas.puml#L148) | `CR_SINARM_CAC (2, "CR Sinarm-CAC")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L8) · `CR_SINARM_CAC(2, "Certificado de Registro - Sinarm-CAC")` |
| [149](../modelagem/classes-01-usuarios-pessoas.puml#L149) | `CR_EXERCITO_SIGMA (3, "CR SIGMA / Exército")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L9) · `CR_EXERCITO_SIGMA(3, "Certificado de Registro - SIGMA / Exército")` |
| [150](../modelagem/classes-01-usuarios-pessoas.puml#L150) | `FUNCIONAL_POLICIAL (4, "Funcional Policial")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L10) · `FUNCIONAL_POLICIAL(4, "Identidade Funcional Policial")` |
| [151](../modelagem/classes-01-usuarios-pessoas.puml#L151) | `IDENTIDADE_MILITAR (5, "Identidade Militar")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L11) · `IDENTIDADE_MILITAR(5, "Identidade Militar das Forças Armadas")` |

### TipoTelefone

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [154](../modelagem/classes-01-usuarios-pessoas.puml#L154) | `TipoTelefone` | OK | [TipoTelefone.java](../../api/src/main/java/br/unitins/tp2/model/TipoTelefone.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoTelefoneConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java) |
| [155](../modelagem/classes-01-usuarios-pessoas.puml#L155) | `CELULAR (1, "Celular")` | OK | [TipoTelefone.java](../../api/src/main/java/br/unitins/tp2/model/TipoTelefone.java#L7) |
| [156](../modelagem/classes-01-usuarios-pessoas.puml#L156) | `RESIDENCIAL (2, "Residencial")` | OK | [TipoTelefone.java](../../api/src/main/java/br/unitins/tp2/model/TipoTelefone.java#L8) |
| [157](../modelagem/classes-01-usuarios-pessoas.puml#L157) | `COMERCIAL (3, "Comercial")` | OK | [TipoTelefone.java](../../api/src/main/java/br/unitins/tp2/model/TipoTelefone.java#L9) |

### TipoEnderecoCliente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [160](../modelagem/classes-01-usuarios-pessoas.puml#L160) | `TipoEnderecoCliente` | OK | [TipoEnderecoCliente.java](../../api/src/main/java/br/unitins/tp2/model/TipoEnderecoCliente.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoEnderecoClienteConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [161](../modelagem/classes-01-usuarios-pessoas.puml#L161) | `RESIDENCIA_E_GUARDA_ACERVO (1, "Residência e guarda do acervo")` | OK | [TipoEnderecoCliente.java](../../api/src/main/java/br/unitins/tp2/model/TipoEnderecoCliente.java#L7) |
| [162](../modelagem/classes-01-usuarios-pessoas.puml#L162) | `SEGUNDO_ENDERECO_ACERVO (2, "Segundo endereço de acervo")` | DRIFT | [TipoEnderecoCliente.java](../../api/src/main/java/br/unitins/tp2/model/TipoEnderecoCliente.java#L8) · `SEGUNDO_ENDERECO_ACERVO(2, "Segundo endereço de acervo autorizado")` |
| [163](../modelagem/classes-01-usuarios-pessoas.puml#L163) | `UNIDADE_INSTITUCIONAL (3, "Unidade institucional")` | OK | [TipoEnderecoCliente.java](../../api/src/main/java/br/unitins/tp2/model/TipoEnderecoCliente.java#L9) |

### Regiao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [166](../modelagem/classes-01-usuarios-pessoas.puml#L166) | `Regiao` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/RegiaoConverter.java) · referenced by [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java) |
| [167](../modelagem/classes-01-usuarios-pessoas.puml#L167) | `CENTRO_OESTE (1, "Centro-Oeste")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L7) |
| [168](../modelagem/classes-01-usuarios-pessoas.puml#L168) | `NORTE (2, "Norte")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L8) |
| [169](../modelagem/classes-01-usuarios-pessoas.puml#L169) | `NORDESTE (3, "Nordeste")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L9) |
| [170](../modelagem/classes-01-usuarios-pessoas.puml#L170) | `SUDESTE (4, "Sudeste")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L10) |
| [171](../modelagem/classes-01-usuarios-pessoas.puml#L171) | `SUL (5, "Sul")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L11) |

### Relationships

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [175](../modelagem/classes-01-usuarios-pessoas.puml#L175) | `DefaultEntity <\|-- Pessoa` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java) |
| [176](../modelagem/classes-01-usuarios-pessoas.puml#L176) | `DefaultEntity <\|-- Usuario` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java) |
| [177](../modelagem/classes-01-usuarios-pessoas.puml#L177) | `DefaultEntity <\|-- TelefonePessoa` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java) |
| [178](../modelagem/classes-01-usuarios-pessoas.puml#L178) | `DefaultEntity <\|-- CredencialHabilitacao` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java) |
| [179](../modelagem/classes-01-usuarios-pessoas.puml#L179) | `DefaultEntity <\|-- Endereco` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java) |
| [180](../modelagem/classes-01-usuarios-pessoas.puml#L180) | `DefaultEntity <\|-- Municipio` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java) |
| [181](../modelagem/classes-01-usuarios-pessoas.puml#L181) | `DefaultEntity <\|-- Estado` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java) |
| [182](../modelagem/classes-01-usuarios-pessoas.puml#L182) | `Pessoa <\|-- Cliente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java) |
| [183](../modelagem/classes-01-usuarios-pessoas.puml#L183) | `Pessoa <\|-- Administrador` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java) |
| [186](../modelagem/classes-01-usuarios-pessoas.puml#L186) | `Pessoa "1" -- "1" Usuario : possuiConta >` | PARTIAL | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L54) `usuario`, [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L23) `pessoa`. The FK guarantees one person per user, while a person row need not have a corresponding user row. |
| [189](../modelagem/classes-01-usuarios-pessoas.puml#L189) | `Pessoa "1" *-- "0..*" TelefonePessoa : possui >` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L51) `telefones`, [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L14) `pessoa` |
| [190](../modelagem/classes-01-usuarios-pessoas.puml#L190) | `Cliente "1" *-- "0..*" CredencialHabilitacao : habilitaSeCom >` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L34) `credenciais`, [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L16) `cliente` |
| [191](../modelagem/classes-01-usuarios-pessoas.puml#L191) | `Cliente "1" *-- "1..*" Endereco : mantemGuardaEm >` | PARTIAL | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L38) `enderecos`, [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L14) `cliente`. JPA does not establish all displayed bounds. |
| [194](../modelagem/classes-01-usuarios-pessoas.puml#L194) | `UnidadeRetirada "0..1" o-- "0..*" Administrador : lotaEquipe >` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L17) `unidadeRetirada` |
| [197](../modelagem/classes-01-usuarios-pessoas.puml#L197) | `Pessoa "0..*" --> "0..1" Estado : rgUf >` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L25) `rgUf` |
| [198](../modelagem/classes-01-usuarios-pessoas.puml#L198) | `Endereco "0..*" --> "1" Municipio : localizaSeEm >` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L18) `municipio` |
| [199](../modelagem/classes-01-usuarios-pessoas.puml#L199) | `Municipio "1..*" --> "1" Estado : pertenceA >` | PARTIAL | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L14) `estado`. JPA does not establish all displayed bounds. |
| [200](../modelagem/classes-01-usuarios-pessoas.puml#L200) | `UnidadeRetirada "0..*" --> "1" Municipio : sediadaEm >` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L16) `municipio` |
| [203](../modelagem/classes-01-usuarios-pessoas.puml#L203) | `Usuario ..> PerfilUsuario : usuario_perfil (1..*)` | PARTIAL | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L51). Collection exists. The stated bounds are not guaranteed by the mapping. |
| [204](../modelagem/classes-01-usuarios-pessoas.puml#L204) | `Usuario ..> StatusContaUsuario : statusConta` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L38) |
| [205](../modelagem/classes-01-usuarios-pessoas.puml#L205) | `Administrador ..> CargoAdministrativo : cargo` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L23) |
| [206](../modelagem/classes-01-usuarios-pessoas.puml#L206) | `Cliente ..> CategoriaAdquirente : categoriaAdquirente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L27) |
| [207](../modelagem/classes-01-usuarios-pessoas.puml#L207) | `CredencialHabilitacao ..> TipoCredencialHabilitacao : tipoCredencial` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L19) |
| [208](../modelagem/classes-01-usuarios-pessoas.puml#L208) | `TelefonePessoa ..> TipoTelefone : tipoTelefone` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L23) |
| [209](../modelagem/classes-01-usuarios-pessoas.puml#L209) | `Endereco ..> TipoEnderecoCliente : tipoEndereco` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L42) |
| [210](../modelagem/classes-01-usuarios-pessoas.puml#L210) | `Estado ..> Regiao : regiao` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L17) |

## classes-02-catalogo-belico

[PlantUML source](../modelagem/classes-02-catalogo-belico.puml)

### DefaultEntity

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [18](../modelagem/classes-02-catalogo-belico.puml#L18) | `DefaultEntity` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L13) · referenced by [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java), [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) |
| [19](../modelagem/classes-02-catalogo-belico.puml#L19) | `- id : Long` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L16) |
| [20](../modelagem/classes-02-catalogo-belico.puml#L20) | `- dataCadastro : LocalDateTime` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L19) |
| [21](../modelagem/classes-02-catalogo-belico.puml#L21) | `- dataAlteracao : LocalDateTime [0..1]` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L22) |

### Pais

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [24](../modelagem/classes-02-catalogo-belico.puml#L24) | `Pais` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java#L9) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java) |
| [25](../modelagem/classes-02-catalogo-belico.puml#L25) | `- nome : String` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java#L11) |
| [26](../modelagem/classes-02-catalogo-belico.puml#L26) | `- siglaIso : String` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java#L14) |
| [27](../modelagem/classes-02-catalogo-belico.puml#L27) | `- codigoBacen : String [0..1]` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java#L17) |

### Marca

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [30](../modelagem/classes-02-catalogo-belico.puml#L30) | `Marca` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L12) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [31](../modelagem/classes-02-catalogo-belico.puml#L31) | `- nome : String` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L18) |
| [32](../modelagem/classes-02-catalogo-belico.puml#L32) | `- razaoSocial : String` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L21) |
| [33](../modelagem/classes-02-catalogo-belico.puml#L33) | `- cnpj : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L24) |
| [34](../modelagem/classes-02-catalogo-belico.puml#L34) | `- numeroCrExercito : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L27) |
| [35](../modelagem/classes-02-catalogo-belico.puml#L35) | `- logomarcaUrl : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L30) |
| [36](../modelagem/classes-02-catalogo-belico.puml#L36) | `- siteOficial : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L36) |
| [37](../modelagem/classes-02-catalogo-belico.puml#L37) | `- emailSuporte : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L39) |
| [38](../modelagem/classes-02-catalogo-belico.puml#L38) | `- anoFundacao : Integer [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L45) |
| [39](../modelagem/classes-02-catalogo-belico.puml#L39) | `- garantiaPadraoMeses : Integer` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L48) |
| [40](../modelagem/classes-02-catalogo-belico.puml#L40) | `- fabricanteNacional : Boolean` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L51) |
| [41](../modelagem/classes-02-catalogo-belico.puml#L41) | `- ativo : Boolean` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L54) |
| [42](../modelagem/classes-02-catalogo-belico.puml#L42) | `- versao : Long <<Version>>` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L58) |

### CategoriaArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [45](../modelagem/classes-02-catalogo-belico.puml#L45) | `CategoriaArma` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L10) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [46](../modelagem/classes-02-catalogo-belico.puml#L46) | `- nome : String` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L12) |
| [47](../modelagem/classes-02-catalogo-belico.puml#L47) | `- slug : String` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L15) |
| [48](../modelagem/classes-02-catalogo-belico.puml#L48) | `- descricao : String [0..1]` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L18) |
| [49](../modelagem/classes-02-catalogo-belico.puml#L49) | `- porteArma : PorteArma` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L21) |
| [50](../modelagem/classes-02-catalogo-belico.puml#L50) | `- ordemExibicao : Integer` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L24) |
| [51](../modelagem/classes-02-catalogo-belico.puml#L51) | `- ativo : Boolean` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L27) |
| [52](../modelagem/classes-02-catalogo-belico.puml#L52) | `- versao : Long <<Version>>` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L31) |

### Calibre

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [55](../modelagem/classes-02-catalogo-belico.puml#L55) | `Calibre` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L11) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [56](../modelagem/classes-02-catalogo-belico.puml#L56) | `- codigoNominal : String` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L13) |
| [57](../modelagem/classes-02-catalogo-belico.puml#L57) | `- nomeComercial : String` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L16) |
| [58](../modelagem/classes-02-catalogo-belico.puml#L58) | `- equivalenciaMetrica : String [0..1]` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L19) |
| [59](../modelagem/classes-02-catalogo-belico.puml#L59) | `- diametroNominalMm : BigDecimal` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L22) |
| [60](../modelagem/classes-02-catalogo-belico.puml#L60) | `- comprimentoEstojoMm : BigDecimal [0..1]` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L25) |
| [61](../modelagem/classes-02-catalogo-belico.puml#L61) | `- energiaReferenciaJoules : Integer` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L28) |
| [62](../modelagem/classes-02-catalogo-belico.puml#L62) | `- velocidadeReferenciaMs : Integer [0..1]` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L31) |
| [63](../modelagem/classes-02-catalogo-belico.puml#L63) | `- tipoIgnicao : TipoIgnicao` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L34) |
| [64](../modelagem/classes-02-catalogo-belico.puml#L64) | `- tipoAlmaCompativel : TipoAlmaCano` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L37) |
| [65](../modelagem/classes-02-catalogo-belico.puml#L65) | `- classificacaoPadrao : ClassificacaoLegalPce` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L40) |
| [66](../modelagem/classes-02-catalogo-belico.puml#L66) | `- ativo : Boolean` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L46) |
| [67](../modelagem/classes-02-catalogo-belico.puml#L67) | `- versao : Long <<Version>>` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L50) |

### MaterialConstrucao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [70](../modelagem/classes-02-catalogo-belico.puml#L70) | `MaterialConstrucao` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L10) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [71](../modelagem/classes-02-catalogo-belico.puml#L71) | `- nome : String` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L12) |
| [72](../modelagem/classes-02-catalogo-belico.puml#L72) | `- categoriaMaterial : CategoriaMaterial` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L15) |
| [73](../modelagem/classes-02-catalogo-belico.puml#L73) | `- resistenciaCorrosaoAlta : Boolean` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L18) |
| [74](../modelagem/classes-02-catalogo-belico.puml#L74) | `- ativo : Boolean` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L24) |
| [75](../modelagem/classes-02-catalogo-belico.puml#L75) | `- versao : Long <<Version>>` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L28) |

### AcabamentoSuperficial

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [78](../modelagem/classes-02-catalogo-belico.puml#L78) | `AcabamentoSuperficial` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L10) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [79](../modelagem/classes-02-catalogo-belico.puml#L79) | `- nome : String` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L12) |
| [80](../modelagem/classes-02-catalogo-belico.puml#L80) | `- corPredominante : String` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L15) |
| [81](../modelagem/classes-02-catalogo-belico.puml#L81) | `- tipoTratamento : String` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L18) |
| [82](../modelagem/classes-02-catalogo-belico.puml#L82) | `- resistenteAbrasao : Boolean` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L21) |
| [83](../modelagem/classes-02-catalogo-belico.puml#L83) | `- ativo : Boolean` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L24) |
| [84](../modelagem/classes-02-catalogo-belico.puml#L84) | `- versao : Long <<Version>>` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L28) |

### SistemaMira

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [87](../modelagem/classes-02-catalogo-belico.puml#L87) | `SistemaMira` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L10) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [88](../modelagem/classes-02-catalogo-belico.puml#L88) | `- modelo : String` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L12) |
| [89](../modelagem/classes-02-catalogo-belico.puml#L89) | `- fabricante : String` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L15) |
| [90](../modelagem/classes-02-catalogo-belico.puml#L90) | `- tipoMira : TipoMira` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L18) |
| [91](../modelagem/classes-02-catalogo-belico.puml#L91) | `- compativelRedDot : Boolean` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L21) |
| [92](../modelagem/classes-02-catalogo-belico.puml#L92) | `- padraoFootprintOptico : String [0..1]` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L24) |
| [93](../modelagem/classes-02-catalogo-belico.puml#L93) | `- ativo : Boolean` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L27) |
| [94](../modelagem/classes-02-catalogo-belico.puml#L94) | `- versao : Long <<Version>>` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L31) |

### Acessorio

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [97](../modelagem/classes-02-catalogo-belico.puml#L97) | `Acessorio` | MISSING | No Java declaration in the model, service or validation layers. |
| [98](../modelagem/classes-02-catalogo-belico.puml#L98) | `- sku : String` | MISSING | No field with this name on the class or its ancestors. |
| [99](../modelagem/classes-02-catalogo-belico.puml#L99) | `- nome : String` | MISSING | No field with this name on the class or its ancestors. |
| [100](../modelagem/classes-02-catalogo-belico.puml#L100) | `- preco : BigDecimal` | MISSING | No field with this name on the class or its ancestors. |
| [101](../modelagem/classes-02-catalogo-belico.puml#L101) | `- quantidadeEstoque : Integer` | MISSING | No field with this name on the class or its ancestors. |

### Arma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [104](../modelagem/classes-02-catalogo-belico.puml#L104) | `Arma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L26) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [105](../modelagem/classes-02-catalogo-belico.puml#L105) | `- sku : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L60) |
| [106](../modelagem/classes-02-catalogo-belico.puml#L106) | `- nome : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L63) |
| [107](../modelagem/classes-02-catalogo-belico.puml#L107) | `- modeloComercial : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L66) |
| [108](../modelagem/classes-02-catalogo-belico.puml#L108) | `- descricao : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L69) |
| [109](../modelagem/classes-02-catalogo-belico.puml#L109) | `- especie : EspecieArma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L72) |
| [110](../modelagem/classes-02-catalogo-belico.puml#L110) | `- classificacaoLegal : ClassificacaoLegalPce` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L75) |
| [111](../modelagem/classes-02-catalogo-belico.puml#L111) | `- regimeFuncionamento : RegimeFuncionamento` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L78) |
| [112](../modelagem/classes-02-catalogo-belico.puml#L112) | `- sistemaAcao : SistemaAcaoGatilho` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L81) |
| [113](../modelagem/classes-02-catalogo-belico.puml#L113) | `- tipoAlimentacao : TipoAlimentacao` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L84) |
| [114](../modelagem/classes-02-catalogo-belico.puml#L114) | `- tipoAlma : TipoAlmaCano` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L87) |
| [115](../modelagem/classes-02-catalogo-belico.puml#L115) | `- quantidadeRaias : Integer [0..1]` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L90) |
| [116](../modelagem/classes-02-catalogo-belico.puml#L116) | `- sentidoRaias : SentidoRaias` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L93) |
| [117](../modelagem/classes-02-catalogo-belico.puml#L117) | `- capacidadeTiros : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L96) |
| [118](../modelagem/classes-02-catalogo-belico.puml#L118) | `- quantidadeCarregadoresInclusos : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L99) |
| [119](../modelagem/classes-02-catalogo-belico.puml#L119) | `- comprimentoCanoMm : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L102) |
| [120](../modelagem/classes-02-catalogo-belico.puml#L120) | `- comprimentoCanoPol : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L105) |
| [121](../modelagem/classes-02-catalogo-belico.puml#L121) | `- comprimentoTotalMm : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L108) |
| [122](../modelagem/classes-02-catalogo-belico.puml#L122) | `- pesoDesmuniciadaGramas : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L117) |
| [123](../modelagem/classes-02-catalogo-belico.puml#L123) | `- possuiTrilhoPicatinny : Boolean` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L123) |
| [124](../modelagem/classes-02-catalogo-belico.puml#L124) | `- destreza : DestrezaEmpunhadura` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L126) |
| [125](../modelagem/classes-02-catalogo-belico.puml#L125) | `- codigoNcm : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L132) |
| [126](../modelagem/classes-02-catalogo-belico.puml#L126) | `- preco : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L135) |
| [127](../modelagem/classes-02-catalogo-belico.puml#L127) | `- quantidadeEstoque : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L138) |
| [128](../modelagem/classes-02-catalogo-belico.puml#L128) | `- garantiaMeses : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L141) |
| [129](../modelagem/classes-02-catalogo-belico.puml#L129) | `- destaque : Boolean` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L144) |
| [130](../modelagem/classes-02-catalogo-belico.puml#L130) | `- ativo : Boolean` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L150) |
| [131](../modelagem/classes-02-catalogo-belico.puml#L131) | `- versao : Long <<Version>>` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L154) |
| [132](../modelagem/classes-02-catalogo-belico.puml#L132) | `- mecanismosSeguranca : Set<MecanismoSeguranca>` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L160) |
| [133](../modelagem/classes-02-catalogo-belico.puml#L133) | `- perfisHabilitados : Set<CategoriaAdquirente>` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L166) |

### ExemplarArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [136](../modelagem/classes-02-catalogo-belico.puml#L136) | `ExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [137](../modelagem/classes-02-catalogo-belico.puml#L137) | `- numeroSerie : String` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L19) |
| [138](../modelagem/classes-02-catalogo-belico.puml#L138) | `- codigoRastreioSinar : String [0..1]` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L22) |
| [139](../modelagem/classes-02-catalogo-belico.puml#L139) | `- loteFabricacao : String` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L25) |
| [140](../modelagem/classes-02-catalogo-belico.puml#L140) | `- anoFabricacao : Integer` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L28) |
| [141](../modelagem/classes-02-catalogo-belico.puml#L141) | `- localizacaoCofreLoja : String [0..1]` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L34) |
| [142](../modelagem/classes-02-catalogo-belico.puml#L142) | `- statusExemplar : StatusExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L37) |
| [143](../modelagem/classes-02-catalogo-belico.puml#L143) | `- dataEntradaEstoque : LocalDate` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L40) |
| [144](../modelagem/classes-02-catalogo-belico.puml#L144) | `- versao : Long <<Version>>` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L44) |

### ImagemArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [147](../modelagem/classes-02-catalogo-belico.puml#L147) | `ImagemArma` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L11) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [148](../modelagem/classes-02-catalogo-belico.puml#L148) | `- url : String` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L17) |
| [149](../modelagem/classes-02-catalogo-belico.puml#L149) | `- textoAlternativo : String` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L20) |
| [150](../modelagem/classes-02-catalogo-belico.puml#L150) | `- ordem : Integer` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L23) |
| [151](../modelagem/classes-02-catalogo-belico.puml#L151) | `- capa : Boolean` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L26) |

### EspecieArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [154](../modelagem/classes-02-catalogo-belico.puml#L154) | `EspecieArma` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/EspecieArmaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [155](../modelagem/classes-02-catalogo-belico.puml#L155) | `PISTOLA (1, "Pistola")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L7) |
| [156](../modelagem/classes-02-catalogo-belico.puml#L156) | `REVOLVER (2, "Revólver")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L8) |
| [157](../modelagem/classes-02-catalogo-belico.puml#L157) | `CARABINA (3, "Carabina")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L9) |
| [158](../modelagem/classes-02-catalogo-belico.puml#L158) | `RIFLE (4, "Rifle")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L10) |
| [159](../modelagem/classes-02-catalogo-belico.puml#L159) | `ESPINGARDA (5, "Espingarda")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L11) |

### PorteArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [162](../modelagem/classes-02-catalogo-belico.puml#L162) | `PorteArma` | OK | [PorteArma.java](../../api/src/main/java/br/unitins/tp2/model/PorteArma.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/PorteArmaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [163](../modelagem/classes-02-catalogo-belico.puml#L163) | `ARMA_CURTA_PORTE (1, "Arma curta de porte")` | OK | [PorteArma.java](../../api/src/main/java/br/unitins/tp2/model/PorteArma.java#L7) |
| [164](../modelagem/classes-02-catalogo-belico.puml#L164) | `ARMA_LONGA_PORTATIL (2, "Arma longa portátil")` | OK | [PorteArma.java](../../api/src/main/java/br/unitins/tp2/model/PorteArma.java#L8) |

### ClassificacaoLegalPce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [167](../modelagem/classes-02-catalogo-belico.puml#L167) | `ClassificacaoLegalPce` | OK | [ClassificacaoLegalPce.java](../../api/src/main/java/br/unitins/tp2/model/ClassificacaoLegalPce.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/ClassificacaoLegalPceConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [168](../modelagem/classes-02-catalogo-belico.puml#L168) | `USO_PERMITIDO (1, "Uso permitido")` | OK | [ClassificacaoLegalPce.java](../../api/src/main/java/br/unitins/tp2/model/ClassificacaoLegalPce.java#L7) |
| [169](../modelagem/classes-02-catalogo-belico.puml#L169) | `USO_RESTRITO (2, "Uso restrito")` | OK | [ClassificacaoLegalPce.java](../../api/src/main/java/br/unitins/tp2/model/ClassificacaoLegalPce.java#L8) |

### RegimeFuncionamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [172](../modelagem/classes-02-catalogo-belico.puml#L172) | `RegimeFuncionamento` | OK | [RegimeFuncionamento.java](../../api/src/main/java/br/unitins/tp2/model/RegimeFuncionamento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/RegimeFuncionamentoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [173](../modelagem/classes-02-catalogo-belico.puml#L173) | `REPETICAO (1, "Repetição")` | OK | [RegimeFuncionamento.java](../../api/src/main/java/br/unitins/tp2/model/RegimeFuncionamento.java#L7) |
| [174](../modelagem/classes-02-catalogo-belico.puml#L174) | `SEMIAUTOMATICA (2, "Semiautomática")` | OK | [RegimeFuncionamento.java](../../api/src/main/java/br/unitins/tp2/model/RegimeFuncionamento.java#L8) |
| [175](../modelagem/classes-02-catalogo-belico.puml#L175) | `TIRO_SIMPLES (3, "Tiro simples")` | DRIFT | [RegimeFuncionamento.java](../../api/src/main/java/br/unitins/tp2/model/RegimeFuncionamento.java#L9) · `TIRO_SIMPLES(3, "Tiro simples / monotiro")` |

### SistemaAcaoGatilho

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [178](../modelagem/classes-02-catalogo-belico.puml#L178) | `SistemaAcaoGatilho` | OK | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/SistemaAcaoGatilhoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [179](../modelagem/classes-02-catalogo-belico.puml#L179) | `ACAO_SIMPLES (1, "SA")` | DRIFT | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L7) · `ACAO_SIMPLES(1, "Ação simples - SA")` |
| [180](../modelagem/classes-02-catalogo-belico.puml#L180) | `ACAO_DUPLA (2, "DAO")` | DRIFT | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L8) · `ACAO_DUPLA(2, "Ação dupla - DAO")` |
| [181](../modelagem/classes-02-catalogo-belico.puml#L181) | `ACAO_SIMPLES_DUPLA (3, "SA/DA")` | DRIFT | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L9) · `ACAO_SIMPLES_DUPLA(3, "Ação simples e dupla - SA/DA")` |
| [182](../modelagem/classes-02-catalogo-belico.puml#L182) | `STRIKER_FIRED (4, "Striker Fired")` | DRIFT | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L10) · `STRIKER_FIRED(4, "Striker Fired - percussor lançado")` |

### TipoAlimentacao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [185](../modelagem/classes-02-catalogo-belico.puml#L185) | `TipoAlimentacao` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoAlimentacaoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [186](../modelagem/classes-02-catalogo-belico.puml#L186) | `CARREGADOR_DESTACAVEL (1, "Carregador destacável")` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L7) |
| [187](../modelagem/classes-02-catalogo-belico.puml#L187) | `TAMBOR_ROTATIVO (2, "Tambor rotativo")` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L8) |
| [188](../modelagem/classes-02-catalogo-belico.puml#L188) | `TUBO_MAGAZINE (3, "Tubo armazenador")` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L9) |
| [189](../modelagem/classes-02-catalogo-belico.puml#L189) | `CAMARA_DIRETA (4, "Câmara direta")` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L10) |

### TipoAlmaCano

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [192](../modelagem/classes-02-catalogo-belico.puml#L192) | `TipoAlmaCano` | OK | [TipoAlmaCano.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlmaCano.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoAlmaCanoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [193](../modelagem/classes-02-catalogo-belico.puml#L193) | `RAIADA (1, "Alma raiada")` | OK | [TipoAlmaCano.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlmaCano.java#L7) |
| [194](../modelagem/classes-02-catalogo-belico.puml#L194) | `LISA (2, "Alma lisa")` | OK | [TipoAlmaCano.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlmaCano.java#L8) |

### SentidoRaias

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [197](../modelagem/classes-02-catalogo-belico.puml#L197) | `SentidoRaias` | OK | [SentidoRaias.java](../../api/src/main/java/br/unitins/tp2/model/SentidoRaias.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/SentidoRaiasConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [198](../modelagem/classes-02-catalogo-belico.puml#L198) | `DIREITA_DESTROGIRA (1, "Destrógira")` | DRIFT | [SentidoRaias.java](../../api/src/main/java/br/unitins/tp2/model/SentidoRaias.java#L7) · `DIREITA_DESTROGIRA(1, "Direita - destrógira")` |
| [199](../modelagem/classes-02-catalogo-belico.puml#L199) | `ESQUERDA_SINISTROGIRA (2, "Sinistrógira")` | DRIFT | [SentidoRaias.java](../../api/src/main/java/br/unitins/tp2/model/SentidoRaias.java#L8) · `ESQUERDA_SINISTROGIRA(2, "Esquerda - sinistrógira")` |
| [200](../modelagem/classes-02-catalogo-belico.puml#L200) | `NAO_APLICAVEL (3, "Não aplicável")` | OK | [SentidoRaias.java](../../api/src/main/java/br/unitins/tp2/model/SentidoRaias.java#L9) |

### TipoIgnicao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [203](../modelagem/classes-02-catalogo-belico.puml#L203) | `TipoIgnicao` | OK | [TipoIgnicao.java](../../api/src/main/java/br/unitins/tp2/model/TipoIgnicao.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoIgnicaoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [204](../modelagem/classes-02-catalogo-belico.puml#L204) | `FOGO_CENTRAL (1, "Fogo central")` | OK | [TipoIgnicao.java](../../api/src/main/java/br/unitins/tp2/model/TipoIgnicao.java#L7) |
| [205](../modelagem/classes-02-catalogo-belico.puml#L205) | `FOGO_CIRCULAR (2, "Fogo circular")` | DRIFT | [TipoIgnicao.java](../../api/src/main/java/br/unitins/tp2/model/TipoIgnicao.java#L8) · `FOGO_CIRCULAR(2, "Fogo circular - Rimfire")` |

### CategoriaMaterial

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [208](../modelagem/classes-02-catalogo-belico.puml#L208) | `CategoriaMaterial` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/CategoriaMaterialConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [209](../modelagem/classes-02-catalogo-belico.puml#L209) | `ACO_CARBONO (1, "Aço carbono")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L7) |
| [210](../modelagem/classes-02-catalogo-belico.puml#L210) | `ACO_INOXIDAVEL (2, "Aço inoxidável")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L8) |
| [211](../modelagem/classes-02-catalogo-belico.puml#L211) | `POLIMERO (3, "Polímero")` | DRIFT | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L9) · `POLIMERO(3, "Polímero de engenharia")` |
| [212](../modelagem/classes-02-catalogo-belico.puml#L212) | `LIGA_ALUMINIO (4, "Liga de alumínio")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L10) |
| [213](../modelagem/classes-02-catalogo-belico.puml#L213) | `MADEIRA_NOBRE (5, "Madeira de lei")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L11) |
| [214](../modelagem/classes-02-catalogo-belico.puml#L214) | `TITANIO (6, "Titânio")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L12) |

### TipoMira

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [217](../modelagem/classes-02-catalogo-belico.puml#L217) | `TipoMira` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoMiraConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [218](../modelagem/classes-02-catalogo-belico.puml#L218) | `FIXA_TRES_PONTOS (1, "Fixa 3 pontos")` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L7) |
| [219](../modelagem/classes-02-catalogo-belico.puml#L219) | `FIBRA_OPTICA (2, "Fibra óptica")` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L8) |
| [220](../modelagem/classes-02-catalogo-belico.puml#L220) | `TRITIO_NOTURNA (3, "Trítio noturna")` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L9) |
| [221](../modelagem/classes-02-catalogo-belico.puml#L221) | `MICROMETRICA_AJUSTAVEL (4, "Micrométrica")` | DRIFT | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L10) · `MICROMETRICA_AJUSTAVEL(4, "Micrométrica ajustável")` |
| [222](../modelagem/classes-02-catalogo-belico.puml#L222) | `MASSA_PEROLA (5, "Massa em pérola")` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L11) |
| [223](../modelagem/classes-02-catalogo-belico.puml#L223) | `OPTICS_READY (6, "Optics Ready")` | DRIFT | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L12) · `OPTICS_READY(6, "Optics Ready para Red Dot")` |

### DestrezaEmpunhadura

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [226](../modelagem/classes-02-catalogo-belico.puml#L226) | `DestrezaEmpunhadura` | OK | [DestrezaEmpunhadura.java](../../api/src/main/java/br/unitins/tp2/model/DestrezaEmpunhadura.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/DestrezaEmpunhaduraConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [227](../modelagem/classes-02-catalogo-belico.puml#L227) | `DESTRO (1, "Destro")` | OK | [DestrezaEmpunhadura.java](../../api/src/main/java/br/unitins/tp2/model/DestrezaEmpunhadura.java#L7) |
| [228](../modelagem/classes-02-catalogo-belico.puml#L228) | `CANHOTO (2, "Canhoto")` | OK | [DestrezaEmpunhadura.java](../../api/src/main/java/br/unitins/tp2/model/DestrezaEmpunhadura.java#L8) |
| [229](../modelagem/classes-02-catalogo-belico.puml#L229) | `AMBIDESTRO (3, "Ambidestro")` | OK | [DestrezaEmpunhadura.java](../../api/src/main/java/br/unitins/tp2/model/DestrezaEmpunhadura.java#L9) |

### MecanismoSeguranca

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [232](../modelagem/classes-02-catalogo-belico.puml#L232) | `MecanismoSeguranca` | OK | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/MecanismoSegurancaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [233](../modelagem/classes-02-catalogo-belico.puml#L233) | `TRAVA_PERCUSSOR (1, "Trava do percussor")` | DRIFT | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L7) · `TRAVA_PERCUSSOR(1, "Trava automática do percussor")` |
| [234](../modelagem/classes-02-catalogo-belico.puml#L234) | `TRAVA_GATILHO (2, "Trava de gatilho")` | OK | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L8) |
| [235](../modelagem/classes-02-catalogo-belico.puml#L235) | `TRAVA_MANUAL_EXTERNA (3, "Trava manual")` | DRIFT | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L9) · `TRAVA_MANUAL_EXTERNA(3, "Trava manual externa")` |
| [236](../modelagem/classes-02-catalogo-belico.puml#L236) | `INDICADOR_CAMARA_CARREGADA (4, "Indicador de câmara")` | DRIFT | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L10) · `INDICADOR_CAMARA_CARREGADA(4, "Indicador de munição na câmara")` |
| [237](../modelagem/classes-02-catalogo-belico.puml#L237) | `DECOCKER (5, "Decocker")` | DRIFT | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L11) · `DECOCKER(5, "Desarmador do cão - Decocker")` |
| [238](../modelagem/classes-02-catalogo-belico.puml#L238) | `TRAVA_EMPUNHADURA (6, "Trava de empunhadura")` | OK | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L12) |

### StatusExemplarArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [241](../modelagem/classes-02-catalogo-belico.puml#L241) | `StatusExemplarArma` | OK | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusExemplarArmaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [242](../modelagem/classes-02-catalogo-belico.puml#L242) | `DISPONIVEL (1, "Disponível no cofre")` | OK | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L7) |
| [243](../modelagem/classes-02-catalogo-belico.puml#L243) | `RESERVADO_APOS_PAGAMENTO (2, "Reservado após confirmação")` | DRIFT | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L8) · `RESERVADO_CHECKOUT(2, "Reservado em pedido")` |
| [244](../modelagem/classes-02-catalogo-belico.puml#L244) | `ALOCADO_NF_EMITIDA (3, "NF emitida")` | DRIFT | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L9) · `ALOCADO_NF_EMITIDA(3, "Alocado com NF emitida")` |
| [245](../modelagem/classes-02-catalogo-belico.puml#L245) | `ENTREGUE_TITULAR (4, "Entregue ao titular")` | OK | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L10) |
| [246](../modelagem/classes-02-catalogo-belico.puml#L246) | `BLOQUEADO_AUDITORIA (5, "Bloqueado")` | DRIFT | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L11) · `BLOQUEADO_AUDITORIA(5, "Bloqueado para inspeção")` |

Java also defines `RESERVADO_CHECKOUT`.

### Relationships

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [250](../modelagem/classes-02-catalogo-belico.puml#L250) | `DefaultEntity <\|-- Pais` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java) |
| [251](../modelagem/classes-02-catalogo-belico.puml#L251) | `DefaultEntity <\|-- Marca` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java) |
| [252](../modelagem/classes-02-catalogo-belico.puml#L252) | `DefaultEntity <\|-- CategoriaArma` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java) |
| [253](../modelagem/classes-02-catalogo-belico.puml#L253) | `DefaultEntity <\|-- Calibre` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java) |
| [254](../modelagem/classes-02-catalogo-belico.puml#L254) | `DefaultEntity <\|-- MaterialConstrucao` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java) |
| [255](../modelagem/classes-02-catalogo-belico.puml#L255) | `DefaultEntity <\|-- AcabamentoSuperficial` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java) |
| [256](../modelagem/classes-02-catalogo-belico.puml#L256) | `DefaultEntity <\|-- SistemaMira` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java) |
| [257](../modelagem/classes-02-catalogo-belico.puml#L257) | `DefaultEntity <\|-- Acessorio` | MISSING | `Acessorio` |
| [258](../modelagem/classes-02-catalogo-belico.puml#L258) | `DefaultEntity <\|-- Arma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [259](../modelagem/classes-02-catalogo-belico.puml#L259) | `DefaultEntity <\|-- ExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java) |
| [260](../modelagem/classes-02-catalogo-belico.puml#L260) | `DefaultEntity <\|-- ImagemArma` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java) |
| [263](../modelagem/classes-02-catalogo-belico.puml#L263) | `Pais "1" <-- "0..*" Marca : paisOrigem` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L15) `paisOrigem` |
| [264](../modelagem/classes-02-catalogo-belico.puml#L264) | `Pais "1" <-- "0..*" Arma : paisFabricacao` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L41) `paisFabricacao` |
| [265](../modelagem/classes-02-catalogo-belico.puml#L265) | `Marca "1" <-- "0..*" Arma : fabricante` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L29) `marca` |
| [266](../modelagem/classes-02-catalogo-belico.puml#L266) | `Calibre "1" <-- "0..*" Arma : calibre` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L37) `calibre` |
| [267](../modelagem/classes-02-catalogo-belico.puml#L267) | `MaterialConstrucao "1" <-- "0..*" Arma : materialArmacao` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L45) `materialArmacao` |
| [268](../modelagem/classes-02-catalogo-belico.puml#L268) | `MaterialConstrucao "1" <-- "0..*" Arma : materialCanoFerrolho` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L49) `materialCanoFerrolho` |
| [269](../modelagem/classes-02-catalogo-belico.puml#L269) | `AcabamentoSuperficial "1" <-- "0..*" Arma : acabamento` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L53) `acabamento` |
| [270](../modelagem/classes-02-catalogo-belico.puml#L270) | `SistemaMira "0..1" <-- "0..*" Arma : sistemaMira` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L57) `sistemaMira` |
| [273](../modelagem/classes-02-catalogo-belico.puml#L273) | `CategoriaArma "1" o-- "0..*" Arma : classifica >` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L33) `categoria` |
| [274](../modelagem/classes-02-catalogo-belico.puml#L274) | `Arma "1" o-- "0..*" ExemplarArma : agrupaNoCofre >` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L16) `arma` |
| [277](../modelagem/classes-02-catalogo-belico.puml#L277) | `Arma "1" *-- "0..*" ImagemArma : galeria >` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L170) `imagens`, [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L14) `arma` |
| [280](../modelagem/classes-02-catalogo-belico.puml#L280) | `CategoriaArma ..> PorteArma` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L21) |
| [281](../modelagem/classes-02-catalogo-belico.puml#L281) | `Calibre ..> TipoIgnicao` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L34) |
| [282](../modelagem/classes-02-catalogo-belico.puml#L282) | `Calibre ..> TipoAlmaCano` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L37) |
| [283](../modelagem/classes-02-catalogo-belico.puml#L283) | `Calibre ..> ClassificacaoLegalPce` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L40) |
| [284](../modelagem/classes-02-catalogo-belico.puml#L284) | `MaterialConstrucao ..> CategoriaMaterial` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L15) |
| [285](../modelagem/classes-02-catalogo-belico.puml#L285) | `SistemaMira ..> TipoMira` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L18) |
| [286](../modelagem/classes-02-catalogo-belico.puml#L286) | `Arma ..> EspecieArma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L72) |
| [287](../modelagem/classes-02-catalogo-belico.puml#L287) | `Arma ..> ClassificacaoLegalPce` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L75) |
| [288](../modelagem/classes-02-catalogo-belico.puml#L288) | `Arma ..> RegimeFuncionamento` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L78) |
| [289](../modelagem/classes-02-catalogo-belico.puml#L289) | `Arma ..> SistemaAcaoGatilho` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L81) |
| [290](../modelagem/classes-02-catalogo-belico.puml#L290) | `Arma ..> TipoAlimentacao` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L84) |
| [291](../modelagem/classes-02-catalogo-belico.puml#L291) | `Arma ..> TipoAlmaCano` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L87) |
| [292](../modelagem/classes-02-catalogo-belico.puml#L292) | `Arma ..> SentidoRaias` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L93) |
| [293](../modelagem/classes-02-catalogo-belico.puml#L293) | `Arma ..> DestrezaEmpunhadura` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L126) |
| [294](../modelagem/classes-02-catalogo-belico.puml#L294) | `Arma ..> MecanismoSeguranca : arma_seguranca (1..6)` | PARTIAL | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L160). Collection exists. The stated bounds are not guaranteed by the mapping. |
| [295](../modelagem/classes-02-catalogo-belico.puml#L295) | `ExemplarArma ..> StatusExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L37) |

## classes-03-logistica-compliance

[PlantUML source](../modelagem/classes-03-logistica-compliance.puml)

### DefaultEntity

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [22](../modelagem/classes-03-logistica-compliance.puml#L22) | `DefaultEntity` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L13) · referenced by [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java), [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) |
| [23](../modelagem/classes-03-logistica-compliance.puml#L23) | `- id : Long` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L16) |
| [24](../modelagem/classes-03-logistica-compliance.puml#L24) | `- dataCadastro : LocalDateTime` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L19) |
| [25](../modelagem/classes-03-logistica-compliance.puml#L25) | `- dataAlteracao : LocalDateTime [0..1]` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L22) |

### Administrador

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [28](../modelagem/classes-03-logistica-compliance.puml#L28) | `Administrador` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L14) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [DesafioEmailService.java](../../api/src/main/java/br/unitins/tp2/service/DesafioEmailService.java) |
| [29](../modelagem/classes-03-logistica-compliance.puml#L29) | `- matriculaInterna : String` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L20) |
| [30](../modelagem/classes-03-logistica-compliance.puml#L30) | `- cargo : CargoAdministrativo` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L23) |
| [31](../modelagem/classes-03-logistica-compliance.puml#L31) | `- credencialArmeiroPf : String [0..1]` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L26) |

### Estado

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [34](../modelagem/classes-03-logistica-compliance.puml#L34) | `Estado` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L9) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [ViaCepService.java](../../api/src/main/java/br/unitins/tp2/service/ViaCepService.java) |
| [35](../modelagem/classes-03-logistica-compliance.puml#L35) | `- nome : String` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L11) |
| [36](../modelagem/classes-03-logistica-compliance.puml#L36) | `- sigla : String` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L14) |

### Municipio

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [39](../modelagem/classes-03-logistica-compliance.puml#L39) | `Municipio` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L11) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [ViaCepService.java](../../api/src/main/java/br/unitins/tp2/service/ViaCepService.java) |
| [40](../modelagem/classes-03-logistica-compliance.puml#L40) | `- nome : String` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L17) |
| [41](../modelagem/classes-03-logistica-compliance.puml#L41) | `- codigoIbge : String` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L20) |

### TransportadoraPce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [44](../modelagem/classes-03-logistica-compliance.puml#L44) | `TransportadoraPce` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L18) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [45](../modelagem/classes-03-logistica-compliance.puml#L45) | `- razaoSocial : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L20) |
| [46](../modelagem/classes-03-logistica-compliance.puml#L46) | `- nomeFantasia : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L23) |
| [47](../modelagem/classes-03-logistica-compliance.puml#L47) | `- cnpj : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L26) |
| [48](../modelagem/classes-03-logistica-compliance.puml#L48) | `- numeroCrExercito : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L29) |
| [49](../modelagem/classes-03-logistica-compliance.puml#L49) | `- validadeCrExercito : LocalDate` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L32) |
| [50](../modelagem/classes-03-logistica-compliance.puml#L50) | `- regiaoMilitarVinculacao : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L35) |
| [51](../modelagem/classes-03-logistica-compliance.puml#L51) | `- modalTransporte : ModalTransportePce` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L38) |
| [52](../modelagem/classes-03-logistica-compliance.puml#L52) | `- codigoHomologacaoAnac : String [0..1]` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L41) |
| [53](../modelagem/classes-03-logistica-compliance.puml#L53) | `- planoSegurancaAprovado : Boolean` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L44) |
| [54](../modelagem/classes-03-logistica-compliance.puml#L54) | `- rastreamentoSatelitalAtivo : Boolean` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L47) |
| [55](../modelagem/classes-03-logistica-compliance.puml#L55) | `- valorBaseFrete : BigDecimal` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L53) |
| [56](../modelagem/classes-03-logistica-compliance.puml#L56) | `- aliquotaSeguroPercentual : BigDecimal` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L56) |
| [57](../modelagem/classes-03-logistica-compliance.puml#L57) | `- prazoMedioDiasUteis : Integer` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L59) |
| [58](../modelagem/classes-03-logistica-compliance.puml#L58) | `- ativo : Boolean` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L62) |
| [59](../modelagem/classes-03-logistica-compliance.puml#L59) | `- versao : Long <<Version>>` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L66) |

### UnidadeRetirada

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [62](../modelagem/classes-03-logistica-compliance.puml#L62) | `UnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L13) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [63](../modelagem/classes-03-logistica-compliance.puml#L63) | `- codigoUnidade : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L19) |
| [64](../modelagem/classes-03-logistica-compliance.puml#L64) | `- nome : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L22) |
| [65](../modelagem/classes-03-logistica-compliance.puml#L65) | `- tipoUnidade : TipoUnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L25) |
| [66](../modelagem/classes-03-logistica-compliance.puml#L66) | `- cnpj : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L28) |
| [67](../modelagem/classes-03-logistica-compliance.puml#L67) | `- numeroCrExercito : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L31) |
| [68](../modelagem/classes-03-logistica-compliance.puml#L68) | `- siglaIataAeroporto : String [0..1]` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L34) |
| [69](../modelagem/classes-03-logistica-compliance.puml#L69) | `- horarioAtendimento : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L43) |
| [70](../modelagem/classes-03-logistica-compliance.puml#L70) | `- cep : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L46) |
| [71](../modelagem/classes-03-logistica-compliance.puml#L71) | `- logradouro : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L49) |
| [72](../modelagem/classes-03-logistica-compliance.puml#L72) | `- taxaOperacionalRetirada : BigDecimal` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L61) |
| [73](../modelagem/classes-03-logistica-compliance.puml#L73) | `- prazoDisponibilizacaoDiasUteis : Integer` | DRIFT | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L64) · `prazoDisponibilizacaoDias` |
| [74](../modelagem/classes-03-logistica-compliance.puml#L74) | `- ativo : Boolean` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L67) |
| [75](../modelagem/classes-03-logistica-compliance.puml#L75) | `- versao : Long <<Version>>` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L71) |

### Pedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [78](../modelagem/classes-03-logistica-compliance.puml#L78) | `Pedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L23) · referenced by [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java), [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [79](../modelagem/classes-03-logistica-compliance.puml#L79) | `- retiradaAgendadaPara : Instant [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [80](../modelagem/classes-03-logistica-compliance.puml#L80) | `- codigoPedido : String` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L41) |
| [81](../modelagem/classes-03-logistica-compliance.puml#L81) | `- status : StatusPedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L50) |
| [82](../modelagem/classes-03-logistica-compliance.puml#L82) | `- modalidadeEntrega : ModalidadeEntregaPce` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L53) |

### ProcessoConformidade

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [85](../modelagem/classes-03-logistica-compliance.puml#L85) | `ProcessoConformidade` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L19) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [86](../modelagem/classes-03-logistica-compliance.puml#L86) | `- protocoloInterno : String` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L29) |
| [87](../modelagem/classes-03-logistica-compliance.puml#L87) | `- orgaoRegulador : OrgaoRegulador` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L32) |
| [88](../modelagem/classes-03-logistica-compliance.puml#L88) | `- faseAtual : FaseConformidadeLegal` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L35) |
| [89](../modelagem/classes-03-logistica-compliance.puml#L89) | `- protocoloComunicacaoVenda48h : String [0..1]` | DRIFT | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L38) · `protocoloVenda48h` |
| [90](../modelagem/classes-03-logistica-compliance.puml#L90) | `- vendaComunicadaOrgaoEm : Instant [0..1]` | DRIFT | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L41) · `vendaComunicadaEm` |
| [91](../modelagem/classes-03-logistica-compliance.puml#L91) | `- aprovadoParaEntregaEm : Instant [0..1]` | DRIFT | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L47) · `aprovadoEntregaEm` |
| [92](../modelagem/classes-03-logistica-compliance.puml#L92) | `- parecerGeral : String [0..1]` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L50) |
| [93](../modelagem/classes-03-logistica-compliance.puml#L93) | `- versao : Long <<Version>>` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L54) |

### DocumentoConformidade

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [96](../modelagem/classes-03-logistica-compliance.puml#L96) | `DocumentoConformidade` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L14) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [ValidadorDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorDocumentoLegal.java) |
| [97](../modelagem/classes-03-logistica-compliance.puml#L97) | `- tipoDocumento : TipoDocumentoLegal` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L24) |
| [98](../modelagem/classes-03-logistica-compliance.puml#L98) | `- numeroDocumento : String` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L27) |
| [99](../modelagem/classes-03-logistica-compliance.puml#L99) | `- orgaoEmissor : OrgaoRegulador` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L30) |
| [100](../modelagem/classes-03-logistica-compliance.puml#L100) | `- dataEmissao : LocalDate` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L36) |
| [101](../modelagem/classes-03-logistica-compliance.puml#L101) | `- dataValidade : LocalDate [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L39) |
| [102](../modelagem/classes-03-logistica-compliance.puml#L102) | `- arquivoUrl : String [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L42) |
| [103](../modelagem/classes-03-logistica-compliance.puml#L103) | `- statusValidacao : StatusValidacaoDocumento` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L51) |
| [104](../modelagem/classes-03-logistica-compliance.puml#L104) | `- numeroEnvio : Integer` | MISSING | No field with this name on the class or its ancestors. |
| [105](../modelagem/classes-03-logistica-compliance.puml#L105) | `- motivoRejeicao : String [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L54) |
| [106](../modelagem/classes-03-logistica-compliance.puml#L106) | `- submetidoEm : Instant` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L57) |
| [107](../modelagem/classes-03-logistica-compliance.puml#L107) | `- avaliadoEm : Instant [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L60) |
| [108](../modelagem/classes-03-logistica-compliance.puml#L108) | `- versao : Long <<Version>>` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L64) |

### NotaFiscalPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [111](../modelagem/classes-03-logistica-compliance.puml#L111) | `NotaFiscalPedido` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L14) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [112](../modelagem/classes-03-logistica-compliance.puml#L112) | `- numeroNota : String` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L24) |
| [113](../modelagem/classes-03-logistica-compliance.puml#L113) | `- serieNota : String` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L27) |
| [114](../modelagem/classes-03-logistica-compliance.puml#L114) | `- chaveAcessoNfe : String` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L30) |
| [115](../modelagem/classes-03-logistica-compliance.puml#L115) | `- valorTotalNota : BigDecimal` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L42) |
| [116](../modelagem/classes-03-logistica-compliance.puml#L116) | `- emitidaEm : Instant` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L45) |
| [117](../modelagem/classes-03-logistica-compliance.puml#L117) | `- danfeUrl : String [0..1]` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L48) |

### GuiaTrafegoLogistica

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [120](../modelagem/classes-03-logistica-compliance.puml#L120) | `GuiaTrafegoLogistica` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [121](../modelagem/classes-03-logistica-compliance.puml#L121) | `- numeroGuia : String` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L23) |
| [122](../modelagem/classes-03-logistica-compliance.puml#L122) | `- tipoGuia : TipoGuiaTransito` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L26) |
| [123](../modelagem/classes-03-logistica-compliance.puml#L123) | `- orgaoEmissor : OrgaoRegulador` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L29) |
| [124](../modelagem/classes-03-logistica-compliance.puml#L124) | `- codigoVerificacaoEletronica : String` | DRIFT | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L32) · `codigoVerificacao` |
| [125](../modelagem/classes-03-logistica-compliance.puml#L125) | `- origemTrajeto : String` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L35) |
| [126](../modelagem/classes-03-logistica-compliance.puml#L126) | `- destinoAcervo : String` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L38) |
| [127](../modelagem/classes-03-logistica-compliance.puml#L127) | `- numerosSerieAcobertados : String` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L41) |
| [128](../modelagem/classes-03-logistica-compliance.puml#L128) | `- validaDe : LocalDate` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L44) |
| [129](../modelagem/classes-03-logistica-compliance.puml#L129) | `- validaAte : LocalDate` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L47) |
| [130](../modelagem/classes-03-logistica-compliance.puml#L130) | `- armaDesmuniciadaConfirmada : Boolean` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L50) |
| [131](../modelagem/classes-03-logistica-compliance.puml#L131) | `- conferidaEm : Instant [0..1]` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L56) |

### ValidadorDocumentoLegal

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [134](../modelagem/classes-03-logistica-compliance.puml#L134) | `ValidadorDocumentoLegal` | OK | [ValidadorDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorDocumentoLegal.java#L8) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java) |
| [135](../modelagem/classes-03-logistica-compliance.puml#L135) | `+ validarFormatoEVigencia(doc : DocumentoConformidade) : void` | DRIFT | [ValidadorDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorDocumentoLegal.java#L14) · `void validarFormatoEVigencia(DocumentoConformidade doc, LocalDate hoje)` |

### ValidadorFormatoSinarmSigma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [138](../modelagem/classes-03-logistica-compliance.puml#L138) | `ValidadorFormatoSinarmSigma` | OK | [ValidadorFormatoSinarmSigma.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorFormatoSinarmSigma.java#L20) · no peer reference in the scanned layers |
| [139](../modelagem/classes-03-logistica-compliance.puml#L139) | `+ validarFormatoEVigencia(doc : DocumentoConformidade) : void` | DRIFT | [ValidadorFormatoSinarmSigma.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorFormatoSinarmSigma.java#L144) · `void validarFormatoEVigencia(DocumentoConformidade doc, LocalDate hoje)` |

### ModalTransportePce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [142](../modelagem/classes-03-logistica-compliance.puml#L142) | `ModalTransportePce` | OK | [ModalTransportePce.java](../../api/src/main/java/br/unitins/tp2/model/ModalTransportePce.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/ModalTransportePceConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [143](../modelagem/classes-03-logistica-compliance.puml#L143) | `RODOVIARIO_ESPECIALIZADO_PCE (1, "Rodoviário com CR de PCE")` | DRIFT | [ModalTransportePce.java](../../api/src/main/java/br/unitins/tp2/model/ModalTransportePce.java#L7) · `RODOVIARIO_ESPECIALIZADO_PCE(1, "Rodoviário especializado com CR de PCE")` |
| [144](../modelagem/classes-03-logistica-compliance.puml#L144) | `AEREO_CARGA_CONTROLADA (2, "Aéreo ANAC RBAC 175")` | DRIFT | [ModalTransportePce.java](../../api/src/main/java/br/unitins/tp2/model/ModalTransportePce.java#L8) · `AEREO_CARGA_CONTROLADA(2, "Aéreo de carga controlada - ANAC RBAC 175")` |

### TipoUnidadeRetirada

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [147](../modelagem/classes-03-logistica-compliance.puml#L147) | `TipoUnidadeRetirada` | OK | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoUnidadeRetiradaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [148](../modelagem/classes-03-logistica-compliance.puml#L148) | `LOJA_FISICA_MATRIZ_FILIAL (1, "Loja física própria")` | OK | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L7) |
| [149](../modelagem/classes-03-logistica-compliance.puml#L149) | `ARMARIA_PARCEIRA_CREDENCIADA (2, "Armaria parceira")` | DRIFT | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L8) · `ARMARIA_PARCEIRA_CREDENCIADA(2, "Armaria parceira credenciada")` |
| [150](../modelagem/classes-03-logistica-compliance.puml#L150) | `CLUBE_TIRO_CONVENIADO (3, "Clube de tiro conveniado")` | OK | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L9) |
| [151](../modelagem/classes-03-logistica-compliance.puml#L151) | `TERMINAL_CARGAS_AEROPORTO_TECA (4, "Terminal aéreo - TECA")` | DRIFT | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L10) · `TERMINAL_CARGAS_AEROPORTO_TECA(4, "Terminal de cargas aéreas - TECA")` |

### ModalidadeEntregaPce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [154](../modelagem/classes-03-logistica-compliance.puml#L154) | `ModalidadeEntregaPce` | OK | [ModalidadeEntregaPce.java](../../api/src/main/java/br/unitins/tp2/model/ModalidadeEntregaPce.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/ModalidadeEntregaPceConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [155](../modelagem/classes-03-logistica-compliance.puml#L155) | `RETIRADA_PRESENCIAL_UNIDADE (1, "Retirada em loja/clube")` | DRIFT | [ModalidadeEntregaPce.java](../../api/src/main/java/br/unitins/tp2/model/ModalidadeEntregaPce.java#L7) · `RETIRADA_PRESENCIAL_UNIDADE(1, "Retirada presencial em loja/clube credenciado")` |
| [156](../modelagem/classes-03-logistica-compliance.puml#L156) | `RETIRADA_TERMINAL_AEREO_TECA (2, "Retirada em TECA aéreo")` | DRIFT | [ModalidadeEntregaPce.java](../../api/src/main/java/br/unitins/tp2/model/ModalidadeEntregaPce.java#L8) · `RETIRADA_TERMINAL_AEREO_TECA(2, "Retirada presencial em terminal aéreo - TECA")` |
| [157](../modelagem/classes-03-logistica-compliance.puml#L157) | `ENTREGA_TRANSPORTADORA_CR_PCE (3, "Transportadora CR de PCE")` | DRIFT | [ModalidadeEntregaPce.java](../../api/src/main/java/br/unitins/tp2/model/ModalidadeEntregaPce.java#L9) · `ENTREGA_TRANSPORTADORA_CR_PCE(3, "Entrega por transportadora com CR de PCE")` |

### OrgaoRegulador

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [160](../modelagem/classes-03-logistica-compliance.puml#L160) | `OrgaoRegulador` | OK | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/OrgaoReguladorConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [161](../modelagem/classes-03-logistica-compliance.puml#L161) | `POLICIA_FEDERAL_SINARM (1, "PF - SINARM")` | DRIFT | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L7) · `POLICIA_FEDERAL_SINARM(1, "Polícia Federal - SINARM")` |
| [162](../modelagem/classes-03-logistica-compliance.puml#L162) | `POLICIA_FEDERAL_SINARM_CAC (2, "PF - Sinarm-CAC")` | DRIFT | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L8) · `POLICIA_FEDERAL_SINARM_CAC(2, "Polícia Federal - Sinarm-CAC")` |
| [163](../modelagem/classes-03-logistica-compliance.puml#L163) | `EXERCITO_SIGMA_DFPC (3, "Exército - SIGMA / DFPC")` | DRIFT | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L9) · `EXERCITO_SIGMA_DFPC(3, "Exército Brasileiro - SIGMA / DFPC")` |
| [164](../modelagem/classes-03-logistica-compliance.puml#L164) | `SECRETARIA_SEGURANCA_PUBLICA (4, "SSP / Órgão Emissor")` | DRIFT | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L10) · `SECRETARIA_SEGURANCA_PUBLICA(4, "Secretaria de Segurança Pública / Órgão Emissor")` |

### FaseConformidadeLegal

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [167](../modelagem/classes-03-logistica-compliance.puml#L167) | `FaseConformidadeLegal` | OK | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/FaseConformidadeLegalConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [168](../modelagem/classes-03-logistica-compliance.puml#L168) | `AGUARDANDO_AUTORIZACAO_COMPRA (1, "Aguardando Autorização")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L7) · `AGUARDANDO_AUTORIZACAO_COMPRA(1, "Aguardando Autorização de Aquisição")` |
| [169](../modelagem/classes-03-logistica-compliance.puml#L169) | `EM_ANALISE_AUTORIZACAO (2, "Em análise da Autorização")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L8) · `EM_ANALISE_AUTORIZACAO(2, "Em análise da Autorização de Aquisição")` |
| [170](../modelagem/classes-03-logistica-compliance.puml#L170) | `AGUARDANDO_FATURAMENTO_E_SERIE (3, "Aguardando NF e série")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L9) · `AGUARDANDO_FATURAMENTO_E_SERIE(3, "Autorizado - aguardando NF e nº de série")` |
| [171](../modelagem/classes-03-logistica-compliance.puml#L171) | `AGUARDANDO_CRAF_E_GUIA_CLIENTE (4, "Aguardando CRAF e GT")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L10) · `AGUARDANDO_CRAF_E_GUIA_CLIENTE(4, "NF emitida - aguardando CRAF e Guia de Tráfego")` |
| [172](../modelagem/classes-03-logistica-compliance.puml#L172) | `EM_ANALISE_CRAF_E_GUIA (5, "Em análise CRAF e GT")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L11) · `EM_ANALISE_CRAF_E_GUIA(5, "Em análise final de CRAF e Guia de Tráfego")` |
| [173](../modelagem/classes-03-logistica-compliance.puml#L173) | `LIBERADO_PARA_EXPEDICAO_RETIRADA (6, "Liberado para entrega")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L12) · `LIBERADO_PARA_EXPEDICAO_RETIRADA(6, "Conformidade aprovada para retirada/envio")` |
| [174](../modelagem/classes-03-logistica-compliance.puml#L174) | `REPROVADO_DOCUMENTACAO (7, "Reprovado")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L13) · `REPROVADO_DOCUMENTACAO(7, "Documentação reprovada")` |
| [175](../modelagem/classes-03-logistica-compliance.puml#L175) | `CORRECAO_INICIAL_SOLICITADA (8, "Corrigir arquivo inicial")` | MISSING | No enum constant with this name. |
| [176](../modelagem/classes-03-logistica-compliance.puml#L176) | `CORRECAO_REGISTRO_SOLICITADA (9, "Corrigir arquivo de registro")` | MISSING | No enum constant with this name. |

### TipoDocumentoLegal

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [179](../modelagem/classes-03-logistica-compliance.puml#L179) | `TipoDocumentoLegal` | OK | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoDocumentoLegalConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [180](../modelagem/classes-03-logistica-compliance.puml#L180) | `DOCUMENTO_IDENTIDADE_OFICIAL (1, "RG / CIN / CNH")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L7) · `DOCUMENTO_IDENTIDADE_OFICIAL(1, "Documento oficial com foto - RG/CIN/CNH")` |
| [181](../modelagem/classes-03-logistica-compliance.puml#L181) | `COMPROVANTE_RESIDENCIA_ACERVO (2, "Comprovante de guarda")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L8) · `COMPROVANTE_RESIDENCIA_ACERVO(2, "Comprovante de residência / local de guarda")` |
| [182](../modelagem/classes-03-logistica-compliance.puml#L182) | `CREDENCIAL_CR_OU_FUNCIONAL (3, "CR ou Funcional")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L9) · `CREDENCIAL_CR_OU_FUNCIONAL(3, "Certificado de Registro CR ou Funcional")` |
| [183](../modelagem/classes-03-logistica-compliance.puml#L183) | `AUTORIZACAO_AQUISICAO (4, "Autorização de Aquisição")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L10) · `AUTORIZACAO_AQUISICAO(4, "Autorização prévia de aquisição PF/Exército")` |
| [184](../modelagem/classes-03-logistica-compliance.puml#L184) | `CERTIFICADO_REGISTRO_CRAF (5, "CRAF")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L11) · `CERTIFICADO_REGISTRO_CRAF(5, "Certificado de Registro de Arma de Fogo - CRAF")` |
| [185](../modelagem/classes-03-logistica-compliance.puml#L185) | `GUIA_TRAFEGO_TRANSITO (6, "Guia de Tráfego - GT")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L12) · `GUIA_TRAFEGO_TRANSITO(6, "Guia de Tráfego / Guia de Trânsito - GT")` |
| [186](../modelagem/classes-03-logistica-compliance.puml#L186) | `TERMO_RETIRADA_ASSINADO (7, "Termo de recebimento")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L13) · `TERMO_RETIRADA_ASSINADO(7, "Termo de recebimento presencial assinado")` |

### StatusValidacaoDocumento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [189](../modelagem/classes-03-logistica-compliance.puml#L189) | `StatusValidacaoDocumento` | OK | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusValidacaoDocumentoConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [190](../modelagem/classes-03-logistica-compliance.puml#L190) | `PENDENTE_ENVIO (1, "Pendente")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L7) · `PENDENTE_ENVIO(1, "Pendente de envio")` |
| [191](../modelagem/classes-03-logistica-compliance.puml#L191) | `EM_ANALISE (2, "Em análise")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L8) · `EM_ANALISE(2, "Submetido para análise")` |
| [192](../modelagem/classes-03-logistica-compliance.puml#L192) | `APROVADO (3, "Aprovado")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L9) · `APROVADO(3, "Formato e vigência aprovados")` |
| [193](../modelagem/classes-03-logistica-compliance.puml#L193) | `RECUSADO (4, "Recusado")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L10) · `RECUSADO(4, "Recusado - pendência documental")` |
| [194](../modelagem/classes-03-logistica-compliance.puml#L194) | `EXPIRADO (5, "Expirado")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L11) · `EXPIRADO(5, "Documento com validade vencida")` |

### TipoGuiaTransito

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [197](../modelagem/classes-03-logistica-compliance.puml#L197) | `TipoGuiaTransito` | OK | [TipoGuiaTransito.java](../../api/src/main/java/br/unitins/tp2/model/TipoGuiaTransito.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoGuiaTransitoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [198](../modelagem/classes-03-logistica-compliance.puml#L198) | `GUIA_TRANSITO_PF_SINARM (1, "Guia de Trânsito PF")` | DRIFT | [TipoGuiaTransito.java](../../api/src/main/java/br/unitins/tp2/model/TipoGuiaTransito.java#L7) · `GUIA_TRANSITO_PF_SINARM(1, "Guia de Trânsito - Polícia Federal SINARM")` |
| [199](../modelagem/classes-03-logistica-compliance.puml#L199) | `GUIA_TRAFEGO_SINARM_CAC (2, "Guia de Tráfego Sinarm-CAC")` | DRIFT | [TipoGuiaTransito.java](../../api/src/main/java/br/unitins/tp2/model/TipoGuiaTransito.java#L8) · `GUIA_TRAFEGO_SINARM_CAC(2, "Guia de Tráfego - Sinarm-CAC")` |
| [200](../modelagem/classes-03-logistica-compliance.puml#L200) | `GUIA_TRAFEGO_REMESSA_COLOG (3, "GT Remessa Comercial PCE")` | DRIFT | [TipoGuiaTransito.java](../../api/src/main/java/br/unitins/tp2/model/TipoGuiaTransito.java#L9) · `GUIA_TRAFEGO_REMESSA_COLOG(3, "Guia de Tráfego de Remessa Comercial PCE")` |

### Relationships

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [204](../modelagem/classes-03-logistica-compliance.puml#L204) | `DefaultEntity <\|-- TransportadoraPce` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java) |
| [205](../modelagem/classes-03-logistica-compliance.puml#L205) | `DefaultEntity <\|-- UnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java) |
| [206](../modelagem/classes-03-logistica-compliance.puml#L206) | `DefaultEntity <\|-- ProcessoConformidade` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) |
| [207](../modelagem/classes-03-logistica-compliance.puml#L207) | `DefaultEntity <\|-- DocumentoConformidade` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java) |
| [208](../modelagem/classes-03-logistica-compliance.puml#L208) | `DefaultEntity <\|-- NotaFiscalPedido` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java) |
| [209](../modelagem/classes-03-logistica-compliance.puml#L209) | `DefaultEntity <\|-- GuiaTrafegoLogistica` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java) |
| [212](../modelagem/classes-03-logistica-compliance.puml#L212) | `TransportadoraPce "0..*" o-- "1..*" Estado : cobreUfs >` | PARTIAL | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L72) `estadosAtendidos`. JPA does not establish all displayed bounds. |
| [213](../modelagem/classes-03-logistica-compliance.puml#L213) | `UnidadeRetirada "0..1" o-- "0..*" Administrador : lotaEquipe >` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L17) `unidadeRetirada` |
| [216](../modelagem/classes-03-logistica-compliance.puml#L216) | `Pedido "1" *-- "0..1" ProcessoConformidade : abreDossie >` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L121) `conformidade`, [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L22) `pedido` |
| [217](../modelagem/classes-03-logistica-compliance.puml#L217) | `ProcessoConformidade "1" *-- "0..*" DocumentoConformidade : reuneDocumentos >` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L58) `documentos`, [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L17) `processoConformidade` |
| [218](../modelagem/classes-03-logistica-compliance.puml#L218) | `Pedido "1" *-- "0..1" NotaFiscalPedido : faturaCom >` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L124) `notaFiscal`, [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L17) `pedido` |
| [219](../modelagem/classes-03-logistica-compliance.puml#L219) | `Pedido "1" *-- "0..*" GuiaTrafegoLogistica : exigeGuias >` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L128) `guiasTrafego`, [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L16) `pedido` |
| [222](../modelagem/classes-03-logistica-compliance.puml#L222) | `UnidadeRetirada "0..*" --> "1" Municipio : sediadaEm >` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L16) `municipio` |
| [223](../modelagem/classes-03-logistica-compliance.puml#L223) | `Pedido "0..*" --> "0..1" TransportadoraPce : transportadoPor >` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L30) `transportadoraPce` |
| [224](../modelagem/classes-03-logistica-compliance.puml#L224) | `Pedido "0..*" --> "0..1" UnidadeRetirada : retiradoEm >` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L34) `unidadeRetirada` |
| [225](../modelagem/classes-03-logistica-compliance.puml#L225) | `ProcessoConformidade "0..*" --> "0..1" Administrador : analistaResponsavel >` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L26) `analistaAdmin` |
| [226](../modelagem/classes-03-logistica-compliance.puml#L226) | `DocumentoConformidade "0..*" --> "0..1" Administrador : avaliadoPor >` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L21) `avaliadoPorAdmin` |
| [227](../modelagem/classes-03-logistica-compliance.puml#L227) | `NotaFiscalPedido "0..*" --> "1" Administrador : emitidaPor >` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L21) `emitidaPorAdmin` |
| [228](../modelagem/classes-03-logistica-compliance.puml#L228) | `GuiaTrafegoLogistica "0..*" --> "0..1" Administrador : conferidaPor >` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L20) `conferidaPorAdmin` |
| [231](../modelagem/classes-03-logistica-compliance.puml#L231) | `ValidadorFormatoSinarmSigma ..\|> ValidadorDocumentoLegal` | OK | [ValidadorFormatoSinarmSigma.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorFormatoSinarmSigma.java) |
| [232](../modelagem/classes-03-logistica-compliance.puml#L232) | `ProcessoConformidade ..> ValidadorDocumentoLegal : solicitaValidacao` | PARTIAL | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) and [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java). The service owns this dependency. |
| [233](../modelagem/classes-03-logistica-compliance.puml#L233) | `TransportadoraPce ..> ModalTransportePce` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L38) |
| [234](../modelagem/classes-03-logistica-compliance.puml#L234) | `UnidadeRetirada ..> TipoUnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L25) |
| [235](../modelagem/classes-03-logistica-compliance.puml#L235) | `Pedido ..> ModalidadeEntregaPce` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L53) |
| [236](../modelagem/classes-03-logistica-compliance.puml#L236) | `ProcessoConformidade ..> OrgaoRegulador` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L32) |
| [237](../modelagem/classes-03-logistica-compliance.puml#L237) | `ProcessoConformidade ..> FaseConformidadeLegal` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L35) |
| [238](../modelagem/classes-03-logistica-compliance.puml#L238) | `DocumentoConformidade ..> TipoDocumentoLegal` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L24) |
| [239](../modelagem/classes-03-logistica-compliance.puml#L239) | `DocumentoConformidade ..> OrgaoRegulador` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L30) |
| [240](../modelagem/classes-03-logistica-compliance.puml#L240) | `DocumentoConformidade ..> StatusValidacaoDocumento` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L51) |
| [241](../modelagem/classes-03-logistica-compliance.puml#L241) | `GuiaTrafegoLogistica ..> TipoGuiaTransito` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L26) |
| [242](../modelagem/classes-03-logistica-compliance.puml#L242) | `GuiaTrafegoLogistica ..> OrgaoRegulador` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L29) |
| [243](../modelagem/classes-03-logistica-compliance.puml#L243) | `DocumentoConformidade "0..1" --> "0..1" DocumentoConformidade : substitui envio anterior >` | MISSING | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java) |

## classes-04-pedidos-stripe

[PlantUML source](../modelagem/classes-04-pedidos-stripe.puml)

### DefaultEntity

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [24](../modelagem/classes-04-pedidos-stripe.puml#L24) | `DefaultEntity` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L13) · referenced by [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java), [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) |
| [25](../modelagem/classes-04-pedidos-stripe.puml#L25) | `- id : Long` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L16) |
| [26](../modelagem/classes-04-pedidos-stripe.puml#L26) | `- dataCadastro : LocalDateTime` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L19) |
| [27](../modelagem/classes-04-pedidos-stripe.puml#L27) | `- dataAlteracao : LocalDateTime [0..1]` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L22) |

### Cliente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [30](../modelagem/classes-04-pedidos-stripe.puml#L30) | `Cliente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L19) · referenced by [KeycloakIdentityService.java](../../api/src/main/java/br/unitins/tp2/service/KeycloakIdentityService.java), [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java) |
| [31](../modelagem/classes-04-pedidos-stripe.puml#L31) | `- nomeCompleto : String` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L28) |
| [32](../modelagem/classes-04-pedidos-stripe.puml#L32) | `- cpf : String` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L31) |
| [33](../modelagem/classes-04-pedidos-stripe.puml#L33) | `- categoriaAdquirente : CategoriaAdquirente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L27) |

### Administrador

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [36](../modelagem/classes-04-pedidos-stripe.puml#L36) | `Administrador` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L14) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [DesafioEmailService.java](../../api/src/main/java/br/unitins/tp2/service/DesafioEmailService.java) |
| [37](../modelagem/classes-04-pedidos-stripe.puml#L37) | `- matriculaInterna : String` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L20) |
| [38](../modelagem/classes-04-pedidos-stripe.puml#L38) | `- cargo : CargoAdministrativo` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L23) |

### Acessorio

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [41](../modelagem/classes-04-pedidos-stripe.puml#L41) | `Acessorio` | MISSING | No Java declaration in the model, service or validation layers. |
| [42](../modelagem/classes-04-pedidos-stripe.puml#L42) | `- sku : String` | MISSING | No field with this name on the class or its ancestors. |
| [43](../modelagem/classes-04-pedidos-stripe.puml#L43) | `- nome : String` | MISSING | No field with this name on the class or its ancestors. |
| [44](../modelagem/classes-04-pedidos-stripe.puml#L44) | `- preco : BigDecimal` | MISSING | No field with this name on the class or its ancestors. |
| [45](../modelagem/classes-04-pedidos-stripe.puml#L45) | `- quantidadeEstoque : Integer` | MISSING | No field with this name on the class or its ancestors. |

### Arma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [48](../modelagem/classes-04-pedidos-stripe.puml#L48) | `Arma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L26) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [49](../modelagem/classes-04-pedidos-stripe.puml#L49) | `- sku : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L60) |
| [50](../modelagem/classes-04-pedidos-stripe.puml#L50) | `- nome : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L63) |
| [51](../modelagem/classes-04-pedidos-stripe.puml#L51) | `- preco : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L135) |
| [52](../modelagem/classes-04-pedidos-stripe.puml#L52) | `- quantidadeEstoque : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L138) |

### ExemplarArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [55](../modelagem/classes-04-pedidos-stripe.puml#L55) | `ExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [56](../modelagem/classes-04-pedidos-stripe.puml#L56) | `- numeroSerie : String` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L19) |
| [57](../modelagem/classes-04-pedidos-stripe.puml#L57) | `- statusExemplar : StatusExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L37) |

### Desejo

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [60](../modelagem/classes-04-pedidos-stripe.puml#L60) | `Desejo` | OK | [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java#L10) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java) |
| [61](../modelagem/classes-04-pedidos-stripe.puml#L61) | `- identidadeSubject : String` | MISSING | No field with this name on the class or its ancestors. |

### Cupom

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [64](../modelagem/classes-04-pedidos-stripe.puml#L64) | `Cupom` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [65](../modelagem/classes-04-pedidos-stripe.puml#L65) | `- codigo : String` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L15) |
| [66](../modelagem/classes-04-pedidos-stripe.puml#L66) | `- descricao : String [0..1]` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L18) |
| [67](../modelagem/classes-04-pedidos-stripe.puml#L67) | `- tipoDesconto : TipoDesconto` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L21) |
| [68](../modelagem/classes-04-pedidos-stripe.puml#L68) | `- valorDesconto : BigDecimal` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L24) |
| [69](../modelagem/classes-04-pedidos-stripe.puml#L69) | `- valorMinimoPedido : BigDecimal` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L27) |
| [70](../modelagem/classes-04-pedidos-stripe.puml#L70) | `- limiteUsos : Integer [0..1]` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L30) |
| [71](../modelagem/classes-04-pedidos-stripe.puml#L71) | `- quantidadeUsada : Integer` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L33) |
| [72](../modelagem/classes-04-pedidos-stripe.puml#L72) | `- validoDe : Instant` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L36) |
| [73](../modelagem/classes-04-pedidos-stripe.puml#L73) | `- validoAte : Instant` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L39) |
| [74](../modelagem/classes-04-pedidos-stripe.puml#L74) | `- ativo : Boolean` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L42) |
| [75](../modelagem/classes-04-pedidos-stripe.puml#L75) | `- versao : Long <<Version>>` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L46) |
| [76](../modelagem/classes-04-pedidos-stripe.puml#L76) | `+ estaVigente(agora : Instant) : boolean` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L47) · `boolean estaVigente(Instant agora)` |
| [77](../modelagem/classes-04-pedidos-stripe.puml#L77) | `+ calcularDesconto(subtotal : BigDecimal) : BigDecimal` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L54) · `BigDecimal calcularDesconto(BigDecimal subtotal)` |

### Pedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [80](../modelagem/classes-04-pedidos-stripe.puml#L80) | `Pedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L23) · referenced by [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java), [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [81](../modelagem/classes-04-pedidos-stripe.puml#L81) | `- retiradaAgendadaPara : Instant [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [82](../modelagem/classes-04-pedidos-stripe.puml#L82) | `- codigoPedido : String` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L41) |
| [83](../modelagem/classes-04-pedidos-stripe.puml#L83) | `- chaveCheckout : UUID` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L44) |
| [84](../modelagem/classes-04-pedidos-stripe.puml#L84) | `- requisicaoHash : String` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L47) |
| [85](../modelagem/classes-04-pedidos-stripe.puml#L85) | `- status : StatusPedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L50) |
| [86](../modelagem/classes-04-pedidos-stripe.puml#L86) | `- modalidadeEntrega : ModalidadeEntregaPce` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L53) |
| [87](../modelagem/classes-04-pedidos-stripe.puml#L87) | `- valorDesconto : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L56) |
| [88](../modelagem/classes-04-pedidos-stripe.puml#L88) | `- codigoCupomSnapshot : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L59) |
| [89](../modelagem/classes-04-pedidos-stripe.puml#L89) | `- frete : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L62) |
| [90](../modelagem/classes-04-pedidos-stripe.puml#L90) | `- valorSeguroPce : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L65) |
| [91](../modelagem/classes-04-pedidos-stripe.puml#L91) | `- prazoEstimadoDiasUteis : Integer` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L68) |
| [92](../modelagem/classes-04-pedidos-stripe.puml#L92) | `- codigoRastreio : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L77) |
| [93](../modelagem/classes-04-pedidos-stripe.puml#L93) | `- declaracaoTermosLegaisAceita : Boolean` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L80) |
| [94](../modelagem/classes-04-pedidos-stripe.puml#L94) | `- criadoEm : Instant` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L83) |
| [95](../modelagem/classes-04-pedidos-stripe.puml#L95) | `- expiraPagamentoEm : Instant` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L86) |
| [96](../modelagem/classes-04-pedidos-stripe.puml#L96) | `- pagoEm : Instant [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L89) |
| [97](../modelagem/classes-04-pedidos-stripe.puml#L97) | `- entregueEm : Instant [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L95) |
| [98](../modelagem/classes-04-pedidos-stripe.puml#L98) | `- recebedorNomeTitular : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L98) |
| [99](../modelagem/classes-04-pedidos-stripe.puml#L99) | `- recebedorCpfVerificado : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L101) |
| [100](../modelagem/classes-04-pedidos-stripe.puml#L100) | `- estornadoEm : Instant [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L104) |
| [101](../modelagem/classes-04-pedidos-stripe.puml#L101) | `- versao : Long <<Version>>` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L111) |
| [102](../modelagem/classes-04-pedidos-stripe.puml#L102) | `+ getSubtotal() : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L137) · `BigDecimal getSubtotal()` |
| [103](../modelagem/classes-04-pedidos-stripe.puml#L103) | `+ getTotal() : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L144) · `BigDecimal getTotal()` |

### ItemPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [106](../modelagem/classes-04-pedidos-stripe.puml#L106) | `ItemPedido` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L18) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java) |
| [107](../modelagem/classes-04-pedidos-stripe.puml#L107) | `- skuSnapshot : String` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L28) |
| [108](../modelagem/classes-04-pedidos-stripe.puml#L108) | `- nomeProdutoSnapshot : String` | MISSING | No field with this name on the class or its ancestors. |
| [109](../modelagem/classes-04-pedidos-stripe.puml#L109) | `- marcaSnapshot : String [0..1]` | DRIFT | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L37) · `private String` |
| [110](../modelagem/classes-04-pedidos-stripe.puml#L110) | `- calibreSnapshot : String [0..1]` | DRIFT | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L40) · `private String` |
| [111](../modelagem/classes-04-pedidos-stripe.puml#L111) | `- classificacaoLegalSnapshot : ClassificacaoLegalPce [0..1]` | DRIFT | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L43) · `private ClassificacaoLegalPce` |
| [112](../modelagem/classes-04-pedidos-stripe.puml#L112) | `- quantidade : Integer` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L49) |
| [113](../modelagem/classes-04-pedidos-stripe.puml#L113) | `- precoUnitario : BigDecimal` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L52) |
| [114](../modelagem/classes-04-pedidos-stripe.puml#L114) | `+ getSubtotal() : BigDecimal` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L57) · `BigDecimal getSubtotal()` |

### AlocacaoExemplarPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [117](../modelagem/classes-04-pedidos-stripe.puml#L117) | `AlocacaoExemplarPedido` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java) |
| [118](../modelagem/classes-04-pedidos-stripe.puml#L118) | `- liberadaEm : Instant [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [119](../modelagem/classes-04-pedidos-stripe.puml#L119) | `- numeroSerieSnapshot : String` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L27) |
| [120](../modelagem/classes-04-pedidos-stripe.puml#L120) | `- alocadoEm : Instant` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L30) |

### EnderecoGuardaSnapshot

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [123](../modelagem/classes-04-pedidos-stripe.puml#L123) | `EnderecoGuardaSnapshot` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L7) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [124](../modelagem/classes-04-pedidos-stripe.puml#L124) | `- destinatarioTitular : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L9) |
| [125](../modelagem/classes-04-pedidos-stripe.puml#L125) | `- cpfTitular : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L12) |
| [126](../modelagem/classes-04-pedidos-stripe.puml#L126) | `- cep : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L15) |
| [127](../modelagem/classes-04-pedidos-stripe.puml#L127) | `- logradouro : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L18) |
| [128](../modelagem/classes-04-pedidos-stripe.puml#L128) | `- numero : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L21) |
| [129](../modelagem/classes-04-pedidos-stripe.puml#L129) | `- bairro : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L27) |
| [130](../modelagem/classes-04-pedidos-stripe.puml#L130) | `- municipio : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L30) |
| [131](../modelagem/classes-04-pedidos-stripe.puml#L131) | `- uf : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L33) |

### Pagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [134](../modelagem/classes-04-pedidos-stripe.puml#L134) | `Pagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L15) · referenced by [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java), [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [135](../modelagem/classes-04-pedidos-stripe.puml#L135) | `- chaveIdempotencia : UUID` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L21) |
| [136](../modelagem/classes-04-pedidos-stripe.puml#L136) | `- provedor : ProvedorPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L24) |
| [137](../modelagem/classes-04-pedidos-stripe.puml#L137) | `- forma : FormaPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L27) |
| [138](../modelagem/classes-04-pedidos-stripe.puml#L138) | `- status : StatusPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L30) |
| [139](../modelagem/classes-04-pedidos-stripe.puml#L139) | `- valor : BigDecimal` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L33) |
| [140](../modelagem/classes-04-pedidos-stripe.puml#L140) | `- valorCentavos : Long` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L36) |
| [141](../modelagem/classes-04-pedidos-stripe.puml#L141) | `- moeda : String` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L39) |
| [142](../modelagem/classes-04-pedidos-stripe.puml#L142) | `- stripePaymentIntentId : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L42) |
| [143](../modelagem/classes-04-pedidos-stripe.puml#L143) | `- stripeChargeId : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L48) |
| [144](../modelagem/classes-04-pedidos-stripe.puml#L144) | `- stripeRefundId : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L51) |
| [145](../modelagem/classes-04-pedidos-stripe.puml#L145) | `- bandeiraCartao : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L57) |
| [146](../modelagem/classes-04-pedidos-stripe.puml#L146) | `- ultimosQuatroDigitos : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L60) |
| [147](../modelagem/classes-04-pedidos-stripe.puml#L147) | `- processadoEm : Instant [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L69) |
| [148](../modelagem/classes-04-pedidos-stripe.puml#L148) | `- estornadoEm : Instant [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L72) |
| [149](../modelagem/classes-04-pedidos-stripe.puml#L149) | `- versao : Long <<Version>>` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L76) |

### EventoWebhookPagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [152](../modelagem/classes-04-pedidos-stripe.puml#L152) | `EventoWebhookPagamento` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L12) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [153](../modelagem/classes-04-pedidos-stripe.puml#L153) | `- provedor : ProvedorPagamento` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L18) |
| [154](../modelagem/classes-04-pedidos-stripe.puml#L154) | `- eventoExternoId : String` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L21) |
| [155](../modelagem/classes-04-pedidos-stripe.puml#L155) | `- tipoEvento : String` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L24) |
| [156](../modelagem/classes-04-pedidos-stripe.puml#L156) | `- assinaturaValida : Boolean` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L27) |
| [157](../modelagem/classes-04-pedidos-stripe.puml#L157) | `- payloadHash : String` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L30) |
| [158](../modelagem/classes-04-pedidos-stripe.puml#L158) | `- statusProcessamento : StatusProcessamentoWebhook` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L33) |
| [159](../modelagem/classes-04-pedidos-stripe.puml#L159) | `- recebidoEm : Instant` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L36) |

### EventoPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [162](../modelagem/classes-04-pedidos-stripe.puml#L162) | `EventoPedido` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L12) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [163](../modelagem/classes-04-pedidos-stripe.puml#L163) | `- statusAnterior : StatusPedido [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [164](../modelagem/classes-04-pedidos-stripe.puml#L164) | `- origem : String` | MISSING | No field with this name on the class or its ancestors. |
| [165](../modelagem/classes-04-pedidos-stripe.puml#L165) | `- status : StatusPedido` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L22) |
| [166](../modelagem/classes-04-pedidos-stripe.puml#L166) | `- ocorridoEm : Instant` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L25) |
| [167](../modelagem/classes-04-pedidos-stripe.puml#L167) | `- etapa : String` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L28) |
| [168](../modelagem/classes-04-pedidos-stripe.puml#L168) | `- descricao : String` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L31) |

### AvaliacaoArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [171](../modelagem/classes-04-pedidos-stripe.puml#L171) | `AvaliacaoArma` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L12) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [172](../modelagem/classes-04-pedidos-stripe.puml#L172) | `- nota : Integer` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L26) |
| [173](../modelagem/classes-04-pedidos-stripe.puml#L173) | `- titulo : String [0..1]` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L29) |
| [174](../modelagem/classes-04-pedidos-stripe.puml#L174) | `- comentario : String [0..1]` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L32) |
| [175](../modelagem/classes-04-pedidos-stripe.puml#L175) | `- visivel : Boolean` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L35) |
| [176](../modelagem/classes-04-pedidos-stripe.puml#L176) | `- versao : Long <<Version>>` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L39) |

### PagamentoGateway

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [179](../modelagem/classes-04-pedidos-stripe.puml#L179) | `PagamentoGateway` | OK | [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java#L8) · referenced by [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java), [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java) |
| [180](../modelagem/classes-04-pedidos-stripe.puml#L180) | `+ criarIntencaoPagamento(pedido : Pedido, forma : FormaPagamento) : Pagamento` | DRIFT | [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java#L9) · `Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado)` |
| [181](../modelagem/classes-04-pedidos-stripe.puml#L181) | `+ estornarPagamento(pagamento : Pagamento, motivo : String) : void` | OK | [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java#L10) · `void estornarPagamento(Pagamento pagamento, String motivo)` |

### StripePagamentoGateway

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [184](../modelagem/classes-04-pedidos-stripe.puml#L184) | `StripePagamentoGateway` | OK | [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java#L27) · referenced by [StripeCheckoutTesteGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripeCheckoutTesteGateway.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [185](../modelagem/classes-04-pedidos-stripe.puml#L185) | `+ criarIntencaoPagamento(pedido : Pedido, forma : FormaPagamento) : Pagamento` | DRIFT | [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java#L46) · `Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado)` |
| [186](../modelagem/classes-04-pedidos-stripe.puml#L186) | `+ estornarPagamento(pagamento : Pagamento, motivo : String) : void` | OK | [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java#L98) · `void estornarPagamento(Pagamento pagamento, String motivo)` |

### SimuladorPagamentoGateway

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [189](../modelagem/classes-04-pedidos-stripe.puml#L189) | `SimuladorPagamentoGateway` | OK | [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java#L14) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [190](../modelagem/classes-04-pedidos-stripe.puml#L190) | `+ criarIntencaoPagamento(pedido : Pedido, forma : FormaPagamento) : Pagamento` | DRIFT | [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java#L17) · `Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado)` |
| [191](../modelagem/classes-04-pedidos-stripe.puml#L191) | `+ estornarPagamento(pagamento : Pagamento, motivo : String) : void` | OK | [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java#L46) · `void estornarPagamento(Pagamento pagamento, String motivo)` |

### StatusPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [194](../modelagem/classes-04-pedidos-stripe.puml#L194) | `StatusPedido` | OK | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusPedidoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [195](../modelagem/classes-04-pedidos-stripe.puml#L195) | `AGUARDANDO_PAGAMENTO (1, "Aguardando pagamento")` | OK | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L7) |
| [196](../modelagem/classes-04-pedidos-stripe.puml#L196) | `PAGO_AGUARDANDO_DOCUMENTOS (2, "Pago - aguardando docs")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L8) · `PAGO_AGUARDANDO_DOCUMENTOS(2, "Pago - aguardando Autorização de Aquisição")` |
| [197](../modelagem/classes-04-pedidos-stripe.puml#L197) | `EM_ANALISE_COMPLIANCE (3, "Em análise compliance")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L9) · `EM_ANALISE_COMPLIANCE(3, "Em análise documental de compliance")` |
| [198](../modelagem/classes-04-pedidos-stripe.puml#L198) | `FATURADO_AGUARDANDO_CRAF_GT (4, "NF emitida - aguardando CRAF/GT")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L10) · `FATURADO_AGUARDANDO_CRAF_GT(4, "NF emitida - aguardando CRAF e Guia de Tráfego")` |
| [199](../modelagem/classes-04-pedidos-stripe.puml#L199) | `PRONTO_PARA_RETIRADA (5, "Pronto para retirada")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L11) · `PRONTO_PARA_RETIRADA(5, "Pronto para retirada presencial pelo titular")` |
| [200](../modelagem/classes-04-pedidos-stripe.puml#L200) | `EM_TRANSITO_PCE (6, "Em trânsito PCE")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L12) · `EM_TRANSITO_PCE(6, "Em trânsito por transportadora credenciada PCE")` |
| [201](../modelagem/classes-04-pedidos-stripe.puml#L201) | `ENTREGUE_AO_TITULAR (7, "Entregue ao titular")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L13) · `ENTREGUE_AO_TITULAR(7, "Entregue e assinado pelo titular")` |
| [202](../modelagem/classes-04-pedidos-stripe.puml#L202) | `CANCELADO (8, "Cancelado")` | OK | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L14) |
| [203](../modelagem/classes-04-pedidos-stripe.puml#L203) | `EXPIRADO (9, "Expirado")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L15) · `EXPIRADO(9, "Expirado por falta de pagamento")` |
| [204](../modelagem/classes-04-pedidos-stripe.puml#L204) | `REEMBOLSADO (10, "Reembolsado")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L16) · `REEMBOLSADO(10, "Reembolsado / Estornado")` |

### ProvedorPagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [207](../modelagem/classes-04-pedidos-stripe.puml#L207) | `ProvedorPagamento` | OK | [ProvedorPagamento.java](../../api/src/main/java/br/unitins/tp2/model/ProvedorPagamento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/ProvedorPagamentoConverter.java) · referenced by [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java), [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java) |
| [208](../modelagem/classes-04-pedidos-stripe.puml#L208) | `STRIPE (1, "Stripe Payments")` | OK | [ProvedorPagamento.java](../../api/src/main/java/br/unitins/tp2/model/ProvedorPagamento.java#L7) |
| [209](../modelagem/classes-04-pedidos-stripe.puml#L209) | `SIMULADOR_DEV_TEST (2, "Confirmação interna sem cobrança")` | DRIFT | [ProvedorPagamento.java](../../api/src/main/java/br/unitins/tp2/model/ProvedorPagamento.java#L8) · `SIMULADOR_DEV_TEST(2, "Processamento eletrônico integrado")` |

### FormaPagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [212](../modelagem/classes-04-pedidos-stripe.puml#L212) | `FormaPagamento` | OK | [FormaPagamento.java](../../api/src/main/java/br/unitins/tp2/model/FormaPagamento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/FormaPagamentoConverter.java) · referenced by [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java), [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [213](../modelagem/classes-04-pedidos-stripe.puml#L213) | `CARTAO_CREDITO (1, "Cartão via Stripe")` | DRIFT | [FormaPagamento.java](../../api/src/main/java/br/unitins/tp2/model/FormaPagamento.java#L7) · `CARTAO_CREDITO(1, "Cartão de crédito via Stripe")` |
| [214](../modelagem/classes-04-pedidos-stripe.puml#L214) | `PIX (2, "PIX")` | OK | [FormaPagamento.java](../../api/src/main/java/br/unitins/tp2/model/FormaPagamento.java#L8) |
| [215](../modelagem/classes-04-pedidos-stripe.puml#L215) | `BOLETO (3, "Boleto")` | DRIFT | [FormaPagamento.java](../../api/src/main/java/br/unitins/tp2/model/FormaPagamento.java#L9) · `BOLETO(3, "Boleto bancário")` |

### StatusPagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [218](../modelagem/classes-04-pedidos-stripe.puml#L218) | `StatusPagamento` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusPagamentoConverter.java) · referenced by [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java), [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java) |
| [219](../modelagem/classes-04-pedidos-stripe.puml#L219) | `PENDENTE (1, "Pendente")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L7) |
| [220](../modelagem/classes-04-pedidos-stripe.puml#L220) | `PROCESSANDO (2, "Processando")` | DRIFT | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L8) · `PROCESSANDO(2, "Em processamento no gateway")` |
| [221](../modelagem/classes-04-pedidos-stripe.puml#L221) | `APROVADO (3, "Aprovado")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L9) |
| [222](../modelagem/classes-04-pedidos-stripe.puml#L222) | `RECUSADO (4, "Recusado")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L10) |
| [223](../modelagem/classes-04-pedidos-stripe.puml#L223) | `CANCELADO (5, "Cancelado")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L11) |
| [224](../modelagem/classes-04-pedidos-stripe.puml#L224) | `ESTORNADO (6, "Estornado")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L12) |

### StatusProcessamentoWebhook

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [227](../modelagem/classes-04-pedidos-stripe.puml#L227) | `StatusProcessamentoWebhook` | OK | [StatusProcessamentoWebhook.java](../../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusProcessamentoWebhookConverter.java) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java) |
| [228](../modelagem/classes-04-pedidos-stripe.puml#L228) | `PROCESSADO (1, "Processado")` | DRIFT | [StatusProcessamentoWebhook.java](../../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java#L7) · `PROCESSADO(1, "Processado com sucesso")` |
| [229](../modelagem/classes-04-pedidos-stripe.puml#L229) | `IGNORADO_DUPLICADO (2, "Duplicado")` | DRIFT | [StatusProcessamentoWebhook.java](../../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java#L8) · `IGNORADO_DUPLICADO(2, "Ignorado por idempotência")` |
| [230](../modelagem/classes-04-pedidos-stripe.puml#L230) | `REJEITADO_ASSINATURA (3, "Assinatura inválida")` | OK | [StatusProcessamentoWebhook.java](../../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java#L9) |

Java also defines `AGUARDANDO_RECONCILIACAO`.

### TipoDesconto

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [233](../modelagem/classes-04-pedidos-stripe.puml#L233) | `TipoDesconto` | OK | [TipoDesconto.java](../../api/src/main/java/br/unitins/tp2/model/TipoDesconto.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoDescontoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [234](../modelagem/classes-04-pedidos-stripe.puml#L234) | `PERCENTUAL (1, "Percentual")` | OK | [TipoDesconto.java](../../api/src/main/java/br/unitins/tp2/model/TipoDesconto.java#L7) |
| [235](../modelagem/classes-04-pedidos-stripe.puml#L235) | `VALOR_FIXO (2, "Valor fixo")` | DRIFT | [TipoDesconto.java](../../api/src/main/java/br/unitins/tp2/model/TipoDesconto.java#L8) · `VALOR_FIXO(2, "Valor fixo em BRL")` |

### Relationships

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [239](../modelagem/classes-04-pedidos-stripe.puml#L239) | `DefaultEntity <\|-- Desejo` | OK | [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java) |
| [240](../modelagem/classes-04-pedidos-stripe.puml#L240) | `DefaultEntity <\|-- Cupom` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java) |
| [241](../modelagem/classes-04-pedidos-stripe.puml#L241) | `DefaultEntity <\|-- Pedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [242](../modelagem/classes-04-pedidos-stripe.puml#L242) | `DefaultEntity <\|-- ItemPedido` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java) |
| [243](../modelagem/classes-04-pedidos-stripe.puml#L243) | `DefaultEntity <\|-- AlocacaoExemplarPedido` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java) |
| [244](../modelagem/classes-04-pedidos-stripe.puml#L244) | `DefaultEntity <\|-- Pagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java) |
| [245](../modelagem/classes-04-pedidos-stripe.puml#L245) | `DefaultEntity <\|-- EventoWebhookPagamento` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java) |
| [246](../modelagem/classes-04-pedidos-stripe.puml#L246) | `DefaultEntity <\|-- EventoPedido` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java) |
| [247](../modelagem/classes-04-pedidos-stripe.puml#L247) | `DefaultEntity <\|-- AvaliacaoArma` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java) |
| [250](../modelagem/classes-04-pedidos-stripe.puml#L250) | `Pedido "1" *-- "1..*" ItemPedido : contem >` | PARTIAL | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L118) `itens`, [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L21) `pedido`. JPA does not establish all displayed bounds. |
| [251](../modelagem/classes-04-pedidos-stripe.puml#L251) | `ItemPedido "1" *-- "0..*" AlocacaoExemplarPedido : vinculaSeries >` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L56) `exemplaresAlocados`, [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L16) `itemPedido` |
| [252](../modelagem/classes-04-pedidos-stripe.puml#L252) | `Pedido "1" *-- "1" EnderecoGuardaSnapshot : congelaEndereco >` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L114) `enderecoGuarda` |
| [253](../modelagem/classes-04-pedidos-stripe.puml#L253) | `Pedido "1" *-- "0..*" Pagamento : registraTentativas >` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L132) `pagamentos`, [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L18) `pedido` |
| [254](../modelagem/classes-04-pedidos-stripe.puml#L254) | `Pedido "1" *-- "1..*" EventoPedido : registraHistorico >` | PARTIAL | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L136) `eventos`, [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L15) `pedido`. JPA does not establish all displayed bounds. |
| [257](../modelagem/classes-04-pedidos-stripe.puml#L257) | `Cliente "1" <-- "0..*" Pedido : realiza` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L26) `cliente` |
| [258](../modelagem/classes-04-pedidos-stripe.puml#L258) | `Cliente "0..1" <-- "0..*" Desejo : favorita` | PARTIAL | [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java#L13) `cliente`. JPA does not establish all displayed bounds. |
| [259](../modelagem/classes-04-pedidos-stripe.puml#L259) | `Desejo "0..*" --> "1" Arma : armaDesejada >` | OK | [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java#L17) `arma` |
| [260](../modelagem/classes-04-pedidos-stripe.puml#L260) | `Cupom "0..1" <-- "0..*" Pedido : aplicaDesconto` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L38) `cupom` |
| [261](../modelagem/classes-04-pedidos-stripe.puml#L261) | `ItemPedido "0..*" --> "0..1" Arma : item serializado` | PARTIAL | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L25) `arma`. JPA does not establish all displayed bounds. |
| [262](../modelagem/classes-04-pedidos-stripe.puml#L262) | `ItemPedido "0..*" --> "0..1" Acessorio : item simples` | MISSING | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java), `Acessorio` |
| [263](../modelagem/classes-04-pedidos-stripe.puml#L263) | `AlocacaoExemplarPedido "0..*" --> "1" ExemplarArma : exemplarFisico >` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L20) `exemplarArma` |
| [264](../modelagem/classes-04-pedidos-stripe.puml#L264) | `AlocacaoExemplarPedido "0..*" --> "0..1" Administrador : conferidoPor >` | PARTIAL | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L24) `alocadoPorAdmin`. JPA does not establish all displayed bounds. |
| [265](../modelagem/classes-04-pedidos-stripe.puml#L265) | `EventoPedido "0..*" --> "0..1" Administrador : responsavelInterno >` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L19) `responsavelAdmin` |
| [266](../modelagem/classes-04-pedidos-stripe.puml#L266) | `EventoWebhookPagamento "0..*" --> "0..1" Pagamento : reconcilia >` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L15) `pagamento` |
| [267](../modelagem/classes-04-pedidos-stripe.puml#L267) | `AvaliacaoArma "0..*" --> "1" Cliente : autor >` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L19) `cliente` |
| [268](../modelagem/classes-04-pedidos-stripe.puml#L268) | `AvaliacaoArma "0..*" --> "1" Arma : armaAvaliada >` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L15) `arma` |
| [269](../modelagem/classes-04-pedidos-stripe.puml#L269) | `AvaliacaoArma "0..*" --> "1" Pedido : compraVerificada >` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L23) `pedido` |
| [272](../modelagem/classes-04-pedidos-stripe.puml#L272) | `StripePagamentoGateway ..\|> PagamentoGateway` | OK | [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [273](../modelagem/classes-04-pedidos-stripe.puml#L273) | `SimuladorPagamentoGateway ..\|> PagamentoGateway` | OK | [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java) |
| [274](../modelagem/classes-04-pedidos-stripe.puml#L274) | `Pagamento ..> PagamentoGateway : processadoVia` | PARTIAL | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java) and [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java). The service owns this dependency. |
| [277](../modelagem/classes-04-pedidos-stripe.puml#L277) | `Cupom ..> TipoDesconto` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L21) |
| [278](../modelagem/classes-04-pedidos-stripe.puml#L278) | `Pedido ..> StatusPedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L50) |
| [279](../modelagem/classes-04-pedidos-stripe.puml#L279) | `EventoPedido ..> StatusPedido` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L22) |
| [280](../modelagem/classes-04-pedidos-stripe.puml#L280) | `Pagamento ..> ProvedorPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L24) |
| [281](../modelagem/classes-04-pedidos-stripe.puml#L281) | `Pagamento ..> FormaPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L27) |
| [282](../modelagem/classes-04-pedidos-stripe.puml#L282) | `Pagamento ..> StatusPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L30) |
| [283](../modelagem/classes-04-pedidos-stripe.puml#L283) | `EventoWebhookPagamento ..> ProvedorPagamento` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L18) |
| [284](../modelagem/classes-04-pedidos-stripe.puml#L284) | `EventoWebhookPagamento ..> StatusProcessamentoWebhook` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L33) |
| [285](../modelagem/classes-04-pedidos-stripe.puml#L285) | `DefaultEntity <\|-- Acessorio` | MISSING | `Acessorio` |

## diagrama-de-classes

[PlantUML source](../modelagem/diagrama-de-classes.puml)

### DefaultEntity

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [28](../modelagem/diagrama-de-classes.puml#L28) | `DefaultEntity` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L13) · referenced by [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java), [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) |
| [29](../modelagem/diagrama-de-classes.puml#L29) | `- id : Long` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L16) |
| [30](../modelagem/diagrama-de-classes.puml#L30) | `- dataCadastro : LocalDateTime` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L19) |
| [31](../modelagem/diagrama-de-classes.puml#L31) | `- dataAlteracao : LocalDateTime [0..1]` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L22) |
| [32](../modelagem/diagrama-de-classes.puml#L32) | `+ registrarDataCadastro() : void` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L25) · `void registrarDataCadastro()` |
| [33](../modelagem/diagrama-de-classes.puml#L33) | `+ registrarDataAlteracao() : void` | OK | [DefaultEntity.java](../../api/src/main/java/br/unitins/tp2/model/DefaultEntity.java#L30) · `void registrarDataAlteracao()` |

### Pessoa

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [37](../modelagem/diagrama-de-classes.puml#L37) | `Pessoa` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L22) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [ConviteAdministradorService.java](../../api/src/main/java/br/unitins/tp2/service/ConviteAdministradorService.java) |
| [38](../modelagem/diagrama-de-classes.puml#L38) | `- nomeCompleto : String` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L28) |
| [39](../modelagem/diagrama-de-classes.puml#L39) | `- cpf : String` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L31) |
| [40](../modelagem/diagrama-de-classes.puml#L40) | `- rgNumero : String [0..1]` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L34) |
| [41](../modelagem/diagrama-de-classes.puml#L41) | `- rgOrgaoExpedidor : String [0..1]` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L37) |
| [42](../modelagem/diagrama-de-classes.puml#L42) | `- dataNascimento : LocalDate` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L40) |
| [43](../modelagem/diagrama-de-classes.puml#L43) | `- ativo : Boolean` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L43) |
| [44](../modelagem/diagrama-de-classes.puml#L44) | `- versao : Long <<Version>>` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L47) |

### Usuario

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [47](../modelagem/diagrama-de-classes.puml#L47) | `Usuario` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L20) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [PedidoCatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoCatalogoService.java) |
| [48](../modelagem/diagrama-de-classes.puml#L48) | `- emailLogin : String` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L26) |
| [49](../modelagem/diagrama-de-classes.puml#L49) | `- identidadeSubject : String [0..1]` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L29) |
| [50](../modelagem/diagrama-de-classes.puml#L50) | `- senhaHash : String [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [51](../modelagem/diagrama-de-classes.puml#L51) | `- emailVerificado : Boolean` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L32) |
| [52](../modelagem/diagrama-de-classes.puml#L52) | `- statusConta : StatusContaUsuario` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L38) |
| [53](../modelagem/diagrama-de-classes.puml#L53) | `- ultimoLoginEm : Instant [0..1]` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L41) |
| [54](../modelagem/diagrama-de-classes.puml#L54) | `- perfis : Set<PerfilUsuario>` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L51) |
| [55](../modelagem/diagrama-de-classes.puml#L55) | `- versao : Long <<Version>>` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L45) |
| [56](../modelagem/diagrama-de-classes.puml#L56) | `+ possuiPerfil(perfil : PerfilUsuario) : boolean` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L52) · `boolean possuiPerfil(PerfilUsuario perfil)` |

### TelefonePessoa

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [59](../modelagem/diagrama-de-classes.puml#L59) | `TelefonePessoa` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L11) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java) |
| [60](../modelagem/diagrama-de-classes.puml#L60) | `- ddd : String` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L17) |
| [61](../modelagem/diagrama-de-classes.puml#L61) | `- numero : String` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L20) |
| [62](../modelagem/diagrama-de-classes.puml#L62) | `- tipoTelefone : TipoTelefone` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L23) |
| [63](../modelagem/diagrama-de-classes.puml#L63) | `- principal : Boolean` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L26) |

### Cliente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [66](../modelagem/diagrama-de-classes.puml#L66) | `Cliente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L19) · referenced by [KeycloakIdentityService.java](../../api/src/main/java/br/unitins/tp2/service/KeycloakIdentityService.java), [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java) |
| [67](../modelagem/diagrama-de-classes.puml#L67) | `- nomeMae : String [0..1]` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L21) |
| [68](../modelagem/diagrama-de-classes.puml#L68) | `- ocupacaoLicita : String [0..1]` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L24) |
| [69](../modelagem/diagrama-de-classes.puml#L69) | `- categoriaAdquirente : CategoriaAdquirente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L27) |
| [70](../modelagem/diagrama-de-classes.puml#L70) | `- maioridadeConfirmadaEm : Instant [0..1]` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L30) |
| [71](../modelagem/diagrama-de-classes.puml#L71) | `+ possuiIdadeMinimaLegal(hoje : LocalDate) : boolean` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L39) · `boolean possuiIdadeMinimaLegal(LocalDate hoje)` |

### Administrador

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [74](../modelagem/diagrama-de-classes.puml#L74) | `Administrador` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L14) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [DesafioEmailService.java](../../api/src/main/java/br/unitins/tp2/service/DesafioEmailService.java) |
| [75](../modelagem/diagrama-de-classes.puml#L75) | `- matriculaInterna : String` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L20) |
| [76](../modelagem/diagrama-de-classes.puml#L76) | `- cargo : CargoAdministrativo` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L23) |
| [77](../modelagem/diagrama-de-classes.puml#L77) | `- credencialArmeiroPf : String [0..1]` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L26) |
| [78](../modelagem/diagrama-de-classes.puml#L78) | `- dataAdmissao : LocalDate` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L29) |
| [79](../modelagem/diagrama-de-classes.puml#L79) | `- alcadaEstornoFinanceiro : Boolean` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L32) |

### CredencialHabilitacao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [82](../modelagem/diagrama-de-classes.puml#L82) | `CredencialHabilitacao` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L13) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [83](../modelagem/diagrama-de-classes.puml#L83) | `- tipoCredencial : TipoCredencialHabilitacao` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L19) |
| [84](../modelagem/diagrama-de-classes.puml#L84) | `- numeroCredencial : String` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L22) |
| [85](../modelagem/diagrama-de-classes.puml#L85) | `- orgaoEmissor : OrgaoRegulador` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L25) |
| [86](../modelagem/diagrama-de-classes.puml#L86) | `- ufOuRegiaoMilitar : String` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L28) |
| [87](../modelagem/diagrama-de-classes.puml#L87) | `- dataEmissao : LocalDate` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L31) |
| [88](../modelagem/diagrama-de-classes.puml#L88) | `- dataValidade : LocalDate [0..1]` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L34) |
| [89](../modelagem/diagrama-de-classes.puml#L89) | `- possuiDeclaracaoSegurancaAcervo : Boolean` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L37) |
| [90](../modelagem/diagrama-de-classes.puml#L90) | `- principal : Boolean` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L40) |
| [91](../modelagem/diagrama-de-classes.puml#L91) | `- statusValidacao : StatusValidacaoDocumento` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L43) |
| [92](../modelagem/diagrama-de-classes.puml#L92) | `- versao : Long <<Version>>` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L47) |

### Endereco

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [95](../modelagem/diagrama-de-classes.puml#L95) | `Endereco` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L11) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [96](../modelagem/diagrama-de-classes.puml#L96) | `- apelido : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L21) |
| [97](../modelagem/diagrama-de-classes.puml#L97) | `- destinatario : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L24) |
| [98](../modelagem/diagrama-de-classes.puml#L98) | `- cep : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L27) |
| [99](../modelagem/diagrama-de-classes.puml#L99) | `- logradouro : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L30) |
| [100](../modelagem/diagrama-de-classes.puml#L100) | `- numero : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L33) |
| [101](../modelagem/diagrama-de-classes.puml#L101) | `- complemento : String [0..1]` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L36) |
| [102](../modelagem/diagrama-de-classes.puml#L102) | `- bairro : String` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L39) |
| [103](../modelagem/diagrama-de-classes.puml#L103) | `- tipoEndereco : TipoEnderecoCliente` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L42) |
| [104](../modelagem/diagrama-de-classes.puml#L104) | `- possuiCofreHomologado : Boolean` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L45) |
| [105](../modelagem/diagrama-de-classes.puml#L105) | `- principal : Boolean` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L48) |

### Estado

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [108](../modelagem/diagrama-de-classes.puml#L108) | `Estado` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L9) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [ViaCepService.java](../../api/src/main/java/br/unitins/tp2/service/ViaCepService.java) |
| [109](../modelagem/diagrama-de-classes.puml#L109) | `- nome : String` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L11) |
| [110](../modelagem/diagrama-de-classes.puml#L110) | `- sigla : String` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L14) |
| [111](../modelagem/diagrama-de-classes.puml#L111) | `- regiao : Regiao` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L17) |

### Municipio

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [114](../modelagem/diagrama-de-classes.puml#L114) | `Municipio` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L11) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [ViaCepService.java](../../api/src/main/java/br/unitins/tp2/service/ViaCepService.java) |
| [115](../modelagem/diagrama-de-classes.puml#L115) | `- nome : String` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L17) |
| [116](../modelagem/diagrama-de-classes.puml#L116) | `- codigoIbge : String` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L20) |

### Desejo

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [119](../modelagem/diagrama-de-classes.puml#L119) | `Desejo` | OK | [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java#L10) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java) |
| [120](../modelagem/diagrama-de-classes.puml#L120) | `- identidadeSubject : String` | MISSING | No field with this name on the class or its ancestors. |

### PerfilUsuario

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [123](../modelagem/diagrama-de-classes.puml#L123) | `PerfilUsuario` | OK | [PerfilUsuario.java](../../api/src/main/java/br/unitins/tp2/model/PerfilUsuario.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/PerfilUsuarioConverter.java) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [ConviteAdministradorService.java](../../api/src/main/java/br/unitins/tp2/service/ConviteAdministradorService.java) |
| [124](../modelagem/diagrama-de-classes.puml#L124) | `ADMINISTRADOR (1, "Administrador")` | OK | [PerfilUsuario.java](../../api/src/main/java/br/unitins/tp2/model/PerfilUsuario.java#L7) |
| [125](../modelagem/diagrama-de-classes.puml#L125) | `ARMEIRO_COMPLIANCE (2, "Armeiro / Compliance")` | DRIFT | [PerfilUsuario.java](../../api/src/main/java/br/unitins/tp2/model/PerfilUsuario.java#L8) · `ARMEIRO_COMPLIANCE(2, "Armeiro / Analista de Compliance")` |
| [126](../modelagem/diagrama-de-classes.puml#L126) | `CLIENTE (3, "Cliente Comprador")` | OK | [PerfilUsuario.java](../../api/src/main/java/br/unitins/tp2/model/PerfilUsuario.java#L9) |

### StatusContaUsuario

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [129](../modelagem/diagrama-de-classes.puml#L129) | `StatusContaUsuario` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusContaUsuarioConverter.java) · referenced by [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java), [DesafioEmailService.java](../../api/src/main/java/br/unitins/tp2/service/DesafioEmailService.java) |
| [130](../modelagem/diagrama-de-classes.puml#L130) | `ATIVA (1, "Ativa")` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L7) |
| [131](../modelagem/diagrama-de-classes.puml#L131) | `PENDENTE_VERIFICACAO (2, "Pendente de verificação")` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L8) |
| [132](../modelagem/diagrama-de-classes.puml#L132) | `BLOQUEADA (3, "Bloqueada")` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L9) |
| [133](../modelagem/diagrama-de-classes.puml#L133) | `INATIVA (4, "Inativa")` | OK | [StatusContaUsuario.java](../../api/src/main/java/br/unitins/tp2/model/StatusContaUsuario.java#L10) |

### CargoAdministrativo

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [136](../modelagem/diagrama-de-classes.puml#L136) | `CargoAdministrativo` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/CargoAdministrativoConverter.java) · referenced by [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java) |
| [137](../modelagem/diagrama-de-classes.puml#L137) | `ADMINISTRADOR_GERAL (1, "Administrador Geral")` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L7) |
| [138](../modelagem/diagrama-de-classes.puml#L138) | `ARMEIRO_CREDENCIADO_PF (2, "Armeiro Credenciado PF")` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L8) |
| [139](../modelagem/diagrama-de-classes.puml#L139) | `ANALISTA_COMPLIANCE_PCE (3, "Analista de Compliance PCE")` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L9) |
| [140](../modelagem/diagrama-de-classes.puml#L140) | `OPERADOR_COFRE_LOGISTICA (4, "Operador de Cofre e Logística")` | OK | [CargoAdministrativo.java](../../api/src/main/java/br/unitins/tp2/model/CargoAdministrativo.java#L10) |

### Regiao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [143](../modelagem/diagrama-de-classes.puml#L143) | `Regiao` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/RegiaoConverter.java) · referenced by [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java) |
| [144](../modelagem/diagrama-de-classes.puml#L144) | `CENTRO_OESTE (1, "Centro-Oeste")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L7) |
| [145](../modelagem/diagrama-de-classes.puml#L145) | `NORTE (2, "Norte")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L8) |
| [146](../modelagem/diagrama-de-classes.puml#L146) | `NORDESTE (3, "Nordeste")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L9) |
| [147](../modelagem/diagrama-de-classes.puml#L147) | `SUDESTE (4, "Sudeste")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L10) |
| [148](../modelagem/diagrama-de-classes.puml#L148) | `SUL (5, "Sul")` | OK | [Regiao.java](../../api/src/main/java/br/unitins/tp2/model/Regiao.java#L11) |

### CategoriaAdquirente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [151](../modelagem/diagrama-de-classes.puml#L151) | `CategoriaAdquirente` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/CategoriaAdquirenteConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java) |
| [152](../modelagem/diagrama-de-classes.puml#L152) | `CIDADAO_POSSE_SINARM (1, "Cidadão civil - Posse SINARM")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L7) |
| [153](../modelagem/diagrama-de-classes.puml#L153) | `CAC_ATIRADOR_NIVEL_1 (2, "Atirador Desportivo - Nível 1")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L8) |
| [154](../modelagem/diagrama-de-classes.puml#L154) | `CAC_ATIRADOR_NIVEL_2 (3, "Atirador Desportivo - Nível 2")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L9) |
| [155](../modelagem/diagrama-de-classes.puml#L155) | `CAC_ATIRADOR_NIVEL_3 (4, "Atirador Desportivo - Nível 3")` | DRIFT | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L10) · `CAC_ATIRADOR_NIVEL_3(4, "Atirador Desportivo - Nível 3 / Alto Rendimento")` |
| [156](../modelagem/diagrama-de-classes.puml#L156) | `CAC_CACADOR (5, "Caçador excepcional")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L11) |
| [157](../modelagem/diagrama-de-classes.puml#L157) | `CAC_COLECIONADOR (6, "Colecionador")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L12) |
| [158](../modelagem/diagrama-de-classes.puml#L158) | `AGENTE_SEGURANCA_PUBLICA (7, "Agente de Segurança Pública")` | DRIFT | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L13) · `AGENTE_SEGURANCA_PUBLICA(7, "Agente de Segurança Pública / Magistratura")` |
| [159](../modelagem/diagrama-de-classes.puml#L159) | `MILITAR_FORCAS_ARMADAS (8, "Militar das Forças Armadas")` | OK | [CategoriaAdquirente.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaAdquirente.java#L14) |

### TipoCredencialHabilitacao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [162](../modelagem/diagrama-de-classes.puml#L162) | `TipoCredencialHabilitacao` | OK | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoCredencialHabilitacaoConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [163](../modelagem/diagrama-de-classes.puml#L163) | `CADASTRO_SINARM_PF (1, "Cadastro SINARM - PF")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L7) · `CADASTRO_SINARM_PF(1, "Cadastro SINARM - Polícia Federal")` |
| [164](../modelagem/diagrama-de-classes.puml#L164) | `CR_SINARM_CAC (2, "CR Sinarm-CAC")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L8) · `CR_SINARM_CAC(2, "Certificado de Registro - Sinarm-CAC")` |
| [165](../modelagem/diagrama-de-classes.puml#L165) | `CR_EXERCITO_SIGMA (3, "CR SIGMA / Exército")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L9) · `CR_EXERCITO_SIGMA(3, "Certificado de Registro - SIGMA / Exército")` |
| [166](../modelagem/diagrama-de-classes.puml#L166) | `FUNCIONAL_POLICIAL (4, "Funcional Policial")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L10) · `FUNCIONAL_POLICIAL(4, "Identidade Funcional Policial")` |
| [167](../modelagem/diagrama-de-classes.puml#L167) | `IDENTIDADE_MILITAR (5, "Identidade Militar")` | DRIFT | [TipoCredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoCredencialHabilitacao.java#L11) · `IDENTIDADE_MILITAR(5, "Identidade Militar das Forças Armadas")` |

### TipoTelefone

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [170](../modelagem/diagrama-de-classes.puml#L170) | `TipoTelefone` | OK | [TipoTelefone.java](../../api/src/main/java/br/unitins/tp2/model/TipoTelefone.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoTelefoneConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java) |
| [171](../modelagem/diagrama-de-classes.puml#L171) | `CELULAR (1, "Celular")` | OK | [TipoTelefone.java](../../api/src/main/java/br/unitins/tp2/model/TipoTelefone.java#L7) |
| [172](../modelagem/diagrama-de-classes.puml#L172) | `RESIDENCIAL (2, "Residencial")` | OK | [TipoTelefone.java](../../api/src/main/java/br/unitins/tp2/model/TipoTelefone.java#L8) |
| [173](../modelagem/diagrama-de-classes.puml#L173) | `COMERCIAL (3, "Comercial")` | OK | [TipoTelefone.java](../../api/src/main/java/br/unitins/tp2/model/TipoTelefone.java#L9) |

### TipoEnderecoCliente

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [176](../modelagem/diagrama-de-classes.puml#L176) | `TipoEnderecoCliente` | OK | [TipoEnderecoCliente.java](../../api/src/main/java/br/unitins/tp2/model/TipoEnderecoCliente.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoEnderecoClienteConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [177](../modelagem/diagrama-de-classes.puml#L177) | `RESIDENCIA_E_GUARDA_ACERVO (1, "Residência e guarda do acervo")` | OK | [TipoEnderecoCliente.java](../../api/src/main/java/br/unitins/tp2/model/TipoEnderecoCliente.java#L7) |
| [178](../modelagem/diagrama-de-classes.puml#L178) | `SEGUNDO_ENDERECO_ACERVO (2, "Segundo endereço de acervo")` | DRIFT | [TipoEnderecoCliente.java](../../api/src/main/java/br/unitins/tp2/model/TipoEnderecoCliente.java#L8) · `SEGUNDO_ENDERECO_ACERVO(2, "Segundo endereço de acervo autorizado")` |
| [179](../modelagem/diagrama-de-classes.puml#L179) | `UNIDADE_INSTITUCIONAL (3, "Unidade institucional")` | OK | [TipoEnderecoCliente.java](../../api/src/main/java/br/unitins/tp2/model/TipoEnderecoCliente.java#L9) |

### Pais

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [184](../modelagem/diagrama-de-classes.puml#L184) | `Pais` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java#L9) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java) |
| [185](../modelagem/diagrama-de-classes.puml#L185) | `- nome : String` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java#L11) |
| [186](../modelagem/diagrama-de-classes.puml#L186) | `- siglaIso : String` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java#L14) |
| [187](../modelagem/diagrama-de-classes.puml#L187) | `- codigoBacen : String [0..1]` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java#L17) |

### Marca

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [190](../modelagem/diagrama-de-classes.puml#L190) | `Marca` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L12) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [191](../modelagem/diagrama-de-classes.puml#L191) | `- nome : String` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L18) |
| [192](../modelagem/diagrama-de-classes.puml#L192) | `- razaoSocial : String` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L21) |
| [193](../modelagem/diagrama-de-classes.puml#L193) | `- cnpj : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L24) |
| [194](../modelagem/diagrama-de-classes.puml#L194) | `- numeroCrExercito : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L27) |
| [195](../modelagem/diagrama-de-classes.puml#L195) | `- logomarcaUrl : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L30) |
| [196](../modelagem/diagrama-de-classes.puml#L196) | `- descricao : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L33) |
| [197](../modelagem/diagrama-de-classes.puml#L197) | `- siteOficial : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L36) |
| [198](../modelagem/diagrama-de-classes.puml#L198) | `- emailSuporte : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L39) |
| [199](../modelagem/diagrama-de-classes.puml#L199) | `- telefoneSuporte : String [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L42) |
| [200](../modelagem/diagrama-de-classes.puml#L200) | `- anoFundacao : Integer [0..1]` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L45) |
| [201](../modelagem/diagrama-de-classes.puml#L201) | `- garantiaPadraoMeses : Integer` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L48) |
| [202](../modelagem/diagrama-de-classes.puml#L202) | `- fabricanteNacional : Boolean` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L51) |
| [203](../modelagem/diagrama-de-classes.puml#L203) | `- ativo : Boolean` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L54) |
| [204](../modelagem/diagrama-de-classes.puml#L204) | `- versao : Long <<Version>>` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L58) |

### CategoriaArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [207](../modelagem/diagrama-de-classes.puml#L207) | `CategoriaArma` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L10) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [208](../modelagem/diagrama-de-classes.puml#L208) | `- nome : String` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L12) |
| [209](../modelagem/diagrama-de-classes.puml#L209) | `- slug : String` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L15) |
| [210](../modelagem/diagrama-de-classes.puml#L210) | `- descricao : String [0..1]` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L18) |
| [211](../modelagem/diagrama-de-classes.puml#L211) | `- porteArma : PorteArma` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L21) |
| [212](../modelagem/diagrama-de-classes.puml#L212) | `- ordemExibicao : Integer` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L24) |
| [213](../modelagem/diagrama-de-classes.puml#L213) | `- ativo : Boolean` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L27) |
| [214](../modelagem/diagrama-de-classes.puml#L214) | `- versao : Long <<Version>>` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L31) |

### Calibre

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [217](../modelagem/diagrama-de-classes.puml#L217) | `Calibre` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L11) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [218](../modelagem/diagrama-de-classes.puml#L218) | `- codigoNominal : String` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L13) |
| [219](../modelagem/diagrama-de-classes.puml#L219) | `- nomeComercial : String` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L16) |
| [220](../modelagem/diagrama-de-classes.puml#L220) | `- equivalenciaMetrica : String [0..1]` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L19) |
| [221](../modelagem/diagrama-de-classes.puml#L221) | `- diametroNominalMm : BigDecimal` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L22) |
| [222](../modelagem/diagrama-de-classes.puml#L222) | `- comprimentoEstojoMm : BigDecimal [0..1]` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L25) |
| [223](../modelagem/diagrama-de-classes.puml#L223) | `- energiaReferenciaJoules : Integer` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L28) |
| [224](../modelagem/diagrama-de-classes.puml#L224) | `- velocidadeReferenciaMs : Integer [0..1]` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L31) |
| [225](../modelagem/diagrama-de-classes.puml#L225) | `- tipoIgnicao : TipoIgnicao` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L34) |
| [226](../modelagem/diagrama-de-classes.puml#L226) | `- tipoAlmaCompativel : TipoAlmaCano` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L37) |
| [227](../modelagem/diagrama-de-classes.puml#L227) | `- classificacaoPadrao : ClassificacaoLegalPce` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L40) |
| [228](../modelagem/diagrama-de-classes.puml#L228) | `- descricao : String [0..1]` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L43) |
| [229](../modelagem/diagrama-de-classes.puml#L229) | `- ativo : Boolean` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L46) |
| [230](../modelagem/diagrama-de-classes.puml#L230) | `- versao : Long <<Version>>` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L50) |

### MaterialConstrucao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [233](../modelagem/diagrama-de-classes.puml#L233) | `MaterialConstrucao` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L10) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [234](../modelagem/diagrama-de-classes.puml#L234) | `- nome : String` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L12) |
| [235](../modelagem/diagrama-de-classes.puml#L235) | `- categoriaMaterial : CategoriaMaterial` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L15) |
| [236](../modelagem/diagrama-de-classes.puml#L236) | `- resistenciaCorrosaoAlta : Boolean` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L18) |
| [237](../modelagem/diagrama-de-classes.puml#L237) | `- descricao : String [0..1]` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L21) |
| [238](../modelagem/diagrama-de-classes.puml#L238) | `- ativo : Boolean` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L24) |
| [239](../modelagem/diagrama-de-classes.puml#L239) | `- versao : Long <<Version>>` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L28) |

### AcabamentoSuperficial

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [242](../modelagem/diagrama-de-classes.puml#L242) | `AcabamentoSuperficial` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L10) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [243](../modelagem/diagrama-de-classes.puml#L243) | `- nome : String` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L12) |
| [244](../modelagem/diagrama-de-classes.puml#L244) | `- corPredominante : String` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L15) |
| [245](../modelagem/diagrama-de-classes.puml#L245) | `- tipoTratamento : String` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L18) |
| [246](../modelagem/diagrama-de-classes.puml#L246) | `- resistenteAbrasao : Boolean` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L21) |
| [247](../modelagem/diagrama-de-classes.puml#L247) | `- ativo : Boolean` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L24) |
| [248](../modelagem/diagrama-de-classes.puml#L248) | `- versao : Long <<Version>>` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java#L28) |

### SistemaMira

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [251](../modelagem/diagrama-de-classes.puml#L251) | `SistemaMira` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L10) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [252](../modelagem/diagrama-de-classes.puml#L252) | `- modelo : String` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L12) |
| [253](../modelagem/diagrama-de-classes.puml#L253) | `- fabricante : String` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L15) |
| [254](../modelagem/diagrama-de-classes.puml#L254) | `- tipoMira : TipoMira` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L18) |
| [255](../modelagem/diagrama-de-classes.puml#L255) | `- compativelRedDot : Boolean` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L21) |
| [256](../modelagem/diagrama-de-classes.puml#L256) | `- padraoFootprintOptico : String [0..1]` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L24) |
| [257](../modelagem/diagrama-de-classes.puml#L257) | `- ativo : Boolean` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L27) |
| [258](../modelagem/diagrama-de-classes.puml#L258) | `- versao : Long <<Version>>` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L31) |

### Acessorio

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [261](../modelagem/diagrama-de-classes.puml#L261) | `Acessorio` | MISSING | No Java declaration in the model, service or validation layers. |
| [262](../modelagem/diagrama-de-classes.puml#L262) | `- sku : String` | MISSING | No field with this name on the class or its ancestors. |
| [263](../modelagem/diagrama-de-classes.puml#L263) | `- nome : String` | MISSING | No field with this name on the class or its ancestors. |
| [264](../modelagem/diagrama-de-classes.puml#L264) | `- preco : BigDecimal` | MISSING | No field with this name on the class or its ancestors. |
| [265](../modelagem/diagrama-de-classes.puml#L265) | `- quantidadeEstoque : Integer` | MISSING | No field with this name on the class or its ancestors. |

### Arma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [268](../modelagem/diagrama-de-classes.puml#L268) | `Arma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L26) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [269](../modelagem/diagrama-de-classes.puml#L269) | `- sku : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L60) |
| [270](../modelagem/diagrama-de-classes.puml#L270) | `- nome : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L63) |
| [271](../modelagem/diagrama-de-classes.puml#L271) | `- modeloComercial : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L66) |
| [272](../modelagem/diagrama-de-classes.puml#L272) | `- descricao : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L69) |
| [273](../modelagem/diagrama-de-classes.puml#L273) | `- especie : EspecieArma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L72) |
| [274](../modelagem/diagrama-de-classes.puml#L274) | `- classificacaoLegal : ClassificacaoLegalPce` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L75) |
| [275](../modelagem/diagrama-de-classes.puml#L275) | `- regimeFuncionamento : RegimeFuncionamento` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L78) |
| [276](../modelagem/diagrama-de-classes.puml#L276) | `- sistemaAcao : SistemaAcaoGatilho` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L81) |
| [277](../modelagem/diagrama-de-classes.puml#L277) | `- tipoAlimentacao : TipoAlimentacao` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L84) |
| [278](../modelagem/diagrama-de-classes.puml#L278) | `- tipoAlma : TipoAlmaCano` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L87) |
| [279](../modelagem/diagrama-de-classes.puml#L279) | `- quantidadeRaias : Integer [0..1]` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L90) |
| [280](../modelagem/diagrama-de-classes.puml#L280) | `- sentidoRaias : SentidoRaias` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L93) |
| [281](../modelagem/diagrama-de-classes.puml#L281) | `- capacidadeTiros : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L96) |
| [282](../modelagem/diagrama-de-classes.puml#L282) | `- quantidadeCarregadoresInclusos : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L99) |
| [283](../modelagem/diagrama-de-classes.puml#L283) | `- comprimentoCanoMm : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L102) |
| [284](../modelagem/diagrama-de-classes.puml#L284) | `- comprimentoCanoPol : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L105) |
| [285](../modelagem/diagrama-de-classes.puml#L285) | `- comprimentoTotalMm : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L108) |
| [286](../modelagem/diagrama-de-classes.puml#L286) | `- alturaMm : BigDecimal [0..1]` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L111) |
| [287](../modelagem/diagrama-de-classes.puml#L287) | `- larguraMm : BigDecimal [0..1]` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L114) |
| [288](../modelagem/diagrama-de-classes.puml#L288) | `- pesoDesmuniciadaGramas : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L117) |
| [289](../modelagem/diagrama-de-classes.puml#L289) | `- pesoGatilhoGf : Integer [0..1]` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L120) |
| [290](../modelagem/diagrama-de-classes.puml#L290) | `- possuiTrilhoPicatinny : Boolean` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L123) |
| [291](../modelagem/diagrama-de-classes.puml#L291) | `- destreza : DestrezaEmpunhadura` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L126) |
| [292](../modelagem/diagrama-de-classes.puml#L292) | `- codigoProdutoPce : String [0..1]` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L129) |
| [293](../modelagem/diagrama-de-classes.puml#L293) | `- codigoNcm : String` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L132) |
| [294](../modelagem/diagrama-de-classes.puml#L294) | `- preco : BigDecimal` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L135) |
| [295](../modelagem/diagrama-de-classes.puml#L295) | `- quantidadeEstoque : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L138) |
| [296](../modelagem/diagrama-de-classes.puml#L296) | `- garantiaMeses : Integer` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L141) |
| [297](../modelagem/diagrama-de-classes.puml#L297) | `- destaque : Boolean` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L144) |
| [298](../modelagem/diagrama-de-classes.puml#L298) | `- ordemDestaque : Integer [0..1]` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L147) |
| [299](../modelagem/diagrama-de-classes.puml#L299) | `- ativo : Boolean` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L150) |
| [300](../modelagem/diagrama-de-classes.puml#L300) | `- versao : Long <<Version>>` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L154) |
| [301](../modelagem/diagrama-de-classes.puml#L301) | `- mecanismosSeguranca : Set<MecanismoSeguranca>` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L160) |
| [302](../modelagem/diagrama-de-classes.puml#L302) | `- perfisHabilitados : Set<CategoriaAdquirente>` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L166) |

### ExemplarArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [305](../modelagem/diagrama-de-classes.puml#L305) | `ExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [306](../modelagem/diagrama-de-classes.puml#L306) | `- numeroSerie : String` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L19) |
| [307](../modelagem/diagrama-de-classes.puml#L307) | `- codigoRastreioSinar : String [0..1]` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L22) |
| [308](../modelagem/diagrama-de-classes.puml#L308) | `- loteFabricacao : String` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L25) |
| [309](../modelagem/diagrama-de-classes.puml#L309) | `- anoFabricacao : Integer` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L28) |
| [310](../modelagem/diagrama-de-classes.puml#L310) | `- notaFiscalEntrada : String [0..1]` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L31) |
| [311](../modelagem/diagrama-de-classes.puml#L311) | `- localizacaoCofreLoja : String [0..1]` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L34) |
| [312](../modelagem/diagrama-de-classes.puml#L312) | `- statusExemplar : StatusExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L37) |
| [313](../modelagem/diagrama-de-classes.puml#L313) | `- dataEntradaEstoque : LocalDate` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L40) |
| [314](../modelagem/diagrama-de-classes.puml#L314) | `- versao : Long <<Version>>` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L44) |

### ImagemArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [317](../modelagem/diagrama-de-classes.puml#L317) | `ImagemArma` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L11) · referenced by [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java), [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [318](../modelagem/diagrama-de-classes.puml#L318) | `- url : String` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L17) |
| [319](../modelagem/diagrama-de-classes.puml#L319) | `- textoAlternativo : String` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L20) |
| [320](../modelagem/diagrama-de-classes.puml#L320) | `- ordem : Integer` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L23) |
| [321](../modelagem/diagrama-de-classes.puml#L321) | `- capa : Boolean` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L26) |

### ChaveImagemR2

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [324](../modelagem/diagrama-de-classes.puml#L324) | `ChaveImagemR2` | OK | [ChaveImagemR2.java](../../api/src/main/java/br/unitins/tp2/model/ChaveImagemR2.java#L11) · no peer reference in the scanned layers |
| [325](../modelagem/diagrama-de-classes.puml#L325) | `- chave : String <<PK>>` | OK | [ChaveImagemR2.java](../../api/src/main/java/br/unitins/tp2/model/ChaveImagemR2.java#L14) |
| [326](../modelagem/diagrama-de-classes.puml#L326) | `- reservadoEm : Instant` | OK | [ChaveImagemR2.java](../../api/src/main/java/br/unitins/tp2/model/ChaveImagemR2.java#L17) |

### EspecieArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [329](../modelagem/diagrama-de-classes.puml#L329) | `EspecieArma` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/EspecieArmaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [330](../modelagem/diagrama-de-classes.puml#L330) | `PISTOLA (1, "Pistola")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L7) |
| [331](../modelagem/diagrama-de-classes.puml#L331) | `REVOLVER (2, "Revólver")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L8) |
| [332](../modelagem/diagrama-de-classes.puml#L332) | `CARABINA (3, "Carabina")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L9) |
| [333](../modelagem/diagrama-de-classes.puml#L333) | `RIFLE (4, "Rifle")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L10) |
| [334](../modelagem/diagrama-de-classes.puml#L334) | `ESPINGARDA (5, "Espingarda")` | OK | [EspecieArma.java](../../api/src/main/java/br/unitins/tp2/model/EspecieArma.java#L11) |

### PorteArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [337](../modelagem/diagrama-de-classes.puml#L337) | `PorteArma` | OK | [PorteArma.java](../../api/src/main/java/br/unitins/tp2/model/PorteArma.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/PorteArmaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [338](../modelagem/diagrama-de-classes.puml#L338) | `ARMA_CURTA_PORTE (1, "Arma curta de porte")` | OK | [PorteArma.java](../../api/src/main/java/br/unitins/tp2/model/PorteArma.java#L7) |
| [339](../modelagem/diagrama-de-classes.puml#L339) | `ARMA_LONGA_PORTATIL (2, "Arma longa portátil")` | OK | [PorteArma.java](../../api/src/main/java/br/unitins/tp2/model/PorteArma.java#L8) |

### ClassificacaoLegalPce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [342](../modelagem/diagrama-de-classes.puml#L342) | `ClassificacaoLegalPce` | OK | [ClassificacaoLegalPce.java](../../api/src/main/java/br/unitins/tp2/model/ClassificacaoLegalPce.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/ClassificacaoLegalPceConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [343](../modelagem/diagrama-de-classes.puml#L343) | `USO_PERMITIDO (1, "Uso permitido")` | OK | [ClassificacaoLegalPce.java](../../api/src/main/java/br/unitins/tp2/model/ClassificacaoLegalPce.java#L7) |
| [344](../modelagem/diagrama-de-classes.puml#L344) | `USO_RESTRITO (2, "Uso restrito")` | OK | [ClassificacaoLegalPce.java](../../api/src/main/java/br/unitins/tp2/model/ClassificacaoLegalPce.java#L8) |

### RegimeFuncionamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [347](../modelagem/diagrama-de-classes.puml#L347) | `RegimeFuncionamento` | OK | [RegimeFuncionamento.java](../../api/src/main/java/br/unitins/tp2/model/RegimeFuncionamento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/RegimeFuncionamentoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [348](../modelagem/diagrama-de-classes.puml#L348) | `REPETICAO (1, "Repetição")` | OK | [RegimeFuncionamento.java](../../api/src/main/java/br/unitins/tp2/model/RegimeFuncionamento.java#L7) |
| [349](../modelagem/diagrama-de-classes.puml#L349) | `SEMIAUTOMATICA (2, "Semiautomática")` | OK | [RegimeFuncionamento.java](../../api/src/main/java/br/unitins/tp2/model/RegimeFuncionamento.java#L8) |
| [350](../modelagem/diagrama-de-classes.puml#L350) | `TIRO_SIMPLES (3, "Tiro simples")` | DRIFT | [RegimeFuncionamento.java](../../api/src/main/java/br/unitins/tp2/model/RegimeFuncionamento.java#L9) · `TIRO_SIMPLES(3, "Tiro simples / monotiro")` |

### SistemaAcaoGatilho

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [353](../modelagem/diagrama-de-classes.puml#L353) | `SistemaAcaoGatilho` | OK | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/SistemaAcaoGatilhoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [354](../modelagem/diagrama-de-classes.puml#L354) | `ACAO_SIMPLES (1, "SA")` | DRIFT | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L7) · `ACAO_SIMPLES(1, "Ação simples - SA")` |
| [355](../modelagem/diagrama-de-classes.puml#L355) | `ACAO_DUPLA (2, "DAO")` | DRIFT | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L8) · `ACAO_DUPLA(2, "Ação dupla - DAO")` |
| [356](../modelagem/diagrama-de-classes.puml#L356) | `ACAO_SIMPLES_DUPLA (3, "SA/DA")` | DRIFT | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L9) · `ACAO_SIMPLES_DUPLA(3, "Ação simples e dupla - SA/DA")` |
| [357](../modelagem/diagrama-de-classes.puml#L357) | `STRIKER_FIRED (4, "Striker Fired")` | DRIFT | [SistemaAcaoGatilho.java](../../api/src/main/java/br/unitins/tp2/model/SistemaAcaoGatilho.java#L10) · `STRIKER_FIRED(4, "Striker Fired - percussor lançado")` |

### TipoAlimentacao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [360](../modelagem/diagrama-de-classes.puml#L360) | `TipoAlimentacao` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoAlimentacaoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [361](../modelagem/diagrama-de-classes.puml#L361) | `CARREGADOR_DESTACAVEL (1, "Carregador destacável")` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L7) |
| [362](../modelagem/diagrama-de-classes.puml#L362) | `TAMBOR_ROTATIVO (2, "Tambor rotativo")` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L8) |
| [363](../modelagem/diagrama-de-classes.puml#L363) | `TUBO_MAGAZINE (3, "Tubo armazenador")` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L9) |
| [364](../modelagem/diagrama-de-classes.puml#L364) | `CAMARA_DIRETA (4, "Câmara direta")` | OK | [TipoAlimentacao.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlimentacao.java#L10) |

### TipoAlmaCano

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [367](../modelagem/diagrama-de-classes.puml#L367) | `TipoAlmaCano` | OK | [TipoAlmaCano.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlmaCano.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoAlmaCanoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [368](../modelagem/diagrama-de-classes.puml#L368) | `RAIADA (1, "Alma raiada")` | OK | [TipoAlmaCano.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlmaCano.java#L7) |
| [369](../modelagem/diagrama-de-classes.puml#L369) | `LISA (2, "Alma lisa")` | OK | [TipoAlmaCano.java](../../api/src/main/java/br/unitins/tp2/model/TipoAlmaCano.java#L8) |

### SentidoRaias

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [372](../modelagem/diagrama-de-classes.puml#L372) | `SentidoRaias` | OK | [SentidoRaias.java](../../api/src/main/java/br/unitins/tp2/model/SentidoRaias.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/SentidoRaiasConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [373](../modelagem/diagrama-de-classes.puml#L373) | `DIREITA_DESTROGIRA (1, "Destrógira")` | DRIFT | [SentidoRaias.java](../../api/src/main/java/br/unitins/tp2/model/SentidoRaias.java#L7) · `DIREITA_DESTROGIRA(1, "Direita - destrógira")` |
| [374](../modelagem/diagrama-de-classes.puml#L374) | `ESQUERDA_SINISTROGIRA (2, "Sinistrógira")` | DRIFT | [SentidoRaias.java](../../api/src/main/java/br/unitins/tp2/model/SentidoRaias.java#L8) · `ESQUERDA_SINISTROGIRA(2, "Esquerda - sinistrógira")` |
| [375](../modelagem/diagrama-de-classes.puml#L375) | `NAO_APLICAVEL (3, "Não aplicável")` | OK | [SentidoRaias.java](../../api/src/main/java/br/unitins/tp2/model/SentidoRaias.java#L9) |

### TipoIgnicao

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [378](../modelagem/diagrama-de-classes.puml#L378) | `TipoIgnicao` | OK | [TipoIgnicao.java](../../api/src/main/java/br/unitins/tp2/model/TipoIgnicao.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoIgnicaoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [379](../modelagem/diagrama-de-classes.puml#L379) | `FOGO_CENTRAL (1, "Fogo central")` | OK | [TipoIgnicao.java](../../api/src/main/java/br/unitins/tp2/model/TipoIgnicao.java#L7) |
| [380](../modelagem/diagrama-de-classes.puml#L380) | `FOGO_CIRCULAR (2, "Fogo circular")` | DRIFT | [TipoIgnicao.java](../../api/src/main/java/br/unitins/tp2/model/TipoIgnicao.java#L8) · `FOGO_CIRCULAR(2, "Fogo circular - Rimfire")` |

### CategoriaMaterial

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [383](../modelagem/diagrama-de-classes.puml#L383) | `CategoriaMaterial` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/CategoriaMaterialConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [384](../modelagem/diagrama-de-classes.puml#L384) | `ACO_CARBONO (1, "Aço carbono")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L7) |
| [385](../modelagem/diagrama-de-classes.puml#L385) | `ACO_INOXIDAVEL (2, "Aço inoxidável")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L8) |
| [386](../modelagem/diagrama-de-classes.puml#L386) | `POLIMERO (3, "Polímero")` | DRIFT | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L9) · `POLIMERO(3, "Polímero de engenharia")` |
| [387](../modelagem/diagrama-de-classes.puml#L387) | `LIGA_ALUMINIO (4, "Liga de alumínio")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L10) |
| [388](../modelagem/diagrama-de-classes.puml#L388) | `MADEIRA_NOBRE (5, "Madeira de lei")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L11) |
| [389](../modelagem/diagrama-de-classes.puml#L389) | `TITANIO (6, "Titânio")` | OK | [CategoriaMaterial.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaMaterial.java#L12) |

### TipoMira

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [392](../modelagem/diagrama-de-classes.puml#L392) | `TipoMira` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoMiraConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [393](../modelagem/diagrama-de-classes.puml#L393) | `FIXA_TRES_PONTOS (1, "Fixa 3 pontos")` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L7) |
| [394](../modelagem/diagrama-de-classes.puml#L394) | `FIBRA_OPTICA (2, "Fibra óptica")` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L8) |
| [395](../modelagem/diagrama-de-classes.puml#L395) | `TRITIO_NOTURNA (3, "Trítio noturna")` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L9) |
| [396](../modelagem/diagrama-de-classes.puml#L396) | `MICROMETRICA_AJUSTAVEL (4, "Micrométrica")` | DRIFT | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L10) · `MICROMETRICA_AJUSTAVEL(4, "Micrométrica ajustável")` |
| [397](../modelagem/diagrama-de-classes.puml#L397) | `MASSA_PEROLA (5, "Massa em pérola")` | OK | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L11) |
| [398](../modelagem/diagrama-de-classes.puml#L398) | `OPTICS_READY (6, "Optics Ready")` | DRIFT | [TipoMira.java](../../api/src/main/java/br/unitins/tp2/model/TipoMira.java#L12) · `OPTICS_READY(6, "Optics Ready para Red Dot")` |

### DestrezaEmpunhadura

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [401](../modelagem/diagrama-de-classes.puml#L401) | `DestrezaEmpunhadura` | OK | [DestrezaEmpunhadura.java](../../api/src/main/java/br/unitins/tp2/model/DestrezaEmpunhadura.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/DestrezaEmpunhaduraConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [402](../modelagem/diagrama-de-classes.puml#L402) | `DESTRO (1, "Destro")` | OK | [DestrezaEmpunhadura.java](../../api/src/main/java/br/unitins/tp2/model/DestrezaEmpunhadura.java#L7) |
| [403](../modelagem/diagrama-de-classes.puml#L403) | `CANHOTO (2, "Canhoto")` | OK | [DestrezaEmpunhadura.java](../../api/src/main/java/br/unitins/tp2/model/DestrezaEmpunhadura.java#L8) |
| [404](../modelagem/diagrama-de-classes.puml#L404) | `AMBIDESTRO (3, "Ambidestro")` | OK | [DestrezaEmpunhadura.java](../../api/src/main/java/br/unitins/tp2/model/DestrezaEmpunhadura.java#L9) |

### MecanismoSeguranca

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [407](../modelagem/diagrama-de-classes.puml#L407) | `MecanismoSeguranca` | OK | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/MecanismoSegurancaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [408](../modelagem/diagrama-de-classes.puml#L408) | `TRAVA_PERCUSSOR (1, "Trava do percussor")` | DRIFT | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L7) · `TRAVA_PERCUSSOR(1, "Trava automática do percussor")` |
| [409](../modelagem/diagrama-de-classes.puml#L409) | `TRAVA_GATILHO (2, "Trava de gatilho")` | OK | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L8) |
| [410](../modelagem/diagrama-de-classes.puml#L410) | `TRAVA_MANUAL_EXTERNA (3, "Trava manual")` | DRIFT | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L9) · `TRAVA_MANUAL_EXTERNA(3, "Trava manual externa")` |
| [411](../modelagem/diagrama-de-classes.puml#L411) | `INDICADOR_CAMARA_CARREGADA (4, "Indicador de câmara")` | DRIFT | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L10) · `INDICADOR_CAMARA_CARREGADA(4, "Indicador de munição na câmara")` |
| [412](../modelagem/diagrama-de-classes.puml#L412) | `DECOCKER (5, "Decocker")` | DRIFT | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L11) · `DECOCKER(5, "Desarmador do cão - Decocker")` |
| [413](../modelagem/diagrama-de-classes.puml#L413) | `TRAVA_EMPUNHADURA (6, "Trava de empunhadura")` | OK | [MecanismoSeguranca.java](../../api/src/main/java/br/unitins/tp2/model/MecanismoSeguranca.java#L12) |

### StatusExemplarArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [416](../modelagem/diagrama-de-classes.puml#L416) | `StatusExemplarArma` | OK | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusExemplarArmaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [417](../modelagem/diagrama-de-classes.puml#L417) | `DISPONIVEL (1, "Disponível no cofre")` | OK | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L7) |
| [418](../modelagem/diagrama-de-classes.puml#L418) | `RESERVADO_APOS_PAGAMENTO (2, "Reservado após confirmação")` | DRIFT | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L8) · `RESERVADO_CHECKOUT(2, "Reservado em pedido")` |
| [419](../modelagem/diagrama-de-classes.puml#L419) | `ALOCADO_NF_EMITIDA (3, "NF emitida")` | DRIFT | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L9) · `ALOCADO_NF_EMITIDA(3, "Alocado com NF emitida")` |
| [420](../modelagem/diagrama-de-classes.puml#L420) | `ENTREGUE_TITULAR (4, "Entregue ao titular")` | OK | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L10) |
| [421](../modelagem/diagrama-de-classes.puml#L421) | `BLOQUEADO_AUDITORIA (5, "Bloqueado")` | DRIFT | [StatusExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/StatusExemplarArma.java#L11) · `BLOQUEADO_AUDITORIA(5, "Bloqueado para inspeção")` |

Java also defines `RESERVADO_CHECKOUT`.

### TransportadoraPce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [426](../modelagem/diagrama-de-classes.puml#L426) | `TransportadoraPce` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L18) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [427](../modelagem/diagrama-de-classes.puml#L427) | `- razaoSocial : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L20) |
| [428](../modelagem/diagrama-de-classes.puml#L428) | `- nomeFantasia : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L23) |
| [429](../modelagem/diagrama-de-classes.puml#L429) | `- cnpj : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L26) |
| [430](../modelagem/diagrama-de-classes.puml#L430) | `- numeroCrExercito : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L29) |
| [431](../modelagem/diagrama-de-classes.puml#L431) | `- validadeCrExercito : LocalDate` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L32) |
| [432](../modelagem/diagrama-de-classes.puml#L432) | `- regiaoMilitarVinculacao : String` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L35) |
| [433](../modelagem/diagrama-de-classes.puml#L433) | `- modalTransporte : ModalTransportePce` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L38) |
| [434](../modelagem/diagrama-de-classes.puml#L434) | `- codigoHomologacaoAnac : String [0..1]` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L41) |
| [435](../modelagem/diagrama-de-classes.puml#L435) | `- planoSegurancaAprovado : Boolean` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L44) |
| [436](../modelagem/diagrama-de-classes.puml#L436) | `- rastreamentoSatelitalAtivo : Boolean` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L47) |
| [437](../modelagem/diagrama-de-classes.puml#L437) | `- urlRastreioPadrao : String [0..1]` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L50) |
| [438](../modelagem/diagrama-de-classes.puml#L438) | `- valorBaseFrete : BigDecimal` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L53) |
| [439](../modelagem/diagrama-de-classes.puml#L439) | `- aliquotaSeguroPercentual : BigDecimal` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L56) |
| [440](../modelagem/diagrama-de-classes.puml#L440) | `- prazoMedioDiasUteis : Integer` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L59) |
| [441](../modelagem/diagrama-de-classes.puml#L441) | `- ativo : Boolean` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L62) |
| [442](../modelagem/diagrama-de-classes.puml#L442) | `- versao : Long <<Version>>` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L66) |

### UnidadeRetirada

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [445](../modelagem/diagrama-de-classes.puml#L445) | `UnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L13) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [446](../modelagem/diagrama-de-classes.puml#L446) | `- codigoUnidade : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L19) |
| [447](../modelagem/diagrama-de-classes.puml#L447) | `- nome : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L22) |
| [448](../modelagem/diagrama-de-classes.puml#L448) | `- tipoUnidade : TipoUnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L25) |
| [449](../modelagem/diagrama-de-classes.puml#L449) | `- cnpj : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L28) |
| [450](../modelagem/diagrama-de-classes.puml#L450) | `- numeroCrExercito : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L31) |
| [451](../modelagem/diagrama-de-classes.puml#L451) | `- siglaIataAeroporto : String [0..1]` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L34) |
| [452](../modelagem/diagrama-de-classes.puml#L452) | `- telefoneContato : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L37) |
| [453](../modelagem/diagrama-de-classes.puml#L453) | `- emailContato : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L40) |
| [454](../modelagem/diagrama-de-classes.puml#L454) | `- horarioAtendimento : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L43) |
| [455](../modelagem/diagrama-de-classes.puml#L455) | `- cep : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L46) |
| [456](../modelagem/diagrama-de-classes.puml#L456) | `- logradouro : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L49) |
| [457](../modelagem/diagrama-de-classes.puml#L457) | `- numero : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L52) |
| [458](../modelagem/diagrama-de-classes.puml#L458) | `- complemento : String [0..1]` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L55) |
| [459](../modelagem/diagrama-de-classes.puml#L459) | `- bairro : String` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L58) |
| [460](../modelagem/diagrama-de-classes.puml#L460) | `- taxaOperacionalRetirada : BigDecimal` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L61) |
| [461](../modelagem/diagrama-de-classes.puml#L461) | `- prazoDisponibilizacaoDiasUteis : Integer` | DRIFT | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L64) · `prazoDisponibilizacaoDias` |
| [462](../modelagem/diagrama-de-classes.puml#L462) | `- ativo : Boolean` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L67) |
| [463](../modelagem/diagrama-de-classes.puml#L463) | `- versao : Long <<Version>>` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L71) |

### ModalTransportePce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [466](../modelagem/diagrama-de-classes.puml#L466) | `ModalTransportePce` | OK | [ModalTransportePce.java](../../api/src/main/java/br/unitins/tp2/model/ModalTransportePce.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/ModalTransportePceConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [467](../modelagem/diagrama-de-classes.puml#L467) | `RODOVIARIO_ESPECIALIZADO_PCE (1, "Rodoviário com CR de PCE")` | DRIFT | [ModalTransportePce.java](../../api/src/main/java/br/unitins/tp2/model/ModalTransportePce.java#L7) · `RODOVIARIO_ESPECIALIZADO_PCE(1, "Rodoviário especializado com CR de PCE")` |
| [468](../modelagem/diagrama-de-classes.puml#L468) | `AEREO_CARGA_CONTROLADA (2, "Aéreo ANAC RBAC 175")` | DRIFT | [ModalTransportePce.java](../../api/src/main/java/br/unitins/tp2/model/ModalTransportePce.java#L8) · `AEREO_CARGA_CONTROLADA(2, "Aéreo de carga controlada - ANAC RBAC 175")` |

### TipoUnidadeRetirada

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [471](../modelagem/diagrama-de-classes.puml#L471) | `TipoUnidadeRetirada` | OK | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoUnidadeRetiradaConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [472](../modelagem/diagrama-de-classes.puml#L472) | `LOJA_FISICA_MATRIZ_FILIAL (1, "Loja física própria")` | OK | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L7) |
| [473](../modelagem/diagrama-de-classes.puml#L473) | `ARMARIA_PARCEIRA_CREDENCIADA (2, "Armaria parceira")` | DRIFT | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L8) · `ARMARIA_PARCEIRA_CREDENCIADA(2, "Armaria parceira credenciada")` |
| [474](../modelagem/diagrama-de-classes.puml#L474) | `CLUBE_TIRO_CONVENIADO (3, "Clube de tiro conveniado")` | OK | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L9) |
| [475](../modelagem/diagrama-de-classes.puml#L475) | `TERMINAL_CARGAS_AEROPORTO_TECA (4, "Terminal aéreo - TECA")` | DRIFT | [TipoUnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/TipoUnidadeRetirada.java#L10) · `TERMINAL_CARGAS_AEROPORTO_TECA(4, "Terminal de cargas aéreas - TECA")` |

### ProcessoConformidade

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [480](../modelagem/diagrama-de-classes.puml#L480) | `ProcessoConformidade` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L19) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [481](../modelagem/diagrama-de-classes.puml#L481) | `- protocoloInterno : String` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L29) |
| [482](../modelagem/diagrama-de-classes.puml#L482) | `- orgaoRegulador : OrgaoRegulador` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L32) |
| [483](../modelagem/diagrama-de-classes.puml#L483) | `- faseAtual : FaseConformidadeLegal` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L35) |
| [484](../modelagem/diagrama-de-classes.puml#L484) | `- protocoloComunicacaoVenda48h : String [0..1]` | DRIFT | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L38) · `protocoloVenda48h` |
| [485](../modelagem/diagrama-de-classes.puml#L485) | `- vendaComunicadaOrgaoEm : Instant [0..1]` | DRIFT | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L41) · `vendaComunicadaEm` |
| [486](../modelagem/diagrama-de-classes.puml#L486) | `- prazoLimiteComunicacao48h : Instant [0..1]` | DRIFT | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L44) · `prazoLimite48h` |
| [487](../modelagem/diagrama-de-classes.puml#L487) | `- aprovadoParaEntregaEm : Instant [0..1]` | DRIFT | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L47) · `aprovadoEntregaEm` |
| [488](../modelagem/diagrama-de-classes.puml#L488) | `- parecerGeral : String [0..1]` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L50) |
| [489](../modelagem/diagrama-de-classes.puml#L489) | `- versao : Long <<Version>>` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L54) |

### DocumentoConformidade

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [492](../modelagem/diagrama-de-classes.puml#L492) | `DocumentoConformidade` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L14) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [ValidadorDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorDocumentoLegal.java) |
| [493](../modelagem/diagrama-de-classes.puml#L493) | `- tipoDocumento : TipoDocumentoLegal` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L24) |
| [494](../modelagem/diagrama-de-classes.puml#L494) | `- numeroDocumento : String` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L27) |
| [495](../modelagem/diagrama-de-classes.puml#L495) | `- orgaoEmissor : OrgaoRegulador` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L30) |
| [496](../modelagem/diagrama-de-classes.puml#L496) | `- ufEmissora : String [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L33) |
| [497](../modelagem/diagrama-de-classes.puml#L497) | `- dataEmissao : LocalDate` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L36) |
| [498](../modelagem/diagrama-de-classes.puml#L498) | `- dataValidade : LocalDate [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L39) |
| [499](../modelagem/diagrama-de-classes.puml#L499) | `- arquivoUrl : String [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L42) |
| [500](../modelagem/diagrama-de-classes.puml#L500) | `- nomeArquivo : String [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L45) |
| [501](../modelagem/diagrama-de-classes.puml#L501) | `- mimeType : String [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L48) |
| [502](../modelagem/diagrama-de-classes.puml#L502) | `- statusValidacao : StatusValidacaoDocumento` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L51) |
| [503](../modelagem/diagrama-de-classes.puml#L503) | `- numeroEnvio : Integer` | MISSING | No field with this name on the class or its ancestors. |
| [504](../modelagem/diagrama-de-classes.puml#L504) | `- motivoRejeicao : String [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L54) |
| [505](../modelagem/diagrama-de-classes.puml#L505) | `- submetidoEm : Instant` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L57) |
| [506](../modelagem/diagrama-de-classes.puml#L506) | `- avaliadoEm : Instant [0..1]` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L60) |
| [507](../modelagem/diagrama-de-classes.puml#L507) | `- versao : Long <<Version>>` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L64) |

### NotaFiscalPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [510](../modelagem/diagrama-de-classes.puml#L510) | `NotaFiscalPedido` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L14) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [511](../modelagem/diagrama-de-classes.puml#L511) | `- numeroNota : String` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L24) |
| [512](../modelagem/diagrama-de-classes.puml#L512) | `- serieNota : String` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L27) |
| [513](../modelagem/diagrama-de-classes.puml#L513) | `- chaveAcessoNfe : String` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L30) |
| [514](../modelagem/diagrama-de-classes.puml#L514) | `- codigoAutenticidade : String [0..1]` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L33) |
| [515](../modelagem/diagrama-de-classes.puml#L515) | `- cfop : String` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L36) |
| [516](../modelagem/diagrama-de-classes.puml#L516) | `- valorProdutos : BigDecimal` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L39) |
| [517](../modelagem/diagrama-de-classes.puml#L517) | `- valorTotalNota : BigDecimal` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L42) |
| [518](../modelagem/diagrama-de-classes.puml#L518) | `- emitidaEm : Instant` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L45) |
| [519](../modelagem/diagrama-de-classes.puml#L519) | `- danfeUrl : String [0..1]` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L48) |

### GuiaTrafegoLogistica

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [522](../modelagem/diagrama-de-classes.puml#L522) | `GuiaTrafegoLogistica` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [523](../modelagem/diagrama-de-classes.puml#L523) | `- numeroGuia : String` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L23) |
| [524](../modelagem/diagrama-de-classes.puml#L524) | `- tipoGuia : TipoGuiaTransito` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L26) |
| [525](../modelagem/diagrama-de-classes.puml#L525) | `- orgaoEmissor : OrgaoRegulador` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L29) |
| [526](../modelagem/diagrama-de-classes.puml#L526) | `- codigoVerificacaoEletronica : String` | DRIFT | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L32) · `codigoVerificacao` |
| [527](../modelagem/diagrama-de-classes.puml#L527) | `- origemTrajeto : String` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L35) |
| [528](../modelagem/diagrama-de-classes.puml#L528) | `- destinoAcervo : String` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L38) |
| [529](../modelagem/diagrama-de-classes.puml#L529) | `- numerosSerieAcobertados : String` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L41) |
| [530](../modelagem/diagrama-de-classes.puml#L530) | `- validaDe : LocalDate` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L44) |
| [531](../modelagem/diagrama-de-classes.puml#L531) | `- validaAte : LocalDate` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L47) |
| [532](../modelagem/diagrama-de-classes.puml#L532) | `- armaDesmuniciadaConfirmada : Boolean` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L50) |
| [533](../modelagem/diagrama-de-classes.puml#L533) | `- arquivoGuiaUrl : String [0..1]` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L53) |
| [534](../modelagem/diagrama-de-classes.puml#L534) | `- conferidaEm : Instant [0..1]` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L56) |

### ValidadorDocumentoLegal

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [537](../modelagem/diagrama-de-classes.puml#L537) | `ValidadorDocumentoLegal` | OK | [ValidadorDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorDocumentoLegal.java#L8) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [AuthService.java](../../api/src/main/java/br/unitins/tp2/service/AuthService.java) |
| [538](../modelagem/diagrama-de-classes.puml#L538) | `+ validarFormatoEVigencia(doc : DocumentoConformidade) : void` | DRIFT | [ValidadorDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorDocumentoLegal.java#L14) · `void validarFormatoEVigencia(DocumentoConformidade doc, LocalDate hoje)` |

### ValidadorFormatoSinarmSigma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [541](../modelagem/diagrama-de-classes.puml#L541) | `ValidadorFormatoSinarmSigma` | OK | [ValidadorFormatoSinarmSigma.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorFormatoSinarmSigma.java#L20) · no peer reference in the scanned layers |
| [542](../modelagem/diagrama-de-classes.puml#L542) | `+ validarFormatoEVigencia(doc : DocumentoConformidade) : void` | DRIFT | [ValidadorFormatoSinarmSigma.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorFormatoSinarmSigma.java#L144) · `void validarFormatoEVigencia(DocumentoConformidade doc, LocalDate hoje)` |

### OrgaoRegulador

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [545](../modelagem/diagrama-de-classes.puml#L545) | `OrgaoRegulador` | OK | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/OrgaoReguladorConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [546](../modelagem/diagrama-de-classes.puml#L546) | `POLICIA_FEDERAL_SINARM (1, "PF - SINARM")` | DRIFT | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L7) · `POLICIA_FEDERAL_SINARM(1, "Polícia Federal - SINARM")` |
| [547](../modelagem/diagrama-de-classes.puml#L547) | `POLICIA_FEDERAL_SINARM_CAC (2, "PF - Sinarm-CAC")` | DRIFT | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L8) · `POLICIA_FEDERAL_SINARM_CAC(2, "Polícia Federal - Sinarm-CAC")` |
| [548](../modelagem/diagrama-de-classes.puml#L548) | `EXERCITO_SIGMA_DFPC (3, "Exército - SIGMA / DFPC")` | DRIFT | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L9) · `EXERCITO_SIGMA_DFPC(3, "Exército Brasileiro - SIGMA / DFPC")` |
| [549](../modelagem/diagrama-de-classes.puml#L549) | `SECRETARIA_SEGURANCA_PUBLICA (4, "SSP / Órgão Emissor")` | DRIFT | [OrgaoRegulador.java](../../api/src/main/java/br/unitins/tp2/model/OrgaoRegulador.java#L10) · `SECRETARIA_SEGURANCA_PUBLICA(4, "Secretaria de Segurança Pública / Órgão Emissor")` |

### FaseConformidadeLegal

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [552](../modelagem/diagrama-de-classes.puml#L552) | `FaseConformidadeLegal` | OK | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/FaseConformidadeLegalConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [553](../modelagem/diagrama-de-classes.puml#L553) | `AGUARDANDO_AUTORIZACAO_COMPRA (1, "Aguardando Autorização")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L7) · `AGUARDANDO_AUTORIZACAO_COMPRA(1, "Aguardando Autorização de Aquisição")` |
| [554](../modelagem/diagrama-de-classes.puml#L554) | `EM_ANALISE_AUTORIZACAO (2, "Em análise da Autorização")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L8) · `EM_ANALISE_AUTORIZACAO(2, "Em análise da Autorização de Aquisição")` |
| [555](../modelagem/diagrama-de-classes.puml#L555) | `AGUARDANDO_FATURAMENTO_E_SERIE (3, "Aguardando NF e série")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L9) · `AGUARDANDO_FATURAMENTO_E_SERIE(3, "Autorizado - aguardando NF e nº de série")` |
| [556](../modelagem/diagrama-de-classes.puml#L556) | `AGUARDANDO_CRAF_E_GUIA_CLIENTE (4, "Aguardando CRAF e GT")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L10) · `AGUARDANDO_CRAF_E_GUIA_CLIENTE(4, "NF emitida - aguardando CRAF e Guia de Tráfego")` |
| [557](../modelagem/diagrama-de-classes.puml#L557) | `EM_ANALISE_CRAF_E_GUIA (5, "Em análise CRAF e GT")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L11) · `EM_ANALISE_CRAF_E_GUIA(5, "Em análise final de CRAF e Guia de Tráfego")` |
| [558](../modelagem/diagrama-de-classes.puml#L558) | `LIBERADO_PARA_EXPEDICAO_RETIRADA (6, "Liberado para entrega")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L12) · `LIBERADO_PARA_EXPEDICAO_RETIRADA(6, "Conformidade aprovada para retirada/envio")` |
| [559](../modelagem/diagrama-de-classes.puml#L559) | `REPROVADO_DOCUMENTACAO (7, "Reprovado")` | DRIFT | [FaseConformidadeLegal.java](../../api/src/main/java/br/unitins/tp2/model/FaseConformidadeLegal.java#L13) · `REPROVADO_DOCUMENTACAO(7, "Documentação reprovada")` |
| [560](../modelagem/diagrama-de-classes.puml#L560) | `CORRECAO_INICIAL_SOLICITADA (8, "Corrigir arquivo inicial")` | MISSING | No enum constant with this name. |
| [561](../modelagem/diagrama-de-classes.puml#L561) | `CORRECAO_REGISTRO_SOLICITADA (9, "Corrigir arquivo de registro")` | MISSING | No enum constant with this name. |

### TipoDocumentoLegal

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [564](../modelagem/diagrama-de-classes.puml#L564) | `TipoDocumentoLegal` | OK | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoDocumentoLegalConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [565](../modelagem/diagrama-de-classes.puml#L565) | `DOCUMENTO_IDENTIDADE_OFICIAL (1, "RG / CIN / CNH")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L7) · `DOCUMENTO_IDENTIDADE_OFICIAL(1, "Documento oficial com foto - RG/CIN/CNH")` |
| [566](../modelagem/diagrama-de-classes.puml#L566) | `COMPROVANTE_RESIDENCIA_ACERVO (2, "Comprovante de guarda")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L8) · `COMPROVANTE_RESIDENCIA_ACERVO(2, "Comprovante de residência / local de guarda")` |
| [567](../modelagem/diagrama-de-classes.puml#L567) | `CREDENCIAL_CR_OU_FUNCIONAL (3, "CR ou Funcional")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L9) · `CREDENCIAL_CR_OU_FUNCIONAL(3, "Certificado de Registro CR ou Funcional")` |
| [568](../modelagem/diagrama-de-classes.puml#L568) | `AUTORIZACAO_AQUISICAO (4, "Autorização de Aquisição")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L10) · `AUTORIZACAO_AQUISICAO(4, "Autorização prévia de aquisição PF/Exército")` |
| [569](../modelagem/diagrama-de-classes.puml#L569) | `CERTIFICADO_REGISTRO_CRAF (5, "CRAF")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L11) · `CERTIFICADO_REGISTRO_CRAF(5, "Certificado de Registro de Arma de Fogo - CRAF")` |
| [570](../modelagem/diagrama-de-classes.puml#L570) | `GUIA_TRAFEGO_TRANSITO (6, "Guia de Tráfego - GT")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L12) · `GUIA_TRAFEGO_TRANSITO(6, "Guia de Tráfego / Guia de Trânsito - GT")` |
| [571](../modelagem/diagrama-de-classes.puml#L571) | `TERMO_RETIRADA_ASSINADO (7, "Termo de recebimento")` | DRIFT | [TipoDocumentoLegal.java](../../api/src/main/java/br/unitins/tp2/model/TipoDocumentoLegal.java#L13) · `TERMO_RETIRADA_ASSINADO(7, "Termo de recebimento presencial assinado")` |

### StatusValidacaoDocumento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [574](../modelagem/diagrama-de-classes.puml#L574) | `StatusValidacaoDocumento` | OK | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusValidacaoDocumentoConverter.java) · referenced by [ClientePortalService.java](../../api/src/main/java/br/unitins/tp2/service/ClientePortalService.java), [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [575](../modelagem/diagrama-de-classes.puml#L575) | `PENDENTE_ENVIO (1, "Pendente")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L7) · `PENDENTE_ENVIO(1, "Pendente de envio")` |
| [576](../modelagem/diagrama-de-classes.puml#L576) | `EM_ANALISE (2, "Em análise")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L8) · `EM_ANALISE(2, "Submetido para análise")` |
| [577](../modelagem/diagrama-de-classes.puml#L577) | `APROVADO (3, "Aprovado")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L9) · `APROVADO(3, "Formato e vigência aprovados")` |
| [578](../modelagem/diagrama-de-classes.puml#L578) | `RECUSADO (4, "Recusado")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L10) · `RECUSADO(4, "Recusado - pendência documental")` |
| [579](../modelagem/diagrama-de-classes.puml#L579) | `EXPIRADO (5, "Expirado")` | DRIFT | [StatusValidacaoDocumento.java](../../api/src/main/java/br/unitins/tp2/model/StatusValidacaoDocumento.java#L11) · `EXPIRADO(5, "Documento com validade vencida")` |

### TipoGuiaTransito

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [582](../modelagem/diagrama-de-classes.puml#L582) | `TipoGuiaTransito` | OK | [TipoGuiaTransito.java](../../api/src/main/java/br/unitins/tp2/model/TipoGuiaTransito.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoGuiaTransitoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [583](../modelagem/diagrama-de-classes.puml#L583) | `GUIA_TRANSITO_PF_SINARM (1, "Guia de Trânsito PF")` | DRIFT | [TipoGuiaTransito.java](../../api/src/main/java/br/unitins/tp2/model/TipoGuiaTransito.java#L7) · `GUIA_TRANSITO_PF_SINARM(1, "Guia de Trânsito - Polícia Federal SINARM")` |
| [584](../modelagem/diagrama-de-classes.puml#L584) | `GUIA_TRAFEGO_SINARM_CAC (2, "Guia de Tráfego Sinarm-CAC")` | DRIFT | [TipoGuiaTransito.java](../../api/src/main/java/br/unitins/tp2/model/TipoGuiaTransito.java#L8) · `GUIA_TRAFEGO_SINARM_CAC(2, "Guia de Tráfego - Sinarm-CAC")` |
| [585](../modelagem/diagrama-de-classes.puml#L585) | `GUIA_TRAFEGO_REMESSA_COLOG (3, "GT Remessa Comercial PCE")` | DRIFT | [TipoGuiaTransito.java](../../api/src/main/java/br/unitins/tp2/model/TipoGuiaTransito.java#L9) · `GUIA_TRAFEGO_REMESSA_COLOG(3, "Guia de Tráfego de Remessa Comercial PCE")` |

### Cupom

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [590](../modelagem/diagrama-de-classes.puml#L590) | `Cupom` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [591](../modelagem/diagrama-de-classes.puml#L591) | `- codigo : String` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L15) |
| [592](../modelagem/diagrama-de-classes.puml#L592) | `- descricao : String [0..1]` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L18) |
| [593](../modelagem/diagrama-de-classes.puml#L593) | `- tipoDesconto : TipoDesconto` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L21) |
| [594](../modelagem/diagrama-de-classes.puml#L594) | `- valorDesconto : BigDecimal` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L24) |
| [595](../modelagem/diagrama-de-classes.puml#L595) | `- valorMinimoPedido : BigDecimal` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L27) |
| [596](../modelagem/diagrama-de-classes.puml#L596) | `- limiteUsos : Integer [0..1]` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L30) |
| [597](../modelagem/diagrama-de-classes.puml#L597) | `- quantidadeUsada : Integer` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L33) |
| [598](../modelagem/diagrama-de-classes.puml#L598) | `- validoDe : Instant` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L36) |
| [599](../modelagem/diagrama-de-classes.puml#L599) | `- validoAte : Instant` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L39) |
| [600](../modelagem/diagrama-de-classes.puml#L600) | `- ativo : Boolean` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L42) |
| [601](../modelagem/diagrama-de-classes.puml#L601) | `- versao : Long <<Version>>` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L46) |
| [602](../modelagem/diagrama-de-classes.puml#L602) | `+ estaVigente(agora : Instant) : boolean` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L47) · `boolean estaVigente(Instant agora)` |
| [603](../modelagem/diagrama-de-classes.puml#L603) | `+ calcularDesconto(subtotal : BigDecimal) : BigDecimal` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L54) · `BigDecimal calcularDesconto(BigDecimal subtotal)` |

### Pedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [606](../modelagem/diagrama-de-classes.puml#L606) | `Pedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L23) · referenced by [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java), [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [607](../modelagem/diagrama-de-classes.puml#L607) | `- retiradaAgendadaPara : Instant [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [608](../modelagem/diagrama-de-classes.puml#L608) | `- codigoPedido : String` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L41) |
| [609](../modelagem/diagrama-de-classes.puml#L609) | `- chaveCheckout : UUID` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L44) |
| [610](../modelagem/diagrama-de-classes.puml#L610) | `- requisicaoHash : String` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L47) |
| [611](../modelagem/diagrama-de-classes.puml#L611) | `- status : StatusPedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L50) |
| [612](../modelagem/diagrama-de-classes.puml#L612) | `- modalidadeEntrega : ModalidadeEntregaPce` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L53) |
| [613](../modelagem/diagrama-de-classes.puml#L613) | `- valorDesconto : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L56) |
| [614](../modelagem/diagrama-de-classes.puml#L614) | `- codigoCupomSnapshot : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L59) |
| [615](../modelagem/diagrama-de-classes.puml#L615) | `- frete : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L62) |
| [616](../modelagem/diagrama-de-classes.puml#L616) | `- valorSeguroPce : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L65) |
| [617](../modelagem/diagrama-de-classes.puml#L617) | `- prazoEstimadoDiasUteis : Integer` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L68) |
| [618](../modelagem/diagrama-de-classes.puml#L618) | `- transportadoraSnapshot : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L71) |
| [619](../modelagem/diagrama-de-classes.puml#L619) | `- unidadeRetiradaSnapshot : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L74) |
| [620](../modelagem/diagrama-de-classes.puml#L620) | `- codigoRastreio : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L77) |
| [621](../modelagem/diagrama-de-classes.puml#L621) | `- declaracaoTermosLegaisAceita : Boolean` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L80) |
| [622](../modelagem/diagrama-de-classes.puml#L622) | `- criadoEm : Instant` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L83) |
| [623](../modelagem/diagrama-de-classes.puml#L623) | `- expiraPagamentoEm : Instant` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L86) |
| [624](../modelagem/diagrama-de-classes.puml#L624) | `- pagoEm : Instant [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L89) |
| [625](../modelagem/diagrama-de-classes.puml#L625) | `- liberadoLogisticaEm : Instant [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L92) |
| [626](../modelagem/diagrama-de-classes.puml#L626) | `- entregueEm : Instant [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L95) |
| [627](../modelagem/diagrama-de-classes.puml#L627) | `- recebedorNomeTitular : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L98) |
| [628](../modelagem/diagrama-de-classes.puml#L628) | `- recebedorCpfVerificado : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L101) |
| [629](../modelagem/diagrama-de-classes.puml#L629) | `- estornadoEm : Instant [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L104) |
| [630](../modelagem/diagrama-de-classes.puml#L630) | `- motivoCancelamentoEstorno : String [0..1]` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L107) |
| [631](../modelagem/diagrama-de-classes.puml#L631) | `- versao : Long <<Version>>` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L111) |
| [632](../modelagem/diagrama-de-classes.puml#L632) | `+ getSubtotal() : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L137) · `BigDecimal getSubtotal()` |
| [633](../modelagem/diagrama-de-classes.puml#L633) | `+ getTotal() : BigDecimal` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L144) · `BigDecimal getTotal()` |

### ItemPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [636](../modelagem/diagrama-de-classes.puml#L636) | `ItemPedido` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L18) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java) |
| [637](../modelagem/diagrama-de-classes.puml#L637) | `- skuSnapshot : String` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L28) |
| [638](../modelagem/diagrama-de-classes.puml#L638) | `- nomeProdutoSnapshot : String` | MISSING | No field with this name on the class or its ancestors. |
| [639](../modelagem/diagrama-de-classes.puml#L639) | `- modeloSnapshot : String [0..1]` | DRIFT | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L34) · `private String` |
| [640](../modelagem/diagrama-de-classes.puml#L640) | `- marcaSnapshot : String [0..1]` | DRIFT | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L37) · `private String` |
| [641](../modelagem/diagrama-de-classes.puml#L641) | `- calibreSnapshot : String [0..1]` | DRIFT | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L40) · `private String` |
| [642](../modelagem/diagrama-de-classes.puml#L642) | `- classificacaoLegalSnapshot : ClassificacaoLegalPce [0..1]` | DRIFT | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L43) · `private ClassificacaoLegalPce` |
| [643](../modelagem/diagrama-de-classes.puml#L643) | `- acabamentoSnapshot : String [0..1]` | DRIFT | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L46) · `private String` |
| [644](../modelagem/diagrama-de-classes.puml#L644) | `- quantidade : Integer` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L49) |
| [645](../modelagem/diagrama-de-classes.puml#L645) | `- precoUnitario : BigDecimal` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L52) |
| [646](../modelagem/diagrama-de-classes.puml#L646) | `+ getSubtotal() : BigDecimal` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L57) · `BigDecimal getSubtotal()` |

### AlocacaoExemplarPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [649](../modelagem/diagrama-de-classes.puml#L649) | `AlocacaoExemplarPedido` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L13) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java) |
| [650](../modelagem/diagrama-de-classes.puml#L650) | `- liberadaEm : Instant [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [651](../modelagem/diagrama-de-classes.puml#L651) | `- numeroSerieSnapshot : String` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L27) |
| [652](../modelagem/diagrama-de-classes.puml#L652) | `- alocadoEm : Instant` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L30) |

### EnderecoGuardaSnapshot

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [655](../modelagem/diagrama-de-classes.puml#L655) | `EnderecoGuardaSnapshot` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L7) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [656](../modelagem/diagrama-de-classes.puml#L656) | `- destinatarioTitular : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L9) |
| [657](../modelagem/diagrama-de-classes.puml#L657) | `- cpfTitular : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L12) |
| [658](../modelagem/diagrama-de-classes.puml#L658) | `- cep : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L15) |
| [659](../modelagem/diagrama-de-classes.puml#L659) | `- logradouro : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L18) |
| [660](../modelagem/diagrama-de-classes.puml#L660) | `- numero : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L21) |
| [661](../modelagem/diagrama-de-classes.puml#L661) | `- complemento : String [0..1]` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L24) |
| [662](../modelagem/diagrama-de-classes.puml#L662) | `- bairro : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L27) |
| [663](../modelagem/diagrama-de-classes.puml#L663) | `- municipio : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L30) |
| [664](../modelagem/diagrama-de-classes.puml#L664) | `- uf : String` | OK | [EnderecoGuardaSnapshot.java](../../api/src/main/java/br/unitins/tp2/model/EnderecoGuardaSnapshot.java#L33) |

### Pagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [667](../modelagem/diagrama-de-classes.puml#L667) | `Pagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L15) · referenced by [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java), [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [668](../modelagem/diagrama-de-classes.puml#L668) | `- chaveIdempotencia : UUID` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L21) |
| [669](../modelagem/diagrama-de-classes.puml#L669) | `- provedor : ProvedorPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L24) |
| [670](../modelagem/diagrama-de-classes.puml#L670) | `- forma : FormaPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L27) |
| [671](../modelagem/diagrama-de-classes.puml#L671) | `- status : StatusPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L30) |
| [672](../modelagem/diagrama-de-classes.puml#L672) | `- valor : BigDecimal` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L33) |
| [673](../modelagem/diagrama-de-classes.puml#L673) | `- valorCentavos : Long` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L36) |
| [674](../modelagem/diagrama-de-classes.puml#L674) | `- moeda : String` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L39) |
| [675](../modelagem/diagrama-de-classes.puml#L675) | `- stripePaymentIntentId : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L42) |
| [676](../modelagem/diagrama-de-classes.puml#L676) | `- stripeCheckoutSessionId : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L45) |
| [677](../modelagem/diagrama-de-classes.puml#L677) | `- stripeChargeId : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L48) |
| [678](../modelagem/diagrama-de-classes.puml#L678) | `- stripeRefundId : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L51) |
| [679](../modelagem/diagrama-de-classes.puml#L679) | `- bandeiraCartao : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L57) |
| [680](../modelagem/diagrama-de-classes.puml#L680) | `- ultimosQuatroDigitos : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L60) |
| [681](../modelagem/diagrama-de-classes.puml#L681) | `- comprovanteUrl : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L63) |
| [682](../modelagem/diagrama-de-classes.puml#L682) | `- codigoErroGateway : String [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L66) |
| [683](../modelagem/diagrama-de-classes.puml#L683) | `- processadoEm : Instant [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L69) |
| [684](../modelagem/diagrama-de-classes.puml#L684) | `- estornadoEm : Instant [0..1]` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L72) |
| [685](../modelagem/diagrama-de-classes.puml#L685) | `- versao : Long <<Version>>` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L76) |

### EventoWebhookPagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [688](../modelagem/diagrama-de-classes.puml#L688) | `EventoWebhookPagamento` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L12) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [689](../modelagem/diagrama-de-classes.puml#L689) | `- provedor : ProvedorPagamento` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L18) |
| [690](../modelagem/diagrama-de-classes.puml#L690) | `- eventoExternoId : String` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L21) |
| [691](../modelagem/diagrama-de-classes.puml#L691) | `- tipoEvento : String` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L24) |
| [692](../modelagem/diagrama-de-classes.puml#L692) | `- assinaturaValida : Boolean` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L27) |
| [693](../modelagem/diagrama-de-classes.puml#L693) | `- payloadHash : String` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L30) |
| [694](../modelagem/diagrama-de-classes.puml#L694) | `- statusProcessamento : StatusProcessamentoWebhook` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L33) |
| [695](../modelagem/diagrama-de-classes.puml#L695) | `- recebidoEm : Instant` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L36) |
| [696](../modelagem/diagrama-de-classes.puml#L696) | `- processadoEm : Instant [0..1]` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L39) |

### EventoPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [699](../modelagem/diagrama-de-classes.puml#L699) | `EventoPedido` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L12) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [700](../modelagem/diagrama-de-classes.puml#L700) | `- statusAnterior : StatusPedido [0..1]` | MISSING | No field with this name on the class or its ancestors. |
| [701](../modelagem/diagrama-de-classes.puml#L701) | `- origem : String` | MISSING | No field with this name on the class or its ancestors. |
| [702](../modelagem/diagrama-de-classes.puml#L702) | `- status : StatusPedido` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L22) |
| [703](../modelagem/diagrama-de-classes.puml#L703) | `- ocorridoEm : Instant` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L25) |
| [704](../modelagem/diagrama-de-classes.puml#L704) | `- etapa : String` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L28) |
| [705](../modelagem/diagrama-de-classes.puml#L705) | `- descricao : String` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L31) |

### AvaliacaoArma

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [708](../modelagem/diagrama-de-classes.puml#L708) | `AvaliacaoArma` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L12) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java) |
| [709](../modelagem/diagrama-de-classes.puml#L709) | `- nota : Integer` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L26) |
| [710](../modelagem/diagrama-de-classes.puml#L710) | `- titulo : String [0..1]` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L29) |
| [711](../modelagem/diagrama-de-classes.puml#L711) | `- comentario : String [0..1]` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L32) |
| [712](../modelagem/diagrama-de-classes.puml#L712) | `- visivel : Boolean` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L35) |
| [713](../modelagem/diagrama-de-classes.puml#L713) | `- versao : Long <<Version>>` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L39) |

### PagamentoGateway

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [716](../modelagem/diagrama-de-classes.puml#L716) | `PagamentoGateway` | OK | [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java#L8) · referenced by [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java), [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java) |
| [717](../modelagem/diagrama-de-classes.puml#L717) | `+ criarIntencaoPagamento(pedido : Pedido, forma : FormaPagamento) : Pagamento` | DRIFT | [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java#L9) · `Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado)` |
| [718](../modelagem/diagrama-de-classes.puml#L718) | `+ estornarPagamento(pagamento : Pagamento, motivo : String) : void` | OK | [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java#L10) · `void estornarPagamento(Pagamento pagamento, String motivo)` |

### StripePagamentoGateway

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [721](../modelagem/diagrama-de-classes.puml#L721) | `StripePagamentoGateway` | OK | [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java#L27) · referenced by [StripeCheckoutTesteGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripeCheckoutTesteGateway.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [722](../modelagem/diagrama-de-classes.puml#L722) | `+ criarIntencaoPagamento(pedido : Pedido, forma : FormaPagamento) : Pagamento` | DRIFT | [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java#L46) · `Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado)` |
| [723](../modelagem/diagrama-de-classes.puml#L723) | `+ estornarPagamento(pagamento : Pagamento, motivo : String) : void` | OK | [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java#L98) · `void estornarPagamento(Pagamento pagamento, String motivo)` |

### SimuladorPagamentoGateway

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [726](../modelagem/diagrama-de-classes.puml#L726) | `SimuladorPagamentoGateway` | OK | [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java#L14) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [727](../modelagem/diagrama-de-classes.puml#L727) | `+ criarIntencaoPagamento(pedido : Pedido, forma : FormaPagamento) : Pagamento` | DRIFT | [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java#L17) · `Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado)` |
| [728](../modelagem/diagrama-de-classes.puml#L728) | `+ estornarPagamento(pagamento : Pagamento, motivo : String) : void` | OK | [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java#L46) · `void estornarPagamento(Pagamento pagamento, String motivo)` |

### ModalidadeEntregaPce

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [731](../modelagem/diagrama-de-classes.puml#L731) | `ModalidadeEntregaPce` | OK | [ModalidadeEntregaPce.java](../../api/src/main/java/br/unitins/tp2/model/ModalidadeEntregaPce.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/ModalidadeEntregaPceConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [732](../modelagem/diagrama-de-classes.puml#L732) | `RETIRADA_PRESENCIAL_UNIDADE (1, "Retirada em loja/clube")` | DRIFT | [ModalidadeEntregaPce.java](../../api/src/main/java/br/unitins/tp2/model/ModalidadeEntregaPce.java#L7) · `RETIRADA_PRESENCIAL_UNIDADE(1, "Retirada presencial em loja/clube credenciado")` |
| [733](../modelagem/diagrama-de-classes.puml#L733) | `RETIRADA_TERMINAL_AEREO_TECA (2, "Retirada em TECA aéreo")` | DRIFT | [ModalidadeEntregaPce.java](../../api/src/main/java/br/unitins/tp2/model/ModalidadeEntregaPce.java#L8) · `RETIRADA_TERMINAL_AEREO_TECA(2, "Retirada presencial em terminal aéreo - TECA")` |
| [734](../modelagem/diagrama-de-classes.puml#L734) | `ENTREGA_TRANSPORTADORA_CR_PCE (3, "Transportadora CR de PCE")` | DRIFT | [ModalidadeEntregaPce.java](../../api/src/main/java/br/unitins/tp2/model/ModalidadeEntregaPce.java#L9) · `ENTREGA_TRANSPORTADORA_CR_PCE(3, "Entrega por transportadora com CR de PCE")` |

### StatusPedido

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [737](../modelagem/diagrama-de-classes.puml#L737) | `StatusPedido` | OK | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusPedidoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java) |
| [738](../modelagem/diagrama-de-classes.puml#L738) | `AGUARDANDO_PAGAMENTO (1, "Aguardando pagamento")` | OK | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L7) |
| [739](../modelagem/diagrama-de-classes.puml#L739) | `PAGO_AGUARDANDO_DOCUMENTOS (2, "Pago - aguardando docs")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L8) · `PAGO_AGUARDANDO_DOCUMENTOS(2, "Pago - aguardando Autorização de Aquisição")` |
| [740](../modelagem/diagrama-de-classes.puml#L740) | `EM_ANALISE_COMPLIANCE (3, "Em análise compliance")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L9) · `EM_ANALISE_COMPLIANCE(3, "Em análise documental de compliance")` |
| [741](../modelagem/diagrama-de-classes.puml#L741) | `FATURADO_AGUARDANDO_CRAF_GT (4, "NF emitida - aguardando CRAF/GT")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L10) · `FATURADO_AGUARDANDO_CRAF_GT(4, "NF emitida - aguardando CRAF e Guia de Tráfego")` |
| [742](../modelagem/diagrama-de-classes.puml#L742) | `PRONTO_PARA_RETIRADA (5, "Pronto para retirada")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L11) · `PRONTO_PARA_RETIRADA(5, "Pronto para retirada presencial pelo titular")` |
| [743](../modelagem/diagrama-de-classes.puml#L743) | `EM_TRANSITO_PCE (6, "Em trânsito PCE")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L12) · `EM_TRANSITO_PCE(6, "Em trânsito por transportadora credenciada PCE")` |
| [744](../modelagem/diagrama-de-classes.puml#L744) | `ENTREGUE_AO_TITULAR (7, "Entregue ao titular")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L13) · `ENTREGUE_AO_TITULAR(7, "Entregue e assinado pelo titular")` |
| [745](../modelagem/diagrama-de-classes.puml#L745) | `CANCELADO (8, "Cancelado")` | OK | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L14) |
| [746](../modelagem/diagrama-de-classes.puml#L746) | `EXPIRADO (9, "Expirado")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L15) · `EXPIRADO(9, "Expirado por falta de pagamento")` |
| [747](../modelagem/diagrama-de-classes.puml#L747) | `REEMBOLSADO (10, "Reembolsado")` | DRIFT | [StatusPedido.java](../../api/src/main/java/br/unitins/tp2/model/StatusPedido.java#L16) · `REEMBOLSADO(10, "Reembolsado / Estornado")` |

### ProvedorPagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [750](../modelagem/diagrama-de-classes.puml#L750) | `ProvedorPagamento` | OK | [ProvedorPagamento.java](../../api/src/main/java/br/unitins/tp2/model/ProvedorPagamento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/ProvedorPagamentoConverter.java) · referenced by [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java), [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java) |
| [751](../modelagem/diagrama-de-classes.puml#L751) | `STRIPE (1, "Stripe Payments")` | OK | [ProvedorPagamento.java](../../api/src/main/java/br/unitins/tp2/model/ProvedorPagamento.java#L7) |
| [752](../modelagem/diagrama-de-classes.puml#L752) | `SIMULADOR_DEV_TEST (2, "Confirmação interna sem cobrança")` | DRIFT | [ProvedorPagamento.java](../../api/src/main/java/br/unitins/tp2/model/ProvedorPagamento.java#L8) · `SIMULADOR_DEV_TEST(2, "Processamento eletrônico integrado")` |

### FormaPagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [755](../modelagem/diagrama-de-classes.puml#L755) | `FormaPagamento` | OK | [FormaPagamento.java](../../api/src/main/java/br/unitins/tp2/model/FormaPagamento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/FormaPagamentoConverter.java) · referenced by [PagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/PagamentoGateway.java), [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [756](../modelagem/diagrama-de-classes.puml#L756) | `CARTAO_CREDITO (1, "Cartão via Stripe")` | DRIFT | [FormaPagamento.java](../../api/src/main/java/br/unitins/tp2/model/FormaPagamento.java#L7) · `CARTAO_CREDITO(1, "Cartão de crédito via Stripe")` |
| [757](../modelagem/diagrama-de-classes.puml#L757) | `PIX (2, "PIX")` | OK | [FormaPagamento.java](../../api/src/main/java/br/unitins/tp2/model/FormaPagamento.java#L8) |
| [758](../modelagem/diagrama-de-classes.puml#L758) | `BOLETO (3, "Boleto")` | DRIFT | [FormaPagamento.java](../../api/src/main/java/br/unitins/tp2/model/FormaPagamento.java#L9) · `BOLETO(3, "Boleto bancário")` |

### StatusPagamento

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [761](../modelagem/diagrama-de-classes.puml#L761) | `StatusPagamento` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusPagamentoConverter.java) · referenced by [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java), [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java) |
| [762](../modelagem/diagrama-de-classes.puml#L762) | `PENDENTE (1, "Pendente")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L7) |
| [763](../modelagem/diagrama-de-classes.puml#L763) | `PROCESSANDO (2, "Processando")` | DRIFT | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L8) · `PROCESSANDO(2, "Em processamento no gateway")` |
| [764](../modelagem/diagrama-de-classes.puml#L764) | `APROVADO (3, "Aprovado")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L9) |
| [765](../modelagem/diagrama-de-classes.puml#L765) | `RECUSADO (4, "Recusado")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L10) |
| [766](../modelagem/diagrama-de-classes.puml#L766) | `CANCELADO (5, "Cancelado")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L11) |
| [767](../modelagem/diagrama-de-classes.puml#L767) | `ESTORNADO (6, "Estornado")` | OK | [StatusPagamento.java](../../api/src/main/java/br/unitins/tp2/model/StatusPagamento.java#L12) |

### StatusProcessamentoWebhook

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [770](../modelagem/diagrama-de-classes.puml#L770) | `StatusProcessamentoWebhook` | OK | [StatusProcessamentoWebhook.java](../../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/StatusProcessamentoWebhookConverter.java) · referenced by [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java), [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java) |
| [771](../modelagem/diagrama-de-classes.puml#L771) | `PROCESSADO (1, "Processado")` | DRIFT | [StatusProcessamentoWebhook.java](../../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java#L7) · `PROCESSADO(1, "Processado com sucesso")` |
| [772](../modelagem/diagrama-de-classes.puml#L772) | `IGNORADO_DUPLICADO (2, "Duplicado")` | DRIFT | [StatusProcessamentoWebhook.java](../../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java#L8) · `IGNORADO_DUPLICADO(2, "Ignorado por idempotência")` |
| [773](../modelagem/diagrama-de-classes.puml#L773) | `REJEITADO_ASSINATURA (3, "Assinatura inválida")` | OK | [StatusProcessamentoWebhook.java](../../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java#L9) |

Java also defines `AGUARDANDO_RECONCILIACAO`.

### TipoDesconto

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [776](../modelagem/diagrama-de-classes.puml#L776) | `TipoDesconto` | OK | [TipoDesconto.java](../../api/src/main/java/br/unitins/tp2/model/TipoDesconto.java#L6) · [converter](../../api/src/main/java/br/unitins/tp2/model/converterjpa/TipoDescontoConverter.java) · referenced by [CatalogoService.java](../../api/src/main/java/br/unitins/tp2/service/CatalogoService.java), [AdminDominioService.java](../../api/src/main/java/br/unitins/tp2/service/AdminDominioService.java) |
| [777](../modelagem/diagrama-de-classes.puml#L777) | `PERCENTUAL (1, "Percentual")` | OK | [TipoDesconto.java](../../api/src/main/java/br/unitins/tp2/model/TipoDesconto.java#L7) |
| [778](../modelagem/diagrama-de-classes.puml#L778) | `VALOR_FIXO (2, "Valor fixo")` | DRIFT | [TipoDesconto.java](../../api/src/main/java/br/unitins/tp2/model/TipoDesconto.java#L8) · `VALOR_FIXO(2, "Valor fixo em BRL")` |

### Relationships

| Line | Element | Result | Evidence |
| ---: | --- | --- | --- |
| [783](../modelagem/diagrama-de-classes.puml#L783) | `DefaultEntity <\|-- Pessoa` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java) |
| [784](../modelagem/diagrama-de-classes.puml#L784) | `DefaultEntity <\|-- Usuario` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java) |
| [785](../modelagem/diagrama-de-classes.puml#L785) | `DefaultEntity <\|-- TelefonePessoa` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java) |
| [786](../modelagem/diagrama-de-classes.puml#L786) | `DefaultEntity <\|-- CredencialHabilitacao` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java) |
| [787](../modelagem/diagrama-de-classes.puml#L787) | `DefaultEntity <\|-- Endereco` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java) |
| [788](../modelagem/diagrama-de-classes.puml#L788) | `DefaultEntity <\|-- Estado` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java) |
| [789](../modelagem/diagrama-de-classes.puml#L789) | `DefaultEntity <\|-- Municipio` | OK | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java) |
| [790](../modelagem/diagrama-de-classes.puml#L790) | `DefaultEntity <\|-- Desejo` | OK | [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java) |
| [791](../modelagem/diagrama-de-classes.puml#L791) | `DefaultEntity <\|-- Pais` | OK | [Pais.java](../../api/src/main/java/br/unitins/tp2/model/Pais.java) |
| [792](../modelagem/diagrama-de-classes.puml#L792) | `DefaultEntity <\|-- Marca` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java) |
| [793](../modelagem/diagrama-de-classes.puml#L793) | `DefaultEntity <\|-- CategoriaArma` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java) |
| [794](../modelagem/diagrama-de-classes.puml#L794) | `DefaultEntity <\|-- Calibre` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java) |
| [795](../modelagem/diagrama-de-classes.puml#L795) | `DefaultEntity <\|-- MaterialConstrucao` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java) |
| [796](../modelagem/diagrama-de-classes.puml#L796) | `DefaultEntity <\|-- AcabamentoSuperficial` | OK | [AcabamentoSuperficial.java](../../api/src/main/java/br/unitins/tp2/model/AcabamentoSuperficial.java) |
| [797](../modelagem/diagrama-de-classes.puml#L797) | `DefaultEntity <\|-- SistemaMira` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java) |
| [798](../modelagem/diagrama-de-classes.puml#L798) | `DefaultEntity <\|-- Acessorio` | MISSING | `Acessorio` |
| [799](../modelagem/diagrama-de-classes.puml#L799) | `DefaultEntity <\|-- Arma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java) |
| [800](../modelagem/diagrama-de-classes.puml#L800) | `DefaultEntity <\|-- ExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java) |
| [801](../modelagem/diagrama-de-classes.puml#L801) | `DefaultEntity <\|-- ImagemArma` | OK | [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java) |
| [802](../modelagem/diagrama-de-classes.puml#L802) | `DefaultEntity <\|-- TransportadoraPce` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java) |
| [803](../modelagem/diagrama-de-classes.puml#L803) | `DefaultEntity <\|-- UnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java) |
| [804](../modelagem/diagrama-de-classes.puml#L804) | `DefaultEntity <\|-- ProcessoConformidade` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) |
| [805](../modelagem/diagrama-de-classes.puml#L805) | `DefaultEntity <\|-- DocumentoConformidade` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java) |
| [806](../modelagem/diagrama-de-classes.puml#L806) | `DefaultEntity <\|-- NotaFiscalPedido` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java) |
| [807](../modelagem/diagrama-de-classes.puml#L807) | `DefaultEntity <\|-- GuiaTrafegoLogistica` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java) |
| [808](../modelagem/diagrama-de-classes.puml#L808) | `DefaultEntity <\|-- Cupom` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java) |
| [809](../modelagem/diagrama-de-classes.puml#L809) | `DefaultEntity <\|-- Pedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java) |
| [810](../modelagem/diagrama-de-classes.puml#L810) | `DefaultEntity <\|-- ItemPedido` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java) |
| [811](../modelagem/diagrama-de-classes.puml#L811) | `DefaultEntity <\|-- AlocacaoExemplarPedido` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java) |
| [812](../modelagem/diagrama-de-classes.puml#L812) | `DefaultEntity <\|-- Pagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java) |
| [813](../modelagem/diagrama-de-classes.puml#L813) | `DefaultEntity <\|-- EventoWebhookPagamento` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java) |
| [814](../modelagem/diagrama-de-classes.puml#L814) | `DefaultEntity <\|-- EventoPedido` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java) |
| [815](../modelagem/diagrama-de-classes.puml#L815) | `DefaultEntity <\|-- AvaliacaoArma` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java) |
| [817](../modelagem/diagrama-de-classes.puml#L817) | `Pessoa <\|-- Cliente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java) |
| [818](../modelagem/diagrama-de-classes.puml#L818) | `Pessoa <\|-- Administrador` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java) |
| [821](../modelagem/diagrama-de-classes.puml#L821) | `Pessoa "1" *-- "0..*" TelefonePessoa : possui` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L51) `telefones`, [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L14) `pessoa` |
| [822](../modelagem/diagrama-de-classes.puml#L822) | `Cliente "1" *-- "0..*" CredencialHabilitacao : habilitaSeCom` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L34) `credenciais`, [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L16) `cliente` |
| [823](../modelagem/diagrama-de-classes.puml#L823) | `Cliente "1" *-- "1..*" Endereco : mantemGuardaEm` | PARTIAL | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L38) `enderecos`, [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L14) `cliente`. JPA does not establish all displayed bounds. |
| [824](../modelagem/diagrama-de-classes.puml#L824) | `Arma "1" *-- "0..*" ImagemArma : galeria` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L170) `imagens`, [ImagemArma.java](../../api/src/main/java/br/unitins/tp2/model/ImagemArma.java#L14) `arma` |
| [825](../modelagem/diagrama-de-classes.puml#L825) | `Pedido "1" *-- "1..*" ItemPedido : contemItens` | PARTIAL | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L118) `itens`, [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L21) `pedido`. JPA does not establish all displayed bounds. |
| [826](../modelagem/diagrama-de-classes.puml#L826) | `ItemPedido "1" *-- "0..*" AlocacaoExemplarPedido : vinculaSeries` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L56) `exemplaresAlocados`, [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L16) `itemPedido` |
| [827](../modelagem/diagrama-de-classes.puml#L827) | `Pedido "1" *-- "1" EnderecoGuardaSnapshot : congelaEndereco` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L114) `enderecoGuarda` |
| [828](../modelagem/diagrama-de-classes.puml#L828) | `Pedido "1" *-- "0..1" ProcessoConformidade : abreDossie` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L121) `conformidade`, [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L22) `pedido` |
| [829](../modelagem/diagrama-de-classes.puml#L829) | `ProcessoConformidade "1" *-- "0..*" DocumentoConformidade : reuneDocumentos` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L58) `documentos`, [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L17) `processoConformidade` |
| [830](../modelagem/diagrama-de-classes.puml#L830) | `Pedido "1" *-- "0..1" NotaFiscalPedido : faturaCom` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L124) `notaFiscal`, [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L17) `pedido` |
| [831](../modelagem/diagrama-de-classes.puml#L831) | `Pedido "1" *-- "0..*" GuiaTrafegoLogistica : exigeGuias` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L128) `guiasTrafego`, [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L16) `pedido` |
| [832](../modelagem/diagrama-de-classes.puml#L832) | `Pedido "1" *-- "0..*" Pagamento : registraTentativas` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L132) `pagamentos`, [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L18) `pedido` |
| [833](../modelagem/diagrama-de-classes.puml#L833) | `Pedido "1" *-- "1..*" EventoPedido : registraHistorico` | PARTIAL | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L136) `eventos`, [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L15) `pedido`. JPA does not establish all displayed bounds. |
| [836](../modelagem/diagrama-de-classes.puml#L836) | `UnidadeRetirada "0..1" o-- "0..*" Administrador : lotaEquipe` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L17) `unidadeRetirada` |
| [837](../modelagem/diagrama-de-classes.puml#L837) | `CategoriaArma "1" o-- "0..*" Arma : classifica` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L33) `categoria` |
| [838](../modelagem/diagrama-de-classes.puml#L838) | `Arma "1" o-- "0..*" ExemplarArma : agrupaNoCofre` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L16) `arma` |
| [839](../modelagem/diagrama-de-classes.puml#L839) | `TransportadoraPce "0..*" o-- "1..*" Estado : cobreUfs` | PARTIAL | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L72) `estadosAtendidos`. JPA does not establish all displayed bounds. |
| [842](../modelagem/diagrama-de-classes.puml#L842) | `Pessoa "1" -- "1" Usuario : contaAcesso` | PARTIAL | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L54) `usuario`, [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L23) `pessoa`. The FK guarantees one person per user, while a person row need not have a corresponding user row. |
| [843](../modelagem/diagrama-de-classes.puml#L843) | `Pessoa "0..*" --> "0..1" Estado : rgUf` | OK | [Pessoa.java](../../api/src/main/java/br/unitins/tp2/model/Pessoa.java#L25) `rgUf` |
| [844](../modelagem/diagrama-de-classes.puml#L844) | `Municipio "1..*" --> "1" Estado : pertenceA` | PARTIAL | [Municipio.java](../../api/src/main/java/br/unitins/tp2/model/Municipio.java#L14) `estado`. JPA does not establish all displayed bounds. |
| [845](../modelagem/diagrama-de-classes.puml#L845) | `Endereco "0..*" --> "1" Municipio : localizaSeEm` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L18) `municipio` |
| [846](../modelagem/diagrama-de-classes.puml#L846) | `UnidadeRetirada "0..*" --> "1" Municipio : sediadaEm` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L16) `municipio` |
| [847](../modelagem/diagrama-de-classes.puml#L847) | `Pais "1" <-- "0..*" Marca : paisOrigem` | OK | [Marca.java](../../api/src/main/java/br/unitins/tp2/model/Marca.java#L15) `paisOrigem` |
| [848](../modelagem/diagrama-de-classes.puml#L848) | `Pais "1" <-- "0..*" Arma : paisFabricacao` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L41) `paisFabricacao` |
| [849](../modelagem/diagrama-de-classes.puml#L849) | `Marca "1" <-- "0..*" Arma : fabricante` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L29) `marca` |
| [850](../modelagem/diagrama-de-classes.puml#L850) | `Calibre "1" <-- "0..*" Arma : calibre` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L37) `calibre` |
| [851](../modelagem/diagrama-de-classes.puml#L851) | `MaterialConstrucao "1" <-- "0..*" Arma : materialArmacao` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L45) `materialArmacao` |
| [852](../modelagem/diagrama-de-classes.puml#L852) | `MaterialConstrucao "1" <-- "0..*" Arma : materialCanoFerrolho` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L49) `materialCanoFerrolho` |
| [853](../modelagem/diagrama-de-classes.puml#L853) | `AcabamentoSuperficial "1" <-- "0..*" Arma : acabamento` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L53) `acabamento` |
| [854](../modelagem/diagrama-de-classes.puml#L854) | `SistemaMira "0..1" <-- "0..*" Arma : sistemaMira` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L57) `sistemaMira` |
| [855](../modelagem/diagrama-de-classes.puml#L855) | `Cliente "0..1" <-- "0..*" Desejo : favorita` | PARTIAL | [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java#L13) `cliente`. JPA does not establish all displayed bounds. |
| [856](../modelagem/diagrama-de-classes.puml#L856) | `Desejo "0..*" --> "1" Arma : armaDesejada` | OK | [Desejo.java](../../api/src/main/java/br/unitins/tp2/model/Desejo.java#L17) `arma` |
| [857](../modelagem/diagrama-de-classes.puml#L857) | `Cliente "1" <-- "0..*" Pedido : realiza` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L26) `cliente` |
| [858](../modelagem/diagrama-de-classes.puml#L858) | `TransportadoraPce "0..1" <-- "0..*" Pedido : transportadoPor` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L30) `transportadoraPce` |
| [859](../modelagem/diagrama-de-classes.puml#L859) | `UnidadeRetirada "0..1" <-- "0..*" Pedido : retiradoEm` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L34) `unidadeRetirada` |
| [860](../modelagem/diagrama-de-classes.puml#L860) | `Cupom "0..1" <-- "0..*" Pedido : aplicaDesconto` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L38) `cupom` |
| [861](../modelagem/diagrama-de-classes.puml#L861) | `ItemPedido "0..*" --> "0..1" Arma : item serializado` | PARTIAL | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L25) `arma`. JPA does not establish all displayed bounds. |
| [862](../modelagem/diagrama-de-classes.puml#L862) | `ItemPedido "0..*" --> "0..1" Acessorio : item simples` | MISSING | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java), `Acessorio` |
| [863](../modelagem/diagrama-de-classes.puml#L863) | `AlocacaoExemplarPedido "0..*" --> "1" ExemplarArma : exemplarFisico` | OK | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L20) `exemplarArma` |
| [864](../modelagem/diagrama-de-classes.puml#L864) | `AlocacaoExemplarPedido "0..*" --> "0..1" Administrador : conferidoPor` | PARTIAL | [AlocacaoExemplarPedido.java](../../api/src/main/java/br/unitins/tp2/model/AlocacaoExemplarPedido.java#L24) `alocadoPorAdmin`. JPA does not establish all displayed bounds. |
| [865](../modelagem/diagrama-de-classes.puml#L865) | `ProcessoConformidade "0..*" --> "0..1" Administrador : analistaResponsavel` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L26) `analistaAdmin` |
| [866](../modelagem/diagrama-de-classes.puml#L866) | `DocumentoConformidade "0..*" --> "0..1" Administrador : avaliadoPor` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L21) `avaliadoPorAdmin` |
| [867](../modelagem/diagrama-de-classes.puml#L867) | `NotaFiscalPedido "0..*" --> "1" Administrador : emitidaPor` | OK | [NotaFiscalPedido.java](../../api/src/main/java/br/unitins/tp2/model/NotaFiscalPedido.java#L21) `emitidaPorAdmin` |
| [868](../modelagem/diagrama-de-classes.puml#L868) | `GuiaTrafegoLogistica "0..*" --> "0..1" Administrador : conferidaPor` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L20) `conferidaPorAdmin` |
| [869](../modelagem/diagrama-de-classes.puml#L869) | `EventoPedido "0..*" --> "0..1" Administrador : responsavelInterno` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L19) `responsavelAdmin` |
| [870](../modelagem/diagrama-de-classes.puml#L870) | `EventoWebhookPagamento "0..*" --> "0..1" Pagamento : reconcilia` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L15) `pagamento` |
| [871](../modelagem/diagrama-de-classes.puml#L871) | `AvaliacaoArma "0..*" --> "1" Cliente : autor` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L19) `cliente` |
| [872](../modelagem/diagrama-de-classes.puml#L872) | `AvaliacaoArma "0..*" --> "1" Arma : armaAvaliada` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L15) `arma` |
| [873](../modelagem/diagrama-de-classes.puml#L873) | `AvaliacaoArma "0..*" --> "1" Pedido : compraVerificada` | OK | [AvaliacaoArma.java](../../api/src/main/java/br/unitins/tp2/model/AvaliacaoArma.java#L23) `pedido` |
| [876](../modelagem/diagrama-de-classes.puml#L876) | `StripePagamentoGateway ..\|> PagamentoGateway` | OK | [StripePagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/StripePagamentoGateway.java) |
| [877](../modelagem/diagrama-de-classes.puml#L877) | `SimuladorPagamentoGateway ..\|> PagamentoGateway` | OK | [SimuladorPagamentoGateway.java](../../api/src/main/java/br/unitins/tp2/service/SimuladorPagamentoGateway.java) |
| [878](../modelagem/diagrama-de-classes.puml#L878) | `ValidadorFormatoSinarmSigma ..\|> ValidadorDocumentoLegal` | OK | [ValidadorFormatoSinarmSigma.java](../../api/src/main/java/br/unitins/tp2/validation/ValidadorFormatoSinarmSigma.java) |
| [881](../modelagem/diagrama-de-classes.puml#L881) | `Pagamento ..> PagamentoGateway : processadoVia` | PARTIAL | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java) and [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java). The service owns this dependency. |
| [882](../modelagem/diagrama-de-classes.puml#L882) | `ProcessoConformidade ..> ValidadorDocumentoLegal : solicitaValidacao` | PARTIAL | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java) and [PedidoComplianceService.java](../../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java). The service owns this dependency. |
| [883](../modelagem/diagrama-de-classes.puml#L883) | `Usuario ..> PerfilUsuario : usuario_perfil (1..*)` | PARTIAL | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L51). Collection exists. The stated bounds are not guaranteed by the mapping. |
| [884](../modelagem/diagrama-de-classes.puml#L884) | `Usuario ..> StatusContaUsuario` | OK | [Usuario.java](../../api/src/main/java/br/unitins/tp2/model/Usuario.java#L38) |
| [885](../modelagem/diagrama-de-classes.puml#L885) | `Administrador ..> CargoAdministrativo` | OK | [Administrador.java](../../api/src/main/java/br/unitins/tp2/model/Administrador.java#L23) |
| [886](../modelagem/diagrama-de-classes.puml#L886) | `Cliente ..> CategoriaAdquirente` | OK | [Cliente.java](../../api/src/main/java/br/unitins/tp2/model/Cliente.java#L27) |
| [887](../modelagem/diagrama-de-classes.puml#L887) | `CredencialHabilitacao ..> TipoCredencialHabilitacao` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L19) |
| [888](../modelagem/diagrama-de-classes.puml#L888) | `CredencialHabilitacao ..> OrgaoRegulador` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L25) |
| [889](../modelagem/diagrama-de-classes.puml#L889) | `CredencialHabilitacao ..> StatusValidacaoDocumento` | OK | [CredencialHabilitacao.java](../../api/src/main/java/br/unitins/tp2/model/CredencialHabilitacao.java#L43) |
| [890](../modelagem/diagrama-de-classes.puml#L890) | `TelefonePessoa ..> TipoTelefone` | OK | [TelefonePessoa.java](../../api/src/main/java/br/unitins/tp2/model/TelefonePessoa.java#L23) |
| [891](../modelagem/diagrama-de-classes.puml#L891) | `Endereco ..> TipoEnderecoCliente` | OK | [Endereco.java](../../api/src/main/java/br/unitins/tp2/model/Endereco.java#L42) |
| [892](../modelagem/diagrama-de-classes.puml#L892) | `Estado ..> Regiao` | OK | [Estado.java](../../api/src/main/java/br/unitins/tp2/model/Estado.java#L17) |
| [893](../modelagem/diagrama-de-classes.puml#L893) | `CategoriaArma ..> PorteArma` | OK | [CategoriaArma.java](../../api/src/main/java/br/unitins/tp2/model/CategoriaArma.java#L21) |
| [894](../modelagem/diagrama-de-classes.puml#L894) | `Calibre ..> TipoIgnicao` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L34) |
| [895](../modelagem/diagrama-de-classes.puml#L895) | `Calibre ..> TipoAlmaCano` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L37) |
| [896](../modelagem/diagrama-de-classes.puml#L896) | `Calibre ..> ClassificacaoLegalPce` | OK | [Calibre.java](../../api/src/main/java/br/unitins/tp2/model/Calibre.java#L40) |
| [897](../modelagem/diagrama-de-classes.puml#L897) | `MaterialConstrucao ..> CategoriaMaterial` | OK | [MaterialConstrucao.java](../../api/src/main/java/br/unitins/tp2/model/MaterialConstrucao.java#L15) |
| [898](../modelagem/diagrama-de-classes.puml#L898) | `SistemaMira ..> TipoMira` | OK | [SistemaMira.java](../../api/src/main/java/br/unitins/tp2/model/SistemaMira.java#L18) |
| [899](../modelagem/diagrama-de-classes.puml#L899) | `Arma ..> EspecieArma` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L72) |
| [900](../modelagem/diagrama-de-classes.puml#L900) | `Arma ..> ClassificacaoLegalPce` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L75) |
| [901](../modelagem/diagrama-de-classes.puml#L901) | `Arma ..> RegimeFuncionamento` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L78) |
| [902](../modelagem/diagrama-de-classes.puml#L902) | `Arma ..> SistemaAcaoGatilho` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L81) |
| [903](../modelagem/diagrama-de-classes.puml#L903) | `Arma ..> TipoAlimentacao` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L84) |
| [904](../modelagem/diagrama-de-classes.puml#L904) | `Arma ..> TipoAlmaCano` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L87) |
| [905](../modelagem/diagrama-de-classes.puml#L905) | `Arma ..> SentidoRaias` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L93) |
| [906](../modelagem/diagrama-de-classes.puml#L906) | `Arma ..> DestrezaEmpunhadura` | OK | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L126) |
| [907](../modelagem/diagrama-de-classes.puml#L907) | `Arma ..> MecanismoSeguranca : arma_seguranca (1..6)` | PARTIAL | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L160). Collection exists. The stated bounds are not guaranteed by the mapping. |
| [908](../modelagem/diagrama-de-classes.puml#L908) | `Arma ..> CategoriaAdquirente : arma_perfil_adquirente (1..8)` | PARTIAL | [Arma.java](../../api/src/main/java/br/unitins/tp2/model/Arma.java#L166). Collection exists. The stated bounds are not guaranteed by the mapping. |
| [909](../modelagem/diagrama-de-classes.puml#L909) | `ExemplarArma ..> StatusExemplarArma` | OK | [ExemplarArma.java](../../api/src/main/java/br/unitins/tp2/model/ExemplarArma.java#L37) |
| [910](../modelagem/diagrama-de-classes.puml#L910) | `TransportadoraPce ..> ModalTransportePce` | OK | [TransportadoraPce.java](../../api/src/main/java/br/unitins/tp2/model/TransportadoraPce.java#L38) |
| [911](../modelagem/diagrama-de-classes.puml#L911) | `UnidadeRetirada ..> TipoUnidadeRetirada` | OK | [UnidadeRetirada.java](../../api/src/main/java/br/unitins/tp2/model/UnidadeRetirada.java#L25) |
| [912](../modelagem/diagrama-de-classes.puml#L912) | `ProcessoConformidade ..> OrgaoRegulador` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L32) |
| [913](../modelagem/diagrama-de-classes.puml#L913) | `ProcessoConformidade ..> FaseConformidadeLegal` | OK | [ProcessoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/ProcessoConformidade.java#L35) |
| [914](../modelagem/diagrama-de-classes.puml#L914) | `DocumentoConformidade ..> TipoDocumentoLegal` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L24) |
| [915](../modelagem/diagrama-de-classes.puml#L915) | `DocumentoConformidade ..> OrgaoRegulador` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L30) |
| [916](../modelagem/diagrama-de-classes.puml#L916) | `DocumentoConformidade ..> StatusValidacaoDocumento` | OK | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java#L51) |
| [917](../modelagem/diagrama-de-classes.puml#L917) | `GuiaTrafegoLogistica ..> TipoGuiaTransito` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L26) |
| [918](../modelagem/diagrama-de-classes.puml#L918) | `GuiaTrafegoLogistica ..> OrgaoRegulador` | OK | [GuiaTrafegoLogistica.java](../../api/src/main/java/br/unitins/tp2/model/GuiaTrafegoLogistica.java#L29) |
| [919](../modelagem/diagrama-de-classes.puml#L919) | `Cupom ..> TipoDesconto` | OK | [Cupom.java](../../api/src/main/java/br/unitins/tp2/model/Cupom.java#L21) |
| [920](../modelagem/diagrama-de-classes.puml#L920) | `Pedido ..> StatusPedido` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L50) |
| [921](../modelagem/diagrama-de-classes.puml#L921) | `Pedido ..> ModalidadeEntregaPce` | OK | [Pedido.java](../../api/src/main/java/br/unitins/tp2/model/Pedido.java#L53) |
| [922](../modelagem/diagrama-de-classes.puml#L922) | `ItemPedido ..> ClassificacaoLegalPce` | OK | [ItemPedido.java](../../api/src/main/java/br/unitins/tp2/model/ItemPedido.java#L43) |
| [923](../modelagem/diagrama-de-classes.puml#L923) | `EventoPedido ..> StatusPedido` | OK | [EventoPedido.java](../../api/src/main/java/br/unitins/tp2/model/EventoPedido.java#L22) |
| [924](../modelagem/diagrama-de-classes.puml#L924) | `Pagamento ..> ProvedorPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L24) |
| [925](../modelagem/diagrama-de-classes.puml#L925) | `Pagamento ..> FormaPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L27) |
| [926](../modelagem/diagrama-de-classes.puml#L926) | `Pagamento ..> StatusPagamento` | OK | [Pagamento.java](../../api/src/main/java/br/unitins/tp2/model/Pagamento.java#L30) |
| [927](../modelagem/diagrama-de-classes.puml#L927) | `EventoWebhookPagamento ..> ProvedorPagamento` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L18) |
| [928](../modelagem/diagrama-de-classes.puml#L928) | `EventoWebhookPagamento ..> StatusProcessamentoWebhook` | OK | [EventoWebhookPagamento.java](../../api/src/main/java/br/unitins/tp2/model/EventoWebhookPagamento.java#L33) |
| [939](../modelagem/diagrama-de-classes.puml#L939) | `DocumentoConformidade "0..1" --> "0..1" DocumentoConformidade : substitui envio anterior >` | MISSING | [DocumentoConformidade.java](../../api/src/main/java/br/unitins/tp2/model/DocumentoConformidade.java) |
