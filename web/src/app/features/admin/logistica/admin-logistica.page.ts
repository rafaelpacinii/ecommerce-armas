import { ativoDaUrl, ativoNaUrl, filtroAdmin, slugAdmin, usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminEditLinkComponent } from "../../../shared/admin/admin-edit-link.component";
import { AdminActiveToggleComponent } from "../../../shared/admin/admin-active-toggle.component";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { extrairMensagemErro, formatarBrl, formatarDataBr } from "../../../core/utils/formatters";
import { TransportadoraPceResponseDTO, UnidadeRetiradaResponseDTO } from "../../../models/api.models";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";
import { AdminPaginationComponent } from "../../../shared/admin/admin-pagination.component";

type Aba = "transportadoras" | "unidades";

@Component({
  selector: "app-admin-logistica-page",
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, RouterLink, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Logística PCE · Homologação"
      title="Registros de logística"
      subtitle="Gerencie transportadoras PCE homologadas e unidades de retirada (lojas, clubes e TECA)."
    >
      <a routerLink="/admin/logistica/transportadoras/novo" class="ed-btn ed-btn-primary ed-btn-sm">+ Nova transportadora</a>
      <a routerLink="/admin/logistica/unidades/novo" [queryParams]="{ aba: 'unidades' }" class="ed-btn ed-btn-outline ed-btn-sm">+ Nova unidade</a>
    </app-admin-page-header>

    <nav class="abas" aria-label="Registros de logística">
      <button type="button" class="ed-btn ed-btn-outline" [attr.aria-current]="aba() === 'transportadoras' ? 'true' : null" (click)="abrir('transportadoras')">
        Transportadoras PCE
      </button>
      <button type="button" class="ed-btn ed-btn-outline" [attr.aria-current]="aba() === 'unidades' ? 'true' : null" (click)="abrir('unidades')">
        Unidades, clubes e TECA
      </button>
    </nav>

    <section class="ed-card" [attr.aria-label]="aba() === 'transportadoras' ? 'Transportadoras PCE' : 'Unidades de retirada'">
      <form class="filtros" (submit)="$event.preventDefault(); aplicar()">
        <label class="ed-field busca">
          Buscar
          <input class="ed-input" type="search" placeholder="Nome, código, CR ou município" [value]="busca()" (input)="busca.set($any($event.target).value)" />
        </label>
        <label class="ed-field">
          Situação
          <select class="ed-select" [value]="ativoFiltro()" (change)="ativoFiltro.set($any($event.target).value); aplicar()">
            <option value="">Todas</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
        </label>
        <label class="ed-field">
          Ordenar
          <select class="ed-select" [value]="ordenar()" (change)="ordenar.set($any($event.target).value); aplicar()">
            <option value="nome">Nome (A–Z)</option>
            <option value="recentes">Mais recentes</option>
          </select>
        </label>
        <button type="submit" class="ed-btn ed-btn-outline" [disabled]="carregando()">Buscar</button>
      </form>

      @if (carregando()) {
        <p role="status">Carregando registros…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button type="button" class="ed-btn ed-btn-sm ed-btn-outline" (click)="carregar()">Recarregar dados atuais</button>
      }

      @if (aba() === 'transportadoras') {
        @if (transportadoras().length) {
          <div class="ed-table-wrap">
            <table class="ed-table" aria-label="Transportadoras cadastradas">
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Modal e UFs</th>
                  <th scope="col">CR / Validade</th>
                  <th scope="col">Frete base</th>
                  <th scope="col">Ativo?</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                @for (t of transportadoras(); track t.id) {
                  <tr>
                    <th scope="row">{{ t.nomeFantasia }}<small>{{ t.razaoSocial }}</small></th>
                    <td>{{ t.modalTransporte.label }} · {{ t.ufsAtendidas.join(', ') }}</td>
                    <td>{{ t.numeroCrExercito }} <small>até {{ formatarDataBr(t.validadeCrExercito) }}</small></td>
                    <td>{{ formatarBrl(t.valorBaseFrete) }}</td>
                    <td>
                      <app-admin-active-toggle colecao="transportadoras-pce" [id]="t.id" [nome]="t.nomeFantasia"
                        [ativo]="t.ativo" [versao]="t.versao" [desabilitado]="carregando()"
                        (atualizado)="carregar()" />
                    </td>
                    <td>
                      <app-admin-edit-link [rota]="['/admin/logistica/transportadoras', slugAdmin(t.nomeFantasia, t.id)]"
                        [rotulo]="'Editar ' + t.nomeFantasia" />
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else if (!carregando()) {
          <p>Nenhuma transportadora encontrada.</p>
        }
      } @else {
        @if (unidades().length) {
          <div class="ed-table-wrap">
            <table class="ed-table" aria-label="Unidades cadastradas">
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Tipo e município</th>
                  <th scope="col">CR / Código</th>
                  <th scope="col">Taxa</th>
                  <th scope="col">Ativo?</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                @for (u of unidades(); track u.id) {
                  <tr>
                    <th scope="row">{{ u.nome }}<small>{{ u.codigoUnidade }}</small></th>
                    <td>{{ u.tipoUnidade.label }} · {{ u.municipio.nome }}/{{ u.municipio.uf }}</td>
                    <td>{{ u.numeroCrExercito }}</td>
                    <td>{{ formatarBrl(u.taxaOperacionalRetirada) }}</td>
                    <td>
                      <app-admin-active-toggle colecao="unidades-retirada" [id]="u.id" [nome]="u.nome"
                        [ativo]="u.ativo" [versao]="u.versao" [desabilitado]="carregando()"
                        (atualizado)="carregar()" />
                    </td>
                    <td>
                      <app-admin-edit-link [rota]="['/admin/logistica/unidades', slugAdmin(u.nome, u.id)]"
                        [rotulo]="'Editar ' + u.nome" />
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else if (!carregando()) {
          <p>Nenhuma unidade encontrada.</p>
        }
      }

      @if (!carregando()) {
        <app-admin-pagination
          label="Páginas de logística"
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
    .abas { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
    .ed-card { display: grid; gap: 1rem; }
    .filtros { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-end; }
    .filtros .ed-field { margin: 0; }
    .busca { flex: 1 1 16rem; max-width: 24rem; }
    small { display: block; color: var(--ink-muted); font-size: 0.82rem; }
    .acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
  `,
})
export class AdminLogisticaPageComponent {
  private readonly api = inject(AdminApiService);
  readonly aba = signal<Aba>("transportadoras");
  readonly transportadoras = signal<TransportadoraPceResponseDTO[]>([]);
  readonly unidades = signal<UnidadeRetiradaResponseDTO[]>([]);
  readonly busca = signal("");
  readonly ativoFiltro = signal("");
  readonly ordenar = signal("nome");
  readonly pagina = signal(0);
  readonly tamanhoPagina = signal(20);
  readonly totalPaginas = signal(0);
  readonly totalElementos = signal(0);
  readonly carregando = signal(false);
  readonly erro = signal("");
  readonly urlLista = usarUrlListaAdmin(20);
  readonly slugAdmin = slugAdmin;
  readonly formatarBrl = formatarBrl;
  readonly formatarDataBr = formatarDataBr;

  private consulta = 0;

  constructor() {
    this.urlLista.observar((params, pagina, tamanho) => {
      this.aba.set(params.get("aba") === "unidades" ? "unidades" : "transportadoras");
      this.busca.set(params.get("busca") ?? "");
      this.ativoFiltro.set(ativoDaUrl(params));
      this.ordenar.set(filtroAdmin(params, "ordenar", "nome", ["nome", "recentes"]));
      this.tamanhoPagina.set(tamanho);
      void this.carregar(pagina);
    });
  }

  abrir(aba: Aba): void {
    if (this.aba() === aba) return;
    void this.urlLista.filtrar({ aba: aba === "unidades" ? aba : null, busca: null, ativo: null });
  }

  aplicar(): void {
    void this.urlLista.filtrar({
      busca: this.busca().trim() || null, ativo: ativoNaUrl(this.ativoFiltro()),
      ordenar: this.ordenar() === "nome" ? null : this.ordenar(),
    }).then((navegou) => { if (!navegou) void this.carregar(0); });
  }

  async carregar(page = this.pagina()): Promise<void> {
    const consulta = ++this.consulta;
    this.carregando.set(true);
    this.erro.set("");
    try {
      const ativo = this.ativoFiltro() === "" ? null : this.ativoFiltro() === "true";
      if (this.aba() === "transportadoras") {
        const res = await this.api.paginaTransportadoras(this.busca().trim(), ativo, this.ordenar(), page, this.tamanhoPagina());
        if (consulta !== this.consulta) return;
        this.transportadoras.set(res.content);
        void this.urlLista.corrigir(page, res.page);
        this.pagina.set(res.page);
        this.totalPaginas.set(res.totalPages);
        this.totalElementos.set(res.totalElements);
      } else {
        const res = await this.api.paginaUnidades(this.busca().trim(), ativo, this.ordenar(), page, this.tamanhoPagina());
        if (consulta !== this.consulta) return;
        this.unidades.set(res.content);
        void this.urlLista.corrigir(page, res.page);
        this.pagina.set(res.page);
        this.totalPaginas.set(res.totalPages);
        this.totalElementos.set(res.totalElements);
      }
    } catch (erro) {
      if (consulta === this.consulta) this.erro.set(extrairMensagemErro(erro, "Não foi possível consultar a logística."));
    } finally {
      if (consulta === this.consulta) this.carregando.set(false);
    }
  }
}
