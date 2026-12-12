import type { EnumItemDTO } from './api.model';
import type { PagamentoResponseDTO } from './pagamento.model';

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

export interface PedidoHistoricoDTO {
  id: number; codigoPedido: string; criadoEm: string; status: EnumItemDTO;
  itens: { id: number; nomeArma: string; quantidade: number }[];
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
  alocacaoEncerrada: boolean;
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
  numerosSerieReservados?: string[];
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
