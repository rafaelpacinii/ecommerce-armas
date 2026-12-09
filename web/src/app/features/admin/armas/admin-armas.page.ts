import { ativoDaUrl, ativoNaUrl, filtroAdmin, slugAdmin, usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminEditLinkComponent } from "../../../shared/admin/admin-edit-link.component";
import { AdminActiveToggleComponent } from "../../../shared/admin/admin-active-toggle.component";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { extrairMensagemErro, formatarBrl } from "../../../core/utils/formatters";
import { ArmaResponseDTO } from "../../../models/api.models";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";
import { AdminPaginationComponent } from "../../../shared/admin/admin-pagination.component";

@Component({
  selector: "app-admin-armas-page",
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, RouterLink, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Catálogo Bélico 3NF · Acervo"
      title="Modelos do acervo"
      subtitle="Pesquise, ordene, cadastre, edite ou inative modelos do catálogo."
    >
      <a routerLink="/admin/armas/novo" class="ed-btn ed-btn-primary ed-btn-sm">+ Novo modelo</a>
    </app-admin-page-header>

    <section class="ed-card" aria-label="Modelos cadastrados">
      <form class="filtros" (submit)="$event.preventDefault(); aplicar()">
        <label class="ed-field busca">
          Buscar
          <input
            id="acervo-busca"
            class="ed-input"
            type="search"
            placeholder="Nome, modelo, marca ou SKU"
            [value]="busca()"
            (input)="busca.set($any($event.target).value)"
          />
        </label>
        <label class="ed-field">
          Situação
          <select
            id="acervo-situacao"
            class="ed-select"
            [value]="ativoFiltro()"
            (change)="ativoFiltro.set($any($event.target).value); aplicar()"
          >
            <option value="">Todas</option>
            <option value="true">Ativo</option>
            <option value="false">Inativo</option>
          </select>
        </label>
        <label class="ed-field">
          Ordenar
          <select
            class="ed-select"
            [value]="ordenar()"
            (change)="ordenar.set($any($event.target).value); aplicar()"
          >
            <option value="nome">Nome (A–Z)</option>
            <option value="nome-desc">Nome (Z–A)</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
            <option value="recentes">Mais recentes</option>
          </select>
        </label>
        <button type="submit" class="ed-btn ed-btn-outline" [disabled]="carregando()">Buscar</button>
      </form>

      @if (carregando()) {
        <p role="status">Carregando modelos…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" (click)="carregar()">
          Recarregar dados atuais
        </button>
      }
      @if (armas().length) {
        <div class="ed-table-wrap">
          <table class="ed-table" aria-label="Modelos do acervo">
            <thead>
              <tr>
                <th scope="col">Prévia</th>
                <th scope="col">Modelo</th>
                <th scope="col">Marca</th>
                <th scope="col">Calibre</th>
                <th scope="col">Preço / Estoque</th>
                <th scope="col">Ativo?</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (arma of armas(); track arma.id) {
                <tr>
                  <td>
                    @if (capa(arma); as img) {
                      <div class="thumb-cell">
                        <img [src]="img.url" [alt]="img.textoAlternativo || arma.nome" class="thumb" width="56" height="42" loading="lazy" />
                      </div>
                    } @else {
                      <span class="muted">—</span>
                    }
                  </td>
                  <th scope="row">
                    {{ arma.nome }}
                    <small class="ed-mono">{{ arma.sku }}</small>
                  </th>
                  <td>{{ arma.marca.nome }}</td>
                  <td>{{ arma.calibre.codigoNominal }}</td>
                  <td>{{ formatarBrl(arma.preco) }} · {{ arma.quantidadeEstoque }} un.</td>
                  <td>
                    <app-admin-active-toggle colecao="armas" [id]="arma.id" [nome]="arma.nome"
                      [ativo]="arma.ativo" [versao]="arma.versao" [desabilitado]="carregando()"
                      (atualizado)="carregar()" />
                  </td>
                  <td>
                    <app-admin-edit-link [rota]="['/admin/armas', slugAdmin(arma.nome, arma.id)]"
                      [rotulo]="'Editar ' + arma.nome" />
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !erro()) {
        <p>Nenhum modelo encontrado.</p>
      }
      @if (!carregando()) {
        <app-admin-pagination
          label="Páginas de modelos"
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
    .ed-card { display: grid; gap: 1rem; }
    .filtros { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-end; }
    .filtros .ed-field { margin: 0; }
    .busca { flex: 1 1 16rem; max-width: 24rem; }
    small { display: block; color: var(--ink-muted); font-size: 0.82rem; }
    .acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
    .thumb { width: 56px; height: 42px; object-fit: cover; border-radius: 6px; border: 1px solid var(--border-subtle); display: block; }
    .muted { color: var(--ink-muted); }
  `,
})
export class AdminArmasPageComponent {
  private readonly api = inject(AdminApiService);
  readonly armas = signal<ArmaResponseDTO[]>([]);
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

  private consulta = 0;

  constructor() {
    this.urlLista.observar((params, pagina, tamanho) => {
      this.busca.set(params.get("busca") ?? "");
      this.ativoFiltro.set(ativoDaUrl(params));
      this.ordenar.set(filtroAdmin(params, "ordenar", "nome", ["nome", "nome-desc", "menor-preco", "maior-preco", "recentes"]));
      this.tamanhoPagina.set(tamanho);
      void this.carregar(pagina);
    });
  }

  aplicar(): void {
    void this.urlLista.filtrar({
      busca: this.busca().trim() || null, ativo: ativoNaUrl(this.ativoFiltro()),
      ordenar: this.ordenar() === "nome" ? null : this.ordenar(),
    }).then((navegou) => { if (!navegou) void this.carregar(0); });
  }

  capa(arma: ArmaResponseDTO) {
    return arma.imagens.find((i) => i.capa) ?? arma.imagens[0] ?? null;
  }

  async carregar(page = this.pagina()): Promise<void> {
    const consulta = ++this.consulta;
    this.carregando.set(true);
    this.erro.set("");
    try {
      const ativo = this.ativoFiltro() === "" ? null : this.ativoFiltro() === "true";
      const res = await this.api.paginaArmas(this.busca().trim(), ativo, this.ordenar(), page, this.tamanhoPagina());
      if (consulta !== this.consulta) return;
      this.armas.set(res.content);
      void this.urlLista.corrigir(page, res.page);
      this.pagina.set(res.page);
      this.totalPaginas.set(res.totalPages);
      this.totalElementos.set(res.totalElements);
    } catch (erro) {
      if (consulta === this.consulta) this.erro.set(extrairMensagemErro(erro, "Não foi possível consultar os modelos."));
    } finally {
      if (consulta === this.consulta) this.carregando.set(false);
    }
  }
}
