import { idDeSlugAdmin } from "../../../shared/admin/admin-list-url";
import { chaveNfeValida, cpfValido, FORMATO_GUIA } from "../../../core/utils/field-formats";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";
import { InputMaskDirective } from "../../../shared/directives/input-mask.directive";
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminApiService } from '../../../core/api/admin-api.service';
import { PedidoApiService } from '../../../core/api/pedido-api.service';
import {
  badgeClasseStatusPedido,
  badgeClasseValidacao,
  extrairMensagemErro,
  formatarBrl,
  formatarCpf,
  formatarDataBr,
  formatarDataHoraBr,
} from '../../../core/utils/formatters';
import { ORGAO_REGULADOR, PedidoResponseDTO } from '../../../models/api.models';

@Component({
  selector: 'app-admin-pedido-detalhe-page',
  imports: [AdminPageHeaderComponent, InputMaskDirective, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header [title]="pedido() ? 'Pedido ' + pedido()?.codigoPedido : 'Detalhes do pedido'">
      <a routerLink="/admin/pedidos" queryParamsHandling="preserve" class="ed-btn ed-btn-outline ed-btn-sm">Voltar à fila de pedidos</a>
    </app-admin-page-header>

    @if (erro()) {
      <div class="ed-alert ed-alert-danger mb-16">{{ erro() }}</div>
    }
    @if (sucesso()) {
      <div class="ed-alert ed-alert-success mb-16">{{ sucesso() }}</div>
    }

    @if (carregando()) {
      <div class="ed-card">Carregando mesa de inspeção do Armeiro...</div>
    } @else if (pedido(); as p) {
      <div class="ed-card mb-20">
        <div class="head-row">
          <div>
            <span class="ed-eyebrow">
              Mesa de Inspeção do Armeiro · Protocolo {{ p.conformidade?.protocoloInterno }}
            </span>
            <p class="muted">
              Titular: <strong>{{ p.clienteNome }}</strong> (CPF {{ formatarCpf(p.clienteCpf) }}) ·
              {{ p.modalidadeEntrega.label }}
            </p>
          </div>
          <div class="head-right">
            <span [class]="badgeClasseStatusPedido(p.status.id)">{{ p.status.label }}</span>
            <strong class="total-val">{{ formatarBrl(p.total) }}</strong>
            @if (p.conformidade?.prazoLimite48h) {
              <span class="ed-badge ed-badge-warning">
                Prazo Legal 48h: {{ formatarDataHoraBr(p.conformidade?.prazoLimite48h) }}
              </span>
            }
          </div>
        </div>
      </div>

      <div class="desk-grid">
        <div class="desk-main">
          <!-- 1. Inspeção Documental (MinIO S3) -->
          <section class="ed-card">
            <h2>1. Inspeção Documental (Etapas 1 e 2)</h2>
            @if (p.conformidade?.documentos?.length) {
              <div class="doc-stack mt-12">
                @for (doc of p.conformidade!.documentos; track doc.id) {
                  <div class="doc-card">
                    <div class="doc-top">
                      <div>
                        <strong>{{ doc.tipoDocumento.label }}</strong>
                        <small>
                          Nº {{ doc.numeroDocumento }} · {{ doc.orgaoEmissor.label }} · Emissão
                          {{ formatarDataBr(doc.dataEmissao) }}
                        </small>
                      </div>
                      <span [class]="badgeClasseValidacao(doc.statusValidacao.id)">
                        {{ doc.statusValidacao.label }}
                      </span>
                    </div>

                    <div class="doc-btns mt-10">
                      @if (doc.arquivoUrl) {
                        <button
                          type="button"
                          class="ed-btn ed-btn-outline ed-btn-sm"
                          (click)="abrirDocumentoPrivado(p.id, doc.id)"
                        >
                          Abrir Arquivo (MinIO)
                        </button>
                      }
                      @if (doc.statusValidacao.id !== 3) {
                        <button
                          type="button"
                          class="ed-btn ed-btn-primary ed-btn-sm"
                          [disabled]="ocupado()"
                          (click)="aprovarDocumento(p.id, doc.id)"
                        >
                          Aprovar
                        </button>
                        <button
                          type="button"
                          class="ed-btn ed-btn-danger ed-btn-sm"
                          [disabled]="ocupado()"
                          (click)="rejeitarDocumento(p.id, doc.id)"
                        >
                          Rejeitar
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            } @else {
              <p class="muted mt-12">Aguardando envio de documentos pelo adquirente.</p>
            }
          </section>

          <!-- 2. Faturamento NF-e + Alocação de Número de Série + Protocolo 48h -->
          @if (!p.notaFiscal && p.status.id >= 2 && p.status.id <= 3) {
            <section class="ed-card">
              <h2>2. Faturamento NF-e, Alocação de Série e Comunicação 48h</h2>
              <form class="form-grid-2 mt-12" (ngSubmit)="faturarEAlocar(p.id)">
                <div class="ed-field">
                  <label>Número da NF-e *</label>
                  <input class="ed-input" name="numNf" [(ngModel)]="nfForm.numeroNota" required />
                </div>
                <div class="ed-field">
                  <label>Série *</label>
                  <input class="ed-input" name="serieNf" [(ngModel)]="nfForm.serieNota" required />
                </div>
                <div class="ed-field span-2">
                  <label>Chave de Acesso NF-e (44 dígitos com DV Mod-11) *</label>
                  <input
                    class="ed-input ed-mono"
                    name="chaveNf"
                    [(ngModel)]="nfForm.chaveAcessoNfe" appMask="nfe" inputmode="numeric" maxlength="44" pattern="[0-9]{44}"
                    maxlength="44"
                    required
                  />
                </div>
                <div class="ed-field">
                  <label>CFOP *</label>
                  <input class="ed-input" name="cfop" [(ngModel)]="nfForm.cfop" appMask="cfop" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required />
                </div>
                <div class="ed-field">
                  <label>Protocolo Comunicação 48h (SINARM/SIGMA) *</label>
                  <input
                    class="ed-input"
                    name="prot48"
                    [(ngModel)]="nfForm.protocoloComunicacaoVenda48h"
                    required
                  />
                </div>
                <div class="span-2">
                  <button type="submit" class="ed-btn ed-btn-primary" [disabled]="ocupado()">
                    Emitir NF-e e Alocar Número(s) de Série do Cofre
                  </button>
                </div>
              </form>
            </section>
          }

          <!-- 3. Guia de Tráfego (Admin) & Liberação Logística -->
          @if (p.notaFiscal && p.status.id === 4) {
            <section class="ed-card">
              <h2>3. Conferência de Guia de Tráfego e Liberação Logística PCE</h2>

              @if (p.guiasTrafego.length === 0) {
                <form class="form-grid-2 mt-12" (ngSubmit)="registrarGuiaAdmin(p.id)">
                  <div class="ed-field">
                    <label>Número da GT *</label>
                    <input class="ed-input" name="gtNum" maxlength="22" placeholder="GT-PF-AAAA-NNNNNN" [(ngModel)]="gtForm.numeroGuia" required />
                  </div>
                  <div class="ed-field">
                    <label>Código de Verificação *</label>
                    <input class="ed-input" name="gtCod" [(ngModel)]="gtForm.codigoVerificacao" required />
                  </div>
                  <div class="ed-field">
                    <label>Origem *</label>
                    <input class="ed-input" name="gtOrig" [(ngModel)]="gtForm.origemTrajeto" required />
                  </div>
                  <div class="ed-field">
                    <label>Destino *</label>
                    <input class="ed-input" name="gtDest" [(ngModel)]="gtForm.destinoAcervo" required />
                  </div>
                  <div class="ed-field">
                    <label>Válida de *</label>
                    <input type="date" class="ed-input" name="gtDe" [(ngModel)]="gtForm.validaDe" required />
                  </div>
                  <div class="ed-field">
                    <label>Válida até *</label>
                    <input type="date" class="ed-input" name="gtAte" [(ngModel)]="gtForm.validaAte" required />
                  </div>
                  <div class="span-2">
                    <button type="submit" class="ed-btn ed-btn-outline" [disabled]="ocupado()">
                      Registrar Guia de Tráfego pelo Armeiro
                    </button>
                  </div>
                </form>
              }

              <form class="form-grid-2 mt-20 pt-16 border-top" (ngSubmit)="liberarLogistica(p.id)">
                <label>Guia acadêmica conferida <select name="guiaId" [(ngModel)]="logForm.guiaId" required>
                  @for (g of p.guiasTrafego; track g.id) { <option [ngValue]="g.id">{{ g.numeroGuia }}</option> }
                </select></label>
                <label>Séries da guia fictícia (separadas por vírgula)
                  <input name="series" [(ngModel)]="logForm.series" required>
                </label>
                <div class="ed-field">
                  <label>Código de Rastreio PCE (se transportadora)</label>
                  <input
                    class="ed-input ed-mono"
                    name="rastreio"
                    [(ngModel)]="logForm.codigoRastreio"
                    placeholder="PCE-BR-2026-88412"
                  />
                </div>
                <div class="ed-field">
                  <label>Observação Operacional</label>
                  <input class="ed-input" name="obsLog" [(ngModel)]="logForm.observacao" />
                </div>
                <div class="span-2">
                  <button type="submit" class="ed-btn ed-btn-primary" [disabled]="ocupado()">
                    Liberar para Retirada / Expedição PCE
                  </button>
                </div>
              </form>
            </section>
          }

          <!-- 4. Confirmação de Entrega Física ao Titular -->
          @if (p.status.id === 5 || p.status.id === 6) {
            <section class="ed-card">
              <h2>4. Confirmação de Entrega Física ao Titular do CPF</h2>
              <form class="form-grid-2 mt-12" (ngSubmit)="confirmarEntrega(p.id)">
                <div class="ed-field">
                  <label>Nome Completo do Recebedor Titular *</label>
                  <input
                    class="ed-input"
                    name="recNome"
                    [(ngModel)]="entregaForm.recebedorNomeTitular"
                    required
                  />
                </div>
                <div class="ed-field">
                  <label>CPF Conferido Presencialmente *</label>
                  <input
                    class="ed-input ed-mono"
                    name="recCpf"
                    [(ngModel)]="entregaForm.recebedorCpfVerificado" appMask="cpf" inputmode="numeric" maxlength="14"
                    required
                  />
                </div>
                <div class="ed-field span-2">
                  <label>Observação do Termo de Entrega</label>
                  <input class="ed-input" name="recObs" [(ngModel)]="entregaForm.observacao" />
                </div>
                <div class="span-2">
                  <button type="submit" class="ed-btn ed-btn-primary" [disabled]="ocupado()">
                    Confirmar Entrega Definitiva ao Titular
                  </button>
                </div>
              </form>
            </section>
          }
        </div>

        <!-- Right Column: Items, Serials & Refund -->
        <aside class="desk-aside">
          <div class="ed-card">
            <h3>Itens &amp; Séries Alocadas</h3>
            @for (item of p.itens; track item.id) {
              <div class="aside-row">
                <strong>{{ item.nomeArma }}</strong>
                <small>{{ item.quantidade }}× · {{ item.calibre }} · {{ item.sku }}</small>
                @for (sn of item.numerosSerieAlocados; track sn) {
                  <span class="ed-badge ed-badge-forest ed-mono mt-6">Série: {{ sn }}</span>
                }
              </div>
            }

            <h3 class="mt-20">Guarda Segura</h3>
            <p class="small-p">
              {{ p.enderecoGuarda.logradouro }}, {{ p.enderecoGuarda.numero }} —
              {{ p.enderecoGuarda.bairro }}<br />
              {{ p.enderecoGuarda.municipio }}/{{ p.enderecoGuarda.uf }} · CEP
              {{ p.enderecoGuarda.cep }}
            </p>

            @if (p.status.id < 7) {
              <div class="mt-20 pt-16 border-top">
                <h3>Estorno / Reprovação</h3>
                <input
                  class="ed-input mt-6"
                  name="motEstorno"
                  [(ngModel)]="motivoEstorno"
                  placeholder="Motivo legal do estorno..."
                />
                <button
                  type="button"
                  class="ed-btn ed-btn-danger ed-btn-sm full-btn mt-10"
                  [disabled]="ocupado() || !motivoEstorno.trim()"
                  (click)="estornar(p.id)"
                >
                  Estornar Pedido
                </button>
              </div>
            }
          </div>
        </aside>
      </div>
    }
  `,
  styles: `
    .back-link {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--brand-forest);
    }
    .head-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      flex-wrap: wrap;
    }
    .head-row h1 {
      margin: 6px 0 4px;
      font-size: 26px;
    }
    .head-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    .total-val {
      font-family: var(--font-display);
      font-size: 22px;
      color: var(--brand-forest);
    }
    .desk-grid {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 20px;
      align-items: start;
    }
    .desk-main {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .doc-stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .doc-card {
      padding: 14px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      background: #faf9f6;
    }
    .doc-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
    }
    .doc-top strong { display: block; }
    .doc-top small { color: var(--ink-muted); font-size: 12.5px; }
    .doc-btns {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .form-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .span-2 { grid-column: span 2; }
    .aside-row {
      padding: 10px 0;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 13.5px;
    }
    .small-p { font-size: 13px; color: var(--ink-secondary); margin: 6px 0 0; }
    .border-top { border-top: 1px solid var(--border-subtle); }
    .pt-16 { padding-top: 16px; }
    .full-btn { width: 100%; }
    .mt-6 { margin-top: 6px; }
    .mt-10 { margin-top: 10px; }
    .mt-12 { margin-top: 12px; }
    .mt-20 { margin-top: 20px; }
    .mb-14 { margin-bottom: 14px; }
    .mb-16 { margin-bottom: 16px; }
    .mb-20 { margin-bottom: 20px; }
    .muted { color: var(--ink-muted); }
    @media (max-width: 960px) {
      .desk-grid,
      .form-grid-2 {
        grid-template-columns: 1fr;
      }
      .span-2 { grid-column: auto; }
    }
  `,
})
export class AdminPedidoDetalhePageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminApi = inject(AdminApiService);
  private readonly pedidoApi = inject(PedidoApiService);

  protected readonly formatarBrl = formatarBrl;
  protected readonly formatarCpf = formatarCpf;
  protected readonly formatarDataBr = formatarDataBr;
  protected readonly formatarDataHoraBr = formatarDataHoraBr;
  protected readonly badgeClasseStatusPedido = badgeClasseStatusPedido;
  protected readonly badgeClasseValidacao = badgeClasseValidacao;

  protected readonly carregando = signal(true);
  protected readonly pedido = signal<PedidoResponseDTO | null>(null);
  protected readonly ocupado = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly sucesso = signal<string | null>(null);

  protected motivoEstorno = '';

  protected nfForm = {
    numeroNota: '000451',
    serieNota: '1',
    chaveAcessoNfe: this.gerarChaveNfeValida(),
    cfop: '5102',
    protocoloComunicacaoVenda48h: 'SINARM-48H-2026-0091',
  };

  protected gtForm = {
    numeroGuia: '',
    tipoGuiaId: 1,
    orgaoEmissorId: ORGAO_REGULADOR.SINARM_CAC_PF as number,
    codigoVerificacao: 'VERIF-PF-2026',
    origemTrajeto: 'Cofre Central Palmas/TO',
    destinoAcervo: '',
    validaDe: new Date().toISOString().slice(0, 10),
    validaAte: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    armaDesmuniciadaConfirmada: true,
  };

  protected logForm = {
    guiaId: 0, series: '',
    codigoRastreio: '',
    observacao: 'Conferência documental e lacre PCE validados pelo armeiro.',
  };

  protected entregaForm = {
    recebedorNomeTitular: '',
    recebedorCpfVerificado: '',
    observacao: 'Entrega presencial conferida com documento oficial e CRAF.',
  };

  async ngOnInit(): Promise<void> {
    const id = idDeSlugAdmin(this.route.snapshot.paramMap.get('slug'));
    if (!id) {
      this.erro.set('Pedido inválido.');
      this.carregando.set(false);
      return;
    }
    await this.carregar(id);
  }

  protected async abrirDocumentoPrivado(pedidoId: number, docId: number): Promise<void> {
    try {
      const blob = await this.pedidoApi.baixarDocumentoPrivado(pedidoId, docId);
      window.open(URL.createObjectURL(blob), '_blank', 'noopener');
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao baixar documento do MinIO S3.'));
    }
  }

  protected async aprovarDocumento(pedidoId: number, docId: number): Promise<void> {
    await this.executar(async () => {
      const atualizado = await this.adminApi.analisarDocumento(pedidoId, docId, {
        aprovado: true,
        parecerGeral: 'Documento validado pelo armeiro responsável.',
      });
      this.pedido.set(atualizado);
      this.sucesso.set('Documento aprovado com sucesso.');
    });
  }

  protected async rejeitarDocumento(pedidoId: number, docId: number): Promise<void> {
    const motivo = window.prompt('Informe o motivo da rejeição do documento:')?.trim();
    if (!motivo) return;
    await this.executar(async () => {
      const atualizado = await this.adminApi.analisarDocumento(pedidoId, docId, {
        aprovado: false,
        motivoRejeicao: motivo,
      });
      this.pedido.set(atualizado);
      this.sucesso.set('Documento rejeitado e notificado ao adquirente.');
    });
  }

  protected async faturarEAlocar(pedidoId: number): Promise<void> {
    if (!(chaveNfeValida(this.nfForm.chaveAcessoNfe) && /^[0-9]{4}$/.test(this.nfForm.cfop))) {
      this.erro.set("Confira a chave da NF-e e o CFOP.");
      return;
    }
    await this.executar(async () => {
      const atualizado = await this.adminApi.faturarEAlocar(pedidoId, this.nfForm);
      this.pedido.set(atualizado);
      this.sucesso.set('NF-e registrada, número de série alocado e protocolo 48h gravado.');
    });
  }

  protected async registrarGuiaAdmin(pedidoId: number): Promise<void> {
    if (!FORMATO_GUIA.test(this.gtForm.numeroGuia.trim())) {
      this.erro.set("Confira o número da guia.");
      return;
    }
    await this.executar(async () => {
      const atualizado = await this.adminApi.registrarGuiaAdmin(pedidoId, this.gtForm);
      this.pedido.set(atualizado);
      this.sucesso.set('Guia de Tráfego registrada pelo armeiro.');
    });
  }

  protected async liberarLogistica(pedidoId: number): Promise<void> {
    await this.executar(async () => {
      const atualizado = await this.adminApi.liberarLogistica(pedidoId, {
        guiaId: this.logForm.guiaId,
        seriesConferidas: this.logForm.series.split(",").map(s => s.trim()),
        codigoRastreio: this.logForm.codigoRastreio.trim() || null,
        observacao: this.logForm.observacao.trim() || null,
      });
      this.pedido.set(atualizado);
      this.sucesso.set('Pedido liberado para retirada/expedição PCE.');
    });
  }

  protected async confirmarEntrega(pedidoId: number): Promise<void> {
    if (!(cpfValido(this.entregaForm.recebedorCpfVerificado))) {
      this.erro.set("Confira o CPF do titular.");
      return;
    }
    await this.executar(async () => {
      const atualizado = await this.adminApi.confirmarEntrega(pedidoId, this.entregaForm);
      this.pedido.set(atualizado);
      this.sucesso.set('Entrega definitiva ao titular confirmada.');
    });
  }

  protected async estornar(pedidoId: number): Promise<void> {
    await this.executar(async () => {
      const atualizado = await this.adminApi.estornarPedido(pedidoId, this.motivoEstorno.trim());
      this.pedido.set(atualizado);
      this.motivoEstorno = '';
      this.sucesso.set('Estorno registrado. A custódia de exemplares faturados foi preservada.');
    });
  }

  private async carregar(id: number): Promise<void> {
    this.carregando.set(true);
    try {
      const p = await this.adminApi.buscarPedido(id);
      this.pedido.set(p);
      this.gtForm.destinoAcervo = `${p.enderecoGuarda.municipio}/${p.enderecoGuarda.uf}`;
      this.entregaForm.recebedorNomeTitular = p.clienteNome;
      this.entregaForm.recebedorCpfVerificado = p.clienteCpf;
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível carregar o pedido.'));
    } finally {
      this.carregando.set(false);
    }
  }

  private async executar(fn: () => Promise<void>): Promise<void> {
    this.erro.set(null);
    this.sucesso.set(null);
    this.ocupado.set(true);
    try {
      await fn();
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Erro ao executar operação do armeiro.'));
    } finally {
      this.ocupado.set(false);
    }
  }

  private gerarChaveNfeValida(): string {
    const base43 = '1726121122233300018155001000000451100000451';
    let peso = 2;
    let soma = 0;
    for (let i = base43.length - 1; i >= 0; i--) {
      soma += Number(base43[i]) * peso;
      peso = peso === 9 ? 2 : peso + 1;
    }
    const resto = soma % 11;
    const dv = resto === 0 || resto === 1 ? 0 : 11 - resto;
    return base43 + String(dv);
  }
}
