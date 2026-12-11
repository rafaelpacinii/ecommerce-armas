import type { ProdutoCatalogo } from './catalogo.model';

export type Modalidade = 'ENTREGA_PADRAO' | 'ENTREGA_APOS_ANALISE' | 'RETIRADA';

export type Perfil = 'CIDADAO' | 'CAC' | 'SERVIDOR';

export type AmostraDocumento = 'LEGIVEL' | 'ILEGIVEL';

export type Etapa = keyof typeof ETAPAS;

export type Acao = keyof typeof ACOES;

export const ETAPAS = {
  AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
  PAGAMENTO_RECUSADO: 'Pagamento recusado',
  CANCELADO: 'Cancelado',
  ESTORNO_PENDENTE: 'Estorno em processamento',
  ESTORNADO: 'Estornado',
  RESERVADO: 'Estoque reservado',
  ANALISE_INICIAL: 'Em análise inicial',
  CORRECAO_INICIAL: 'Correção inicial solicitada',
  AGUARDANDO_REGISTRO: 'Aguardando registro',
  ANALISE_REGISTRO: 'Registro em análise',
  CORRECAO_REGISTRO: 'Correção do registro solicitada',
  DISPONIVEL_RETIRADA: 'Disponível para retirada',
  RETIRADA_AGENDADA: 'Retirada agendada',
  RETIRADA_CONCLUIDA: 'Retirada concluída',
  AGUARDANDO_ENTREGA: 'Aguardando entrega',
  EM_ENTREGA: 'Em entrega',
  ENTREGA_CONCLUIDA: 'Entrega concluída',
} as const;

export const ACOES = {
  CONFIRMAR_PAGAMENTO: 'Confirmar pagamento',
  RECUSAR_PAGAMENTO: 'Recusar pagamento',
  CANCELAR: 'Cancelar pedido',
  ENVIAR_AMOSTRA: 'Enviar documento',
  AGENDAR: 'Agendar retirada',
  ACEITAR: 'Aprovar documento',
  SOLICITAR_CORRECAO: 'Solicitar correção',
  CONFIRMAR_RETIRADA: 'Confirmar retirada',
  INICIAR_ENTREGA: 'Iniciar entrega',
  CONFIRMAR_RECEBIMENTO: 'Confirmar recebimento',
} as const;

export const MODALIDADES: Record<Modalidade, string> = {
  ENTREGA_PADRAO: 'Entrega padrão',
  ENTREGA_APOS_ANALISE: 'Entrega após aprovação',
  RETIRADA: 'Retirada agendada',
};

export const PERFIS: Record<Perfil, string> = { CIDADAO: 'Cidadão', CAC: 'CAC', SERVIDOR: 'Servidor' };

export const PAGAMENTOS = {
  PENDENTE: 'Pendente', CONFIRMADO: 'Confirmado', RECUSADO: 'Recusado', ESTORNO_PENDENTE: 'Estorno em processamento', ESTORNADO: 'Estornado',
} as const;

export interface Resumo {
  id: string;
  perfil: Perfil;
  modalidade: Modalidade;
  etapa: Etapa;
  pagamento: keyof typeof PAGAMENTOS;
  criadoEm: string;
  atualizadoEm: string;
}

export interface Documento {
  etapa: 'INICIAL' | 'REGISTRO';
  versao: number;
  previa: string;
  decisao: 'PENDENTE' | 'ACEITO' | 'CORRIGIR';
  motivo: string | null;
}

export interface Detalhe {
  pedido: Resumo;
  acoes: Acao[];
  totalCentavos: number;
  stripe: boolean;
  nota: string | null;
  horario: 'MANHA' | 'TARDE' | null;
  expiraEm: string;
  itens: (Pick<ProdutoCatalogo, 'codigo' | 'nome' | 'precoCentavos' | 'exigeAnalise'> & { quantidade: number; publicado: boolean })[];
  unidades: { serial: string; status: string }[];
  documentos: Documento[];
  historico: { autor: string; anterior: Etapa | null; atual: Etapa; descricao: string; em: string }[];
}
