import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CatalogoApiService } from '../../core/api/catalogo-api.service';
import { ClienteApiService } from '../../core/api/cliente-api.service';
import { PedidoApiService } from '../../core/api/pedido-api.service';
import { CartService } from '../../core/cart/cart.service';
import {
  extrairMensagemErro,
  formatarBrl,
  formatarCep,
} from '../../core/utils/formatters';
import {
  EnderecoResponseDTO,
  EstadoResponseDTO,
  MODALIDADE_ENTREGA_PCE,
  OpcoesLogisticaPceResponseDTO,
  RevisaoCheckoutResponseDTO,
} from '../../models/api.models';

@Component({
  selector: 'app-checkout-page',
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container checkout-page">
      <div class="page-head">
        <span class="ed-eyebrow">Processo Regulamentado PCE · SINARM / SIGMA</span>
        <h1>Checkout de Aquisição Controlada</h1>
        <p>
          Confirme seu endereço de guarda segura (DSA), escolha a modalidade logística homologada e
          revise os termos legais antes de reservar seu exemplar no cofre.
        </p>
      </div>

      @if (cart.items().length === 0) {
        <div class="ed-card empty-box">
          <h2>Seu carrinho está vazio</h2>
          <p>Adicione uma arma do catálogo para iniciar o checkout regulamentado.</p>
          <a routerLink="/catalogo" class="ed-btn ed-btn-primary">Explorar Catálogo</a>
        </div>
      } @else {
        @if (erro()) {
          <div class="ed-alert ed-alert-danger mb-20">{{ erro() }}</div>
        }

        <div class="checkout-grid">
          <!-- Left Column: Steps 1 to 4 -->
          <div class="checkout-main">
            <!-- STEP 1: Endereço de Guarda (DSA) + ViaCEP com Fallback Manual -->
            <section class="ed-card">
              <div class="section-head">
                <div>
                  <span class="step-tag">Etapa 1</span>
                  <h2>Endereço de Guarda do Acervo (DSA)</h2>
                </div>
                <button
                  type="button"
                  class="ed-btn ed-btn-outline ed-btn-sm"
                  (click)="alternarNovoEndereco()"
                >
                  {{ mostrandoNovoEndereco() ? 'Cancelar' : '+ Novo Endereço' }}
                </button>
              </div>

              @if (carregandoInicial()) {
                <p class="muted">Carregando endereços salvos...</p>
              } @else if (enderecos().length === 0 && !mostrandoNovoEndereco()) {
                <div class="ed-alert ed-alert-warning">
                  Nenhum endereço de guarda cadastrado. Cadastre um endereço abaixo (com busca
                  ViaCEP ou preenchimento manual).
                </div>
              } @else {
                <div class="option-list">
                  @for (end of enderecos(); track end.id) {
                    <label
                      class="option-card"
                      [class.option-selected]="enderecoSelecionadoId() === end.id"
                    >
                      <input
                        type="radio"
                        name="enderecoId"
                        [value]="end.id"
                        [checked]="enderecoSelecionadoId() === end.id"
                        (change)="selecionarEndereco(end.id)"
                      />
                      <div class="option-body">
                        <div class="option-title-row">
                          <strong>{{ end.apelido }}</strong>
                          @if (end.possuiCofreHomologado) {
                            <span class="ed-badge ed-badge-forest">Cofre DSA</span>
                          }
                          @if (end.principal) {
                            <span class="ed-badge">Principal</span>
                          }
                        </div>
                        <p>
                          {{ end.logradouro }}, {{ end.numero }}
                          @if (end.complemento) { — {{ end.complemento }} } · {{ end.bairro }}
                        </p>
                        <small>
                          {{ end.municipio.nome }}/{{ end.municipio.uf }} · CEP
                          {{ formatarCep(end.cep) }} · Destinatário: {{ end.destinatario }}
                        </small>
                      </div>
                    </label>
                  }
                </div>
              }

              <!-- Inline New Address Form with ViaCEP + Guaranteed Manual Fallback -->
              @if (mostrandoNovoEndereco()) {
                <form class="novo-endereco-box" (ngSubmit)="salvarNovoEndereco()">
                  <h3>Novo Endereço de Guarda Segura</h3>
                  <p class="muted-sm">
                    Informe o CEP para preenchimento automático via ViaCEP. Caso o serviço esteja
                    indisponível ou o CEP não conste na base, todos os campos ficam liberados para
                    inserção manual.
                  </p>

                  @if (avisoViaCep()) {
                    <div
                      class="ed-alert mb-12"
                      [class.ed-alert-success]="viaCepEncontrado()"
                      [class.ed-alert-warning]="!viaCepEncontrado()"
                    >
                      {{ avisoViaCep() }}
                    </div>
                  }

                  <div class="form-grid-3">
                    <div class="ed-field">
                      <label for="cepInput">CEP *</label>
                      <div class="cep-row">
                        <input
                          id="cepInput"
                          class="ed-input"
                          name="cep"
                          [(ngModel)]="novoEnd.cep"
                          (blur)="consultarViaCep()"
                          placeholder="00000-000"
                          maxlength="9"
                          required
                        />
                        <button
                          type="button"
                          class="ed-btn ed-btn-outline ed-btn-sm"
                          [disabled]="consultandoCep()"
                          (click)="consultarViaCep()"
                        >
                          {{ consultandoCep() ? 'Buscando...' : 'Buscar CEP' }}
                        </button>
                      </div>
                    </div>

                    <div class="ed-field">
                      <label for="apelidoInput">Apelido *</label>
                      <input
                        id="apelidoInput"
                        class="ed-input"
                        name="apelido"
                        [(ngModel)]="novoEnd.apelido"
                        placeholder="Ex.: Residência Principal"
                        required
                      />
                    </div>

                    <div class="ed-field">
                      <label for="destInput">Destinatário Titular *</label>
                      <input
                        id="destInput"
                        class="ed-input"
                        name="destinatario"
                        [(ngModel)]="novoEnd.destinatario"
                        placeholder="Nome completo do titular"
                        required
                      />
                    </div>
                  </div>

                  <div class="form-grid-3 mt-12">
                    <div class="ed-field span-2">
                      <label for="logrInput">Logradouro *</label>
                      <input
                        id="logrInput"
                        class="ed-input"
                        name="logradouro"
                        [(ngModel)]="novoEnd.logradouro"
                        placeholder="Rua, Avenida, Quadra..."
                        required
                      />
                    </div>
                    <div class="ed-field">
                      <label for="numInput">Número *</label>
                      <input
                        id="numInput"
                        class="ed-input"
                        name="numero"
                        [(ngModel)]="novoEnd.numero"
                        placeholder="Ex.: 120 ou S/N"
                        required
                      />
                    </div>
                  </div>

                  <div class="form-grid-3 mt-12">
                    <div class="ed-field">
                      <label for="bairroInput">Bairro *</label>
                      <input
                        id="bairroInput"
                        class="ed-input"
                        name="bairro"
                        [(ngModel)]="novoEnd.bairro"
                        required
                      />
                    </div>
                    <div class="ed-field">
                      <label for="ufInput">UF *</label>
                      <select
                        id="ufInput"
                        class="ed-select"
                        name="uf"
                        [(ngModel)]="novoEnd.uf"
                        required
                      >
                        <option value="">Selecione...</option>
                        @for (est of estados(); track est.id) {
                          <option [value]="est.sigla">{{ est.sigla }} — {{ est.nome }}</option>
                        }
                      </select>
                    </div>
                    <div class="ed-field">
                      <label for="munInput">Município *</label>
                      <input
                        id="munInput"
                        class="ed-input"
                        name="municipioNome"
                        [(ngModel)]="novoEnd.municipioNome"
                        placeholder="Nome da cidade"
                        required
                      />
                    </div>
                  </div>

                  <div class="form-grid-2 mt-12">
                    <div class="ed-field">
                      <label for="compInput">Complemento</label>
                      <input
                        id="compInput"
                        class="ed-input"
                        name="complemento"
                        [(ngModel)]="novoEnd.complemento"
                        placeholder="Bloco, Sala, Cofre..."
                      />
                    </div>
                    <div class="ed-field">
                      <label for="tipoEndInput">Tipo de Endereço</label>
                      <select
                        id="tipoEndInput"
                        class="ed-select"
                        name="tipoEnderecoId"
                        [(ngModel)]="novoEnd.tipoEnderecoId"
                      >
                        <option [ngValue]="1">Residencial / Guarda Principal</option>
                        <option [ngValue]="2">Local de Guarda do Acervo (CAC)</option>
                        <option [ngValue]="3">Comercial / Profissional</option>
                      </select>
                    </div>
                  </div>

                  <label class="check-row mt-12">
                    <input
                      type="checkbox"
                      name="possuiCofre"
                      [(ngModel)]="novoEnd.possuiCofreHomologado"
                    />
                    <span>Declaro possuir cofre ou lugar seguro para guarda do acervo (DSA)</span>
                  </label>

                  <div class="mt-16">
                    <button
                      type="submit"
                      class="ed-btn ed-btn-primary ed-btn-sm"
                      [disabled]="salvandoEndereco()"
                    >
                      {{ salvandoEndereco() ? 'Salvando...' : 'Salvar Endereço' }}
                    </button>
                  </div>
                </form>
              }
            </section>

            <!-- STEP 2: Modalidade Logística PCE -->
            <section class="ed-card">
              <div class="section-head">
                <div>
                  <span class="step-tag">Etapa 2</span>
                  <h2>Modalidade Logística Homologada (PCE)</h2>
                </div>
                @if (ufSelecionada()) {
                  <span class="ed-badge">UF de destino: {{ ufSelecionada() }}</span>
                }
              </div>

              <div class="modality-tabs">
                <button
                  type="button"
                  class="mod-tab"
                  [class.mod-active]="modalidadeId() === MOD.RETIRADA_LOJA_MATRIZ_OU_FILIAL"
                  (click)="selecionarModalidade(MOD.RETIRADA_LOJA_MATRIZ_OU_FILIAL)"
                >
                  <strong>Retirada em Loja</strong>
                  <small>Cofre Matriz / Filial</small>
                </button>
                <button
                  type="button"
                  class="mod-tab"
                  [class.mod-active]="modalidadeId() === MOD.RETIRADA_CLUBE_TIRO_CONVENIADO"
                  (click)="selecionarModalidade(MOD.RETIRADA_CLUBE_TIRO_CONVENIADO)"
                >
                  <strong>Clube de Tiro</strong>
                  <small>Armaria Conveniada</small>
                </button>
                <button
                  type="button"
                  class="mod-tab"
                  [class.mod-active]="modalidadeId() === MOD.RETIRADA_TERMINAL_CARGAS_AEROPORTO_TECA"
                  (click)="selecionarModalidade(MOD.RETIRADA_TERMINAL_CARGAS_AEROPORTO_TECA)"
                >
                  <strong>Aeroporto (TECA)</strong>
                  <small>Carga Controlada RBAC 175</small>
                </button>
                <button
                  type="button"
                  class="mod-tab"
                  [class.mod-active]="modalidadeId() === MOD.ENTREGA_TRANSPORTADORA_HABILITADA_PCE"
                  (click)="selecionarModalidade(MOD.ENTREGA_TRANSPORTADORA_HABILITADA_PCE)"
                >
                  <strong>Transportadora PCE</strong>
                  <small>Blindado / Aéreo CR</small>
                </button>
              </div>

              @if (opcoesLogistica(); as log) {
                @if (modalidadeId() === MOD.ENTREGA_TRANSPORTADORA_HABILITADA_PCE) {
                  <div class="option-list mt-16">
                    @for (t of log.transportadorasPceHabilitadas; track t.id) {
                      <label
                        class="option-card"
                        [class.option-selected]="transportadoraId() === t.id"
                      >
                        <input
                          type="radio"
                          name="transportadoraId"
                          [checked]="transportadoraId() === t.id"
                          (change)="selecionarTransportadora(t.id)"
                        />
                        <div class="option-body">
                          <div class="option-title-row">
                            <strong>{{ t.nomeFantasia }}</strong>
                            <span class="ed-badge ed-badge-forest">{{ t.modalTransporte.label }}</span>
                            <span class="price-right">{{ formatarBrl(t.valorBaseFrete) }}</span>
                          </div>
                          <small>
                            CR Exército: {{ t.numeroCrExercito }} · Seguro:
                            {{ t.aliquotaSeguroPercentual }}% · Prazo médio:
                            {{ t.prazoMedioDiasUteis }} dias úteis após CRAF/GT
                          </small>
                        </div>
                      </label>
                    } @empty {
                      <div class="ed-alert ed-alert-warning">
                        Nenhuma transportadora PCE habilitada para esta UF. Selecione retirada em
                        loja ou TECA.
                      </div>
                    }
                  </div>
                } @else {
                  <div class="option-list mt-16">
                    @for (u of unidadesFiltradas(); track u.id) {
                      <label
                        class="option-card"
                        [class.option-selected]="unidadeRetiradaId() === u.id"
                      >
                        <input
                          type="radio"
                          name="unidadeId"
                          [checked]="unidadeRetiradaId() === u.id"
                          (change)="selecionarUnidade(u.id)"
                        />
                        <div class="option-body">
                          <div class="option-title-row">
                            <strong>{{ u.nome }}</strong>
                            <span class="ed-badge">{{ u.municipio.nome }}/{{ u.municipio.uf }}</span>
                            <span class="price-right">
                              {{
                                u.taxaOperacionalRetirada > 0
                                  ? formatarBrl(u.taxaOperacionalRetirada)
                                  : 'Isento'
                              }}
                            </span>
                          </div>
                          <p>{{ u.logradouro }}, {{ u.numero }} — {{ u.bairro }}</p>
                          <small>
                            CR: {{ u.numeroCrExercito }} · {{ u.horarioAtendimento }} ·
                            Disponibilização: {{ u.prazoDisponibilizacaoDias }} dia(s)
                          </small>
                        </div>
                      </label>
                    } @empty {
                      <div class="ed-alert ed-alert-warning">
                        Nenhuma unidade cadastrada nesta modalidade para a UF selecionada. Experimente
                        Retirada em Loja Matriz ou Transportadora PCE.
                      </div>
                    }
                  </div>
                }
              }
            </section>

            <!-- STEP 3 & 4: Cupom + Declaração Legal -->
            <section class="ed-card">
              <span class="step-tag">Etapa 3</span>
              <h2>Cupom Institucional e Termo Legal</h2>

              <div class="coupon-row">
                <input
                  class="ed-input"
                  name="cupom"
                  [(ngModel)]="codigoCupom"
                  placeholder="Código do cupom (ex.: TIROLEGAL5)"
                />
                <button
                  type="button"
                  class="ed-btn ed-btn-outline"
                  [disabled]="revisando()"
                  (click)="recalcularRevisao()"
                >
                  {{ revisando() ? 'Calculando...' : 'Aplicar Cupom' }}
                </button>
              </div>

              @if (revisao(); as rev) {
                <div class="legal-notices mt-16">
                  @for (aviso of rev.avisosLegais; track aviso) {
                    <p>• {{ aviso }}</p>
                  }
                </div>
              }

              <label class="check-row legal-accept mt-16">
                <input
                  type="checkbox"
                  name="termosAceitos"
                  [checked]="termosAceitos()"
                  (change)="termosAceitos.set($any($event.target).checked)"
                />
                <span>
                  Declaro ciência integral da <strong>Lei nº 10.826/2003</strong> e do
                  <strong>Decreto nº 11.615/2023</strong>, estando ciente de que a reserva do
                  exemplar só culminará na entrega física após aprovação do dossiê documental,
                  emissão de NF-e, CRAF e Guia de Tráfego (GT), exclusivamente ao titular do CPF.
                </span>
              </label>
            </section>
          </div>

          <!-- Right Column: Sticky Order Summary -->
          <aside class="checkout-aside">
            <div class="ed-card-stone summary-card">
              <h3>Resumo da Aquisição</h3>

              <div class="summary-items">
                @for (item of cart.items(); track item.armaId) {
                  <div class="sum-item">
                    <div>
                      <strong>{{ item.nome }}</strong>
                      <small>{{ item.quantidade }}× · {{ item.calibre }} · {{ item.sku }}</small>
                    </div>
                    <span>{{ formatarBrl(item.preco * item.quantidade) }}</span>
                  </div>
                }
              </div>

              <div class="sum-lines">
                <div class="sum-row">
                  <span>Subtotal</span>
                  <span>{{ formatarBrl(revisao()?.subtotal ?? cart.subtotal()) }}</span>
                </div>
                @if ((revisao()?.valorDesconto ?? 0) > 0) {
                  <div class="sum-row discount">
                    <span>Desconto ({{ revisao()?.codigoCupomAplicado }})</span>
                    <span>− {{ formatarBrl(revisao()?.valorDesconto) }}</span>
                  </div>
                }
                <div class="sum-row">
                  <span>Frete / Taxa PCE</span>
                  <span>{{ formatarBrl(revisao()?.frete ?? 0) }}</span>
                </div>
                <div class="sum-row">
                  <span>Seguro Obrigatório PCE</span>
                  <span>{{ formatarBrl(revisao()?.valorSeguroPce ?? 0) }}</span>
                </div>
                <div class="sum-total">
                  <span>Total a Pagar</span>
                  <strong>{{ formatarBrl(revisao()?.total ?? cart.subtotal()) }}</strong>
                </div>
              </div>

              @if (revisao()?.destinoLogisticoResumo) {
                <p class="destino-resumo">{{ revisao()?.destinoLogisticoResumo }}</p>
              }

              <button
                type="button"
                class="ed-btn ed-btn-primary full-btn mt-16"
                [disabled]="!podeFinalizar()"
                (click)="confirmarPedido()"
              >
                {{
                  criandoPedido()
                    ? 'Reservando exemplar no cofre...'
                    : 'Confirmar Pedido e Ir para Pagamento'
                }}
              </button>
              <small class="idemp-note">
                Transação protegida por chave idempotente e reserva de 30 minutos no cofre.
              </small>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    .checkout-page {
      padding: 36px 0 64px;
    }
    .page-head {
      margin-bottom: 28px;
    }
    .page-head h1 {
      margin: 8px 0;
      font-size: 34px;
    }
    .page-head p {
      margin: 0;
      color: var(--ink-secondary);
      max-width: 68ch;
    }
    .checkout-grid {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 28px;
      align-items: start;
    }
    .checkout-main {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 16px;
    }
    .section-head h2 {
      margin: 4px 0 0;
      font-size: 21px;
    }
    .step-tag {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--brand-terracotta);
    }
    .option-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .option-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .option-card:hover {
      border-color: var(--border-strong);
      background: #faf9f6;
    }
    .option-selected {
      border-color: var(--brand-forest);
      background: var(--brand-forest-soft);
    }
    .option-body {
      flex: 1;
    }
    .option-body p {
      margin: 4px 0 2px;
      font-size: 13.5px;
      color: var(--ink-secondary);
    }
    .option-body small {
      color: var(--ink-muted);
      font-size: 12.5px;
    }
    .option-title-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .price-right {
      margin-left: auto;
      font-weight: 700;
      color: var(--brand-forest);
    }
    .novo-endereco-box {
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px solid var(--border-subtle);
    }
    .novo-endereco-box h3 {
      margin: 0 0 4px;
      font-size: 18px;
    }
    .muted-sm {
      margin: 0 0 14px;
      font-size: 13px;
      color: var(--ink-muted);
    }
    .cep-row {
      display: flex;
      gap: 8px;
    }
    .form-grid-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }
    .form-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .span-2 {
      grid-column: span 2;
    }
    .modality-tabs {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
    }
    .mod-tab {
      text-align: left;
      padding: 12px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      background: var(--bg-canvas);
      cursor: pointer;
      font-family: inherit;
    }
    .mod-tab strong {
      display: block;
      font-size: 13.5px;
      color: var(--ink-primary);
    }
    .mod-tab small {
      font-size: 11.5px;
      color: var(--ink-muted);
    }
    .mod-active {
      border-color: var(--brand-forest);
      background: var(--brand-forest-soft);
    }
    .coupon-row {
      display: flex;
      gap: 10px;
      margin-top: 12px;
    }
    .legal-notices {
      background: var(--bg-stone);
      border-radius: var(--radius-xs);
      padding: 12px 14px;
      font-size: 13px;
      color: var(--ink-secondary);
    }
    .legal-notices p {
      margin: 4px 0;
    }
    .check-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 13.5px;
      color: var(--ink-secondary);
      cursor: pointer;
    }
    .legal-accept {
      padding: 14px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: #faf9f6;
    }
    .summary-card {
      position: sticky;
      top: 110px;
    }
    .summary-card h3 {
      margin: 0 0 16px;
      font-size: 20px;
    }
    .summary-items {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .sum-item {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 13.5px;
    }
    .sum-item strong {
      display: block;
      line-height: 1.3;
    }
    .sum-item small {
      color: var(--ink-muted);
      font-size: 12px;
    }
    .sum-lines {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 14px;
      font-size: 14px;
    }
    .sum-row {
      display: flex;
      justify-content: space-between;
      color: var(--ink-secondary);
    }
    .sum-row.discount {
      color: var(--status-success);
      font-weight: 600;
    }
    .sum-total {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding-top: 12px;
      margin-top: 6px;
      border-top: 1px solid var(--border-strong);
      font-size: 16px;
    }
    .sum-total strong {
      font-family: var(--font-display);
      font-size: 24px;
      color: var(--brand-forest);
    }
    .destino-resumo {
      margin: 12px 0 0;
      font-size: 12.5px;
      color: var(--ink-muted);
      background: var(--bg-canvas);
      padding: 10px 12px;
      border-radius: var(--radius-xs);
      border: 1px solid var(--border-subtle);
    }
    .full-btn {
      width: 100%;
    }
    .idemp-note {
      display: block;
      text-align: center;
      margin-top: 10px;
      font-size: 11.5px;
      color: var(--ink-muted);
    }
    .empty-box {
      text-align: center;
      padding: 48px 24px;
    }
    .mb-12 {
      margin-bottom: 12px;
    }
    .mb-20 {
      margin-bottom: 20px;
    }
    .mt-12 {
      margin-top: 12px;
    }
    .mt-16 {
      margin-top: 16px;
    }
    .muted {
      color: var(--ink-muted);
    }
    @media (max-width: 960px) {
      .checkout-grid {
        grid-template-columns: 1fr;
      }
      .modality-tabs,
      .form-grid-3 {
        grid-template-columns: repeat(2, 1fr);
      }
      .span-2 {
        grid-column: span 2;
      }
    }
  `,
})
export class CheckoutPageComponent implements OnInit {
  protected readonly cart = inject(CartService);
  private readonly catalogoApi = inject(CatalogoApiService);
  private readonly clienteApi = inject(ClienteApiService);
  private readonly pedidoApi = inject(PedidoApiService);
  private readonly router = inject(Router);

  protected readonly MOD = MODALIDADE_ENTREGA_PCE;
  protected readonly formatarBrl = formatarBrl;
  protected readonly formatarCep = formatarCep;

  protected readonly carregandoInicial = signal(true);
  protected readonly enderecos = signal<EnderecoResponseDTO[]>([]);
  protected readonly estados = signal<EstadoResponseDTO[]>([]);
  protected readonly enderecoSelecionadoId = signal<number | null>(null);
  protected readonly modalidadeId = signal<number>(MODALIDADE_ENTREGA_PCE.RETIRADA_LOJA_MATRIZ_OU_FILIAL);
  protected readonly opcoesLogistica = signal<OpcoesLogisticaPceResponseDTO | null>(null);
  protected readonly unidadeRetiradaId = signal<number | null>(null);
  protected readonly transportadoraId = signal<number | null>(null);
  protected readonly revisao = signal<RevisaoCheckoutResponseDTO | null>(null);
  protected readonly revisando = signal(false);
  protected readonly criandoPedido = signal(false);
  protected readonly termosAceitos = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly mostrandoNovoEndereco = signal(false);
  protected readonly consultandoCep = signal(false);
  protected readonly salvandoEndereco = signal(false);
  protected readonly avisoViaCep = signal<string | null>(null);
  protected readonly viaCepEncontrado = signal(false);

  protected codigoCupom = '';
  private chaveCheckout = this.gerarUuid();

  protected novoEnd = {
    apelido: 'Residência Principal — Cofre DSA',
    destinatario: '',
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    codigoIbge: '' as string | null,
    uf: '',
    municipioNome: '',
    tipoEnderecoId: 1,
    possuiCofreHomologado: true,
    principal: true,
  };

  protected readonly ufSelecionada = computed(() => {
    const id = this.enderecoSelecionadoId();
    return this.enderecos().find((e) => e.id === id)?.municipio.uf ?? null;
  });

  protected readonly unidadesFiltradas = computed(() => {
    const log = this.opcoesLogistica();
    if (!log) return [];
    const mod = this.modalidadeId();
    if (mod === MODALIDADE_ENTREGA_PCE.RETIRADA_TERMINAL_CARGAS_AEROPORTO_TECA) {
      return log.terminaisAereosTeca;
    }
    if (mod === MODALIDADE_ENTREGA_PCE.RETIRADA_CLUBE_TIRO_CONVENIADO) {
      return log.unidadesLojaEClube.filter((u) => u.tipoUnidade.id === 3);
    }
    return log.unidadesLojaEClube.filter((u) => u.tipoUnidade.id === 1 || u.tipoUnidade.id === 2);
  });

  protected readonly podeFinalizar = computed(() => {
    if (this.criandoPedido() || this.revisando() || !this.termosAceitos()) return false;
    if (!this.enderecoSelecionadoId() || this.cart.items().length === 0) return false;
    const mod = this.modalidadeId();
    if (mod === MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_HABILITADA_PCE) {
      return this.transportadoraId() !== null;
    }
    return this.unidadeRetiradaId() !== null;
  });

  async ngOnInit(): Promise<void> {
    if (this.cart.items().length === 0) {
      this.carregandoInicial.set(false);
      return;
    }
    try {
      const [ends, ests] = await Promise.all([
        this.clienteApi.listarEnderecos(),
        this.catalogoApi.listarEstados(),
      ]);
      this.enderecos.set(ends);
      this.estados.set(ests);
      if (ends.length > 0) {
        const principal = ends.find((e) => e.principal) ?? ends[0];
        await this.selecionarEndereco(principal.id);
      } else {
        this.mostrandoNovoEndereco.set(true);
      }
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao carregar dados do checkout.'));
    } finally {
      this.carregandoInicial.set(false);
    }
  }

  protected alternarNovoEndereco(): void {
    this.mostrandoNovoEndereco.update((v) => !v);
    this.avisoViaCep.set(null);
  }

  protected async consultarViaCep(): Promise<void> {
    const digitos = this.novoEnd.cep.replace(/\D/g, '');
    if (digitos.length !== 8) {
      return;
    }
    this.consultandoCep.set(true);
    this.avisoViaCep.set(null);
    try {
      const res = await this.catalogoApi.consultarCep(digitos);
      this.novoEnd.cep = formatarCep(res.cep);
      this.viaCepEncontrado.set(res.encontrado);
      this.avisoViaCep.set(res.mensagem);
      if (res.encontrado) {
        this.novoEnd.logradouro = res.logradouro ?? this.novoEnd.logradouro;
        this.novoEnd.bairro = res.bairro ?? this.novoEnd.bairro;
        this.novoEnd.complemento = res.complemento ?? this.novoEnd.complemento;
        this.novoEnd.uf = res.uf ?? this.novoEnd.uf;
        this.novoEnd.municipioNome = res.municipioNome ?? this.novoEnd.municipioNome;
        this.novoEnd.codigoIbge = res.codigoIbge;
      } else {
        // ViaCEP unavailable or CEP not found: unlock manual entry cleanly
        this.novoEnd.codigoIbge = null;
      }
    } catch {
      this.viaCepEncontrado.set(false);
      this.novoEnd.codigoIbge = null;
      this.avisoViaCep.set(
        'Serviço ViaCEP indisponível no momento. Preencha UF, município, logradouro e bairro manualmente.',
      );
    } finally {
      this.consultandoCep.set(false);
    }
  }

  protected async salvarNovoEndereco(): Promise<void> {
    this.erro.set(null);
    this.salvandoEndereco.set(true);
    try {
      const criado = await this.clienteApi.criarEndereco({
        apelido: this.novoEnd.apelido,
        destinatario: this.novoEnd.destinatario,
        cep: this.novoEnd.cep,
        logradouro: this.novoEnd.logradouro,
        numero: this.novoEnd.numero,
        complemento: this.novoEnd.complemento || null,
        bairro: this.novoEnd.bairro,
        codigoIbge: this.novoEnd.codigoIbge || null,
        uf: this.novoEnd.uf || null,
        municipioNome: this.novoEnd.municipioNome || null,
        tipoEnderecoId: this.novoEnd.tipoEnderecoId,
        possuiCofreHomologado: this.novoEnd.possuiCofreHomologado,
        principal: this.novoEnd.principal,
      });
      this.enderecos.update((list) => [criado, ...list]);
      this.mostrandoNovoEndereco.set(false);
      await this.selecionarEndereco(criado.id);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível salvar o endereço.'));
    } finally {
      this.salvandoEndereco.set(false);
    }
  }

  protected async selecionarEndereco(id: number): Promise<void> {
    this.enderecoSelecionadoId.set(id);
    const uf = this.enderecos().find((e) => e.id === id)?.municipio.uf;
    try {
      const log = await this.catalogoApi.consultarOpcoesLogistica(uf);
      this.opcoesLogistica.set(log);
      this.autoSelecionarLogistica();
      await this.recalcularRevisao();
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao consultar opções logísticas PCE.'));
    }
  }

  protected async selecionarModalidade(modId: number): Promise<void> {
    this.modalidadeId.set(modId);
    this.autoSelecionarLogistica();
    await this.recalcularRevisao();
  }

  protected async selecionarUnidade(id: number): Promise<void> {
    this.unidadeRetiradaId.set(id);
    this.transportadoraId.set(null);
    await this.recalcularRevisao();
  }

  protected async selecionarTransportadora(id: number): Promise<void> {
    this.transportadoraId.set(id);
    this.unidadeRetiradaId.set(null);
    await this.recalcularRevisao();
  }

  protected async recalcularRevisao(): Promise<void> {
    const enderecoId = this.enderecoSelecionadoId();
    if (!enderecoId || this.cart.items().length === 0) return;
    const mod = this.modalidadeId();
    if (mod === MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_HABILITADA_PCE && !this.transportadoraId()) {
      this.revisao.set(null);
      return;
    }
    if (mod !== MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_HABILITADA_PCE && !this.unidadeRetiradaId()) {
      this.revisao.set(null);
      return;
    }

    this.erro.set(null);
    this.revisando.set(true);
    try {
      const rev = await this.pedidoApi.revisarCheckout({
        enderecoId,
        modalidadeEntregaId: mod,
        unidadeRetiradaId:
          mod === MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_HABILITADA_PCE
            ? null
            : this.unidadeRetiradaId(),
        transportadoraPceId:
          mod === MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_HABILITADA_PCE
            ? this.transportadoraId()
            : null,
        codigoCupom: this.codigoCupom.trim() || null,
        itens: this.cart.items().map((i) => ({
          armaId: i.armaId,
          quantidade: i.quantidade,
          precoEsperado: i.preco,
        })),
      });
      this.revisao.set(rev);
    } catch (e) {
      this.revisao.set(null);
      this.erro.set(extrairMensagemErro(e, 'Não foi possível validar elegibilidade do checkout.'));
    } finally {
      this.revisando.set(false);
    }
  }

  protected async confirmarPedido(): Promise<void> {
    if (!this.podeFinalizar()) return;
    this.erro.set(null);
    this.criandoPedido.set(true);
    const mod = this.modalidadeId();
    try {
      const pedido = await this.pedidoApi.criarPedido({
        chaveCheckout: this.chaveCheckout,
        enderecoId: this.enderecoSelecionadoId()!,
        modalidadeEntregaId: mod,
        unidadeRetiradaId:
          mod === MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_HABILITADA_PCE
            ? null
            : this.unidadeRetiradaId(),
        transportadoraPceId:
          mod === MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_HABILITADA_PCE
            ? this.transportadoraId()
            : null,
        codigoCupom: this.codigoCupom.trim() || null,
        declaracaoTermosLegaisAceita: this.termosAceitos(),
        freteEsperado: this.revisao()?.frete ?? null,
        itens: this.cart.items().map((i) => ({
          armaId: i.armaId,
          quantidade: i.quantidade,
          precoEsperado: i.preco,
        })),
      });
      this.cart.limpar();
      this.chaveCheckout = this.gerarUuid();
      await this.router.navigate(['/pedidos', pedido.id, 'pagamento']);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível finalizar o pedido.'));
    } finally {
      this.criandoPedido.set(false);
    }
  }

  private autoSelecionarLogistica(): void {
    const mod = this.modalidadeId();
    if (mod === MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_HABILITADA_PCE) {
      const lista = this.opcoesLogistica()?.transportadorasPceHabilitadas ?? [];
      this.transportadoraId.set(lista[0]?.id ?? null);
      this.unidadeRetiradaId.set(null);
    } else {
      const lista = this.unidadesFiltradas();
      this.unidadeRetiradaId.set(lista[0]?.id ?? null);
      this.transportadoraId.set(null);
    }
  }

  private gerarUuid(): string {
    return typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : '11111111-1111-4111-8111-111111111111';
  }
}
