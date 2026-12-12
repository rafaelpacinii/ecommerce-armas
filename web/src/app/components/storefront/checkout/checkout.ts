import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { StripeCheckoutService } from '../../../services/stripe-checkout.service';
import { BreadcrumbsComponent } from '../../shared/breadcrumbs/breadcrumbs';
import { FORMA_PAGAMENTO } from '../../../models/pagamento.model';
import { rotaPagamento } from '../../../utils/rotas-cliente';
import { referenciaRota } from '../../../utils/referencia-rota';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { ClienteApiService } from '../../../services/cliente-api.service';
import { PedidoApiService } from '../../../services/pedido-api.service';
import { CartService } from '../../../services/cart.service';
import {
  extrairMensagemErro,
  formatarBrl,
  formatarCep,
} from '../../../utils/formatters';
import { EnderecoResponseDTO } from '../../../models/cliente.model';
import {
  MODALIDADE_ENTREGA_PCE,
  OpcoesLogisticaPceResponseDTO,
} from '../../../models/logistica.model';
import { RevisaoCheckoutResponseDTO } from '../../../models/pedido.model';

export type AbaModalidadeCheckout = 'loja' | 'clube' | 'teca' | 'transportadora';

@Component({
  selector: 'app-checkout-page',
  imports: [BreadcrumbsComponent, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class CheckoutPageComponent implements OnInit {
  private readonly feedback = inject(FeedbackModalService);
  protected readonly referenciaRota = referenciaRota;
  protected readonly cart = inject(CartService);
  private readonly catalogoApi = inject(CatalogoApiService);
  private readonly clienteApi = inject(ClienteApiService);
  private readonly pedidoApi = inject(PedidoApiService);
  private readonly stripe = inject(StripeCheckoutService);
  private readonly router = inject(Router);

  protected readonly MOD = MODALIDADE_ENTREGA_PCE;
  protected readonly formatarBrl = formatarBrl;
  protected readonly formatarCep = formatarCep;

  protected readonly carregandoInicial = signal(true);
  protected readonly enderecos = signal<EnderecoResponseDTO[]>([]);
  protected readonly enderecoSelecionadoId = signal<number | null>(null);
  protected readonly abaModalidade = signal<AbaModalidadeCheckout>('loja');
  protected readonly modalidadeId = computed<number>(() => {
    const aba = this.abaModalidade();
    if (aba === 'teca') return MODALIDADE_ENTREGA_PCE.RETIRADA_TERMINAL_AEREO_TECA;
    if (aba === 'transportadora') return MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_CR_PCE;
    return MODALIDADE_ENTREGA_PCE.RETIRADA_PRESENCIAL_UNIDADE;
  });
  protected readonly opcoesLogistica = signal<OpcoesLogisticaPceResponseDTO | null>(null);
  protected readonly opcoesLogisticaGerais = signal<OpcoesLogisticaPceResponseDTO | null>(null);
  protected readonly unidadeRetiradaId = signal<number | null>(null);
  protected readonly transportadoraId = signal<number | null>(null);
  protected readonly revisao = signal<RevisaoCheckoutResponseDTO | null>(null);
  protected readonly revisando = signal(false);
  protected readonly criandoPedido = signal(false);
  protected readonly termosAceitos = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly formas = FORMA_PAGAMENTO;
  protected forma: number = FORMA_PAGAMENTO.CARTAO_CREDITO;
  protected readonly usaStripe = signal(false);
  protected codigoCupom = '';
  private chaveCheckout = this.gerarUuid();

  protected readonly enderecoSelecionado = computed(
    () => this.enderecos().find((e) => e.id === this.enderecoSelecionadoId()) ?? null,
  );

  protected readonly enderecoSemCofre = computed(() => {
    const end = this.enderecoSelecionado();
    return end !== null && !end.possuiCofreHomologado;
  });

  protected readonly erroCredencial = signal(false);

  private falhaCheckout(mensagem: string): void {
    this.erroCredencial.set(/credencial/i.test(mensagem));
    this.feedback.erro(mensagem);
  }

  protected readonly ufSelecionada = computed(
    () => this.enderecoSelecionado()?.municipio.uf ?? null,
  );

  protected readonly unidadesFiltradas = computed(() => {
    const aba = this.abaModalidade();
    if (aba === 'teca') {
      return this.opcoesLogisticaGerais()?.terminaisAereosTeca
        ?? this.opcoesLogistica()?.terminaisAereosTeca
        ?? [];
    }
    const log = this.opcoesLogistica();
    if (!log) return [];
    if (aba === 'clube') {
      return log.unidadesLojaEClube.filter((u) => u.tipoUnidade.id === 3);
    }
    return log.unidadesLojaEClube.filter((u) => u.tipoUnidade.id === 1 || u.tipoUnidade.id === 2);
  });

  protected readonly transportadorasAereasTeca = computed(() => {
    const todas = this.opcoesLogisticaGerais()?.transportadorasPceHabilitadas
      ?? this.opcoesLogistica()?.transportadorasPceHabilitadas
      ?? [];
    const teca = this.unidadesFiltradas().find((u) => u.id === this.unidadeRetiradaId());
    const ufTeca = teca?.municipio.uf;
    return todas.filter(
      (t) =>
        t.modalTransporte.id === 2
        && (!ufTeca || t.ufsAtendidas.includes(ufTeca)),
    );
  });

  protected readonly podeFinalizar = computed(() => {
    if (this.criandoPedido() || this.revisando() || !this.termosAceitos()) return false;
    if (!this.enderecoSelecionadoId() || this.enderecoSemCofre() || this.cart.items().length === 0) {
      return false;
    }
    const aba = this.abaModalidade();
    if (aba === 'teca') {
      return this.unidadeRetiradaId() !== null && this.transportadoraId() !== null;
    }
    if (aba === 'transportadora') {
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
      const [ends, logGerais, config] = await Promise.all([
        this.clienteApi.listarEnderecos(),
        this.catalogoApi.consultarOpcoesLogistica().catch(() => null),
        this.pedidoApi.obterConfigPagamento().catch(() => null),
      ]);
      this.usaStripe.set(!!config?.stripeConfigurado);
      this.enderecos.set(ends);
      this.opcoesLogisticaGerais.set(logGerais);
      const novoEnderecoId = history.state?.novoEnderecoId;
      const endereco =
        ends.find((e) => e.id === novoEnderecoId)
        ?? ends.find((e) => e.principal && e.possuiCofreHomologado)
        ?? ends.find((e) => e.possuiCofreHomologado)
        ?? ends.find((e) => e.principal)
        ?? ends[0];
      if (endereco) await this.selecionarEndereco(endereco.id);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao carregar dados do checkout.'));
    } finally {
      this.carregandoInicial.set(false);
    }
  }

  protected async selecionarEndereco(id: number): Promise<void> {
    this.enderecoSelecionadoId.set(id);
    const uf = this.enderecos().find((e) => e.id === id)?.municipio.uf;
    try {
      const log = await this.catalogoApi.consultarOpcoesLogistica(uf);
      this.opcoesLogistica.set(log);
      if (!this.opcoesLogisticaGerais()) {
        this.opcoesLogisticaGerais.set(log);
      }
      this.autoSelecionarLogistica();
      await this.recalcularRevisao();
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao consultar opções logísticas PCE.'));
    }
  }

  protected async selecionarAbaModalidade(aba: AbaModalidadeCheckout): Promise<void> {
    this.abaModalidade.set(aba);
    this.autoSelecionarLogistica();
    await this.recalcularRevisao();
  }

  protected async selecionarUnidade(id: number): Promise<void> {
    this.unidadeRetiradaId.set(id);
    if (this.abaModalidade() === 'teca') {
      const aereas = this.transportadorasAereasTeca();
      if (!aereas.some((t) => t.id === this.transportadoraId())) {
        this.transportadoraId.set(aereas[0]?.id ?? null);
      }
    } else {
      this.transportadoraId.set(null);
    }
    await this.recalcularRevisao();
  }

  protected async selecionarTransportadora(id: number): Promise<void> {
    this.transportadoraId.set(id);
    if (this.abaModalidade() !== 'teca') {
      this.unidadeRetiradaId.set(null);
    }
    await this.recalcularRevisao();
  }

  protected async recalcularRevisao(): Promise<void> {
    const enderecoId = this.enderecoSelecionadoId();
    if (!enderecoId || this.cart.items().length === 0) return;
    const aba = this.abaModalidade();
    const mod = this.modalidadeId();
    if (aba === 'teca' && (!this.unidadeRetiradaId() || !this.transportadoraId())) {
      this.revisao.set(null);
      return;
    }
    if (aba === 'transportadora' && !this.transportadoraId()) {
      this.revisao.set(null);
      return;
    }
    if ((aba === 'loja' || aba === 'clube') && !this.unidadeRetiradaId()) {
      this.revisao.set(null);
      return;
    }

    this.erro.set(null);
    this.revisando.set(true);
    try {
      const rev = await this.pedidoApi.revisarCheckout({
        enderecoId,
        modalidadeEntregaId: mod,
        unidadeRetiradaId: aba === 'transportadora' ? null : this.unidadeRetiradaId(),
        transportadoraPceId: aba === 'loja' || aba === 'clube' ? null : this.transportadoraId(),
        codigoCupom: this.codigoCupom.trim() || null,
        itens: this.cart.items().map((i) => ({
          armaId: i.armaId,
          quantidade: i.quantidade,
          precoEsperado: i.preco,
        })),
      });
      this.erroCredencial.set(false);
      this.revisao.set(rev);
    } catch (e) {
      this.revisao.set(null);
      this.falhaCheckout(extrairMensagemErro(e, 'Não foi possível validar elegibilidade do checkout.'));
    } finally {
      this.revisando.set(false);
    }
  }

  protected async confirmarPedido(): Promise<void> {
    if (!this.podeFinalizar()) return;
    this.erro.set(null);
    this.criandoPedido.set(true);
    const aba = this.abaModalidade();
    const mod = this.modalidadeId();
    try {
      const pedido = await this.pedidoApi.criarPedido({
        chaveCheckout: this.chaveCheckout,
        enderecoId: this.enderecoSelecionadoId()!,
        modalidadeEntregaId: mod,
        unidadeRetiradaId: aba === 'transportadora' ? null : this.unidadeRetiradaId(),
        transportadoraPceId: aba === 'loja' || aba === 'clube' ? null : this.transportadoraId(),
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
      if (this.usaStripe()) {
        try {
          if (await this.stripe.iniciar(pedido, this.forma)) return;
        } catch {
          await this.router.navigate(rotaPagamento(pedido.codigoPedido), { state: { falhaStripe: true } });
          return;
        }
      }
      this.feedback.sucesso('Pedido criado. Continue para o pagamento.');
      await this.router.navigate(rotaPagamento(pedido.codigoPedido));
    } catch (e) {
      this.falhaCheckout(extrairMensagemErro(e, 'Não foi possível finalizar o pedido.'));
    } finally {
      this.criandoPedido.set(false);
    }
  }

  private autoSelecionarLogistica(): void {
    const aba = this.abaModalidade();
    if (aba === 'transportadora') {
      const lista = this.opcoesLogistica()?.transportadorasPceHabilitadas ?? [];
      this.transportadoraId.set(lista[0]?.id ?? null);
      this.unidadeRetiradaId.set(null);
    } else if (aba === 'teca') {
      const tecas = this.unidadesFiltradas();
      this.unidadeRetiradaId.set(tecas[0]?.id ?? null);
      const aereas = this.transportadorasAereasTeca();
      this.transportadoraId.set(aereas[0]?.id ?? null);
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
