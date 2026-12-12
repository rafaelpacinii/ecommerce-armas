import { FeedbackModalService } from '../../services/feedback-modal.service';
import { codigoOuIdPedido } from '../../utils/rotas-cliente';
import { idDeSlugAdmin } from "../../utils/admin-list-url";
import { referenciaFiscalPedido, chaveNfeValida, cpfValido, FORMATO_GUIA } from "../../utils/field-formats";
import { AdminPageHeaderComponent } from "../shared/admin-page-header/admin-page-header";
import { InputMaskDirective } from "../../directives/input-mask.directive";
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminApiService } from '../../services/admin-api.service';
import { PedidoApiService } from '../../services/pedido-api.service';
import {
  badgeClasseStatusPedido,
  badgeClasseValidacao,
  extrairMensagemErro,
  formatarBrl,
  formatarCpf,
  formatarDataBr,
  formatarDataHoraBr,
} from '../../utils/formatters';
import { ORGAO_REGULADOR, PedidoResponseDTO } from '../../models/pedido.model';

@Component({
  selector: 'app-admin-pedido-detalhe-page',
  imports: [AdminPageHeaderComponent, InputMaskDirective, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-pedido-detalhe.html',
  styleUrl: './admin-pedido-detalhe.css',
})
export class AdminPedidoDetalhePageComponent implements OnInit {
  private readonly feedback = inject(FeedbackModalService);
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

  protected readonly autorizacaoAprovada = computed(() =>
    this.pedido()?.conformidade?.documentos.some(
      (d) => d.tipoDocumento.id === 4 && d.statusValidacao.id === 3,
    ) ?? false,
  );
  protected readonly crafAprovado = computed(() =>
    this.pedido()?.conformidade?.documentos.some(
      (d) => d.tipoDocumento.id === 5 && d.statusValidacao.id === 3,
    ) ?? false,
  );
  protected readonly guiaDocAprovada = computed(() =>
    this.pedido()?.conformidade?.documentos.some(
      (d) => d.tipoDocumento.id === 6 && d.statusValidacao.id === 3,
    ) ?? false,
  );

  protected motivoEstorno = '';
  protected seriesFisicas = '';
  protected tipoFiscal = 'protocolo';
  protected referenciaFiscal = '';
  protected motivoFiscal = '';
  protected async devolver(id: number): Promise<void> {
    const referencia = this.referenciaFiscal.trim();
    const motivo = this.motivoFiscal.trim();
    if (!referencia || !motivo || (this.tipoFiscal === 'chave' && !chaveNfeValida(referencia))) {
      this.feedback.erro('Confira o comprovante fiscal e informe o motivo.');
      return;
    }
    await this.executar(async () => {
      this.sincronizarPedido(await this.adminApi.cancelarNf(id, this.tipoFiscal === 'chave'
        ? { chaveDevolucao: referencia, motivo } : { protocoloCancelamento: referencia, motivo }));
      this.feedback.sucesso('Evento fiscal registrado. Exemplares bloqueados para inspeção.');
    });
  }

  protected nfForm = {
    numeroNota: '',
    serieNota: '1',
    chaveAcessoNfe: '',
    cfop: '5102',
    protocoloComunicacaoVenda48h: '',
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
    const slug = this.route.snapshot.paramMap.get('slug');
    const id = codigoOuIdPedido(slug) ?? idDeSlugAdmin(slug);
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
      this.feedback.erro(extrairMensagemErro(e, 'Falha ao baixar o documento do pedido.'));
    }
  }

  protected async aprovarDocumento(pedidoId: number, docId: number): Promise<void> {
    await this.executar(async () => {
      const atualizado = await this.adminApi.analisarDocumento(pedidoId, docId, {
        aprovado: true,
        parecerGeral: 'Documento validado pelo armeiro responsável.',
      });
      this.sincronizarPedido(atualizado);
      this.feedback.sucesso('Documento aprovado com sucesso.');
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
      this.sincronizarPedido(atualizado);
      this.feedback.sucesso('Documento rejeitado e notificado ao adquirente.');
    });
  }

  protected async faturarEAlocar(pedidoId: number): Promise<void> {
    if (this.ocupado()) return;
    if (!(chaveNfeValida(this.nfForm.chaveAcessoNfe) && /^[0-9]{4}$/.test(this.nfForm.cfop))) {
      this.feedback.erro("Confira a chave da NF-e e o CFOP.");
      return;
    }
    const numerosSerie = this.seriesFisicas.split(',').map(s => s.trim());
    if (numerosSerie.some(s => !s) || numerosSerie.length !== this.pedido()?.itens.reduce((n, i) => n + i.quantidade, 0)) {
      this.feedback.erro('Informe uma série para cada unidade do pedido.');
      return;
    }
    await this.executar(async () => {
      const atualizado = await this.adminApi.faturarEAlocar(pedidoId, {
        ...this.nfForm, numerosSerie,
      });
      this.sincronizarPedido(atualizado);
      this.feedback.sucesso('NF-e registrada, número de série alocado e protocolo 48h gravado.');
    });
  }

  protected async registrarGuiaAdmin(pedidoId: number): Promise<void> {
    if (!FORMATO_GUIA.test(this.gtForm.numeroGuia.trim())) {
      this.feedback.erro("Confira o número da guia.");
      return;
    }
    await this.executar(async () => {
      const atualizado = await this.adminApi.registrarGuiaAdmin(pedidoId, this.gtForm);
      this.sincronizarPedido(atualizado);
      this.feedback.sucesso('Guia de Tráfego registrada pelo armeiro.');
    });
  }

  protected async liberarLogistica(pedidoId: number): Promise<void> {
    await this.executar(async () => {
      const atualizado = await this.adminApi.liberarLogistica(pedidoId, {
        guiaId: this.logForm.guiaId,
        seriesConferidas: this.logForm.series.split(",").map(s => s.trim()).filter(Boolean),
        codigoRastreio: this.logForm.codigoRastreio.trim() || null,
        observacao: this.logForm.observacao.trim() || null,
      });
      this.sincronizarPedido(atualizado);
      this.feedback.sucesso('Pedido liberado para retirada/expedição PCE.');
    });
  }

  protected async confirmarEntrega(pedidoId: number): Promise<void> {
    if (!(cpfValido(this.entregaForm.recebedorCpfVerificado))) {
      this.feedback.erro("Confira o CPF do titular.");
      return;
    }
    await this.executar(async () => {
      const atualizado = await this.adminApi.confirmarEntrega(pedidoId, this.entregaForm);
      this.sincronizarPedido(atualizado);
      this.feedback.sucesso('Entrega definitiva ao titular confirmada.');
    });
  }

  protected async estornar(pedidoId: number): Promise<void> {
    await this.executar(async () => {
      const atualizado = await this.adminApi.estornarPedido(pedidoId, this.motivoEstorno.trim());
      this.sincronizarPedido(atualizado);
      this.motivoEstorno = '';
      this.feedback.sucesso('Estorno registrado. A custódia de exemplares faturados foi preservada.');
    });
  }

  private async carregar(id: number | string): Promise<void> {
    this.carregando.set(true);
    try {
      const p = await this.adminApi.buscarPedido(id);
      if (!p.notaFiscal) Object.assign(this.nfForm, referenciaFiscalPedido(p.id));
      this.sincronizarPedido(p);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível carregar o pedido.'));
    } finally {
      this.carregando.set(false);
    }
  }

  private sincronizarPedido(p: PedidoResponseDTO): void {
    this.pedido.set(p);
    this.seriesFisicas = p.itens.flatMap(i => i.numerosSerieReservados ?? []).join(', ');
    this.gtForm.destinoAcervo = `${p.enderecoGuarda.municipio}/${p.enderecoGuarda.uf}`;
    this.entregaForm.recebedorNomeTitular = p.clienteNome;
    this.entregaForm.recebedorCpfVerificado = p.clienteCpf;
    const series = p.itens.flatMap((i) => i.numerosSerieAlocados).join(', ');
    if (series) {
      this.logForm.series = series;
    }
    if (p.guiasTrafego.length && !p.guiasTrafego.some((g) => g.id === this.logForm.guiaId)) {
      this.logForm.guiaId = p.guiasTrafego[0].id;
    }
  }

  private async executar(fn: () => Promise<void>): Promise<void> {
    if (this.ocupado()) return;
    this.erro.set(null);
    this.ocupado.set(true);
    try {
      await fn();
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Erro ao executar operação do armeiro.'));
    } finally {
      this.ocupado.set(false);
    }
  }
}
