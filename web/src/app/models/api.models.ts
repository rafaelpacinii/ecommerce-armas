/**
 * Canonical TypeScript contracts synchronized with Quarkus DTOs (`br.unitins.tp2.dto.*`)
 * and integer-ID Enums (`br.unitins.tp2.model.*`).
 */

export interface RuntimeConfig {
  apiUrl: string;
  stripePublishableKey: string;
}

export interface EnumItemDTO {
  id: number;
  nome: string;
  label: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ProblemFieldError {
  field: string;
  message: string;
}

export interface ProblemDetail {
  type?: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  errors?: ProblemFieldError[];
}

// ---------------------------------------------------------------------------
// Canonical Enum Integer IDs (matching @Converter persistence and DTO requests)
// ---------------------------------------------------------------------------

export const CATEGORIA_ADQUIRENTE = {
  CIDADAO_CIVIL_SINARM: 1,
  ATIRADOR_DESPORTIVO_CAC: 2,
  CACADOR_REGISTRADO_CAC: 3,
  COLECIONADOR_CAC: 4,
  POLICIAL_FEDERAL_RODOVIARIO: 5,
  POLICIAL_CIVIL_PENAL: 6,
  MILITAR_FORCAS_ARMADAS: 7,
  POLICIAL_BOMBEIRO_MILITAR: 8,
  MAGISTRADO_MEMBRO_MP: 9,
} as const;

export const MODALIDADE_ENTREGA_PCE = {
  RETIRADA_LOJA_MATRIZ_OU_FILIAL: 1,
  RETIRADA_CLUBE_TIRO_CONVENIADO: 2,
  RETIRADA_TERMINAL_CARGAS_AEROPORTO_TECA: 3,
  ENTREGA_TRANSPORTADORA_HABILITADA_PCE: 4,
} as const;

export const FORMA_PAGAMENTO = {
  CARTAO_CREDITO: 1,
  PIX: 2,
  BOLETO: 3,
} as const;

export const TIPO_DOCUMENTO_COMPLIANCE = {
  DOCUMENTO_IDENTIDADE_OFICIAL: 1,
  COMPROVANTE_RESIDENCIA_FIXA: 2,
  CREDENCIAL_CR_OU_FUNCIONAL: 3,
  AUTORIZACAO_AQUISICAO_PCE: 4,
  CERTIFICADO_REGISTRO_CRAF: 5,
  GUIA_TRAFEGO_TRANSITO: 6,
  TERMO_RETIRADA_ASSINADO: 7,
} as const;

export const ORGAO_REGULADOR = {
  SINARM_PF: 1,
  SINARM_CAC_PF: 2,
  SIGMA_EXERCITO: 3,
  ORGAO_SEGURANCA_PUBLICA: 4,
} as const;

// ---------------------------------------------------------------------------
// Auth & Session DTOs (`AuthDTOs.java`)
// ---------------------------------------------------------------------------

export interface LoginDTO {
  email: string;
  senha: string;
}

export interface CadastroClienteDTO {
  nomeCompleto: string;
  cpf: string;
  dataNascimento: string; // YYYY-MM-DD
  email: string;
  senha: string;
  categoriaAdquirenteId: number;
  ocupacaoLicita?: string | null;
  ddd?: string | null;
  telefone?: string | null;
}

export interface AlterarSenhaDTO {
  senhaAtual: string;
  novaSenha: string;
}

export interface UsuarioLogadoResponseDTO {
  usuarioId: number;
  pessoaId: number;
  nomeCompleto: string;
  email: string;
  cpf: string;
  trocaSenhaObrigatoria: boolean;
  perfis: string[];
  categoriaAdquirente: EnumItemDTO | null;
  matriculaAdmin: string | null;
  emailVerificado?: boolean;
}

export interface SessaoResponseDTO {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  trocaSenhaObrigatoria: boolean;
  usuario: UsuarioLogadoResponseDTO;
}

// ---------------------------------------------------------------------------
// 3NF Firearm Catalog DTOs (`CatalogoDTOs.java`)
// ---------------------------------------------------------------------------

export interface PaisDTO {
  nome: string;
  siglaIso: string;
  codigoBacen?: string | null;
}

export interface PaisResponseDTO {
  id: number;
  nome: string;
  siglaIso: string;
  codigoBacen: string | null;
}

export interface MarcaDTO {
  paisOrigemId: number;
  nome: string;
  razaoSocial: string;
  cnpj?: string | null;
  numeroCrExercito?: string | null;
  logomarcaUrl?: string | null;
  descricao?: string | null;
  siteOficial?: string | null;
  emailSuporte?: string | null;
  telefoneSuporte?: string | null;
  anoFundacao?: number | null;
  garantiaPadraoMeses: number;
  fabricanteNacional: boolean;
  ativo: boolean;
  versao?: number | null;
}

export interface MarcaResponseDTO {
  id: number;
  paisOrigem: PaisResponseDTO;
  nome: string;
  razaoSocial: string;
  cnpj: string | null;
  numeroCrExercito: string | null;
  logomarcaUrl: string | null;
  descricao: string | null;
  siteOficial: string | null;
  emailSuporte: string | null;
  telefoneSuporte: string | null;
  anoFundacao: number | null;
  garantiaPadraoMeses: number;
  fabricanteNacional: boolean;
  ativo: boolean;
  versao: number;
}

export interface CategoriaArmaDTO {
  nome: string;
  slug?: string | null;
  descricao?: string | null;
  porteArmaId: number;
  ordemExibicao: number;
  ativo: boolean;
  versao?: number | null;
}

export interface CategoriaArmaResponseDTO {
  id: number;
  nome: string;
  slug: string;
  descricao: string | null;
  porteArma: EnumItemDTO;
  ordemExibicao: number;
  ativo: boolean;
  versao: number;
}

export interface CalibreDTO {
  codigoNominal: string;
  nomeComercial: string;
  equivalenciaMetrica?: string | null;
  diametroNominalMm: number;
  comprimentoEstojoMm?: number | null;
  energiaReferenciaJoules: number;
  velocidadeReferenciaMs?: number | null;
  tipoIgnicaoId: number;
  tipoAlmaCompativelId: number;
  classificacaoPadraoId: number;
  descricao?: string | null;
  ativo: boolean;
  versao?: number | null;
}

export interface CalibreResponseDTO {
  id: number;
  codigoNominal: string;
  nomeComercial: string;
  equivalenciaMetrica: string | null;
  diametroNominalMm: number;
  comprimentoEstojoMm: number | null;
  energiaReferenciaJoules: number;
  velocidadeReferenciaMs: number | null;
  tipoIgnicao: EnumItemDTO;
  tipoAlmaCompativel: EnumItemDTO;
  classificacaoPadrao: EnumItemDTO;
  descricao: string | null;
  ativo: boolean;
  versao: number;
}

export interface MaterialDTO {
  nome: string;
  categoriaMaterialId: number;
  resistenciaCorrosaoAlta: boolean;
  descricao?: string | null;
  ativo: boolean;
  versao?: number | null;
}

export interface MaterialResponseDTO {
  id: number;
  nome: string;
  categoriaMaterial: EnumItemDTO;
  resistenciaCorrosaoAlta: boolean;
  descricao: string | null;
  ativo: boolean;
  versao: number;
}

export interface AcabamentoDTO {
  nome: string;
  corPredominante: string;
  tipoTratamento: string;
  resistenteAbrasao: boolean;
  ativo: boolean;
  versao?: number | null;
}

export interface AcabamentoResponseDTO {
  id: number;
  nome: string;
  corPredominante: string;
  tipoTratamento: string;
  resistenteAbrasao: boolean;
  ativo: boolean;
  versao: number;
}

export interface SistemaMiraDTO {
  modelo: string;
  fabricante: string;
  tipoMiraId: number;
  compativelRedDot: boolean;
  padraoFootprintOptico?: string | null;
  ativo: boolean;
  versao?: number | null;
}

export interface SistemaMiraResponseDTO {
  id: number;
  modelo: string;
  fabricante: string;
  tipoMira: EnumItemDTO;
  compativelRedDot: boolean;
  padraoFootprintOptico: string | null;
  ativo: boolean;
  versao: number;
}

export interface ImagemArmaDTO {
  url: string;
  textoAlternativo: string;
  ordem: number;
  capa: boolean;
}

export interface ImagemArmaResponseDTO {
  id: number;
  url: string;
  textoAlternativo: string;
  ordem: number;
  capa: boolean;
}

export interface ArmaDTO {
  marcaId: number;
  categoriaId: number;
  calibreId: number;
  paisFabricacaoId: number;
  materialArmacaoId: number;
  materialCanoFerrolhoId: number;
  acabamentoId: number;
  sistemaMiraId?: number | null;
  sku: string;
  nome: string;
  modeloComercial: string;
  descricao: string;
  especieId: number;
  classificacaoLegalId: number;
  regimeFuncionamentoId: number;
  sistemaAcaoId: number;
  tipoAlimentacaoId: number;
  tipoAlmaId: number;
  quantidadeRaias?: number | null;
  sentidoRaiasId: number;
  capacidadeTiros: number;
  quantidadeCarregadoresInclusos: number;
  comprimentoCanoMm: number;
  comprimentoCanoPol: string;
  comprimentoTotalMm: number;
  alturaMm?: number | null;
  larguraMm?: number | null;
  pesoDesmuniciadaGramas: number;
  pesoGatilhoGf?: number | null;
  possuiTrilhoPicatinny: boolean;
  destrezaId: number;
  codigoProdutoPce?: string | null;
  codigoNcm: string;
  preco: number;
  quantidadeEstoque: number;
  garantiaMeses?: number | null;
  destaque: boolean;
  ordemDestaque?: number | null;
  ativo: boolean;
  mecanismosSegurancaIds?: number[];
  perfisHabilitadosIds?: number[];
  imagens?: ImagemArmaDTO[];
  versao?: number | null;
}

export interface ArmaResponseDTO {
  id: number;
  sku: string;
  nome: string;
  modeloComercial: string;
  descricao: string;
  marca: MarcaResponseDTO;
  categoria: CategoriaArmaResponseDTO;
  calibre: CalibreResponseDTO;
  paisFabricacao: PaisResponseDTO;
  materialArmacao: MaterialResponseDTO;
  materialCanoFerrolho: MaterialResponseDTO;
  acabamento: AcabamentoResponseDTO;
  sistemaMira: SistemaMiraResponseDTO | null;
  especie: EnumItemDTO;
  classificacaoLegal: EnumItemDTO;
  regimeFuncionamento: EnumItemDTO;
  sistemaAcao: EnumItemDTO;
  tipoAlimentacao: EnumItemDTO;
  tipoAlma: EnumItemDTO;
  quantidadeRaias: number | null;
  sentidoRaias: EnumItemDTO;
  capacidadeTiros: number;
  quantidadeCarregadoresInclusos: number;
  comprimentoCanoMm: number;
  comprimentoCanoPol: string;
  comprimentoTotalMm: number;
  alturaMm: number | null;
  larguraMm: number | null;
  pesoDesmuniciadaGramas: number;
  pesoGatilhoGf: number | null;
  possuiTrilhoPicatinny: boolean;
  destreza: EnumItemDTO;
  codigoProdutoPce: string | null;
  codigoNcm: string;
  preco: number;
  quantidadeEstoque: number;
  disponivelEmEstoque: boolean;
  garantiaMeses: number | null;
  destaque: boolean;
  ordemDestaque: number | null;
  ativo: boolean;
  mecanismosSeguranca: EnumItemDTO[];
  perfisHabilitados: EnumItemDTO[];
  imagens: ImagemArmaResponseDTO[];
  versao: number;
}

export interface ExemplarArmaDTO {
  armaId: number;
  numeroSerie: string;
  codigoRastreioSinar?: string | null;
  loteFabricacao: string;
  anoFabricacao: number;
  notaFiscalEntrada?: string | null;
  localizacaoCofreLoja?: string | null;
  statusExemplarId: number;
  dataEntradaEstoque: string;
  versao?: number | null;
}

export interface ExemplarArmaResponseDTO {
  id: number;
  armaId: number;
  armaSku: string;
  armaNome: string;
  numeroSerie: string;
  codigoRastreioSinar: string | null;
  loteFabricacao: string;
  anoFabricacao: number;
  notaFiscalEntrada: string | null;
  localizacaoCofreLoja: string | null;
  statusExemplar: EnumItemDTO;
  dataEntradaEstoque: string;
  versao: number;
}

export interface CatalogoFacetasResponseDTO {
  marcas: MarcaResponseDTO[];
  categorias: CategoriaArmaResponseDTO[];
  calibres: CalibreResponseDTO[];
  especies: EnumItemDTO[];
  classificacoesLegais: EnumItemDTO[];
  regimesFuncionamento: EnumItemDTO[];
  precoMinimo: number;
  precoMaximo: number;
}

// ---------------------------------------------------------------------------
// Customer, PCE Logistics, Orders, Compliance & Stripe (`OperacoesDTOs.java`)
// ---------------------------------------------------------------------------

export interface EstadoResponseDTO {
  id: number;
  nome: string;
  sigla: string;
  regiao: EnumItemDTO;
}

export interface MunicipioResponseDTO {
  id: number;
  nome: string;
  codigoIbge: string;
  uf: string;
}

export interface TelefoneDTO {
  ddd: string;
  numero: string;
  tipoTelefoneId: number;
  principal: boolean;
}

export interface TelefoneResponseDTO {
  id: number;
  ddd: string;
  numero: string;
  tipoTelefone: EnumItemDTO;
  principal: boolean;
}

export interface ContatosClienteDTO {
  ocupacaoLicita: string | null;
  telefones: TelefoneDTO[];
  versao: number;
}

export interface PedidoHistoricoDTO {
  id: number; codigoPedido: string; criadoEm: string; status: EnumItemDTO;
  itens: { id: number; nomeArma: string; quantidade: number }[];
}

export interface PaginaMidiaDTO {
  disponivel: boolean;
  objetos: { nome: string; alteradoEm: string; bytes: number }[];
  proximoCursor: string | null;
}

export interface ClienteResumoDTO { id: number; nomeCompleto: string; ativo: boolean; versao: number }

export interface ClientePerfilDTO {
  nomeCompleto: string;
  rgNumero?: string | null;
  rgOrgaoExpedidor?: string | null;
  rgUfSigla?: string | null;
  dataNascimento: string;
  nomeMae?: string | null;
  ocupacaoLicita?: string | null;
  categoriaAdquirenteId: number;
  telefones?: TelefoneDTO[];
  versao?: number | null;
}

export interface CredencialDTO {
  tipoCredencialId: number;
  numeroCredencial: string;
  orgaoEmissorId: number;
  ufOuRegiaoMilitar: string;
  dataEmissao: string;
  dataValidade?: string | null;
  possuiDeclaracaoSegurancaAcervo: boolean;
  principal: boolean;
}

export interface CredencialResponseDTO {
  id: number;
  tipoCredencial: EnumItemDTO;
  numeroCredencial: string;
  orgaoEmissor: EnumItemDTO;
  ufOuRegiaoMilitar: string;
  dataEmissao: string;
  dataValidade: string | null;
  possuiDeclaracaoSegurancaAcervo: boolean;
  principal: boolean;
  statusValidacao: EnumItemDTO;
}

export interface EnderecoDTO {
  apelido: string;
  destinatario: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento?: string | null;
  bairro: string;
  codigoIbge?: string | null;
  uf?: string | null;
  municipioNome?: string | null;
  tipoEnderecoId: number;
  possuiCofreHomologado: boolean;
  principal: boolean;
}

export interface CepConsultaResponseDTO {
  cep: string;
  encontrado: boolean;
  servicoDisponivel: boolean;
  preenchimentoManualPermitido: boolean;
  logradouro: string | null;
  complemento: string | null;
  bairro: string | null;
  municipioNome: string | null;
  uf: string | null;
  codigoIbge: string | null;
  municipioId: number | null;
  mensagem: string;
}

export interface PagamentoConfigResponseDTO {
  stripeConfigurado: boolean;
  simuladorHabilitado: boolean;
  stripePublishableKey: string;
}

export interface CriarAvaliacaoArmaDTO {
  pedidoId?: number | null;
  nota: number;
  titulo?: string | null;
  comentario: string;
}

export interface AvaliacaoArmaResponseDTO {
  id: number;
  armaId: number;
  nota: number;
  titulo: string | null;
  comentario: string;
  criadoEm: string;
}

export interface AvaliacoesArmaResumoResponseDTO {
  armaId: number;
  mediaNotas: number;
  totalAvaliacoes: number;
  avaliacoes: AvaliacaoArmaResponseDTO[];
}

export interface CupomDTO {
  codigo: string;
  descricao?: string | null;
  tipoDescontoId: number;
  valorDesconto: number;
  valorMinimoPedido: number;
  limiteUsos?: number | null;
  validoDe: string;
  validoAte: string;
  ativo: boolean;
  versao?: number | null;
}

export interface CupomResponseDTO {
  id: number;
  codigo: string;
  descricao: string | null;
  tipoDesconto: EnumItemDTO;
  valorDesconto: number;
  valorMinimoPedido: number;
  limiteUsos: number | null;
  quantidadeUsada: number;
  validoDe: string;
  validoAte: string;
  vigenteAgora: boolean;
  ativo: boolean;
  versao: number;
}

export interface ValidarCredencialAdminDTO {
  statusValidacaoId: number;
}

export interface PedidoUrgenteResumoDTO {
  id: number;
  codigoPedido: string;
  clienteNome: string;
  status: EnumItemDTO;
  total: number;
  prazoLimite48h: string | null;
  sla48hCritico: boolean;
  criadoEm: string;
}

export interface AdminDashboardResumoResponseDTO {
  totalPedidos: number;
  pedidosAguardandoPagamento: number;
  pedidosEmCompliance: number;
  pedidosAguardandoCrafGt: number;
  pedidosSla48hCritico: number;
  pedidosEntregues: number;
  receitaConfirmada: number;
  armasAtivas: number;
  exemplaresDisponiveisCofre: number;
  clientesCadastrados: number;
  filaPrioritaria: PedidoUrgenteResumoDTO[];
}

export type DominiosCatalogoResponse = Record<string, EnumItemDTO[]>;

export interface EnderecoResponseDTO {
  id: number;
  apelido: string;
  destinatario: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  municipio: MunicipioResponseDTO;
  tipoEndereco: EnumItemDTO;
  possuiCofreHomologado: boolean;
  principal: boolean;
}

export interface ClienteResponseDTO {
  id: number;
  nomeCompleto: string;
  email: string;
  cpf: string;
  rgNumero: string | null;
  rgOrgaoExpedidor: string | null;
  rgUfSigla: string | null;
  dataNascimento: string;
  nomeMae: string | null;
  ocupacaoLicita: string | null;
  categoriaAdquirente: EnumItemDTO;
  idadeMinimaAtendida: boolean;
  telefones: TelefoneResponseDTO[];
  credenciais: CredencialResponseDTO[];
  enderecos: EnderecoResponseDTO[];
  ativo: boolean;
  versao: number;
}

export interface TransportadoraPceResponseDTO {
  id: number;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  numeroCrExercito: string;
  validadeCrExercito: string;
  crVigente: boolean;
  regiaoMilitarVinculacao: string;
  modalTransporte: EnumItemDTO;
  codigoHomologacaoAnac: string | null;
  planoSegurancaAprovado: boolean;
  rastreamentoSatelitalAtivo: boolean;
  urlRastreioPadrao: string | null;
  valorBaseFrete: number;
  aliquotaSeguroPercentual: number;
  prazoMedioDiasUteis: number;
  ufsAtendidas: string[];
  ativo: boolean;
  versao: number;
}

export interface UnidadeRetiradaResponseDTO {
  id: number;
  codigoUnidade: string;
  nome: string;
  tipoUnidade: EnumItemDTO;
  cnpj: string;
  numeroCrExercito: string;
  siglaIataAeroporto: string | null;
  telefoneContato: string;
  emailContato: string;
  horarioAtendimento: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  municipio: MunicipioResponseDTO;
  taxaOperacionalRetirada: number;
  prazoDisponibilizacaoDias: number;
  ativo: boolean;
  versao: number;
}

export interface OpcoesLogisticaPceResponseDTO {
  ufConsultada: string;
  unidadesLojaEClube: UnidadeRetiradaResponseDTO[];
  terminaisAereosTeca: UnidadeRetiradaResponseDTO[];
  transportadorasPceHabilitadas: TransportadoraPceResponseDTO[];
}

export interface ItemCheckoutDTO {
  armaId: number;
  quantidade: number;
  precoEsperado?: number | null;
}

export interface RevisaoCheckoutDTO {
  enderecoId: number;
  modalidadeEntregaId: number;
  unidadeRetiradaId?: number | null;
  transportadoraPceId?: number | null;
  codigoCupom?: string | null;
  itens: ItemCheckoutDTO[];
}

export interface RevisaoCheckoutResponseDTO {
  subtotal: number;
  valorDesconto: number;
  codigoCupomAplicado: string | null;
  frete: number;
  valorSeguroPce: number;
  total: number;
  prazoEstimadoDiasUteis: number;
  modalidadeEntrega: EnumItemDTO;
  destinoLogisticoResumo: string;
  clienteElegivel: boolean;
  avisosLegais: string[];
}

export interface CriarPedidoDTO {
  chaveCheckout: string; // UUID v4
  enderecoId: number;
  modalidadeEntregaId: number;
  unidadeRetiradaId?: number | null;
  transportadoraPceId?: number | null;
  codigoCupom?: string | null;
  declaracaoTermosLegaisAceita: boolean;
  freteEsperado?: number | null;
  itens: ItemCheckoutDTO[];
}

export interface IniciarPagamentoStripeDTO {
  chaveIdempotencia: string; // UUID v4
  formaPagamentoId: number;
  simularAprovacaoImediata?: boolean | null;
}

export interface SubmeterDocumentoConformidadeDTO {
  tipoDocumentoId: number;
  numeroDocumento: string;
  orgaoEmissorId: number;
  ufEmissora?: string | null;
  dataEmissao: string;
  dataValidade?: string | null;
  arquivoUrl?: string | null;
  nomeArquivo?: string | null;
  mimeType?: string | null;
}

export interface DocumentoConformidadeResponseDTO {
  id: number;
  tipoDocumento: EnumItemDTO;
  numeroDocumento: string;
  orgaoEmissor: EnumItemDTO;
  ufEmissora: string | null;
  dataEmissao: string;
  dataValidade: string | null;
  arquivoUrl: string | null;
  nomeArquivo: string | null;
  statusValidacao: EnumItemDTO;
  motivoRejeicao: string | null;
  submetidoEm: string;
  avaliadoEm: string | null;
}

export interface NotaFiscalResponseDTO {
  id: number;
  numeroNota: string;
  serieNota: string;
  chaveAcessoNfe: string;
  cfop: string;
  valorProdutos: number;
  valorTotalNota: number;
  emitidaEm: string;
  danfeUrl: string | null;
}

export interface GuiaTrafegoResponseDTO {
  id: number;
  numeroGuia: string;
  tipoGuia: EnumItemDTO;
  orgaoEmissor: EnumItemDTO;
  codigoVerificacao: string;
  origemTrajeto: string;
  destinoAcervo: string;
  numerosSerieAcobertados: string;
  validaDe: string;
  validaAte: string;
  armaDesmuniciadaConfirmada: boolean;
  arquivoGuiaUrl: string | null;
  conferidaEm: string | null;
}

export interface ProcessoConformidadeResponseDTO {
  id: number;
  protocoloInterno: string;
  orgaoRegulador: EnumItemDTO;
  faseAtual: EnumItemDTO;
  protocoloVenda48h: string | null;
  vendaComunicadaEm: string | null;
  prazoLimite48h: string | null;
  aprovadoEntregaEm: string | null;
  parecerGeral: string | null;
  documentos: DocumentoConformidadeResponseDTO[];
}

export interface ItemPedidoResponseDTO {
  id: number;
  armaId: number;
  sku: string;
  nomeArma: string;
  modelo: string;
  marca: string;
  calibre: string;
  classificacaoLegal: EnumItemDTO;
  acabamento: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
  numerosSerieAlocados: string[];
}

export interface PagamentoResponseDTO {
  id: number;
  chaveIdempotencia: string;
  provedor: EnumItemDTO;
  forma: EnumItemDTO;
  status: EnumItemDTO;
  valor: number;
  valorCentavos: number;
  moeda: string;
  stripePaymentIntentId: string | null;
  stripeClientSecret: string | null;
  bandeiraCartao: string | null;
  ultimosQuatroDigitos: string | null;
  comprovanteUrl: string | null;
  processadoEm: string | null;
  estornadoEm: string | null;
}

export interface EventoPedidoResponseDTO {
  id: number;
  status: EnumItemDTO;
  ocorridoEm: string;
  etapa: string;
  descricao: string;
}

export interface EnderecoGuardaResponseDTO {
  destinatarioTitular: string;
  cpfTitular: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  municipio: string;
  uf: string;
}

export interface PedidoResponseDTO {
  id: number;
  codigoPedido: string;
  chaveCheckout: string;
  clienteId: number;
  clienteNome: string;
  clienteCpf: string;
  status: EnumItemDTO;
  modalidadeEntrega: EnumItemDTO;
  subtotal: number;
  valorDesconto: number;
  codigoCupom: string | null;
  frete: number;
  valorSeguroPce: number;
  total: number;
  prazoEstimadoDiasUteis: number;
  transportadora: string | null;
  unidadeRetirada: string | null;
  codigoRastreio: string | null;
  criadoEm: string;
  expiraPagamentoEm: string;
  pagoEm: string | null;
  liberadoLogisticaEm: string | null;
  entregueEm: string | null;
  recebedorNomeTitular: string | null;
  estornadoEm: string | null;
  motivoCancelamentoEstorno: string | null;
  enderecoGuarda: EnderecoGuardaResponseDTO;
  itens: ItemPedidoResponseDTO[];
  conformidade: ProcessoConformidadeResponseDTO | null;
  notaFiscal: NotaFiscalResponseDTO | null;
  guiasTrafego: GuiaTrafegoResponseDTO[];
  pagamentos: PagamentoResponseDTO[];
  eventos: EventoPedidoResponseDTO[];
  versao: number;
}

export interface UploadArquivoResponseDTO {
  chave: string;
  url: string;
  nomeOriginal: string;
  mimeType: string;
  tamanhoBytes: number;
}
