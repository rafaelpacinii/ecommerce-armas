import { filtroAdmin, slugAdmin, usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminEditLinkComponent } from "../../../shared/admin/admin-edit-link.component";
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../../core/api/admin-api.service';
import {
  badgeClasseStatusPedido,
  extrairMensagemErro,
  formatarBrl,
  formatarCpf,
  formatarDataHoraBr,
  slugify,
} from '../../../core/utils/formatters';
import { PedidoResponseDTO } from '../../../models/api.models';
import { AdminPageHeaderComponent } from '../../../shared/admin/admin-page-header.component';
import { AdminPaginationComponent } from '../../../shared/admin/admin-pagination.component';

@Component({
  selector: 'app-admin-pedidos-list-page',
  imports: [AdminEditLinkComponent, FormsModule, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Mesa do Armeiro · Compliance SINARM / SIGMA"
      title="Fila de Pedidos e Dossiês"
      subtitle="Filtre por status, busque por código/cliente/CPF e inspecione dossiês."
    />

    <section class="ed-card">
      <form class="search-form" (submit)="$event.preventDefault(); aplicarBusca()">
        <input
          class="ed-input"
          type="search"
          name="busca"
          [ngModel]="busca()"
          (ngModelChange)="busca.set($event)"
          placeholder="Buscar código, cliente ou CPF..."
        />
        <select
          class="ed-select"
          name="ordenar"
          [ngModel]="ordenar()"
          (ngModelChange)="ordenar.set($event); aplicarBusca()"
          aria-label="Ordenar pedidos"
        >
          <option value="recentes">Mais recentes</option>
          <option value="antigos">Mais antigos</option>
          <option value="maior-valor">Maior valor</option>
          <option value="menor-valor">Menor valor</option>
        </select>
        <button type="submit" class="ed-btn ed-btn-outline">Buscar</button>
      </form>

      <div class="filter-bar">
      @for (f of filtros; track f.id) {
        <button
          type="button"
          class="filter-chip"
          [class.chip-active]="statusFiltro() === f.id"
          (click)="filtrarStatus(f.id)"
        >
          {{ f.label }}
        </button>
      }
    </div>

    @if (erro()) {
      <div class="ed-alert ed-alert-danger mb-16">{{ erro() }}</div>
    }

    @if (carregando()) {
      <div class="ed-card">Carregando fila de pedidos...</div>
    } @else {
      <div class="ed-table-wrap">
        <table class="ed-table">
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Adquirente</th>
              <th>Status</th>
              <th>Modalidade</th>
              <th>Total</th>
              <th>Criado em</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            @for (p of pedidos(); track p.id) {
              <tr>
                <td>
                  <strong class="ed-mono">{{ p.codigoPedido }}</strong>
                </td>
                <td>
                  <strong>{{ p.clienteNome }}</strong>
                  <div class="muted-xs ed-mono">{{ formatarCpf(p.clienteCpf) }}</div>
                </td>
                <td>
                  <span [class]="badgeClasseStatusPedido(p.status.id)">{{ p.status.label }}</span>
                </td>
                <td>{{ p.modalidadeEntrega.label }}</td>
                <td>
                  <strong>{{ formatarBrl(p.total) }}</strong>
                </td>
                <td>{{ formatarDataHoraBr(p.criadoEm) }}</td>
                <td>
                  <app-admin-edit-link [rota]="['/admin/pedidos', slugAdmin(p.codigoPedido, p.id)]"
                    [rotulo]="'Editar pedido ' + p.codigoPedido" />
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="7" class="empty-cell">Nenhum pedido encontrado para este filtro.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <app-admin-pagination
        label="Páginas de pedidos"
        [page]="pagina()"
        [size]="tamanhoPagina()"
        [totalPages]="totalPaginas()"
        [totalElements]="totalElementos()"
        [disabled]="carregando()"
        (pageChange)="urlLista.paginar($event)"
        (sizeChange)="urlLista.limitar($event)"
      />
    }
    </section>
  `,
  styles: `
    .admin-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }
    .admin-head h1 {
      margin: 6px 0 0;
      font-size: 28px;
    }
    .ed-card {
      display: grid;
      gap: 1rem;
    }
    .search-form {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      align-items: flex-end;
    }
    .search-form .ed-input {
      flex: 1 1 16rem;
      max-width: 26rem;
    }
    .search-form .ed-select {
      flex: 0 1 13rem;
      min-width: 11rem;
    }
    .paginacao {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 14px;
    }
    .filter-bar {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 18px;
    }
    .filter-chip {
      border: 1px solid var(--border-strong);
      background: var(--bg-canvas);
      color: var(--ink-secondary);
      padding: 7px 14px;
      border-radius: var(--radius-pill);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      font-family: inherit;
    }
    .chip-active {
      background: var(--brand-forest);
      border-color: var(--brand-forest);
      color: #ffffff;
      font-weight: 600;
    }
    .muted-xs {
      font-size: 12px;
      color: var(--ink-muted);
    }
    .empty-cell {
      text-align: center;
      padding: 36px;
      color: var(--ink-muted);
    }
    .mb-16 {
      margin-bottom: 16px;
    }
  `,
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
  protected readonly slugAdmin = slugAdmin;

  constructor() {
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
