import type { EnumItemDTO } from './api.model';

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
