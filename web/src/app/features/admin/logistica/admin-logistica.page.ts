import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from "@angular/core";
import { AdminApiService } from "../../../core/api/admin-api.service";
import {
  extrairMensagemErro,
  formatarBrl,
  formatarDataBr,
} from "../../../core/utils/formatters";
import {
  TransportadoraPceResponseDTO,
  UnidadeRetiradaResponseDTO,
} from "../../../models/api.models";

type Aba = "transportadoras" | "unidades";

@Component({
  selector: "app-admin-logistica-page",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Registros de logística</h1>
    <nav class="abas" aria-label="Registros de logística">
      <button
        type="button"
        class="ed-btn ed-btn-outline"
        [attr.aria-current]="aba() === 'transportadoras' ? 'true' : null"
        (click)="abrir('transportadoras')"
      >
        Transportadoras PCE
      </button>
      <button
        type="button"
        class="ed-btn ed-btn-outline"
        [attr.aria-current]="aba() === 'unidades' ? 'true' : null"
        (click)="abrir('unidades')"
      >
        Unidades, clubes e TECA
      </button>
    </nav>
    <section
      class="ed-card"
      [attr.aria-label]="
        aba() === 'transportadoras'
          ? 'Transportadoras PCE'
          : 'Unidades de retirada'
      "
    >
      <div class="ed-field filtro">
        <label for="logistica-uf">Filtrar por UF</label>
        <select
          id="logistica-uf"
          class="ed-select"
          [value]="uf()"
          (change)="filtrar($event)"
        >
          <option value="">Todas</option>
          @for (sigla of ufs(); track sigla) {
            <option [value]="sigla">{{ sigla }}</option>
          }
        </select>
      </div>
      @if (carregando()) {
        <p role="status">Carregando registros…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button
          type="button"
          class="ed-btn ed-btn-sm ed-btn-outline"
          (click)="carregar()"
        >
          Tentar novamente
        </button>
      }
      @if (mensagem()) {
        <p class="ed-alert ed-alert-success" role="status">{{ mensagem() }}</p>
      }
      @if (registros().length) {
        <div class="ed-table-wrap">
          <table
            class="ed-table"
            [attr.aria-label]="
              aba() === 'transportadoras'
                ? 'Transportadoras cadastradas'
                : 'Unidades cadastradas'
            "
          >
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">
                  {{
                    aba() === "transportadoras"
                      ? "Modal e UFs"
                      : "Tipo e município"
                  }}
                </th>
                <th scope="col">
                  {{
                    aba() === "transportadoras"
                      ? "CR e validade"
                      : "Identificação"
                  }}
                </th>
                <th scope="col">
                  {{
                    aba() === "transportadoras"
                      ? "Frete base e seguro"
                      : "Taxa cadastrada"
                  }}
                </th>
                <th scope="col">Situação</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (item of registros(); track item.id) {
                <tr>
                  <th scope="row">{{ item.nome }}</th>
                  <td>{{ item.localidade }}</td>
                  <td>
                    {{ item.registro }}
                    @if (item.validade) {
                      <small>{{ item.validade }}</small>
                    }
                  </td>
                  <td>{{ item.custo }}</td>
                  <td>
                    <span
                      class="ed-badge"
                      [class.ed-badge-warning]="!item.ativo || item.pendencia"
                      [class.ed-badge-success]="item.ativo && !item.pendencia"
                      >{{
                        !item.ativo
                          ? "Inativo"
                          : item.pendencia
                            ? "CR fora da vigência"
                            : "Ativo"
                      }}</span
                    >
                  </td>
                  <td>
                    @if (item.ativo) {
                      <div class="acoes">
                        @if (confirmacao() === item.id) {
                          <button
                            type="button"
                            class="ed-btn ed-btn-sm ed-btn-danger"
                            [disabled]="salvando()"
                            (click)="inativar(item.id)"
                          >
                            Confirmar inativação
                          </button>
                          <button
                            type="button"
                            class="ed-btn ed-btn-sm ed-btn-outline"
                            [disabled]="salvando()"
                            (click)="confirmacao.set(null)"
                          >
                            Cancelar
                          </button>
                        } @else {
                          <button
                            type="button"
                            class="ed-btn ed-btn-sm ed-btn-outline"
                            [disabled]="salvando()"
                            (click)="confirmacao.set(item.id)"
                          >
                            Inativar
                          </button>
                        }
                      </div>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !erro()) {
        <p>Nenhum registro para o filtro selecionado.</p>
      }
    </section>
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
    .abas,
    .acoes {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .abas {
      margin-bottom: 1rem;
    }
    .abas [aria-current="true"] {
      background: var(--brand-forest-soft);
      border-color: var(--brand-forest);
    }
    .filtro {
      max-width: 16rem;
      margin-bottom: 0.8rem;
    }
    small {
      display: block;
      color: var(--ink-muted);
    }
  `,
})
export class AdminLogisticaPageComponent {
  private readonly api = inject(AdminApiService);
  private readonly transportadoras = signal<TransportadoraPceResponseDTO[]>([]);
  private readonly unidades = signal<UnidadeRetiradaResponseDTO[]>([]);
  private consulta = 0;
  readonly aba = signal<Aba>("transportadoras");
  readonly uf = signal("");
  readonly erro = signal("");
  readonly mensagem = signal("");
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly confirmacao = signal<number | null>(null);
  readonly ufs = computed(() =>
    [
      ...new Set(
        this.aba() === "transportadoras"
          ? this.transportadoras().flatMap((registro) => registro.ufsAtendidas)
          : this.unidades().map((registro) => registro.municipio.uf),
      ),
    ].sort(),
  );
  readonly registros = computed(() => {
    const uf = this.uf();
    return this.aba() === "transportadoras"
      ? this.transportadoras()
          .filter((registro) => !uf || registro.ufsAtendidas.includes(uf))
          .map((registro) => ({
            id: registro.id,
            nome: registro.nomeFantasia || registro.razaoSocial,
            localidade: `${registro.modalTransporte.label} · ${registro.ufsAtendidas.join(", ") || "—"}`,
            registro: registro.numeroCrExercito,
            validade: formatarDataBr(registro.validadeCrExercito + "T12:00:00"),
            custo: `${formatarBrl(registro.valorBaseFrete)} · ${registro.aliquotaSeguroPercentual.toLocaleString("pt-BR")}%`,
            ativo: registro.ativo,
            pendencia: !registro.crVigente,
          }))
      : this.unidades()
          .filter((registro) => !uf || registro.municipio.uf === uf)
          .map((registro) => ({
            id: registro.id,
            nome: registro.nome,
            localidade: `${registro.tipoUnidade.label} · ${registro.municipio.nome} / ${registro.municipio.uf}`,
            registro: registro.siglaIataAeroporto ?? registro.codigoUnidade,
            validade: null,
            custo: formatarBrl(registro.taxaOperacionalRetirada),
            ativo: registro.ativo,
            pendencia: false,
          }));
  });

  constructor() {
    void this.carregar();
  }

  abrir(aba: Aba): void {
    if (aba === this.aba() || this.salvando()) return;
    this.confirmacao.set(null);
    this.mensagem.set("");
    this.uf.set("");
    this.aba.set(aba);
    void this.carregar();
  }

  filtrar(evento: Event): void {
    this.uf.set((evento.target as HTMLSelectElement).value);
  }

  async carregar(): Promise<void> {
    if (this.salvando()) return;
    const consulta = ++this.consulta;
    this.carregando.set(true);
    this.erro.set("");
    try {
      if (this.aba() === "transportadoras") {
        const lista = await this.api.listarTransportadoras();
        if (consulta === this.consulta) this.transportadoras.set(lista);
      } else {
        const lista = await this.api.listarUnidades();
        if (consulta === this.consulta) this.unidades.set(lista);
      }
    } catch (erro) {
      if (consulta === this.consulta)
        this.erro.set(
          extrairMensagemErro(erro, "Não foi possível consultar os registros."),
        );
    } finally {
      if (consulta === this.consulta) this.carregando.set(false);
    }
  }

  async inativar(id: number): Promise<void> {
    if (this.confirmacao() !== id || this.carregando() || this.salvando())
      return;
    this.salvando.set(true);
    this.erro.set("");
    this.mensagem.set("");
    try {
      if (this.aba() === "transportadoras") {
        await this.api.inativarTransportadora(id);
        this.transportadoras.update((lista) =>
          lista.map((item) =>
            item.id === id ? { ...item, ativo: false } : item,
          ),
        );
      } else {
        await this.api.inativarUnidade(id);
        this.unidades.update((lista) =>
          lista.map((item) =>
            item.id === id ? { ...item, ativo: false } : item,
          ),
        );
      }
      this.confirmacao.set(null);
      this.mensagem.set("Registro inativado.");
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível inativar o registro."),
      );
    } finally {
      this.salvando.set(false);
    }
  }
}
