import { FeedbackModalService } from '../../services/feedback-modal.service';
import { BreadcrumbsComponent } from '../shared/breadcrumbs/breadcrumbs';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { extrairMensagemErro } from '../../utils/formatters';
import { AdminPageHeaderComponent } from '../shared/admin-page-header/admin-page-header';
import {
  ACOES,
  ETAPAS,
  MODALIDADES,
  PAGAMENTOS,
  PERFIS,
  type Acao,
  type AmostraDocumento,
  type Detalhe,
  type Etapa,
} from '../../models/pedido-catalogo.model';
import { ComprasApiService } from '../../services/compras-api.service';

const FASES = ['Conta', 'Pagamento e reserva', 'Documento inicial', 'Revisão e comprovante', 'Registro', 'Conclusão'];
const FASE_POR_ETAPA: Record<Etapa, number> = {
  AGUARDANDO_PAGAMENTO: 1, PAGAMENTO_RECUSADO: 1, CANCELADO: 1, ESTORNO_PENDENTE: 1, ESTORNADO: 1,
  RESERVADO: 2, ANALISE_INICIAL: 3, CORRECAO_INICIAL: 2, AGUARDANDO_REGISTRO: 4,
  ANALISE_REGISTRO: 4, CORRECAO_REGISTRO: 4, DISPONIVEL_RETIRADA: 5, RETIRADA_AGENDADA: 5,
  RETIRADA_CONCLUIDA: 5, AGUARDANDO_ENTREGA: 5, EM_ENTREGA: 5, ENTREGA_CONCLUIDA: 5,
};
const PROXIMA: Record<Etapa, string> = {
  AGUARDANDO_PAGAMENTO: 'Pague ou cancele o pedido.',
  PAGAMENTO_RECUSADO: 'O pedido foi encerrado. O cliente pode criar outro pedido.',
  CANCELADO: 'O pedido foi encerrado.',
  ESTORNO_PENDENTE: 'Aguardando a confirmação do estorno pela Stripe.',
  ESTORNADO: 'O estorno foi confirmado.',
  RESERVADO: 'O cliente envia o documento inicial.',
  ANALISE_INICIAL: 'A equipe revisa o documento inicial.',
  CORRECAO_INICIAL: 'O cliente envia uma versão corrigida do documento inicial.',
  AGUARDANDO_REGISTRO: 'O cliente envia o documento de registro.',
  ANALISE_REGISTRO: 'A equipe revisa o documento de registro.',
  CORRECAO_REGISTRO: 'O cliente envia uma versão corrigida do registro.',
  DISPONIVEL_RETIRADA: 'O cliente escolhe um horário.',
  RETIRADA_AGENDADA: 'A equipe confirma a retirada.',
  RETIRADA_CONCLUIDA: 'O histórico permanece disponível para consulta.',
  AGUARDANDO_ENTREGA: 'A equipe inicia a entrega.',
  EM_ENTREGA: 'A equipe confirma o recebimento.',
  ENTREGA_CONCLUIDA: 'O histórico permanece disponível para consulta.',
};
const DECISOES = { PENDENTE: 'Em análise', ACEITO: 'Aceito', CORRIGIR: 'Correção solicitada' } as const;
const UNIDADES: Record<string, string> = { RESERVADA: 'Reservada', FATURADA: 'Faturada', CONCLUIDA: 'Concluída' };

