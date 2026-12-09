import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";

@Component({
  selector: "app-admin-pagination",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="admin-pagination" [attr.aria-label]="label()">
      <div class="meta">
        <span aria-live="polite">{{ resumo() }}</span>
        <label class="size-control">
          <span>Itens por página</span>
          <select
            class="ed-select size-select"
            [value]="size()"
            [disabled]="disabled()"
            (change)="trocarTamanho($event)"
          >
            @for (opt of tamanhos(); track opt) {
              <option [value]="opt" [selected]="opt === size()">{{ opt }}</option>
            }
          </select>
        </label>
      </div>
      <div class="controls">
        <button
          type="button"
          class="ed-btn ed-btn-outline ed-btn-sm"
          [disabled]="disabled() || page() <= 0"
          (click)="pageChange.emit(page() - 1)"
        >
          Anterior
        </button>
        <span class="page-indicator">
          Página {{ page() + 1 }} de {{ Math.max(1, totalPages()) }}
        </span>
        <button
          type="button"
          class="ed-btn ed-btn-outline ed-btn-sm"
          [disabled]="disabled() || page() + 1 >= totalPages()"
          (click)="pageChange.emit(page() + 1)"
        >
          Próxima
        </button>
      </div>
    </nav>
  `,
  styles: `
    .admin-pagination {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem 1.25rem;
      padding-top: 0.9rem;
      margin-top: 0.5rem;
      border-top: 1px solid var(--border-subtle);
      font-size: 0.88rem;
      color: var(--ink-secondary);
    }
    .meta,
    .controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .size-control {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
    }
    .size-select {
      width: auto;
      min-width: 4.5rem;
      padding: 0.3rem 0.55rem;
      font-size: 0.86rem;
    }
    .page-indicator {
      font-weight: 600;
      color: var(--ink-primary);
    }
  `,
})
export class AdminPaginationComponent {
  protected readonly Math = Math;
  readonly opcoes = input<number[]>([5, 10, 20, 50]);
  readonly label = input("Paginação");
  readonly page = input.required<number>();
  readonly size = input(20);
  readonly totalPages = input.required<number>();
  readonly totalElements = input.required<number>();
  readonly disabled = input(false);
  readonly pageChange = output<number>();
  readonly sizeChange = output<number>();

  readonly tamanhos = computed(() => [...new Set([...this.opcoes(), this.size()])].sort((a, b) => a - b));

  readonly resumo = computed(() => {
    const total = this.totalElements();
    if (total <= 0) return "0 registros";
    const inicio = this.page() * this.size() + 1;
    const fim = Math.min(total, (this.page() + 1) * this.size());
    return `Mostrando ${inicio}–${fim} de ${total}`;
  });

  trocarTamanho(evento: Event): void {
    const novo = Number((evento.target as HTMLSelectElement).value);
    if (Number.isFinite(novo) && novo >= 1 && novo <= 50) {
      this.sizeChange.emit(novo);
    }
  }
}
