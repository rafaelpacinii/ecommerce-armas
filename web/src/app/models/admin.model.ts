import type { EnumItemDTO } from './api.model';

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
  credenciaisAguardandoAnalise: number;
  clientesCadastrados: number;
  filaPrioritaria: PedidoUrgenteResumoDTO[];
}
