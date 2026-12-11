import { usarRetornoCatalogo } from '../../../utils/retorno-catalogo';
import { BreadcrumbsComponent } from '../../shared/breadcrumbs/breadcrumbs';
import { rotaPagamento, urlPedidoCliente } from '../../../utils/rotas-cliente';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import type { ArmaResponseDTO } from '../../../models/catalogo.model';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { usarAptidaoCarrinho } from '../../../services/aptidao-carrinho';
import { idDaReferenciaRota, referenciaRota } from '../../../utils/referencia-rota';
import { AuthService } from '../../../services/auth.service';
import { PedidoApiService } from '../../../services/pedido-api.service';
import { OrientacaoContaComponent } from '../orientacao-conta/orientacao-conta';
import { PedidoHistoricoDTO } from '../../../models/pedido.model';
import {
  badgeClasseStatusPedido,
  extrairMensagemErro,
  formatarDataBr,
} from '../../../utils/formatters';

export const ETAPAS_JORNADA_COMPRA = [
  {
    numero: '01',
    titulo: 'Cadastro, DSA e Credencial',
    descricao: 'Crie sua conta, confirme maioridade legal, cadastre um endereço de guarda segura com cofre (DSA) e, para perfis CAC, policial ou militar, envie sua credencial CR ou funcional.',
  },
  {
    numero: '02',
    titulo: 'Escolha do Modelo no Catálogo',
    descricao: 'Selecione no catálogo a arma compatível com sua classificação legal (Uso Permitido ou Uso Restrito) e adicione ao carrinho.',
  },
  {
    numero: '03',
    titulo: 'Checkout e Logística PCE',
    descricao: 'Escolha o endereço de guarda (DSA) e a modalidade homologada: retirada presencial em loja ou clube conveniado, terminal aéreo TECA ou transportadora com CR de PCE.',
  },
  {
    numero: '04',
    titulo: 'Pagamento e Reserva no Cofre',
    descricao: 'Confirme o pagamento seguro via Stripe. A confirmação avança imediatamente o pedido para a fase de recebimento documental.',
  },
  {
    numero: '05',
    titulo: 'Dossiê Etapa 1 — Documentos Pré-NF',
    descricao: 'No dossiê do pedido, anexe a Autorização de Aquisição PCE (SINARM/SCAC/SIGMA) e os documentos complementares (RG/CNH, residência, CR/Funcional) para conferência do armeiro.',
  },
  {
    numero: '06',
    titulo: 'Análise, NF-e e Nº de Série',
    descricao: 'Com a Autorização aprovada, o armeiro emite a NF-e, aloca o exemplar físico com número de série no cofre e registra a comunicação legal em até 48 horas.',
  },
  {
    numero: '07',
    titulo: 'Dossiê Etapa 2 — CRAF, GT e Entrega',
    descricao: 'Após a NF-e, anexe o CRAF e registre a Guia de Tráfego (GT) com o arquivo oficial. Com tudo conferido, a arma é liberada para retirada presencial ou despacho blindado exclusivo ao titular.',
  },
];

