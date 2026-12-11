import type { EnumItemDTO } from './api.model';

export const FORMA_PAGAMENTO = {
  CARTAO_CREDITO: 1,
  PIX: 2,
  BOLETO: 3,
} as const;

export interface PagamentoConfigResponseDTO {
  stripeConfigurado: boolean;
  simuladorHabilitado: boolean;
  stripePublishableKey: string;
}

export interface IniciarPagamentoStripeDTO {
  chaveIdempotencia: string; // UUID v4
  formaPagamentoId: number;
  simularAprovacaoImediata?: boolean | null;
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
  stripeCheckoutUrl: string | null;
  bandeiraCartao: string | null;
  ultimosQuatroDigitos: string | null;
  comprovanteUrl: string | null;
  processadoEm: string | null;
  estornadoEm: string | null;
}
