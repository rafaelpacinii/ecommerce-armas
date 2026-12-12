import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { FormsModule } from '@angular/forms';
import { StripeCheckoutService } from '../../../services/stripe-checkout.service';
import { codigoOuIdPedido, urlPedidoCliente } from '../../../utils/rotas-cliente';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PedidoApiService } from '../../../services/pedido-api.service';
import {
  badgeClasseStatusPedido,
  extrairMensagemErro,
  formatarBrl,
} from '../../../utils/formatters';
import { FORMA_PAGAMENTO, PagamentoConfigResponseDTO } from '../../../models/pagamento.model';
import { PedidoResponseDTO } from '../../../models/pedido.model';

@Component({
  selector: 'app-pagamento-page',
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagamento.html',
  styleUrl: './pagamento.css',
})
export class PagamentoPageComponent implements OnInit, OnDestroy {
  private readonly feedback = inject(FeedbackModalService);
  protected readonly urlPedidoCliente = urlPedidoCliente;
  private readonly route = inject(ActivatedRoute);
  private readonly stripe = inject(StripeCheckoutService);
  private readonly router = inject(Router);
  private readonly pedidoApi = inject(PedidoApiService);

  protected readonly formas = FORMA_PAGAMENTO;
  protected forma: number = FORMA_PAGAMENTO.CARTAO_CREDITO;
  protected readonly sessaoAberta = signal(false);
  protected readonly formatarBrl = formatarBrl;
  protected readonly badgeClasseStatusPedido = badgeClasseStatusPedido;

  protected readonly carregando = signal(true);
  protected readonly pedido = signal<PedidoResponseDTO | null>(null);
  protected readonly configPag = signal<PagamentoConfigResponseDTO | null>(null);
  protected readonly tempoRestante = signal('--:--');
  protected readonly processando = signal(false);
  protected readonly erro = signal<string | null>(null);

  private timerId: ReturnType<typeof setInterval> | null = null;

  async ngOnInit(): Promise<void> {
    const id = codigoOuIdPedido(this.route.snapshot.paramMap.get('referencia'));
    if (!id) {
      this.erro.set('Pedido inválido.');
      this.carregando.set(false);
      return;
    }
    try {
      const [p, cfg] = await Promise.all([
        this.pedidoApi.buscarMeuPedido(id),
        this.pedidoApi.obterConfigPagamento(),
      ]);
      this.pedido.set(p);
      const pendente = p.pagamentos?.find(pagamento => pagamento.status.id === 1);
      this.sessaoAberta.set(!!pendente);
      if (pendente) this.forma = pendente.forma.id;
      if (history.state?.falhaStripe) this.feedback.erro('Pedido salvo. Não foi possível abrir a Stripe. Confira a forma de pagamento e tente novamente.');
      this.configPag.set(cfg);
      this.iniciarContador(p.expiraPagamentoEm);

    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível carregar o pedido.'));
    } finally {
      this.carregando.set(false);
    }
  }

  ngOnDestroy(): void {
    if (this.timerId) clearInterval(this.timerId);
  }

  protected async processarPagamento(): Promise<void> {
    const p = this.pedido();
    if (!p || this.processando() || p.status.id !== 1 || this.tempoRestante() === 'Expirado') return;
    this.erro.set(null);
    this.processando.set(true);
    try {
      if (await this.stripe.iniciar(p, this.forma)) return;
      this.feedback.sucesso('Pagamento processado.');
      await this.router.navigateByUrl(urlPedidoCliente(p.codigoPedido));
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Falha ao processar o pagamento.'));
      this.processando.set(false);
    }
  }

  private iniciarContador(expiraIso: string): void {
    const atualizar = () => {
      const diff = new Date(expiraIso).getTime() - Date.now();
      if (diff <= 0) {
        this.tempoRestante.set('Expirado');
        return;
      }
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      this.tempoRestante.set(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    };
    atualizar();
    this.timerId = setInterval(atualizar, 1000);
  }
}
