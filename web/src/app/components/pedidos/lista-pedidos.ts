import { urlPedidoCliente } from '../../utils/rotas-cliente';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { extrairMensagemErro } from '../../utils/formatters';
import { ETAPAS, MODALIDADES, PAGAMENTOS, Resumo } from '../../models/pedido-catalogo.model';
import { ComprasApiService } from '../../services/compras-api.service';

@Component({
  selector: 'app-lista-pedidos',
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lista-pedidos.html',
  styleUrl: './lista-pedidos.css',
})
export class ListaPedidosComponent {
  protected readonly urlPedidoCliente = urlPedidoCliente;
  private readonly api = inject(ComprasApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly equipe = input(false);
  readonly noGuia = input(false);
  readonly pedidos = signal<Resumo[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(1);
  readonly tamanhos = [10, 20, 50];
  readonly tamanho = signal(10);
  readonly paginas = computed(() => Math.max(1, Math.ceil(this.total() / this.tamanho())));
  readonly etapa = signal('');
  readonly erro = signal('');
  readonly carregando = signal(false);
  readonly etapas = ETAPAS;
  readonly pagamentos = PAGAMENTOS;
  readonly modalidades = MODALIDADES;
  readonly opcoesEtapa = Object.entries(ETAPAS).map(([chave, label]) => ({
    slug: chave.toLowerCase().replaceAll('_', '-'), label,
  }));
  private ultimaConsulta = 0;

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const pagina = Number(params.get('pedidoPagina'));
      const etapa = params.get('pedidoEtapa') ?? '';
      const tamanho = Number(params.get('pedidoItens'));
      this.pagina.set(Number.isInteger(pagina) && pagina > 0 && pagina <= 100000 ? pagina : 1);
      this.tamanho.set(this.tamanhos.includes(tamanho) ? tamanho : 10);
      this.etapa.set(this.equipe() && this.opcoesEtapa.some(o => o.slug === etapa) ? etapa : '');
      void this.carregar();
    });
  }

  async carregar(): Promise<void> {
    const consulta = ++this.ultimaConsulta;
    this.carregando.set(true);
    this.erro.set('');
    try {
      const resultado = await this.api.listar(this.equipe(), this.pagina(), this.tamanho(), this.etapa());
      if (consulta !== this.ultimaConsulta || this.destroyRef.destroyed) return;
      this.total.set(resultado.total);
      this.pedidos.set(resultado.pedidos);
      if (this.pagina() > this.paginas()) this.alterar({pedidoPagina: this.paginas()});
    } catch (erro) {
      if (consulta === this.ultimaConsulta && !this.destroyRef.destroyed) {
        this.erro.set(extrairMensagemErro(erro, 'Não foi possível carregar os pedidos.'));
      }
    } finally {
      if (consulta === this.ultimaConsulta && !this.destroyRef.destroyed) this.carregando.set(false);
    }
  }

  alterar(queryParams: Record<string, number | string | null>): void {
    void this.router.navigate([], { relativeTo: this.route, queryParamsHandling: 'merge', queryParams });
  }
}
