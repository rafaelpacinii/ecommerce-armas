# Especificação Técnica e Regras de Negócio — Plataforma de E-commerce de Armas de Fogo (Brasil)

> Documentação funcional, compliance regulatório, fluxos operacionais e arquitetura de pedidos para comércio eletrônico de Produtos Controlados pelo Exército (PCE).

## 1. Visão Geral e Enquadramento Regulatório

Esta especificação define os fluxos operacionais, as regras de negócio, o compliance documental e a arquitetura logística da plataforma de comércio eletrônico voltada à venda legalizada de armas de fogo, munições e acessórios no território brasileiro.

A operação da plataforma observa integralmente a Lei nº 10.826/2003 (Estatuto do Desarmamento), o Decreto nº 11.615/2023 e as normas complementares da [Polícia Federal](https://www.gov.br/pf/pt-br/assuntos/armas) e do Exército Brasileiro (CR de comércio do estabelecimento).

**Regra fundamental de operação:** a aprovação do pagamento no checkout realiza exclusivamente a **reserva da unidade no cofre da loja**. Nenhum produto controlado é faturado em definitivo ou expedido logo após a confirmação financeira; a emissão da Nota Fiscal com número de série e a liberação logística ficam estritamente condicionadas à validação da Autorização de Aquisição e do registro oficial da arma (CRAF).

No cenário regulatório vigente, a [Polícia Federal](https://www.gov.br/pf/pt-br/assuntos/armas) centraliza o controle das aquisições em dois blocos:

- **SINARM — Defesa Pessoal:** abrange cidadãos comuns, agentes de segurança pública, órgãos públicos e empresas de segurança privada.
- **SINARM-CAC / Portal PF:** abrange Colecionadores, Atiradores Desportivos e Caçadores Excepcionais ([Portal Gov.br — Aquisição CAC](https://www.gov.br/pt-br/servicos/autorizar-aquisicao-de-produtos-controlados-pelo-exercito-para-pessoa-fisica-cac-no-mercado-nacional)).

## 2. Perfis de Comprador e Elegibilidade

O portal aplica verificação etária de acesso (*age gate* para maiores de 18 anos) na entrada do catálogo, seguindo o padrão de lojas credenciadas no país ([PUMP Armas](https://www.pumparmas.com.br/envio-para-todo-brasil)). No cadastro e no checkout, o comprador é enquadrado em um dos três perfis legais abaixo, o que determina calibres elegíveis e o checklist documental obrigatório:

| Perfil do Comprador | Órgão / Sistema | Requisitos Legais | Documentação Exigida |
| --- | --- | --- | --- |
| **Cidadão (Defesa Pessoal)** | Polícia Federal (SINARM — Defesa Pessoal) | Idade mínima de 25 anos, conta GOV.BR nível Prata ou Ouro e declaração de efetiva necessidade ([Portal Gov.br — Aquisição](https://www.gov.br/pt-br/servicos/adquirir-arma-de-fogo)). | RG, CPF, certidões negativas (Justiças Federal, Estadual, Militar e Eleitoral), comprovante de residência certa, comprovante de ocupação lícita (emitido há até 60 dias), laudo de aptidão psicológica e comprovante de capacidade técnica. |
| **CAC (Caçador, Atirador ou Colecionador)** | Polícia Federal (SINARM-CAC / Portal PF) | Certificado de Registro (CR) válido e enquadramento regular na atividade correspondente ([Portal Gov.br — Aquisição CAC](https://www.gov.br/pt-br/servicos/autorizar-aquisicao-de-produtos-controlados-pelo-exercito-para-pessoa-fisica-cac-no-mercado-nacional)). | Documento oficial de identificação, CR válido, certidões negativas (Federal, Estadual/Distrital, Militar e Eleitoral) e Autorização de Aquisição deferida. |
| **Servidor Público com Porte** | SINARM / Órgão de vínculo | Vínculo funcional ativo com prerrogativa legal de aquisição conforme norma da corporação. | Identidade funcional, RG/CPF e autorização institucional ou da Polícia Federal aplicável à categoria. |

## 3. Fluxo Operacional de Compra (Ponta a Ponta)

O ciclo de vida de uma compra de arma de fogo na plataforma é dividido em seis etapas sequenciais, integrando a jornada digital do cliente às etapas obrigatórias junto ao órgão federal:

1. **Cadastro, verificação etária e enquadramento de perfil:** o comprador confirma maioridade no acesso, realiza cadastro completo (CPF, data de nascimento e endereço de guarda) e seleciona seu perfil (Cidadão 25+, CAC ou Servidor). O sistema valida a idade mínima aplicável e exibe apenas calibres e itens compatíveis com a categoria selecionada.
2. **Seleção do equipamento, pagamento e reserva em cofre:** o cliente adiciona o armamento ao carrinho, seleciona a modalidade logística elegível para seu CEP e conclui o pagamento (Pix ou cartão de crédito). Confirmada a transação pelo gateway de pagamento, o sistema realiza a **reserva imediata de uma unidade física no cofre da loja**, garantindo preço e disponibilidade ([PUMP Armas](https://www.pumparmas.com.br/envio-para-todo-brasil)).
3. **Protocolo de Autorização de Aquisição e envio do dossiê:** o comprador solicita a Autorização de Aquisição diretamente no Portal GOV.BR / Portal PF ([Portal Gov.br — Aquisição](https://www.gov.br/pt-br/servicos/adquirir-arma-de-fogo)). Após o deferimento, realiza o upload na área do cliente anexando RG, CPF, comprovante de residência atualizado, termo de compra assinado e a Autorização de Aquisição ([Falcon Armas](https://falconarmas.com.br/como-comprar-arma-de-fogo/)).
4. **Auditoria de compliance e emissão da Nota Fiscal (NF-e):** a equipe de compliance da loja audita a documentação enviada, confirmando titularidade, validade e compatibilidade entre o calibre autorizado e o produto reservado. Com o dossiê aprovado, a loja aloca definitivamente a unidade do cofre e emite a **Nota Fiscal Eletrônica (NF-e)** em até 4 dias úteis contendo o **número de série exato** do armamento vinculado ao CPF do comprador ([Falcon Armas](https://falconarmas.com.br/como-comprar-arma-de-fogo/)).
5. **Registro da arma (CRAF) e Guia de Trânsito/Tráfego:** com a NF-e emitida pela loja, o comprador possui o prazo legal de 15 dias para protocolar o registro no SINARM / Portal PF ([Portal Gov.br — Aquisição](https://www.gov.br/pt-br/servicos/adquirir-arma-de-fogo)). O órgão federal expede o **CRAF (Certificado de Registro de Arma de Fogo)** e a **Guia de Trânsito/Tráfego**. O titular faz o upload do CRAF na plataforma.
6. **Validação do CRAF e liberação logística ou retirada:** o backoffice confere o CRAF contra os dados da NF-e e o número de série alocado. Somente após essa validação a expedição é liberada ([Cimino's Armas](https://www.ciminosarmas.com.br/envio)): a loja emite a documentação de transporte necessária e realiza o despacho por transportadora credenciada (em média entre 3 e 7 dias úteis, podendo estender-se conforme rota e emissão de guias) ou libera o agendamento de retirada presencial.

## 4. Regras Logísticas: Entrega, Retirada e Restrições de Transporte

Armas de fogo, munições e insumos de recarga são classificados como **Produtos Controlados pelo Exército (PCE)** e **não podem, em nenhuma hipótese, ser enviados pelos Correios** ([Pro Hunters](https://prohunters.com.br/fretes-e-entregas/)). O transporte via Correios é restrito exclusivamente a itens convencionais do catálogo (coldres, lanternas, abafadores, vestuário e acessórios não controlados).

| Modalidade | Operação e Prazo Médio | Local de Recebimento | Documentos Obrigatórios na Entrega/Retirada |
| --- | --- | --- | --- |
| **Retirada Presencial na Loja** | Gratuita, mediante agendamento prévio na sede física ([Cimino's Armas](https://www.ciminosarmas.com.br/envio)). O armamento é entregue desmuniciado e acondicionado de modo a impedir pronto uso no trajeto ([Portal Gov.br — Guia de Trânsito](https://www.gov.br/pt-br/servicos/emitir-guia-de-transito-para-o-transporte-de-arma-de-fogo)). | Balcão da loja física. | Documento oficial com foto (RG/CNH), CPF, CRAF impresso e Guia de Trânsito válida para o trajeto até o local de guarda. |
| **Transportadora Terrestre Credenciada (CR)** | Operada exclusivamente por transportadoras com Certificado de Registro (CR) para transporte de PCE e seguro total incluso ([Pro Hunters](https://prohunters.com.br/fretes-e-entregas/)). Prazo médio de 8 a 12 dias úteis após o despacho ([PUMP Armas](https://www.pumparmas.com.br/envio-para-todo-brasil)). | Entrega em domicílio nos estados atendidos pela malha terrestre credenciada ([Pau de Fogo](https://www.paudefogo.com.br/envio)). | NF-e, Guia de Tráfego emitida para o transporte e conferência de identidade do titular no ato do recebimento. |
| **Transporte Aéreo de Cargas (ex.: GOLLOG)** | Operado por companhia aérea de cargas homologada com CR para transporte de armamentos, como a [GOLLOG](https://www.gollog.com.br/informacoes/itens-restritos). Prazo médio de 2 a 3 dias úteis após o despacho ([PUMP Armas](https://www.pumparmas.com.br/envio-para-todo-brasil)). | **Sem entrega em domicílio:** retirada presencial obrigatória pelo titular no terminal de cargas do aeroporto escolhido ([Pau de Fogo](https://www.paudefogo.com.br/envio)). | NF-e, Guia de Tráfego, documento oficial com foto e CRAF na retirada junto ao terminal de cargas. |

## 5. Arquitetura de Regras de Negócio e Sistemas

### 5.1 Máquina de Estados dos Pedidos (Order Lifecycle)

| Status do Pedido | Regra Operacional | Ator Responsável pela Transição | Próximo Status |
| --- | --- | --- | --- |
| `AGUARDANDO_PAGAMENTO` | Pedido registrado aguardando confirmação financeira do gateway. | Gateway de Pagamento | `RESERVADO_NO_COFRE` ou `CANCELADO_ESTORNADO` |
| `RESERVADO_NO_COFRE` | Pagamento aprovado; unidade física travada no cofre aguardando envio da Autorização de Aquisição da PF. | Cliente (upload documental) | `EM_ANALISE_AUTORIZACAO` |
| `EM_ANALISE_AUTORIZACAO` | Dossiê inicial (RG, CPF, residência, termo e Autorização PF) na fila de auditoria do compliance. | Analista de Compliance | `NFE_EMITIDA_AGUARDANDO_CRAF` ou `PENDENCIA_DOCUMENTAL` |
| `PENDENCIA_DOCUMENTAL` | Documento ilegível, vencido ou com calibre divergente; cliente notificado para reenvio. | Cliente (correção de upload) | `EM_ANALISE_AUTORIZACAO` ou `EM_ANALISE_CRAF` |
| `NFE_EMITIDA_AGUARDANDO_CRAF` | Número de série alocado e NF-e emitida; inicia contagem de alerta para o prazo legal de 15 dias de registro. | Cliente (upload do CRAF) | `EM_ANALISE_CRAF` |
| `EM_ANALISE_CRAF` | Conferência cruzada entre CRAF, CPF do titular, NF-e e número de série do armamento. | Analista de Compliance | `PRONTO_PARA_EXPEDICAO` ou `PENDENCIA_DOCUMENTAL` |
| `PRONTO_PARA_EXPEDICAO` | CRAF aprovado; emissão da Guia de Tráfego/documentos de embarque ou liberação de agenda na loja. | Equipe de Logística | `EM_TRANSITO_CR`, `DISPONIVEL_TERMINAL_AEREO` ou `AGUARDANDO_RETIRADA_LOJA` |
| `ENTREGUE` | Armamento entregue ao titular mediante conferência documental e assinatura de recebimento. | Transportadora / Balcão | Estado final |
| `CANCELADO_ESTORNADO` | Cancelamento por desistência, indeferimento do órgão ou expiração de prazo; libera unidade no cofre e dispara estorno. | Sistema / Financeiro | Estado final |

### 5.2 Controle de Estoque Individualizado por Número de Série

Para assegurar rastreabilidade total exigida pela fiscalização de PCE, o modelo de estoque desacopla o catálogo comercial do inventário físico:

- **Catálogo (`produtos`):** armazena especificações técnicas (espécie, marca, modelo, calibre, capacidade, categoria de uso permitido/restrito, flag `controlado_pce`, preço e mídia).
- **Inventário de Cofre (`unidades_armamento`):** cada unidade física recebe registro próprio contendo `id`, `produto_id`, `numero_serie` (chave única), `lote`, `status_cofre` (`DISPONIVEL`, `RESERVADO`, `FATURADO`, `EXPEDIDO`, `ENTREGUE`), `pedido_id` e `chave_nfe`.

Na confirmação do pagamento, o sistema bloqueia uma unidade disponível; no faturamento, grava o vínculo definitivo entre `numero_serie`, `pedido_id`, `cpf_titular` e `chave_nfe`.

### 5.3 Motor de Frete Misto no Carrinho (PCE vs. Itens Convencionais)

O módulo de frete avalia a flag `controlado_pce` de cada item no carrinho antes de consultar as transportadoras:

- **Carrinho apenas convencional (`controlado_pce = false`):** libera cotações de **Correios (PAC/SEDEX)**, transportadoras padrão e Retirada na Loja.
- **Carrinho com Produto Controlado (`controlado_pce = true`):** bloqueia automaticamente os Correios para o item controlado, exibe aviso sobre a restrição legal de transporte de PCE e habilita apenas **Transportadora Terrestre Credenciada (CR)** (quando o CEP de destino pertence à área atendida), **Transporte Aéreo de Cargas** (com seletor do aeroporto/terminal de cargas de destino) ou **Retirada Presencial na Loja**.
- **Divisão de remessas (Split Shipment):** em carrinhos mistos (armamento + acessórios), a plataforma permite separar a entrega para que os acessórios sejam despachados imediatamente pelos Correios enquanto o armamento permanece reservado no cofre aguardando o trâmite documental.

### 5.4 Backoffice de Compliance e Gestão Documental

O painel administrativo interno centraliza a operação regulatória da loja:

- **Fila de auditoria:** segmentada por prioridade entre `EM_ANALISE_AUTORIZACAO` e `EM_ANALISE_CRAF`.
- **Validação estruturada:** visualizador seguro de documentos (PDF/imagem) com checklist de conferência (CPF, validade das certidões/CR, calibre exato e número de série) e ações de **Aprovar** ou **Solicitar Correção** com motivo padronizado enviado automaticamente por e-mail ao comprador.
- **Alocação e faturamento:** seleção automática ou manual de `numero_serie` disponível no cofre e integração com o emissor de NF-e.
- **Monitoramento de SLA legal:** alertas automáticos para pedidos em `NFE_EMITIDA_AGUARDANDO_CRAF` próximos ao limite de 15 dias para registro na Polícia Federal.

## 6. Segurança, Privacidade (LGPD) e Trilha de Auditoria

Por lidar com dados pessoais sensíveis, documentos oficiais e Produtos Controlados pelo Exército, a plataforma adota requisitos rígidos de governança:

- **Proteção de documentos (LGPD):** armazenamento criptografado em repouso e em trânsito (TLS 1.3 / AES-256) para RG, CPF, comprovantes de residência, certidões, Autorizações de Aquisição e CRAFs, com acesso restrito por perfil (RBAC) e URLs assinadas de curta duração para visualização interna.
- **Trilha de auditoria imutável:** registro obrigatório de todas as transições críticas de pedido (ID do analista, data/hora UTC, documento aprovado/rejeitado, número de série alocado, número da NF-e e comprovante de entrega ao titular).
- **Retenção regulatória:** arquivamento seguro das notas fiscais, autorizações, cópias de CRAF, Guias de Tráfego e termos de entrega pelo prazo legal exigido para eventual fiscalização da Polícia Federal ou do Exército Brasileiro.

## 7. Referências Regulatórias e de Mercado

- [Polícia Federal — Armas (SINARM e SINARM-CAC)](https://www.gov.br/pf/pt-br/assuntos/armas)
- [Portal Gov.br — Solicitar Aquisição de Arma de Fogo (Cidadão)](https://www.gov.br/pt-br/servicos/adquirir-arma-de-fogo)
- [Portal Gov.br — Solicitar Aquisição de Arma de Fogo (CAC)](https://www.gov.br/pt-br/servicos/autorizar-aquisicao-de-produtos-controlados-pelo-exercito-para-pessoa-fisica-cac-no-mercado-nacional)
- [Portal Gov.br — Obter Guia de Trânsito para Transporte de Arma de Fogo](https://www.gov.br/pt-br/servicos/emitir-guia-de-transito-para-o-transporte-de-arma-de-fogo)
- [PUMP Armas — Envio de Arma para todo o Brasil](https://www.pumparmas.com.br/envio-para-todo-brasil)
- [Pro Hunters — Fretes e Entregas (PCE e Correios)](https://prohunters.com.br/fretes-e-entregas/)
- [Falcon Armas — Como Comprar Arma de Fogo](https://falconarmas.com.br/como-comprar-arma-de-fogo/)
- [Cimino's Armas — Envio de Armas e Munições](https://www.ciminosarmas.com.br/envio)
- [Pau de Fogo — Política de Envio Terrestre e Aéreo](https://www.paudefogo.com.br/envio)
- [GOLLOG — Itens Restritos (Transporte de Armas de Fogo)](https://www.gollog.com.br/informacoes/itens-restritos)