@Component({
  selector: 'app-pedido-detalhe',
  imports: [BreadcrumbsComponent, AdminPageHeaderComponent, CurrencyPipe, DatePipe, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pedido-detalhe.html',
  styleUrl: './pedido-detalhe.css',
})
export class PedidoDetalhePageComponent {
  private readonly feedback = inject(FeedbackModalService);
  private readonly api = inject(ComprasApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly retornoStripe = this.route.snapshot.queryParamMap.get('pagamento') === 'retorno';
  readonly equipe = this.route.snapshot.data['equipe'] === true;
  readonly id = signal('');
  readonly detalhe = signal<Detalhe | null>(null);
  readonly erro = signal('');
  readonly enviando = signal(false);
  readonly validandoArquivo = signal(false);
  readonly carregando = signal(false);
  readonly etapas = ETAPAS;
  readonly acoes = ACOES;
  readonly modalidades = MODALIDADES;
  readonly pagamentos = PAGAMENTOS;
  readonly perfis = PERFIS;
  readonly fases = FASES;
  readonly faseAtual = FASE_POR_ETAPA;
  readonly proxima = PROXIMA;
  readonly decisoes = DECISOES;
  readonly unidades = UNIDADES;
  readonly documentoAtual = computed(() => this.detalhe()?.documentos.find(d => d.decisao === 'PENDENTE'));
  readonly pagamentoBloqueado = computed(() => {
    const pedido = this.detalhe();
    return pedido?.pedido.etapa === 'AGUARDANDO_PAGAMENTO' && pedido.itens.some(item => !item.publicado);
  });
  readonly exigeAnalise = computed(() => this.detalhe()?.itens.some(item => item.exigeAnalise) ?? false);
  readonly pendencia = computed(() => {
    const detalhe = this.detalhe();
    switch (detalhe?.pedido.etapa) {
      case 'CORRECAO_INICIAL':
      case 'CORRECAO_REGISTRO': {
        const tipo = detalhe.pedido.etapa === 'CORRECAO_INICIAL' ? 'INICIAL' : 'REGISTRO';
        const versoes = detalhe.documentos.filter(doc => doc.etapa === tipo);
        return versoes[versoes.length - 1]?.motivo;
      }
      default:
        return null;
    }
  });
  amostra: AmostraDocumento = 'LEGIVEL';
  horario: 'MANHA' | 'TARDE' = 'MANHA';
  motivo = '';

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(parametros => {
      this.id.set(parametros.get('id') ?? '');
      this.detalhe.set(null);
      void this.carregar();
    });
  }

  urlAmostra(): string {
    return this.api.urlAmostra(this.amostra);
  }

  async selecionarArquivo(evento: Event): Promise<void> {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    this.erro.set('');
    if (arquivo.size > 1024) {
      this.feedback.erro('Selecione um arquivo de documento válido para este pedido.');
      input.value = '';
      return;
    }
    this.validandoArquivo.set(true);
    try {
      const [conteudo, legivel, ilegivel] = await Promise.all([
        arquivo.text(),
        this.api.amostra('LEGIVEL'),
        this.api.amostra('ILEGIVEL'),
      ]);
      if (conteudo === legivel) this.amostra = 'LEGIVEL';
      else if (conteudo === ilegivel) this.amostra = 'ILEGIVEL';
      else {
        this.feedback.erro('Selecione um arquivo de documento válido para este pedido.');
        input.value = '';
      }
    } catch {
      this.feedback.erro('Não foi possível conferir o arquivo enviado.');
      input.value = '';
    } finally {
      this.validandoArquivo.set(false);
    }
  }

  async carregar(): Promise<void> {
    const id = this.id();
    this.erro.set('');
    this.carregando.set(true);
    try {
      const pedido = await this.api.pedido(id, this.equipe);
      if (id === this.id()) this.detalhe.set(pedido);
    } catch (e) {
      if (id === this.id()) this.erro.set(extrairMensagemErro(e, 'Não foi possível consultar o pedido.'));
    } finally {
      if (id === this.id()) this.carregando.set(false);
    }
  }

  async executar(acao: Acao): Promise<void> {
    if (this.enviando() || this.validandoArquivo()) return;
    const motivo = this.motivo.trim();
    if (acao === 'SOLICITAR_CORRECAO' && !motivo) {
      this.feedback.erro('Preencha o motivo da correção.');
      return;
    }
    const id = this.id();
    this.enviando.set(true);
    this.erro.set('');
    try {
      if (acao === 'CONFIRMAR_PAGAMENTO' && this.detalhe()?.stripe) {
        const checkout = await this.api.iniciarCheckout(id);
        if (id === this.id()) window.location.assign(checkout.url);
        return;
      }
      const resultado = await this.api.executar(id, this.equipe, {
        acao,
        amostra: acao === 'ENVIAR_AMOSTRA' ? this.amostra : undefined,
        horario: acao === 'AGENDAR' ? this.horario : undefined,
        motivo: acao === 'SOLICITAR_CORRECAO' ? motivo : undefined,
        versao: this.documentoAtual()?.versao,
      });
      if (id === this.id()) {
        this.detalhe.set(resultado);
        this.feedback.sucesso('Pedido atualizado.');
        this.motivo = '';
      }
    } catch (e) {
      if (id === this.id()) this.feedback.erro(extrairMensagemErro(e, 'Não foi possível concluir a ação.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
