import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { AdminApiService } from "../../../core/api/admin-api.service";
import {
  extrairMensagemErro,
  formatarDataBr,
} from "../../../core/utils/formatters";
import {
  ArmaResponseDTO,
  ExemplarArmaResponseDTO,
} from "../../../models/api.models";

@Component({
  selector: "app-admin-exemplares-page",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <h1>Cofre de exemplares</h1>
      <section class="ed-card" aria-label="Exemplares registrados">
        <div class="ed-field filtro">
          <label for="cofre-modelo">Modelo</label>
          <select
            id="cofre-modelo"
            class="ed-select"
            [value]="armaId() ?? ''"
            (change)="selecionar($event)"
          >
            <option value="">Todos os modelos</option>
            @for (arma of armas(); track arma.id) {
              <option [value]="arma.id">
                {{ arma.nome }} · {{ arma.sku }}
              </option>
            }
          </select>
        </div>
        @if (erroFiltro()) {
          <p class="ed-alert ed-alert-danger" role="alert">
            {{ erroFiltro() }}
          </p>
          <button
            type="button"
            class="ed-btn ed-btn-outline ed-btn-sm"
            (click)="carregarArmas()"
          >
            Recarregar filtro
          </button>
        }
        @if (carregando()) {
          <p role="status">Carregando exemplares…</p>
        }
        @if (erro()) {
          <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
          <button
            type="button"
            class="ed-btn ed-btn-outline ed-btn-sm"
            (click)="carregar()"
          >
            Tentar novamente
          </button>
        }
        @if (exemplares().length) {
          <div class="ed-table-wrap">
            <table class="ed-table" aria-label="Registros do cofre">
              <thead>
                <tr>
                  <th scope="col">Série e modelo</th>
                  <th scope="col">Rastreio SINAR</th>
                  <th scope="col">Lote / ano</th>
                  <th scope="col">Localização</th>
                  <th scope="col">Entrada</th>
                  <th scope="col">Situação</th>
                </tr>
              </thead>
              <tbody>
                @for (exemplar of exemplares(); track exemplar.id) {
                  <tr>
                    <th scope="row">
                      <span class="ed-mono">{{ exemplar.numeroSerie }}</span
                      ><small>{{ exemplar.armaNome }}</small>
                    </th>
                    <td class="ed-mono">
                      {{ exemplar.codigoRastreioSinar || "—" }}
                    </td>
                    <td>
                      {{ exemplar.loteFabricacao }} /
                      {{ exemplar.anoFabricacao }}
                    </td>
                    <td>{{ exemplar.localizacaoCofreLoja || "—" }}</td>
                    <td>
                      {{
                        formatarDataBr(
                          exemplar.dataEntradaEstoque + "T12:00:00"
                        )
                      }}
                    </td>
                    <td>
                      <span
                        class="ed-badge"
                        [class.ed-badge-forest]="
                          exemplar.statusExemplar.nome === 'DISPONIVEL'
                        "
                        [class.ed-badge-info]="
                          exemplar.statusExemplar.nome !== 'DISPONIVEL'
                        "
                        >{{ exemplar.statusExemplar.label }}</span
                      >
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else if (!carregando() && !erro()) {
          <p>Nenhum exemplar para o modelo selecionado.</p>
        }
      </section>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      background: var(--bg-stone);
    }
    h1 {
      font-size: clamp(2rem, 4vw, 3rem);
      margin-top: 0;
    }
    .filtro {
      max-width: 28rem;
      margin-bottom: 1rem;
    }
    small {
      display: block;
      color: var(--ink-muted);
    }
  `,
})
export class AdminExemplaresPageComponent {
  private readonly api = inject(AdminApiService);
  private requisicao = 0;
  readonly armaId = signal<number | null>(null);
  readonly armas = signal<ArmaResponseDTO[]>([]);
  readonly exemplares = signal<ExemplarArmaResponseDTO[]>([]);
  readonly erroFiltro = signal("");
  readonly erro = signal("");
  readonly carregando = signal(false);
  readonly formatarDataBr = formatarDataBr;

  constructor() {
    void this.carregarArmas();
    void this.carregar();
  }

  selecionar(evento: Event): void {
    this.armaId.set(Number((evento.target as HTMLSelectElement).value) || null);
    void this.carregar();
  }

  async carregarArmas(): Promise<void> {
    this.erroFiltro.set("");
    try {
      this.armas.set(await this.api.listarArmas());
    } catch (erro) {
      this.erroFiltro.set(
        extrairMensagemErro(erro, "Não foi possível carregar os modelos."),
      );
    }
  }

  async carregar(): Promise<void> {
    const consulta = ++this.requisicao;
    this.carregando.set(true);
    this.erro.set("");
    this.exemplares.set([]);
    try {
      const exemplares = await this.api.listarExemplares(this.armaId());
      if (consulta === this.requisicao) this.exemplares.set(exemplares);
    } catch (erro) {
      if (consulta === this.requisicao)
        this.erro.set(
          extrairMensagemErro(erro, "Não foi possível consultar o cofre."),
        );
    } finally {
      if (consulta === this.requisicao) this.carregando.set(false);
    }
  }
}
