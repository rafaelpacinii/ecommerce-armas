import { FORMATO_AUTORIZACAO, FORMATO_CRAF, FORMATO_CREDENCIAL, FORMATO_GUIA } from "../../core/utils/field-formats";
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PedidoApiService } from '../../core/api/pedido-api.service';
import {
  badgeClasseStatusPedido,
  badgeClasseValidacao,
  extrairMensagemErro,
  formatarBrl,
  formatarDataBr,
  formatarDataHoraBr,
} from '../../core/utils/formatters';
import {
  ORGAO_REGULADOR,
  PedidoResponseDTO,
  TIPO_DOCUMENTO_COMPLIANCE,
} from '../../models/api.models';

@Component({
  selector: 'app-pedido-dossie-page',
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container dossier-page">
      <div class="top-nav">
        <a routerLink="/minha-conta" class="back-link">← Voltar para Minha Conta</a>
      </div>

      @if (erro()) {
        <div class="ed-alert ed-alert-danger mb-16">{{ erro() }}</div>
      }
      @if (sucesso()) {
        <div class="ed-alert ed-alert-success mb-16">{{ sucesso() }}</div>
      }

      @if (carregando()) {
        <div class="ed-card">Carregando dossiê regulamentado...</div>
      } @else if (pedido(); as p) {
        <div class="ed-card header-card">
          <div class="header-row">
            <div>
              <span class="ed-eyebrow">Dossiê de Aquisição Controlada · Protocolo {{ p.conformidade?.protocoloInterno }}</span>
              <h1>Pedido {{ p.codigoPedido }}</h1>
              <p class="muted">
                Criado em {{ formatarDataHoraBr(p.criadoEm) }} · Modalidade:
                {{ p.modalidadeEntrega.label }}
              </p>
            </div>
            <div class="header-right">
              <span [class]="badgeClasseStatusPedido(p.status.id)">{{ p.status.label }}</span>
              <strong class="total-big">{{ formatarBrl(p.total) }}</strong>
              @if (p.status.id === 1) {
                <a [routerLink]="['/pedidos', p.id, 'pagamento']" class="ed-btn ed-btn-primary ed-btn-sm">
                  Pagar Agora
                </a>
              }
            </div>
          </div>

          <!-- 7-Step Visual Legal Timeline -->
          <div class="steps-strip">
            @for (st of etapas; track st.id) {
              <div
                class="step-pill"
                [class.step-done]="p.status.id > st.id && p.status.id <= 7"
                [class.step-now]="p.status.id === st.id"
              >
                <span class="step-idx">{{ st.id }}</span>
                <span>{{ st.label }}</span>
              </div>
            }
          </div>
        </div>

        <div class="dossier-grid mt-20">
          <div class="dossier-main">
            <!-- ETAPA 1: Documentos Pré-NF -->
            <section class="ed-card">
              <span class="ed-eyebrow">Etapa 1 · Documentação Pré-Faturamento</span>
              <h2>Documentos da demonstração</h2>

              @if (p.conformidade?.documentos?.length) {
                <div class="doc-list mt-12">
                  @for (doc of p.conformidade!.documentos; track doc.id) {
                    <div class="doc-item">
                      <div>
                        <strong>{{ doc.tipoDocumento.label }}</strong>
                        <small>
                          Nº {{ doc.numeroDocumento }} · {{ doc.orgaoEmissor.label }} · Emissão:
                          {{ formatarDataBr(doc.dataEmissao) }}
                        </small>
                        @if (doc.motivoRejeicao) {
                          <p class="reject-reason">Motivo da rejeição: {{ doc.motivoRejeicao }}</p>
                        }
                      </div>
                      <div class="doc-actions">
                        <span [class]="badgeClasseValidacao(doc.statusValidacao.id)">
                          {{ doc.statusValidacao.label }}
                        </span>
                        @if (doc.arquivoUrl) {
                          <button
                            type="button"
                            class="ed-btn ed-btn-outline ed-btn-sm"
                            (click)="abrirDocumento(p.id, doc.id)"
                          >
                            Visualizar
                          </button>
                        }
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <p class="muted mt-12">Nenhum documento enviado ainda.</p>
              }

              @if (p.status.id >= 2 && p.status.id <= 4) {
                <form class="upload-form mt-20" (ngSubmit)="submeterDocumento(p.id)">
                  <h3>Anexar documento fictício</h3>
                  <div class="form-grid-2">
                    <div class="ed-field">
                      <label>Tipo de Documento</label>
                      <select class="ed-select" name="tipoDoc" [(ngModel)]="docForm.tipoDocumentoId">
                        <option [ngValue]="TIPO_DOC.AUTORIZACAO_AQUISICAO_PCE">
                          Autorização de Aquisição PCE (Etapa 1)
                        </option>
                        <option [ngValue]="TIPO_DOC.DOCUMENTO_IDENTIDADE_OFICIAL">
                          Documento de Identidade Oficial (RG/CNH)
                        </option>
                        <option [ngValue]="TIPO_DOC.COMPROVANTE_RESIDENCIA_FIXA">
                          Comprovante de Residência Fixa
                        </option>
                        <option [ngValue]="TIPO_DOC.CREDENCIAL_CR_OU_FUNCIONAL">
                          Certificado de Registro (CR) / Funcional
                        </option>
                        <option [ngValue]="TIPO_DOC.CERTIFICADO_REGISTRO_CRAF">
                          CRAF — Certificado de Registro de Arma (Etapa 2)
                        </option>
                        <option [ngValue]="TIPO_DOC.GUIA_TRAFEGO_TRANSITO">Guia fictícia (Etapa 2)</option>
                      </select>
                    </div>
                    <div class="ed-field">
                      <label>Órgão Emissor</label>
                      <select class="ed-select" name="orgao" [(ngModel)]="docForm.orgaoEmissorId">
                        <option [ngValue]="ORGAO.SINARM_PF">Polícia Federal — SINARM</option>
                        <option [ngValue]="ORGAO.SINARM_CAC_PF">Polícia Federal — SINARM-CAC</option>
                        <option [ngValue]="ORGAO.SIGMA_EXERCITO">Exército Brasileiro — SIGMA</option>
                        <option [ngValue]="ORGAO.ORGAO_SEGURANCA_PUBLICA">Órgão de Segurança Pública</option>
                      </select>
                    </div>
                    <div class="ed-field">
                      <label>Número do Documento *</label>
                      <input
                        class="ed-input"
                        name="numDoc"
                        [(ngModel)]="docForm.numeroDocumento"
                        [placeholder]="exemploDocumento()" maxlength="60"
                        required
                      />
                    </div>
                    <div class="ed-field">
                      <label>Data de Emissão *</label>
                      <input
                        type="date"
                        class="ed-input"
                        name="dtEmissao"
                        [(ngModel)]="docForm.dataEmissao"
                        required
                      />
                    </div>
                  </div>
                  <div class="ed-field mt-12">
                    <label>Validade <input type="date" name="validade" [(ngModel)]="docForm.dataValidade" required></label>
                    <label>Arquivo fictício (PDF, PNG ou JPEG — máx. 8 MiB) *</label>
                    <input
                      type="file"
                      class="ed-input"
                      accept=".pdf,.png,.jpg,.jpeg"
                      required (change)="selecionarArquivoDoc($event)"
                    />
                  </div>
                  <button
                    type="submit"
                    class="ed-btn ed-btn-primary ed-btn-sm mt-12"
                    [disabled]="enviandoDoc() || !arquivoSelecionado"
                  >
                    {{ enviandoDoc() ? 'Enviando…' : 'Enviar documento para conferência' }}
                  </button>
                </form>
              }
            </section>

            <!-- ETAPA 2: NF-e, Número de Série e Guia de Tráfego (GT) -->
            @if (p.notaFiscal; as nf) {
              <section class="ed-card">
                <span class="ed-eyebrow">Etapa 2 · NF-e Emitida &amp; Guia de Tráfego (GT)</span>
                <h2>Nota Fiscal e Exemplar Alocado</h2>
                <div class="nf-box">
                  <div>
                    <strong>NF-e nº {{ nf.numeroNota }} (Série {{ nf.serieNota }})</strong>
                    <p class="ed-mono small-key">Chave: {{ nf.chaveAcessoNfe }}</p>
                    <small>
                      CFOP: {{ nf.cfop }} · Emitida em {{ formatarDataHoraBr(nf.emitidaEm) }}
                      @if (p.conformidade?.protocoloVenda48h) {
                        · Protocolo 48h: {{ p.conformidade?.protocoloVenda48h }}
                      }
                    </small>
                  </div>
                  <div class="serials-list">
                    @for (item of p.itens; track item.id) {
                      @for (sn of item.numerosSerieAlocados; track sn) {
                        <span class="ed-badge ed-badge-forest ed-mono">Série: {{ sn }}</span>
                      }
                    }
                  </div>
                </div>

                @if (p.guiasTrafego.length > 0) {
                  <div class="doc-list mt-16">
                    @for (gt of p.guiasTrafego; track gt.id) {
                      <div class="doc-item">
                        <div>
                          <strong>Guia de Tráfego nº {{ gt.numeroGuia }}</strong>
                          <small>
                            Trajeto: {{ gt.origemTrajeto }} → {{ gt.destinoAcervo }} · Validade:
                            {{ formatarDataBr(gt.validaDe) }} a {{ formatarDataBr(gt.validaAte) }}
                          </small>
                        </div>
                        <span class="ed-badge ed-badge-success">Registrada</span>
                      </div>
                    }
                  </div>
                }

                @if (p.status.id === 4) {
                  <form class="upload-form mt-20" (ngSubmit)="enviarGuia(p.id)">
                    <h3>Registrar Guia de Tráfego (GT)</h3>
                    <div class="form-grid-2">
                      <div class="ed-field">
                        <label>Número da Guia *</label>
                        <input
                          class="ed-input"
                          name="numGt"
                          [(ngModel)]="guiaForm.numeroGuia"
                          placeholder="GT-PF-AAAA-NNNNNN" maxlength="22"
                          required
                        />
                      </div>
                      <div class="ed-field">
                        <label>Código de Verificação *</label>
                        <input
                          class="ed-input"
                          name="codGt"
                          [(ngModel)]="guiaForm.codigoVerificacao"
                          placeholder="HASH-PF-9912"
                          required
                        />
                      </div>
                      <div class="ed-field">
                        <label>Origem do Trajeto *</label>
                        <input
                          class="ed-input"
                          name="origGt"
                          [(ngModel)]="guiaForm.origemTrajeto"
                          required
                        />
                      </div>
                      <div class="ed-field">
                        <label>Destino (Acervo) *</label>
                        <input
                          class="ed-input"
                          name="destGt"
                          [(ngModel)]="guiaForm.destinoAcervo"
                          required
                        />
                      </div>
                      <div class="ed-field">
                        <label>Válida de *</label>
                        <input type="date" class="ed-input" name="deGt" [(ngModel)]="guiaForm.validaDe" required />
                      </div>
                      <div class="ed-field">
                        <label>Válida até *</label>
                        <input type="date" class="ed-input" name="ateGt" [(ngModel)]="guiaForm.validaAte" required />
                      </div>
                    </div>
                    <label class="check-row mt-12">
                      <input
                        type="checkbox"
                        name="desmuniciada"
                        [(ngModel)]="guiaForm.armaDesmuniciadaConfirmada"
                      />
                      <span>Confirmo transporte exclusivo com arma desmuniciada e separada de munição.</span>
                    </label>
                    <button
                      type="submit"
                      class="ed-btn ed-btn-primary ed-btn-sm mt-12"
                      [disabled]="enviandoGuia()"
                    >
                      {{ enviandoGuia() ? 'Registrando GT...' : 'Registrar Guia de Tráfego' }}
                    </button>
                  </form>
                }
              </section>
            }

            <!-- Histórico de Auditoria -->
            <section class="ed-card">
              <h2>Linha do Tempo de Auditoria</h2>
              <div class="timeline mt-12">
                @for (ev of p.eventos; track ev.id) {
                  <div class="tl-item">
                    <span class="tl-dot"></span>
                    <div>
                      <strong>{{ ev.etapa }}</strong>
                      <p>{{ ev.descricao }}</p>
                      <small>{{ formatarDataHoraBr(ev.ocorridoEm) }}</small>
                    </div>
                  </div>
                }
              </div>
            </section>
          </div>

          <aside class="dossier-aside">
            <div class="ed-card-stone">
              <h3>Itens do Pedido</h3>
              @for (item of p.itens; track item.id) {
                <div class="aside-item">
                  <strong>{{ item.nomeArma }}</strong>
                  <small>{{ item.quantidade }}× · {{ item.calibre }} · {{ item.sku }}</small>
                  <span>{{ formatarBrl(item.subtotal) }}</span>
                </div>
              }

              <h3 class="mt-20">Guarda Segura (Titular)</h3>
              <p class="small-p">
                {{ p.enderecoGuarda.destinatarioTitular }}<br />
                {{ p.enderecoGuarda.logradouro }}, {{ p.enderecoGuarda.numero }} —
                {{ p.enderecoGuarda.bairro }}<br />
                {{ p.enderecoGuarda.municipio }}/{{ p.enderecoGuarda.uf }} · CEP
                {{ p.enderecoGuarda.cep }}
              </p>

              @if (p.codigoRastreio) {
                <div class="ed-alert ed-alert-info mt-16">
                  <strong>Código de Rastreio PCE:</strong><br />
                  <span class="ed-mono">{{ p.codigoRastreio }}</span>
                </div>
              }

              @if (p.status.id <= 2) {
                <button
                  type="button"
                  class="ed-btn ed-btn-danger ed-btn-sm full-btn mt-20"
                  (click)="cancelarPedido(p.id)"
                >
                  Cancelar Pedido
                </button>
              }
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    .dossier-page {
      padding: 28px 0 64px;
    }
    .top-nav {
      margin-bottom: 16px;
    }
    .back-link {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--brand-forest);
    }
    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      flex-wrap: wrap;
    }
    .header-card h1 {
      margin: 6px 0 4px;
      font-size: 28px;
    }
    .header-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    .total-big {
      font-family: var(--font-display);
      font-size: 24px;
      color: var(--brand-forest);
    }
    .steps-strip {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 8px;
      margin-top: 20px;
      padding-top: 18px;
      border-top: 1px solid var(--border-subtle);
    }
    .step-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 10px;
      border-radius: var(--radius-xs);
      background: var(--bg-stone);
      font-size: 12px;
      color: var(--ink-muted);
    }
    .step-idx {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--border-subtle);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 11px;
      flex-shrink: 0;
    }
    .step-done {
      background: var(--status-success-bg);
      color: var(--status-success);
    }
    .step-done .step-idx {
      background: var(--status-success);
      color: #fff;
    }
    .step-now {
      background: var(--brand-forest);
      color: #fff;
      font-weight: 600;
    }
    .step-now .step-idx {
      background: #fff;
      color: var(--brand-forest);
    }
    .dossier-grid {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 24px;
      align-items: start;
    }
    .dossier-main {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .doc-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .doc-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      background: #faf9f6;
      flex-wrap: wrap;
    }
    .doc-item strong {
      display: block;
      font-size: 14px;
    }
    .doc-item small {
      color: var(--ink-muted);
      font-size: 12.5px;
    }
    .doc-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .reject-reason {
      margin: 6px 0 0;
      color: var(--status-danger);
      font-size: 13px;
      font-weight: 600;
    }
    .upload-form {
      padding-top: 18px;
      border-top: 1px solid var(--border-subtle);
    }
    .upload-form h3 {
      margin: 0 0 12px;
      font-size: 17px;
    }
    .form-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .nf-box {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding: 14px;
      background: var(--bg-stone);
      border-radius: var(--radius-sm);
      flex-wrap: wrap;
    }
    .small-key {
      margin: 4px 0;
      font-size: 12px;
      word-break: break-all;
    }
    .serials-list {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .timeline {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .tl-item {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .tl-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--brand-forest);
      margin-top: 6px;
      flex-shrink: 0;
    }
    .tl-item p {
      margin: 2px 0;
      font-size: 13.5px;
      color: var(--ink-secondary);
    }
    .tl-item small {
      color: var(--ink-muted);
      font-size: 12px;
    }
    .aside-item {
      padding: 10px 0;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 13.5px;
    }
    .small-p {
      font-size: 13px;
      color: var(--ink-secondary);
      margin: 8px 0 0;
    }
    .check-row {
      display: flex;
      gap: 8px;
      align-items: center;
      font-size: 13.5px;
    }
    .full-btn { width: 100%; }
    .mt-12 { margin-top: 12px; }
    .mt-16 { margin-top: 16px; }
    .mt-20 { margin-top: 20px; }
    .mb-16 { margin-bottom: 16px; }
    .muted { color: var(--ink-muted); }
    @media (max-width: 960px) {
      .dossier-grid,
      .steps-strip,
      .form-grid-2 {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class PedidoDossiePageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly pedidoApi = inject(PedidoApiService);

  protected readonly TIPO_DOC = TIPO_DOCUMENTO_COMPLIANCE;
  protected readonly ORGAO = ORGAO_REGULADOR;
  protected readonly formatarBrl = formatarBrl;
  protected readonly formatarDataBr = formatarDataBr;
  protected readonly formatarDataHoraBr = formatarDataHoraBr;
  protected readonly badgeClasseStatusPedido = badgeClasseStatusPedido;
  protected readonly badgeClasseValidacao = badgeClasseValidacao;

  protected readonly etapas = [
    { id: 1, label: 'Pagamento' },
    { id: 2, label: 'Documentos' },
    { id: 3, label: 'Análise' },
    { id: 4, label: 'NF & CRAF/GT' },
    { id: 5, label: 'Retirada' },
    { id: 6, label: 'Trânsito PCE' },
    { id: 7, label: 'Entregue' },
  ];

  protected readonly carregando = signal(true);
  protected readonly pedido = signal<PedidoResponseDTO | null>(null);
  protected readonly enviandoDoc = signal(false);
  protected readonly enviandoGuia = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly sucesso = signal<string | null>(null);

  protected arquivoSelecionado: File | null = null;

  protected docForm = {
    tipoDocumentoId: TIPO_DOCUMENTO_COMPLIANCE.AUTORIZACAO_AQUISICAO_PCE as number,
    orgaoEmissorId: ORGAO_REGULADOR.SINARM_CAC_PF as number,
    numeroDocumento: '',
    dataValidade: '',
    dataEmissao: new Date().toISOString().slice(0, 10),
  };

  protected guiaForm = {
    numeroGuia: '',
    tipoGuiaId: 1,
    orgaoEmissorId: ORGAO_REGULADOR.SINARM_CAC_PF as number,
    codigoVerificacao: '',
    origemTrajeto: 'Cofre Central Palmas/TO',
    destinoAcervo: '',
    validaDe: new Date().toISOString().slice(0, 10),
    validaAte: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    armaDesmuniciadaConfirmada: true,
  };

  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.erro.set('Pedido inválido.');
      this.carregando.set(false);
      return;
    }
    await this.carregarPedido(id);
  }

  protected selecionarArquivoDoc(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.arquivoSelecionado = input.files?.[0] ?? null;
  }

  protected exemploDocumento(): string {
    switch (this.docForm.tipoDocumentoId) {
      case this.TIPO_DOC.CERTIFICADO_REGISTRO_CRAF: return "CRAF-NNNNNNNN";
      case this.TIPO_DOC.GUIA_TRAFEGO_TRANSITO: return "GT-PF-AAAA-NNNNNN";
      case this.TIPO_DOC.AUTORIZACAO_AQUISICAO_PCE: return "SINARM-AAAA-NNNNNN";
      case this.TIPO_DOC.CREDENCIAL_CR_OU_FUNCIONAL: return "Número da credencial";
      default: return "Número do documento";
    }
  }

  protected async submeterDocumento(pedidoId: number): Promise<void> {
    if (this.enviandoDoc()) return;
    const numero = this.docForm.numeroDocumento.trim();
    const formatos: Record<number, RegExp> = {
      [this.TIPO_DOC.AUTORIZACAO_AQUISICAO_PCE]: FORMATO_AUTORIZACAO,
      [this.TIPO_DOC.CREDENCIAL_CR_OU_FUNCIONAL]: FORMATO_CREDENCIAL,
      [this.TIPO_DOC.CERTIFICADO_REGISTRO_CRAF]: FORMATO_CRAF,
      [this.TIPO_DOC.GUIA_TRAFEGO_TRANSITO]: FORMATO_GUIA,
    };
    const formato = formatos[this.docForm.tipoDocumentoId];
    if (!numero || (formato && !formato.test(numero))) {
      this.erro.set(`Confira o número do documento. Formato esperado: ${this.exemploDocumento()}.`);
      return;
    }
    this.erro.set(null);
    this.sucesso.set(null);
    this.enviandoDoc.set(true);
    try {
      let arquivoUrl: string | null = null;
      let nomeArquivo: string | null = null;
      let mimeType: string | null = null;
      if (this.arquivoSelecionado) {
        const up = await this.pedidoApi.uploadArquivo('documentos', this.arquivoSelecionado, pedidoId);
        arquivoUrl = up.url;
        nomeArquivo = up.nomeOriginal;
        mimeType = up.mimeType;
      }
      const atualizado = await this.pedidoApi.enviarDocumento(pedidoId, {
        tipoDocumentoId: this.docForm.tipoDocumentoId,
        numeroDocumento: this.docForm.numeroDocumento,
        orgaoEmissorId: this.docForm.orgaoEmissorId,
        dataEmissao: this.docForm.dataEmissao,
        dataValidade: this.docForm.dataValidade,
        arquivoUrl,
        nomeArquivo,
        mimeType,
      });
      this.pedido.set(atualizado);
      this.docForm.numeroDocumento = '';
      this.arquivoSelecionado = null;
      this.sucesso.set('Documento enviado com segurança ao armazenamento privado para análise do Armeiro.');
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível enviar o documento.'));
    } finally {
      this.enviandoDoc.set(false);
    }
  }

  protected async abrirDocumento(pedidoId: number, docId: number): Promise<void> {
    try {
      const blob = await this.pedidoApi.baixarDocumentoPrivado(pedidoId, docId);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível abrir o arquivo privado.'));
    }
  }

  protected async enviarGuia(pedidoId: number): Promise<void> {
    if (this.enviandoGuia()) return;
    if (!FORMATO_GUIA.test(this.guiaForm.numeroGuia.trim())) {
      this.erro.set("Confira o número da guia. Use o formato GT-PF-AAAA-NNNNNN.");
      return;
    }
    this.erro.set(null);
    this.sucesso.set(null);
    this.enviandoGuia.set(true);
    try {
      const atualizado = await this.pedidoApi.enviarGuiaTrafego(pedidoId, this.guiaForm);
      this.pedido.set(atualizado);
      this.sucesso.set('Guia de Tráfego registrada com sucesso para conferência logística.');
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao registrar Guia de Tráfego.'));
    } finally {
      this.enviandoGuia.set(false);
    }
  }

  protected async cancelarPedido(pedidoId: number): Promise<void> {
    this.erro.set(null);
    try {
      const atualizado = await this.pedidoApi.cancelarPedido(pedidoId);
      this.pedido.set(atualizado);
      this.sucesso.set('Pedido cancelado.');
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível cancelar o pedido.'));
    }
  }

  private async carregarPedido(id: number): Promise<void> {
    this.carregando.set(true);
    try {
      const p = await this.pedidoApi.buscarMeuPedido(id);
      this.pedido.set(p);
      this.guiaForm.destinoAcervo = `${p.enderecoGuarda.municipio}/${p.enderecoGuarda.uf}`;
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao carregar pedido.'));
    } finally {
      this.carregando.set(false);
    }
  }
}
