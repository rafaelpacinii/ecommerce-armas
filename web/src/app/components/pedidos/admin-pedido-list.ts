import { aoAtualizarCentral } from '../../services/admin-notificacoes.service';
import { ListaPedidosComponent } from './lista-pedidos';
import { filtroAdmin, usarUrlListaAdmin } from "../../utils/admin-list-url";
import { AdminEditLinkComponent } from "../shared/admin-edit-link/admin-edit-link";
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../services/admin-api.service';
import {
  badgeClasseStatusPedido,
  extrairMensagemErro,
  formatarBrl,
  formatarCpf,
  formatarDataHoraBr,
  slugify,
} from '../../utils/formatters';
import { PedidoResponseDTO } from '../../models/pedido.model';
import { AdminPageHeaderComponent } from '../shared/admin-page-header/admin-page-header';
import { AdminPaginationComponent } from '../shared/admin-pagination/admin-pagination';

@Component({
  selector: 'app-admin-pedidos-list-page',
  imports: [ListaPedidosComponent, AdminEditLinkComponent, FormsModule, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-pedido-list.html',
  styleUrl: './admin-pedido-list.css',
})
export class AdminPedidosListPageComponent {
  private readonly adminApi = inject(AdminApiService);

  protected readonly formatarBrl = formatarBrl;
  protected readonly formatarCpf = formatarCpf;
  protected readonly formatarDataHoraBr = formatarDataHoraBr;
  protected readonly badgeClasseStatusPedido = badgeClasseStatusPedido;

  protected readonly filtros: Array<{ id: number | null; label: string }> = [
    { id: null, label: 'Todos' },
    { id: 1, label: 'Aguardando Pagamento' },
    { id: 2, label: 'Aguardando Docs' },
    { id: 3, label: 'Em Análise' },
    { id: 4, label: 'Faturado (CRAF/GT)' },
    { id: 5, label: 'Pronto Retirada' },
    { id: 6, label: 'Em Trânsito PCE' },
    { id: 7, label: 'Entregues' },
  ];

  protected readonly carregando = signal(true);
  protected readonly pedidos = signal<PedidoResponseDTO[]>([]);
  protected readonly statusFiltro = signal<number | null>(null);
  protected readonly busca = signal('');
  protected readonly ordenar = signal('recentes');
  protected readonly pagina = signal(0);
  protected readonly tamanhoPagina = signal(20);
  protected readonly totalPaginas = signal(0);
  protected readonly totalElementos = signal(0);
  protected readonly erro = signal<string | null>(null);
  private consulta = 0;
  protected readonly urlLista = usarUrlListaAdmin();

  constructor() {
    aoAtualizarCentral(() => void this.carregar());

    this.urlLista.observar((params, pagina, tamanho) => {
      const status = params.get('status');
      this.statusFiltro.set(this.filtros.find((filtro) => slugify(filtro.label) === status)?.id ?? null);
      this.ordenar.set(filtroAdmin(params, 'ordenar', 'recentes', ['recentes', 'antigos', 'maior-valor', 'menor-valor']));
      this.tamanhoPagina.set(tamanho);
      void this.carregar(pagina);
    });
  }

  protected aplicarBusca(): void {
    void this.urlLista.filtrar({ ordenar: this.ordenar() === 'recentes' ? null : this.ordenar() })
      .then((navegou) => { if (!navegou) void this.carregar(0); });
  }

  protected filtrarStatus(id: number | null): void {
    const label = this.filtros.find((filtro) => filtro.id === id)?.label;
    void this.urlLista.filtrar({ status: id !== null && label ? slugify(label) : null });
  }

  protected async carregar(page = this.pagina()): Promise<void> {
    const token = ++this.consulta;
    this.carregando.set(true);
    this.erro.set(null);
    try {
      const res = await this.adminApi.paginaPedidos(
        this.busca().trim(),
        this.statusFiltro(),
        this.ordenar(),
        page,
        this.tamanhoPagina(),
      );
      if (token !== this.consulta) return;
      this.pedidos.set(res.content);
      this.pagina.set(res.page);
      void this.urlLista.corrigir(page, res.page);
      this.totalPaginas.set(res.totalPages);
      this.totalElementos.set(res.totalElements);
    } catch (e) {
      if (token === this.consulta) {
        this.erro.set(extrairMensagemErro(e, 'Falha ao carregar pedidos.'));
      }
    } finally {
      if (token === this.consulta) this.carregando.set(false);
    }
  }
}
