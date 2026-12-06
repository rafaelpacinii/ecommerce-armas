import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from "@angular/core";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { extrairMensagemErro } from "../../../core/utils/formatters";
import { ArmaResponseDTO } from "../../../models/api.models";

@Component({
  selector: "app-admin-armas-page",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="painel">
      <h1>Modelos do acervo</h1>
      <section class="ed-card" aria-label="Modelos cadastrados">
        <div class="filtros">
          <label class="ed-field" for="acervo-busca"
            >Buscar
            <input
              id="acervo-busca"
              class="ed-input"
              type="search"
              placeholder="Nome, modelo ou SKU"
              [value]="busca()"
              (input)="buscar($event)"
            />
          </label>
          <div class="ed-field">
            <label for="acervo-marca">Marca</label>
            <select
              id="acervo-marca"
              class="ed-select"
              (change)="marca.set(valor($event))"
            >
              <option value="">Todas</option>
              @for (item of marcas(); track item.id) {
                <option [value]="item.id">{{ item.nome }}</option>
              }
            </select>
          </div>
          <div class="ed-field">
            <label for="acervo-classificacao">Classificação</label>
            <select
              id="acervo-classificacao"
              class="ed-select"
              (change)="classificacao.set(valor($event))"
            >
              <option value="">Todas</option>
              @for (item of classes(); track item.id) {
                <option [value]="item.id">{{ item.label }}</option>
              }
            </select>
          </div>
          <div class="ed-field">
            <label for="acervo-situacao">Situação</label>
            <select
              id="acervo-situacao"
              class="ed-select"
              (change)="situacao.set(valor($event))"
            >
              <option value="">Todas</option>
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
          </div>
        </div>
        @if (carregando()) {
          <p role="status">Carregando modelos…</p>
        }
        @if (erro()) {
          <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
          <button
            type="button"
            class="ed-btn ed-btn-outline ed-btn-sm"
            (click)="carregar()"
          >
            Recarregar modelos
          </button>
        }
        @if (mensagem()) {
          <p class="ed-alert ed-alert-success" role="status">
            {{ mensagem() }}
          </p>
        }
        @if (filtradas().length) {
          <div class="ed-table-wrap">
            <table class="ed-table" aria-label="Modelos do acervo">
              <thead>
                <tr>
                  <th scope="col">Modelo</th>
                  <th scope="col">Marca</th>
                  <th scope="col">Calibre</th>
                  <th scope="col">Classificação</th>
                  <th scope="col">Situação</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                @for (arma of filtradas(); track arma.id) {
                  <tr>
                    <th scope="row">
                      {{ arma.nome }}
                      <small class="ed-mono">{{ arma.sku }}</small>
                    </th>
                    <td>{{ arma.marca.nome }}</td>
                    <td>{{ arma.calibre.codigoNominal }}</td>
                    <td>
                      <span
                        class="ed-badge"
                        [class.ed-badge-terracotta]="
                          arma.classificacaoLegal.id === 2
                        "
                        [class.ed-badge-forest]="
                          arma.classificacaoLegal.id !== 2
                        "
                        >{{ arma.classificacaoLegal.label }}</span
                      >
                    </td>
                    <td>
                      <span
                        class="ed-badge"
                        [class.ed-badge-success]="arma.ativo"
                        [class.ed-badge-warning]="!arma.ativo"
                        >{{ arma.ativo ? "Ativo" : "Inativo" }}</span
                      >
                    </td>
                    <td>
                      <div class="acoes">
                        <button
                          type="button"
                          class="ed-btn ed-btn-sm ed-btn-outline"
                          [attr.aria-expanded]="selecionada() === arma.id"
                          (click)="
                            selecionada.set(
                              selecionada() === arma.id ? null : arma.id
                            )
                          "
                        >
                          Ficha
                        </button>
                        @if (arma.ativo) {
                          @if (confirmando() === arma.id) {
                            <button
                              type="button"
                              class="ed-btn ed-btn-sm ed-btn-danger"
                              [disabled]="atualizando()"
                              (click)="inativar(arma.id)"
                            >
                              Confirmar inativação
                            </button>
                            <button
                              type="button"
                              class="ed-btn ed-btn-sm ed-btn-outline"
                              [disabled]="atualizando()"
                              (click)="confirmando.set(null)"
                            >
                              Cancelar
                            </button>
                          } @else {
                            <button
                              type="button"
                              class="ed-btn ed-btn-sm ed-btn-outline"
                              [disabled]="atualizando()"
                              (click)="confirmando.set(arma.id)"
                            >
                              Inativar
                            </button>
                          }
                        }
                      </div>
                    </td>
                  </tr>
                  @if (selecionada() === arma.id) {
                    <tr>
                      <td colspan="6">
                        <dl class="ficha">
                          <div>
                            <dt>Categoria</dt>
                            <dd>{{ arma.categoria.nome }}</dd>
                          </div>
                          <div>
                            <dt>País de fabricação</dt>
                            <dd>{{ arma.paisFabricacao.nome }}</dd>
                          </div>
                          <div>
                            <dt>Material da armação</dt>
                            <dd>{{ arma.materialArmacao.nome }}</dd>
                          </div>
                          <div>
                            <dt>Material do cano e ferrolho</dt>
                            <dd>{{ arma.materialCanoFerrolho.nome }}</dd>
                          </div>
                          <div>
                            <dt>Acabamento</dt>
                            <dd>{{ arma.acabamento.nome }}</dd>
                          </div>
                          <div>
                            <dt>Sistema de mira</dt>
                            <dd>{{ arma.sistemaMira?.modelo || "—" }}</dd>
                          </div>
                        </dl>
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
        } @else if (!carregando() && !erro()) {
          <p>Nenhum modelo corresponde aos filtros.</p>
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
    .filtros {
      display: grid;
      grid-template-columns: 1.35fr repeat(3, minmax(0, 1fr));
      gap: 0.85rem;
      margin-bottom: 1rem;
    }
    .acoes {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
    small {
      display: block;
      color: var(--ink-muted);
    }
    .ficha {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.75rem;
      margin: 0;
    }
    dt {
      color: var(--ink-muted);
    }
    dd {
      margin: 0;
    }
    @media (max-width: 820px) {
      .filtros,
      .ficha {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 475px) {
      .filtros,
      .ficha {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class AdminArmasPageComponent {
  private readonly api = inject(AdminApiService);
  private readonly armas = signal<ArmaResponseDTO[]>([]);
  readonly carregando = signal(false);
  readonly atualizando = signal(false);
  readonly erro = signal("");
  readonly mensagem = signal("");
  readonly busca = signal("");
  readonly marca = signal("");
  readonly classificacao = signal("");
  readonly situacao = signal("");
  readonly selecionada = signal<number | null>(null);
  readonly confirmando = signal<number | null>(null);
  readonly marcas = computed(() =>
    [
      ...new Map(this.armas().map(({ marca }) => [marca.id, marca])).values(),
    ].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")),
  );
  readonly classes = computed(() => [
    ...new Map(
      this.armas().map(({ classificacaoLegal }) => [
        classificacaoLegal.id,
        classificacaoLegal,
      ]),
    ).values(),
  ]);
  readonly filtradas = computed(() => {
    const busca = this.busca().trim().toLocaleLowerCase("pt-BR");
    return this.armas().filter(
      (arma) =>
        (!busca ||
          [arma.nome, arma.modeloComercial, arma.sku].some((valor) =>
            valor.toLocaleLowerCase("pt-BR").includes(busca),
          )) &&
        (!this.marca() || String(arma.marca.id) === this.marca()) &&
        (!this.classificacao() ||
          String(arma.classificacaoLegal.id) === this.classificacao()) &&
        (!this.situacao() || arma.ativo === (this.situacao() === "ativo")),
    );
  });

  constructor() {
    void this.carregar();
  }

  valor(evento: Event): string {
    return (evento.target as HTMLSelectElement).value;
  }
  buscar(evento: Event): void {
    this.busca.set((evento.target as HTMLInputElement).value);
  }

  async carregar(): Promise<void> {
    if (this.carregando() || this.atualizando()) return;
    this.carregando.set(true);
    this.erro.set("");
    try {
      this.armas.set(await this.api.listarArmas());
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível consultar o acervo."),
      );
    } finally {
      this.carregando.set(false);
    }
  }

  async inativar(id: number): Promise<void> {
    if (this.atualizando() || this.carregando() || this.confirmando() !== id)
      return;
    this.atualizando.set(true);
    this.erro.set("");
    this.mensagem.set("");
    try {
      await this.api.inativarArma(id);
      this.armas.update((armas) =>
        armas.map((arma) =>
          arma.id === id ? { ...arma, ativo: false } : arma,
        ),
      );
      this.confirmando.set(null);
      this.mensagem.set("Modelo inativado.");
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível inativar o modelo."),
      );
    } finally {
      this.atualizando.set(false);
    }
  }
}
