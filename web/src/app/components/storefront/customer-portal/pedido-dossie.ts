import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { InputMaskDirective, TipoMascara } from '../../../directives/input-mask.directive';
import { BreadcrumbsComponent } from '../../shared/breadcrumbs/breadcrumbs';
import { codigoOuIdPedido, rotaPagamento } from '../../../utils/rotas-cliente';
import { FORMATO_AUTORIZACAO, FORMATO_CRAF, FORMATO_CREDENCIAL, FORMATO_GUIA } from "../../../utils/field-formats";
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PedidoApiService } from '../../../services/pedido-api.service';
import {
  badgeClasseStatusPedido,
  badgeClasseValidacao,
  extrairMensagemErro,
  formatarBrl,
  formatarDataBr,
  formatarDataHoraBr,
} from '../../../utils/formatters';
import {
  ORGAO_REGULADOR,
  PedidoResponseDTO,
  TIPO_DOCUMENTO_COMPLIANCE,
} from '../../../models/pedido.model';

@Component({
  selector: 'app-pedido-dossie-page',
  imports: [InputMaskDirective, BreadcrumbsComponent, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pedido-dossie.html',
  styleUrl: './pedido-dossie.css',
})
export class PedidoDossiePageComponent implements OnInit {
  private readonly feedback = inject(FeedbackModalService);
  private readonly route = inject(ActivatedRoute);
  private readonly pedidoApi = inject(PedidoApiService);

  protected readonly rotaPagamento = rotaPagamento;
  protected readonly TIPO_DOC = TIPO_DOCUMENTO_COMPLIANCE;
  protected readonly ORGAO = ORGAO_REGULADOR;
  protected readonly formatarBrl = formatarBrl;
  protected readonly formatarDataBr = formatarDataBr;
  protected readonly formatarDataHoraBr = formatarDataHoraBr;
  protected readonly badgeClasseStatusPedido = badgeClasseStatusPedido;
  protected readonly badgeClasseValidacao = badgeClasseValidacao;
  protected readonly retornoStripe = this.route.snapshot.queryParamMap.get('pagamento') === 'retorno';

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

  protected arquivoSelecionado: File | null = null;
  protected arquivoGuiaSelecionado: File | null = null;
  private arquivoDocInput: HTMLInputElement | null = null;
  private arquivoGuiaInput: HTMLInputElement | null = null;

  protected readonly statusAutorizacao = computed(() =>
    this.statusDocumento(TIPO_DOCUMENTO_COMPLIANCE.AUTORIZACAO_AQUISICAO_PCE),
  );
  protected readonly statusCraf = computed(() =>
    this.statusDocumento(TIPO_DOCUMENTO_COMPLIANCE.CERTIFICADO_REGISTRO_CRAF),
  );
  protected readonly statusGuiaDoc = computed(() =>
    this.statusDocumento(TIPO_DOCUMENTO_COMPLIANCE.GUIA_TRAFEGO_TRANSITO),
  );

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
    const id = codigoOuIdPedido(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.erro.set('Pedido inválido.');
      this.carregando.set(false);
      return;
    }
    await this.carregarPedido(id);
  }

  protected selecionarArquivoDoc(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.arquivoDocInput = input;
    this.arquivoSelecionado = input.files?.[0] ?? null;
  }

  protected selecionarArquivoGuia(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.arquivoGuiaInput = input;
    this.arquivoGuiaSelecionado = input.files?.[0] ?? null;
  }

  protected statusDocumento(tipoId: number): number | null {
    const docs = this.pedido()?.conformidade?.documentos.filter((d) => d.tipoDocumento.id === tipoId) ?? [];
    if (!docs.length) return null;
    if (docs.some((d) => d.statusValidacao.id === 3)) return 3;
    if (docs.some((d) => d.statusValidacao.id === 2)) return 2;
    if (docs.some((d) => d.statusValidacao.id === 4)) return 4;
    return docs[0].statusValidacao.id;
  }

  protected rotuloStatusDocumento(tipoId: number): string {
    switch (this.statusDocumento(tipoId)) {
      case 3: return 'Aprovado';
      case 2: return 'Em análise';
      case 4: return 'Recusado';
      default: return 'Pendente';
    }
  }

  protected mascaraDocumento(): TipoMascara {
    switch (this.docForm.tipoDocumentoId) {
      case this.TIPO_DOC.CERTIFICADO_REGISTRO_CRAF: return "craf";
      case this.TIPO_DOC.GUIA_TRAFEGO_TRANSITO: return "guia";
      case this.TIPO_DOC.AUTORIZACAO_AQUISICAO_PCE: return "autorizacao";
      case this.TIPO_DOC.CREDENCIAL_CR_OU_FUNCIONAL: return "credencial";
      default: return "livre";
    }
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
      this.feedback.erro(`Confira o número do documento. Formato esperado: ${this.exemploDocumento()}.`);
      return;
    }
    this.erro.set(null);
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
      if (this.arquivoDocInput) this.arquivoDocInput.value = '';
      this.feedback.sucesso('Documento enviado com segurança para análise do Armeiro.');
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Não foi possível enviar o documento.'));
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
      this.feedback.erro(extrairMensagemErro(e, 'Não foi possível abrir o arquivo privado.'));
    }
  }

  protected async enviarGuia(pedidoId: number): Promise<void> {
    if (this.enviandoGuia()) return;
    const numeroGuia = this.guiaForm.numeroGuia.trim();
    if (!FORMATO_GUIA.test(numeroGuia)) {
      this.feedback.erro("Confira o número da guia. Use o formato GT-PF-AAAA-NNNNNN.");
      return;
    }
    if (!this.arquivoGuiaSelecionado) {
      this.feedback.erro("Anexe o arquivo digitalizado da Guia de Tráfego (PDF, PNG ou JPEG).");
      return;
    }
    const hojeIso = new Date().toISOString().slice(0, 10);
    if (!this.guiaForm.validaDe || !this.guiaForm.validaAte || this.guiaForm.validaAte < this.guiaForm.validaDe || this.guiaForm.validaAte < hojeIso) {
      this.feedback.erro("Informe um período de validade vigente para a Guia de Tráfego.");
      return;
    }
    this.erro.set(null);
    this.enviandoGuia.set(true);
    try {
      const up = await this.pedidoApi.uploadArquivo('documentos', this.arquivoGuiaSelecionado, pedidoId);
      const dataEmissaoGuia = this.guiaForm.validaDe <= hojeIso ? this.guiaForm.validaDe : hojeIso;
      await this.pedidoApi.enviarDocumento(pedidoId, {
        tipoDocumentoId: this.TIPO_DOC.GUIA_TRAFEGO_TRANSITO,
        numeroDocumento: numeroGuia,
        orgaoEmissorId: this.guiaForm.orgaoEmissorId,
        dataEmissao: dataEmissaoGuia,
        dataValidade: this.guiaForm.validaAte,
        arquivoUrl: up.url,
        nomeArquivo: up.nomeOriginal,
        mimeType: up.mimeType,
      });
      const atualizado = await this.pedidoApi.enviarGuiaTrafego(pedidoId, {
        ...this.guiaForm,
        numeroGuia,
        arquivoGuiaUrl: up.url,
      });
      this.pedido.set(atualizado);
      this.arquivoGuiaSelecionado = null;
      if (this.arquivoGuiaInput) this.arquivoGuiaInput.value = '';
      this.feedback.sucesso('Guia de Tráfego e documento oficial registrados para conferência do Armeiro.');
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Falha ao registrar Guia de Tráfego.'));
    } finally {
      this.enviandoGuia.set(false);
    }
  }

  protected async cancelarPedido(pedidoId: number): Promise<void> {
    this.erro.set(null);
    try {
      const atualizado = await this.pedidoApi.cancelarPedido(pedidoId);
      this.pedido.set(atualizado);
      this.feedback.sucesso('Pedido cancelado.');
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Não foi possível cancelar o pedido.'));
    }
  }

  private async carregarPedido(id: number | string): Promise<void> {
    this.carregando.set(true);
    try {
      const p = await this.pedidoApi.buscarMeuPedido(id);
      this.pedido.set(p);
      this.guiaForm.destinoAcervo = `${p.enderecoGuarda.municipio}/${p.enderecoGuarda.uf}`;
      if (p.status.id === 4 && this.docForm.tipoDocumentoId === TIPO_DOCUMENTO_COMPLIANCE.AUTORIZACAO_AQUISICAO_PCE) {
        this.docForm.tipoDocumentoId = TIPO_DOCUMENTO_COMPLIANCE.CERTIFICADO_REGISTRO_CRAF;
      }
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao carregar pedido.'));
    } finally {
      this.carregando.set(false);
    }
  }
}
