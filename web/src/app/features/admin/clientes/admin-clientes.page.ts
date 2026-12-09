import { filtroAdmin, idDeSlugAdmin, slugAdmin, usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminActiveToggleComponent } from "../../../shared/admin/admin-active-toggle.component";
import { AdminEditLinkComponent } from "../../../shared/admin/admin-edit-link.component";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { AuthService } from "../../../core/auth/auth.service";
import { ContatosComponent } from "../../../shared/contatos/contatos.component";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";
import { AdminPaginationComponent } from "../../../shared/admin/admin-pagination.component";
import { AdminApiService } from "../../../core/api/admin-api.service";
import {
  badgeClasseValidacao,
  extrairMensagemErro,
  formatarCpf,
  formatarDataBr,
} from "../../../core/utils/formatters";
import { ClienteResponseDTO, ClienteResumoDTO, ContatosClienteDTO } from "../../../models/api.models";

const RECUSADO = 4;
const FORMATO_CONFERIDO = 3;

@Component({
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, RouterLink, ContatosComponent, AdminPageHeaderComponent, AdminPaginationComponent],
  selector: "app-admin-clientes-page",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      [title]="detalhe()?.nomeCompleto ?? (idCliente() ? 'Dados do cliente' : 'Clientes e credenciais')"
      [subtitle]="idCliente() ? '' : 'Consulte dados e credenciais de clientes.'"
    >
      @if (idCliente()) {
        <a routerLink="/admin/clientes" queryParamsHandling="preserve" class="ed-btn ed-btn-outline">Voltar à lista</a>
      }
    </app-admin-page-header>
    @if (idCliente(); as id) {
      <section class="ed-card" aria-label="Dados do cliente">
        @if (carregando()) { <p role="status">Carregando detalhes…</p> }
        @if (erro()) {
          <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
          @if (!detalhe()) {
            <button type="button" class="ed-btn ed-btn-outline" (click)="carregarDetalhe(id)">Tentar novamente</button>
          }
        }
        @if (aviso()) { <p class="ed-alert ed-alert-success" role="status">{{ aviso() }}</p> }
        @if (detalhe(); as ficha) {
          <p>{{ ficha.email }} · {{ formatarCpf(ficha.cpf) }} · {{ ficha.categoriaAdquirente.label }}</p>
          @if (podeEditar()) {
            <app-contatos [perfil]="ficha" [ocupado]="salvando()" (salvar)="salvarContatos(ficha.id, $event)" />
          }
          <div class="credenciais">
            @for (cred of ficha.credenciais; track cred.id) {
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
                        [disabled]="salvando()" (click)="registrarRevisao(ficha.id, cred.id, true)">
                        Confirmar formato acadêmico
                      </button>
                    }
                    @if (confirmacao() === cred.id) {
                      <button
                        type="button"
                        class="ed-btn ed-btn-sm ed-btn-danger"
                        [disabled]="salvando()"
                        (click)="registrarRevisao(ficha.id, cred.id, false)"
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
        }
      </section>
    } @else {
    <section class="ed-card" aria-label="Clientes cadastrados">
      <form class="filtros" (submit)="$event.preventDefault(); pesquisar(busca.value, ordenar.value)">
        <label class="ed-field busca">Buscar cliente
          <input #busca type="search" class="ed-input" placeholder="Nome ou CPF">
        </label>
        <label class="ed-field">Ordenar
          <select #ordenar class="ed-select" [value]="ordem()" (change)="pesquisar(busca.value, ordenar.value)">
            <option value="nome">Nome (A–Z)</option><option value="nome-desc">Nome (Z–A)</option>
            <option value="recentes">Mais recentes</option>
          </select>
        </label>
        <button type="submit" class="ed-btn ed-btn-outline" [disabled]="carregando()">Buscar</button>
      </form>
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
      @if (clientes().length) {
        <div class="ed-table-wrap">
          <table class="ed-table" aria-label="Clientes cadastrados">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col">Ativo?</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (cliente of clientes(); track cliente.id) {
                <tr>
                  <th scope="row">{{ cliente.nomeCompleto }}</th>
                  <td>
                    <app-admin-active-toggle colecao="clientes" [id]="cliente.id" [nome]="cliente.nomeCompleto"
                      [ativo]="cliente.ativo" [versao]="cliente.versao" [desabilitado]="!podeEditar() || carregando()"
                      (atualizado)="carregar()" />
                  </td>
                  <td>
                    <app-admin-edit-link [rota]="['/admin/clientes', slugAdmin('cliente', cliente.id)]"
                      [rotulo]="'Editar ' + cliente.nomeCompleto" />
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !erro()) {
        <p>Nenhum cliente encontrado.</p>
      }
      @if (!carregando()) {
        <app-admin-pagination
          label="Páginas de clientes"
          [page]="pagina()"
          [size]="tamanhoPagina()"
          [totalPages]="totalPaginas()"
          [totalElements]="totalElementos()"
          [disabled]="salvando()"
          (pageChange)="urlLista.paginar($event)"
          (sizeChange)="urlLista.limitar($event)"
        />
      }
    </section>
    }
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .ed-card {
      display: grid;
      gap: 1rem;
    }
    .filtros {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      align-items: flex-end;
    }
    .filtros .ed-field {
      margin: 0;
    }
    .busca {
      flex: 1 1 16rem;
      max-width: 24rem;
    }
    h2 {
      font-size: 1.15rem;
      margin: 0;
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
      align-items: center;
    }
  `,
})
export class AdminClientesPageComponent {
  private readonly api = inject(AdminApiService);
  readonly clientes = signal<ClienteResumoDTO[]>([]);
  readonly detalhe = signal<ClienteResponseDTO | null>(null);
  readonly pagina = signal(0);
  readonly tamanhoPagina = signal(20);
  readonly totalPaginas = signal(0);
  readonly totalElementos = signal(0);
  readonly auth = inject(AuthService);
  private consulta = 0;
  private consultaDetalhe = 0;
  readonly ordem = signal("nome");
  readonly urlLista = usarUrlListaAdmin();
  readonly slugAdmin = slugAdmin;
  readonly podeEditar = () => this.auth.usuario()?.perfis?.includes("ADMINISTRADOR") ?? false;
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly busca = signal("");
  readonly erro = signal("");
  readonly aviso = signal("");
  readonly idCliente = signal<number | null>(null);
  readonly confirmacao = signal<number | null>(null);
  readonly recusado = RECUSADO;
  readonly formatarCpf = formatarCpf;
  readonly formatarDataBr = formatarDataBr;
  readonly badgeValidacao = badgeClasseValidacao;
  constructor() {
    const route = inject(ActivatedRoute);
    if (!route.snapshot.paramMap.has("slug")) {
      this.urlLista.observar((params, pagina, tamanho) => {
        this.ordem.set(filtroAdmin(params, "ordenar", "nome", ["nome", "nome-desc", "recentes"]));
        this.tamanhoPagina.set(tamanho);
        void this.carregar(pagina);
      });
      return;
    }
    route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = idDeSlugAdmin(params.get("slug"));
      if (id === null) {
        ++this.consultaDetalhe;
        this.detalhe.set(null);
        this.carregando.set(false);
        this.idCliente.set(-1);
        this.erro.set("Cliente não encontrado.");
        return;
      }
      this.idCliente.set(id);
      void this.carregarDetalhe(id);
    });
  }

  pesquisar(busca: string, ordenar: string): void {
    this.busca.set(busca.trim());
    this.ordem.set(ordenar);
    void this.urlLista.filtrar({ ordenar: ordenar === "nome" ? null : ordenar })
      .then((navegou) => { if (!navegou) void this.carregar(0); });
  }

  async carregarDetalhe(id: number): Promise<void> {
    const consulta = ++this.consultaDetalhe;
    if (id < 1) return;
    this.carregando.set(true);
    this.detalhe.set(null);
    this.confirmacao.set(null);
    this.erro.set("");
    this.aviso.set("");
    try {
      const ficha = await this.api.detalheCliente(id);
      if (consulta === this.consultaDetalhe) this.detalhe.set(ficha);
    } catch (erro) {
      if (consulta === this.consultaDetalhe) this.erro.set(extrairMensagemErro(erro));
    } finally {
      if (consulta === this.consultaDetalhe) this.carregando.set(false);
    }
  }

  async carregar(page = this.pagina()): Promise<void> {
    if (this.salvando()) return;
    const consulta = ++this.consulta;
    ++this.consultaDetalhe;
    this.carregando.set(true);
    this.detalhe.set(null);
    this.clientes.set([]);
    this.erro.set("");
    this.aviso.set("");
    this.pagina.set(page);
    try {
      const res = await this.api.pesquisarClientes(this.busca(), this.ordem(), page, this.tamanhoPagina());
      if (consulta !== this.consulta) return;
      this.pagina.set(res.page);
      void this.urlLista.corrigir(page, res.page);
      this.clientes.set(res.content);
      this.totalPaginas.set(res.totalPages);
      this.totalElementos.set(res.totalElements);
    } catch (erro) {
      if (consulta === this.consulta) this.erro.set(extrairMensagemErro(erro, "Não foi possível consultar os clientes."));
    } finally {
      if (consulta === this.consulta) this.carregando.set(false);
    }
  }

  async salvarContatos(id: number, dto: ContatosClienteDTO): Promise<void> {
    if (this.salvando() || this.detalhe()?.id !== id) return;
    this.salvando.set(true);
    this.erro.set("");
    this.aviso.set("");
    try {
      this.detalhe.set(await this.api.atualizarContatos(id, dto));
      this.aviso.set("Contatos atualizados.");
    } catch (erro) {
      this.erro.set(extrairMensagemErro(erro));
    } finally {
      this.salvando.set(false);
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
      this.detalhe.update(ficha => ficha && ({ ...ficha,
        credenciais: ficha.credenciais.map(cred => cred.id === credId ? atualizada : cred),
      }));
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
