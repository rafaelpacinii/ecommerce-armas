import type { EnumItemDTO } from './api.model';
import type { MunicipioResponseDTO } from './localidade.model';

export const MODALIDADE_ENTREGA_PCE = {
  RETIRADA_PRESENCIAL_UNIDADE: 1,
  RETIRADA_TERMINAL_AEREO_TECA: 2,
  ENTREGA_TRANSPORTADORA_CR_PCE: 3,
} as const;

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
