import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import QRCode from 'qrcode';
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
              <h2 class="mt-20">Escolha a Forma de Pagamento</h2>
              <div class="method-grid">
                <button
                  type="button"
                  class="method-card"
                  [class.method-active]="formaId() === FORMA.PIX"
                  (click)="selecionarForma(FORMA.PIX)"
                >
                  <span class="material-icons">qr_code_2</span>
                  <strong>PIX Instantâneo</strong>
                  <small>QR Code gerado na hora</small>
                </button>
                <button
                  type="button"
                  class="method-card"
                  [class.method-active]="formaId() === FORMA.CARTAO_CREDITO"
                  (click)="selecionarForma(FORMA.CARTAO_CREDITO)"
                >
                  <span class="material-icons">credit_card</span>
                  <strong>Cartão de Crédito</strong>
                  <small>Stripe / Simulador</small>
                </button>
                <button
                  type="button"
                  class="method-card"
                  [class.method-active]="formaId() === FORMA.BOLETO"
                  (click)="selecionarForma(FORMA.BOLETO)"
                >
                  <span class="material-icons">receipt_long</span>
                  <strong>Boleto Bancário</strong>
                  <small>Compensação registrada</small>
                </button>
              </div>

              @if (formaId() === FORMA.PIX && pixQrDataUrl()) {
                <div class="pix-box mt-20">
                  <img [src]="pixQrDataUrl()" alt="QR Code PIX" width="180" height="180" />
                  <div>
                    <strong>QR Code PIX de Demonstração</strong>
                    <p>
                      Escaneie com seu aplicativo bancário ou clique em confirmar pagamento abaixo
                      para simular a liquidação imediata e liberar a Etapa 1 do Dossiê Legal.
                    </p>
                    <code class="pix-code">{{ pixPayload() }}</code>
                  </div>
                </div>
              }

              @if (configPag(); as cfg) {
                <div class="ed-alert ed-alert-info mt-20">
                  @if (cfg.stripeConfigurado) {
                    <strong>Stripe Test Mode ativo:</strong> intenção de pagamento protegida por
                    chave idempotente e webhook HMAC.
                  } @else if (cfg.simuladorHabilitado) {
                    <strong>Modo Simulador Acadêmico ativo:</strong> permite aprovar o pagamento
                    imediatamente para demonstrar todo o rito SINARM/SIGMA, NF-e, CRAF e Guia de
                    Tráfego.
                  }
                </div>
              }

              <div class="pay-actions mt-20">
                <button
                  type="button"
                  class="ed-btn ed-btn-primary"
                  [disabled]="processando()"
                  (click)="processarPagamento(true)"
                >
                  {{
                    processando()
                      ? 'Confirmando pagamento...'
                      : 'Confirmar Pagamento (' + formatarBrl(p.total) + ')'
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
    .method-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-top: 12px;
    }
    .method-card {
      text-align: left;
      padding: 16px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      background: var(--bg-canvas);
      cursor: pointer;
      font-family: inherit;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .method-card .material-icons {
      color: var(--brand-forest);
      margin-bottom: 4px;
    }
    .method-card small {
      color: var(--ink-muted);
      font-size: 12px;
    }
    .method-active {
      border-color: var(--brand-forest);
      background: var(--brand-forest-soft);
    }
    .pix-box {
      display: flex;
      gap: 18px;
      align-items: center;
      padding: 16px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      background: var(--bg-stone);
    }
    .pix-box img {
      border-radius: var(--radius-xs);
      background: #fff;
      padding: 6px;
    }
    .pix-code {
      display: block;
      margin-top: 8px;
      font-size: 11px;
      word-break: break-all;
      background: var(--bg-canvas);
      padding: 8px;
      border-radius: var(--radius-xs);
      border: 1px solid var(--border-subtle);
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
      .pay-grid,
      .method-grid {
        grid-template-columns: 1fr;
      }
      .pix-box {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `,
})
export class PagamentoPageComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pedidoApi = inject(PedidoApiService);

  protected readonly FORMA = FORMA_PAGAMENTO;
  protected readonly formatarBrl = formatarBrl;
  protected readonly badgeClasseStatusPedido = badgeClasseStatusPedido;

  protected readonly carregando = signal(true);
  protected readonly pedido = signal<PedidoResponseDTO | null>(null);
  protected readonly configPag = signal<PagamentoConfigResponseDTO | null>(null);
  protected readonly formaId = signal<number>(FORMA_PAGAMENTO.PIX);
  protected readonly pixQrDataUrl = signal<string | null>(null);
  protected readonly pixPayload = signal<string>('');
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
      await this.gerarQrPix(p);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível carregar o pedido.'));
    } finally {
      this.carregando.set(false);
    }
  }

  ngOnDestroy(): void {
    if (this.timerId) clearInterval(this.timerId);
  }

  protected async selecionarForma(forma: number): Promise<void> {
    this.formaId.set(forma);
    const p = this.pedido();
    if (forma === FORMA_PAGAMENTO.PIX && p && !this.pixQrDataUrl()) {
      await this.gerarQrPix(p);
    }
  }

  protected async processarPagamento(simularAprovacao: boolean): Promise<void> {
    const p = this.pedido();
    if (!p) return;
    this.erro.set(null);
    this.processando.set(true);
    try {
      const chave =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : '22222222-2222-4222-8222-222222222222';
      await this.pedidoApi.iniciarPagamento(p.id, {
        chaveIdempotencia: chave,
        formaPagamentoId: this.formaId(),
        simularAprovacaoImediata: simularAprovacao,
      });
      await this.router.navigate(['/meus-pedidos', p.id]);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao processar o pagamento.'));
    } finally {
      this.processando.set(false);
    }
  }

  private async gerarQrPix(p: PedidoResponseDTO): Promise<void> {
    const payload = `00020126580014BR.GOV.BCB.PIX0136arsenal-legal-${p.codigoPedido}5204000053039865406${p.total.toFixed(2)}5802BR5913ARSENAL LEGAL6006PALMAS6304ABCD`;
    this.pixPayload.set(payload);
    try {
      const url = await QRCode.toDataURL(payload, { width: 180, margin: 1 });
      this.pixQrDataUrl.set(url);
    } catch {
      this.pixQrDataUrl.set(null);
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
