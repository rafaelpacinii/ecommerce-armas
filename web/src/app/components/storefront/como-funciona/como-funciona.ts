import { usarRetornoCatalogo } from '../../../utils/retorno-catalogo';
import { BreadcrumbsComponent } from '../../shared/breadcrumbs/breadcrumbs';
import { rotaPagamento, urlPedidoCliente } from '../../../utils/rotas-cliente';
import { DOCUMENT, ViewportScroller } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, effect, inject, signal,
  viewChild, viewChildren,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink, Scroll } from '@angular/router';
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

const CAPITULOS = [
  { id: 'conta', titulo: 'Sua conta', curto: 'Conta', icone: 'person_outline' },
  { id: 'catalogo', titulo: 'Leia o catálogo', curto: 'Catálogo', icone: 'description' },
  { id: 'historico', titulo: 'Acompanhe seus registros', curto: 'Histórico', icone: 'history' },
] as const;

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

  protected readonly capitulos = CAPITULOS;
  protected readonly capituloAtual = signal(0);
  protected readonly formatarDataBr = formatarDataBr;
  protected readonly badgeClasseStatusPedido = badgeClasseStatusPedido;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly documento = inject(DOCUMENT);
  private readonly viewport = inject(ViewportScroller);
  private readonly router = inject(Router);
  private readonly indice = viewChild<ElementRef<HTMLElement>>('indice');
  private readonly secoes = viewChildren<ElementRef<HTMLElement>>('secaoCapitulo');

  protected readonly titular = computed(() =>
    this.auth.isAdmin() || this.auth.trocaSenhaObrigatoria() ? null : this.auth.usuario(),
  );
  protected readonly pedidos = signal<PedidoHistoricoDTO[]>([]);
  protected readonly carregandoPedidos = signal(false);
  protected readonly erroPedidos = signal('');
  private readonly revisaoPedidos = signal(0);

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
      this.revisaoPedidos();
      this.pedidos.set([]);
      if (this.referenciaModelo() !== null || !this.titular() || !this.pedidoApi) {
        this.erroPedidos.set('');
        this.carregandoPedidos.set(false);
        return;
      }
      let cancelado = false;
      onCleanup(() => { cancelado = true; });
      void this.carregarPedidos(() => cancelado);
    });

    afterRenderEffect((onCleanup) => {
      const janela = this.documento.defaultView;
      const indice = this.indice()?.nativeElement;
      const secoes = this.secoes().map(ref => ref.nativeElement);
      if (!janela || !indice || !secoes.length) return;

      const cabecalho = this.documento.querySelector('app-public-header');
      const pagina = this.host.nativeElement;
      let quadro: number | null = null;

      const alturaCabecalho = () => Math.ceil(cabecalho?.getBoundingClientRect().height ?? 0);
      const indiceHorizontal = janela.matchMedia?.('(max-width: 56rem)');
      const alturaIndice = () => indiceHorizontal?.matches ? Math.ceil(indice.getBoundingClientRect().height) : 0;
      const deslocamento = () => alturaCabecalho() + alturaIndice() + 16;

      const atualizar = () => {
        quadro = null;
        const referencia = deslocamento() + 24;
        const proxima = secoes.findIndex(secao => secao.getBoundingClientRect().top > referencia);
        this.capituloAtual.set(proxima === -1 ? secoes.length - 1 : Math.max(0, proxima - 1));
      };

      const agendar = () => {
        if (quadro === null) quadro = janela.requestAnimationFrame(atualizar);
      };

      const medir = () => {
        pagina.style.setProperty('--guia-altura-cabecalho', alturaCabecalho() + 'px');
        pagina.style.setProperty('--guia-altura-indice', alturaIndice() + 'px');
        agendar();
      };

      // Router fragment navigation and native scrolling share the same sticky-header offset.
      this.viewport.setOffset(() => [0, deslocamento()]);
      const historico = this.router.events.subscribe(evento => {
        // The app's default popstate behavior scrolls to the top, even for chapter links.
        if (!(evento instanceof Scroll) || !evento.position || !evento.anchor) return;
        const ancora = evento.anchor;
        if (!CAPITULOS.some(capitulo => capitulo.id === ancora)) return;
        queueMicrotask(() => {
          if (pagina.isConnected) this.viewport.scrollToAnchor(ancora, { behavior: 'instant' });
        });
      });
      janela.addEventListener('scroll', agendar, { passive: true });
      janela.addEventListener('resize', medir);
      const observador = typeof janela.ResizeObserver === 'function' ? new janela.ResizeObserver(medir) : undefined;
      if (cabecalho) observador?.observe(cabecalho);
      observador?.observe(indice);
      secoes.forEach(secao => observador?.observe(secao));
      medir();
      onCleanup(() => {
        historico.unsubscribe();
        observador?.disconnect();
        janela.removeEventListener('scroll', agendar);
        janela.removeEventListener('resize', medir);
        if (quadro !== null) janela.cancelAnimationFrame(quadro);
        this.viewport.setOffset([0, 0]);
      });
    });
  }

  protected atualizarPedidos(): void {
    if (!this.carregandoPedidos()) this.revisaoPedidos.update(valor => valor + 1);
  }

  private async carregarPedidos(cancelado: () => boolean): Promise<void> {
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
      case 3: return 'Abrir dossiê';
      case 4: return 'Ver pendências no dossiê';
      case 5:
      case 6: return 'Acompanhar retirada / entrega';
      case 7: return 'Ver comprovante e dossiê';
      default: return 'Ver detalhes do pedido';
    }
  }

  protected orientacaoPedido(statusId: number): string {
    switch (statusId) {
      case 1: return 'O registro aguarda a confirmação do pagamento.';
      case 2: return 'O dossiê mostra os itens que aguardam análise.';
      case 3: return 'A equipe está conferindo o registro.';
      case 4: return 'O dossiê mostra o resultado da primeira análise e as pendências atuais.';
      case 5:
      case 6: return 'Consulte a atualização mais recente no detalhe do pedido.';
      case 7: return 'O pedido foi concluído. O dossiê reúne seu histórico.';
      default: return 'Consulte o histórico e o motivo do status no detalhe do pedido.';
    }
  }
}
