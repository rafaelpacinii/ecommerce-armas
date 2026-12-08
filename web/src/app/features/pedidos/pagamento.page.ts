import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PedidoApiService } from '../../core/api/pedido-api.service';
import {
  badgeClasseStatusPedido,
  extrairMensagemErro,
  formatarBrl,
} from '../../core/utils/formatters';
import {
  FORMA_PAGAMENTO,
  PagamentoConfigResponseDTO,
  PedidoResponseDTO,
} from '../../models/api.models';

@Component({
  selector: 'app-pagamento-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container pay-page">
      <div class="page-head">
        <span class="ed-eyebrow">Liquidação Financeira · Reserva no Cofre</span>
        <h1>Pagamento do Pedido</h1>
      </div>

      @if (erro()) {
        <div class="ed-alert ed-alert-danger mb-20">{{ erro() }}</div>
      }

      @if (carregando()) {
        <div class="ed-card">Carregando detalhes do pedido...</div>
      } @else if (pedido(); as p) {
        <div class="pay-grid">
          <div class="ed-card">
            <div class="order-top">
              <div>
                <span class="ed-mono order-code">{{ p.codigoPedido }}</span>
                <span [class]="badgeClasseStatusPedido(p.status.id)">{{ p.status.label }}</span>
              </div>
              @if (p.status.id === 1) {
                <div class="countdown-pill">
                  <span class="material-icons">schedule</span>
                  <span>Reserva expira em: <strong>{{ tempoRestante() }}</strong></span>
                </div>
              }
            </div>

            @if (p.status.id !== 1) {
              <div class="ed-alert ed-alert-success mt-16">
                Este pedido já avançou da etapa de pagamento. Acompanhe o envio do dossiê
                documental na tela do pedido.
              </div>
              <div class="mt-16">
                <a [routerLink]="['/meus-pedidos', p.id]" class="ed-btn ed-btn-primary">
                  Ir para Dossiê do Pedido
                </a>
              </div>
            } @else {
              <h2>Pagamento acadêmico</h2>
              <p>A sandbox da Stripe utiliza um cartão fictício. A confirmação aparece após o evento da Stripe.</p>
              @if (!configPag()?.stripeConfigurado) { <p>Sandbox da Stripe indisponível.</p> }
              <div class="pay-actions mt-20">
                <button
                  type="button"
                  class="ed-btn ed-btn-primary"
                  [disabled]="processando() || !configPag()?.stripeConfigurado"
                  (click)="processarPagamento()"
                >
                  {{
                    processando()
                      ? 'Confirmando pagamento...'
                      : 'Simular pagamento (' + formatarBrl(p.total) + ')'
                  }}
                </button>
                <a [routerLink]="['/meus-pedidos', p.id]" class="ed-btn ed-btn-outline">
                  Ver Dossiê do Pedido
                </a>
              </div>
            }
          </div>

          <aside class="ed-card-stone">
            <h3>Resumo Financeiro</h3>
            <div class="sum-list">
              @for (item of p.itens; track item.id) {
                <div class="sum-row">
                  <span>{{ item.quantidade }}× {{ item.nomeArma }}</span>
                  <strong>{{ formatarBrl(item.subtotal) }}</strong>
                </div>
              }
              <div class="sum-row divider">
                <span>Frete + Seguro PCE</span>
                <span>{{ formatarBrl(p.frete + p.valorSeguroPce) }}</span>
              </div>
              @if (p.valorDesconto > 0) {
                <div class="sum-row">
                  <span>Desconto</span>
                  <span>− {{ formatarBrl(p.valorDesconto) }}</span>
                </div>
              }
              <div class="sum-row total-row">
                <span>Total</span>
                <strong>{{ formatarBrl(p.total) }}</strong>
              </div>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    .pay-page {
      padding: 36px 0 64px;
    }
    .page-head h1 {
      margin: 8px 0 24px;
      font-size: 32px;
    }
    .pay-grid {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 24px;
      align-items: start;
    }
    .order-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .order-code {
      font-weight: 700;
      font-size: 16px;
      margin-right: 10px;
    }
    .countdown-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--status-warning-bg);
      color: var(--status-warning);
      padding: 6px 12px;
      border-radius: var(--radius-pill);
      font-size: 13px;
    }
    .pay-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .sum-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 14px;
    }
    .sum-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
    .divider {
      padding-top: 10px;
      border-top: 1px solid var(--border-subtle);
    }
    .total-row {
      padding-top: 12px;
      border-top: 1px solid var(--border-strong);
      font-size: 18px;
    }
    .total-row strong {
      font-family: var(--font-display);
      color: var(--brand-forest);
    }
    .mt-16 { margin-top: 16px; }
    .mt-20 { margin-top: 20px; }
    .mb-20 { margin-bottom: 20px; }
    @media (max-width: 900px) {
      .pay-grid {
        grid-template-columns: 1fr;
      }

    }
  `,
})
export class PagamentoPageComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pedidoApi = inject(PedidoApiService);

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
    const id = Number(this.route.snapshot.paramMap.get('id'));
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
    if (!p) return;
    this.erro.set(null);
    this.processando.set(true);
    try {
      const chave = p.chaveCheckout;
      await this.pedidoApi.iniciarPagamento(p.id, {
        chaveIdempotencia: chave,
        formaPagamentoId: FORMA_PAGAMENTO.CARTAO_CREDITO,
        simularAprovacaoImediata: false,
      });
      await this.router.navigate(['/meus-pedidos', p.id]);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao processar o pagamento.'));
    } finally {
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
