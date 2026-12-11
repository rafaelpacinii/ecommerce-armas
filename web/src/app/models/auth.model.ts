import type { EnumItemDTO } from './api.model';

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
