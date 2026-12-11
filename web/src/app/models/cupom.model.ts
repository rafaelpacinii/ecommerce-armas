import type { EnumItemDTO } from './api.model';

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
