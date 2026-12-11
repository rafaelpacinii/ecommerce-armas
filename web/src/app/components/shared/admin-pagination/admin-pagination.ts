import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";

@Component({
  selector: "app-admin-pagination",
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-pagination.html',
  styleUrl: './admin-pagination.css',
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
