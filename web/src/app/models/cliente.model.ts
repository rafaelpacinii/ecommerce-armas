import type { EnumItemDTO } from './api.model';
import type { MunicipioResponseDTO } from './localidade.model';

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

export interface ValidarCredencialAdminDTO {
  statusValidacaoId: number;
}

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

export type PendenciaConta = 'SENHA' | 'PERFIL' | 'DATA_NASCIMENTO' | 'CONFIRMACAO_CADASTRO';

export interface ElegibilidadePedido {
  apto: boolean;
  motivo: string | null;
  pendencias: PendenciaConta[];
}
