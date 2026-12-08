import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from "@angular/core";
import { AdminApiService } from "../../../core/api/admin-api.service";
import {
  badgeClasseValidacao,
  extrairMensagemErro,
  formatarCpf,
  formatarDataBr,
} from "../../../core/utils/formatters";
import { ClienteResponseDTO } from "../../../models/api.models";

const RECUSADO = 4;
const FORMATO_CONFERIDO = 3;

@Component({
  selector: "app-admin-clientes-page",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Clientes e credenciais</h1>
    <section class="ed-card" aria-label="Clientes cadastrados">
      <label class="ed-field busca"
        >Buscar cliente
        <input
          type="search"
          class="ed-input"
          placeholder="Nome ou CPF"
          [value]="busca()"
          (input)="buscar($event)"
        />
      </label>
      @if (carregando()) {
        <p role="status">Carregando clientes…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button
          type="button"
          class="ed-btn ed-btn-outline ed-btn-sm"
          (click)="carregar()"
        >
          Recarregar lista
        </button>
      }
      @if (aviso()) {
        <p class="ed-alert ed-alert-success" role="status">{{ aviso() }}</p>
      }
      @if (filtrados().length) {
        <div class="ed-table-wrap">
          <table class="ed-table" aria-label="Clientes cadastrados">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col">CPF</th>
                <th scope="col">Perfil</th>
                <th scope="col">Idade mínima</th>
                <th scope="col">Credenciais</th>
              </tr>
            </thead>
            <tbody>
              @for (cliente of filtrados(); track cliente.id) {
                <tr>
                  <th scope="row">{{ cliente.nomeCompleto }}</th>
                  <td class="ed-mono">{{ formatarCpf(cliente.cpf) }}</td>
                  <td>{{ cliente.categoriaAdquirente.label }}</td>
                  <td>
                    <span
                      class="ed-badge"
                      [class.ed-badge-success]="cliente.idadeMinimaAtendida"
                      [class.ed-badge-warning]="!cliente.idadeMinimaAtendida"
                      >{{
                        cliente.idadeMinimaAtendida
                          ? "Atendida"
                          : "Não atendida"
                      }}</span
                    >
                  </td>
                  <td>
                    <button
                      class="ed-btn ed-btn-outline ed-btn-sm"
                      type="button"
                      [attr.aria-expanded]="expandido() === cliente.id"
                      [attr.aria-label]="
                        'Credenciais de ' + cliente.nomeCompleto
                      "
                      (click)="expandir(cliente.id)"
                    >
                      {{
                        expandido() === cliente.id ? "Ocultar" : "Consultar"
                      }}
                      ({{ cliente.credenciais.length }})
                    </button>
                  </td>
                </tr>
                @if (expandido() === cliente.id) {
                  <tr>
                    <td colspan="5">
                      <div class="credenciais">
                        @for (cred of cliente.credenciais; track cred.id) {
                          <article class="ed-card-stone">
                            <h2>
                              {{ cred.tipoCredencial.label }} ·
                              {{ cred.numeroCredencial }}
                            </h2>
                            <p>
                              {{ cred.orgaoEmissor.label }} ·
                              {{ cred.ufOuRegiaoMilitar }}
                            </p>
                            <p>
                              Validade
                              {{
                                cred.dataValidade
                                  ? formatarDataBr(
                                      cred.dataValidade + "T12:00:00"
                                    )
                                  : "—"
                              }}
                            </p>
                            <span
                              class="ed-badge"
                              [class]="badgeValidacao(cred.statusValidacao.id)"
                              >{{ cred.statusValidacao.label }}</span
                            >
                            @if (cred.statusValidacao.id !== recusado) {
                              <div class="acoes">
                                @if (cred.statusValidacao.id === 2) {
                                  <button type="button" class="ed-btn ed-btn-sm ed-btn-outline"
                                    [disabled]="salvando()" (click)="registrarRevisao(cliente.id, cred.id, true)">
                                    Confirmar formato acadêmico
                                  </button>
                                }
                                @if (confirmacao() === cred.id) {
                                  <button
                                    type="button"
                                    class="ed-btn ed-btn-sm ed-btn-danger"
                                    [disabled]="salvando()"
                                    (click)="registrarRevisao(cliente.id, cred.id, false)"
                                  >
                                    Confirmar reprovação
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
                                    (click)="confirmacao.set(cred.id)"
                                  >
                                    Reprovar
                                  </button>
                                }
                              </div>
                            }
                          </article>
                        } @empty {
                          <p>Nenhuma credencial cadastrada.</p>
                        }
                      </div>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !erro()) {
        <p>Nenhum cliente encontrado.</p>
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
    h2 {
      font-size: 1.2rem;
      margin: 0;
    }
    .busca {
      max-width: 25rem;
      margin-bottom: 1rem;
    }
    .credenciais {
      display: grid;
      gap: 0.55rem;
    }
    .credenciais p {
      margin: 0.25rem 0;
    }
    .acoes {
      display: flex;
      gap: 0.55rem;
      margin-top: 0.65rem;
      flex-wrap: wrap;
    }
  `,
})
export class AdminClientesPageComponent {
  private readonly api = inject(AdminApiService);
  private readonly clientes = signal<ClienteResponseDTO[]>([]);
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly busca = signal("");
  readonly erro = signal("");
  readonly aviso = signal("");
  readonly expandido = signal<number | null>(null);
  readonly confirmacao = signal<number | null>(null);
  readonly recusado = RECUSADO;
  readonly formatarCpf = formatarCpf;
  readonly formatarDataBr = formatarDataBr;
  readonly badgeValidacao = badgeClasseValidacao;
  readonly filtrados = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase("pt-BR");
    const cpf = termo.replace(/\D/g, "");
    return this.clientes().filter(
      (cliente) =>
        !termo ||
        cliente.nomeCompleto.toLocaleLowerCase("pt-BR").includes(termo) ||
        (Boolean(cpf) &&
          /^[\d.\s-]+$/.test(termo) &&
          cliente.cpf.replace(/\D/g, "").includes(cpf)),
    );
  });

  constructor() {
    void this.carregar();
  }

  buscar(evento: Event): void {
    this.busca.set((evento.target as HTMLInputElement).value);
  }

  expandir(id: number): void {
    this.expandido.set(this.expandido() === id ? null : id);
    this.confirmacao.set(null);
  }

  async carregar(): Promise<void> {
    if (this.carregando() || this.salvando()) return;
    this.carregando.set(true);
    this.erro.set("");
    try {
      this.clientes.set(await this.api.listarClientes());
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível consultar os clientes."),
      );
    } finally {
      this.carregando.set(false);
    }
  }

  async registrarRevisao(clienteId: number, credId: number, aprovado: boolean): Promise<void> {
    if ((!aprovado && this.confirmacao() !== credId) || this.salvando() || this.carregando())
      return;
    this.salvando.set(true);
    this.erro.set("");
    this.aviso.set("");
    try {
      const atualizada = await this.api.validarCredencial(clienteId, credId, {
        statusValidacaoId: aprovado ? FORMATO_CONFERIDO : RECUSADO,
      });
      this.clientes.update((clientes) =>
        clientes.map((cliente) =>
          cliente.id === clienteId
            ? {
                ...cliente,
                credenciais: cliente.credenciais.map((cred) =>
                  cred.id === credId ? atualizada : cred,
                ),
              }
            : cliente,
        ),
      );
      this.confirmacao.set(null);
      this.aviso.set(aprovado ? "Formato acadêmico conferido." : "Credencial reprovada.");
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível registrar a conferência."),
      );
    } finally {
      this.salvando.set(false);
    }
  }
}
