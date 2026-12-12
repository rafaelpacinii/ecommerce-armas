import type { EnumItemDTO } from './api.model';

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

export interface MovimentoExemplar {
  statusAnterior: number | null;
  statusNovo: number;
  pedidoId: number | null;
  adminId: number | null;
  motivo: string;
  ocorridoEm: string;
}

export interface ExemplarArmaDTO {
  motivo?: string;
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

export type DominiosCatalogoResponse = Record<string, EnumItemDTO[]>;

export interface ProdutoCatalogo {
  codigo: string;
  nome: string;
  exigeAnalise: boolean;
  precoCentavos: number;
  disponivel: number;
}