@Component({
  selector: 'app-como-funciona-page',
  imports: [BreadcrumbsComponent, RouterLink, OrientacaoContaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './como-funciona.html',
  styleUrl: './como-funciona.css',
})
export class ComoFuncionaPageComponent {
  protected readonly urlPedidoCliente = urlPedidoCliente;
  protected readonly rotaPagamento = rotaPagamento;
  protected readonly auth = inject(AuthService);
  private readonly pedidoApi = inject(PedidoApiService, { optional: true });

  private readonly route = inject(ActivatedRoute);
  private readonly catalogo = inject(CatalogoApiService);
  protected readonly referenciaModelo = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('arma'))),
    { initialValue: this.route.snapshot.queryParamMap.get('arma') },
  );
  protected readonly modelo = signal<ArmaResponseDTO | null>(null);
  protected readonly erroModelo = signal(false);
  protected readonly referenciaRota = referenciaRota;
  protected readonly retornoCatalogo = usarRetornoCatalogo();
  protected readonly aptidaoModelo = usarAptidaoCarrinho(computed(() => {
    const modelo = this.modelo();
    return modelo ? [modelo.id] : [];
  }));

  protected readonly etapasJornada = ETAPAS_JORNADA_COMPRA;
  protected readonly formatarDataBr = formatarDataBr;
  protected readonly badgeClasseStatusPedido = badgeClasseStatusPedido;

  protected readonly pedidos = signal<PedidoHistoricoDTO[]>([]);
  protected readonly carregandoPedidos = signal(false);
  protected readonly erroPedidos = signal('');

  constructor() {
    effect((onCleanup) => {
      const referencia = this.referenciaModelo();
      this.modelo.set(null);
      this.erroModelo.set(false);
      if (referencia === null) return;
      const id = idDaReferenciaRota(referencia);
      if (!id) {
        this.erroModelo.set(true);
        return;
      }

      let cancelado = false;
      onCleanup(() => { cancelado = true; });
      void this.catalogo.buscarDetalhe(id).then((modelo) => {
        if (cancelado) return;
        if (modelo.classificacaoLegal.id === 2) this.modelo.set(modelo);
        else this.erroModelo.set(true);
      }).catch(() => {
        if (!cancelado) this.erroModelo.set(true);
      });
    });

    effect((onCleanup) => {
      const usuario = this.auth.usuario();
      this.pedidos.set([]);
      this.erroPedidos.set('');
      if (this.referenciaModelo() !== null || !usuario || this.auth.isAdmin()
          || this.auth.trocaSenhaObrigatoria() || !this.pedidoApi) {
        return;
      }
      let cancelado = false;
      onCleanup(() => { cancelado = true; });
      void this.carregarPedidos(() => cancelado);
    });
  }

  protected async carregarPedidos(cancelado: () => boolean = () => false): Promise<void> {
    if (!this.pedidoApi) return;
    this.carregandoPedidos.set(true);
    this.erroPedidos.set('');
    try {
      const pg = await this.pedidoApi.paginaMeusPedidos(0, 'recentes', 10);
      if (!cancelado()) this.pedidos.set(pg.content);
    } catch (erro) {
      if (!cancelado()) this.erroPedidos.set(extrairMensagemErro(erro, 'Não foi possível carregar seus pedidos.'));
    } finally {
      if (!cancelado()) this.carregandoPedidos.set(false);
    }
  }

  protected rotuloAcaoPedido(statusId: number): string {
    switch (statusId) {
      case 1: return 'Concluir pagamento';
      case 2:
      case 3: return 'Enviar documentos (Etapa 1)';
      case 4: return 'Enviar CRAF e Guia de Tráfego (Etapa 2)';
      case 5:
      case 6: return 'Acompanhar retirada / entrega';
      case 7: return 'Ver comprovante e dossiê';
      default: return 'Ver detalhes do pedido';
    }
  }

  protected orientacaoPedido(statusId: number): string {
    switch (statusId) {
      case 1: return 'Exemplar reservado. Finalize o pagamento para liberar o envio dos documentos.';
      case 2: return 'Pagamento confirmado. Envie sua Autorização de Aquisição PCE no dossiê.';
      case 3: return 'Documentação em análise pelo armeiro responsável.';
      case 4: return 'NF-e emitida e série alocada. Anexe o CRAF e a Guia de Tráfego (GT) para liberação.';
      case 5: return 'Arma pronta no cofre da unidade selecionada para retirada pessoal pelo titular.';
      case 6: return 'Remessa despachada via transportadora habilitada com CR de PCE.';
      case 7: return 'Arma entregue ao titular com dossiê concluído.';
      default: return 'Consulte o histórico completo no dossiê do pedido.';
    }
  }
}
