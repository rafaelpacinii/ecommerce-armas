import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminApiService } from '../../../core/api/admin-api.service';
import {
  badgeClasseStatusPedido,
  extrairMensagemErro,
  formatarBrl,
  formatarCpf,
  formatarDataHoraBr,
} from '../../../core/utils/formatters';
import { PedidoResponseDTO } from '../../../models/api.models';

@Component({
  selector: 'app-admin-pedidos-list-page',
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-head">
      <div>
        <span class="ed-eyebrow">Mesa do Armeiro · Compliance SINARM / SIGMA</span>
        <h1>Fila de Pedidos e Dossiês</h1>
      </div>
      <div class="search-wrap">
        <input
          class="ed-input"
          type="search"
          [ngModel]="busca()"
          (ngModelChange)="busca.set($event)"
          placeholder="Buscar código, cliente ou CPF..."
        />
      </div>
    </div>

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
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            @for (p of pedidosFiltrados(); track p.id) {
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
                  <a [routerLink]="['/admin/pedidos', p.id]" class="ed-btn ed-btn-primary ed-btn-sm">
                    Inspecionar
                  </a>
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
    }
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
    .search-wrap {
      width: min(320px, 100%);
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
export class AdminPedidosListPageComponent implements OnInit {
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
  protected readonly erro = signal<string | null>(null);

  protected readonly pedidosFiltrados = computed(() => {
    const q = this.busca().trim().toLowerCase();
    if (!q) return this.pedidos();
    return this.pedidos().filter(
      (p) =>
        p.codigoPedido.toLowerCase().includes(q) ||
        p.clienteNome.toLowerCase().includes(q) ||
        p.clienteCpf.includes(q.replace(/\D/g, '')),
    );
  });

  async ngOnInit(): Promise<void> {
    await this.carregar(null);
  }

  protected async filtrarStatus(id: number | null): Promise<void> {
    this.statusFiltro.set(id);
    await this.carregar(id);
  }

  private async carregar(statusId: number | null): Promise<void> {
    this.carregando.set(true);
    this.erro.set(null);
    try {
      this.pedidos.set(await this.adminApi.listarPedidos(statusId));
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao carregar pedidos.'));
    } finally {
      this.carregando.set(false);
    }
  }
}
