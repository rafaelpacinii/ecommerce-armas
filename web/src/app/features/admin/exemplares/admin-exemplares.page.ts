import { filtroAdmin, idDeSlugAdmin, slugAdmin, usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminEditLinkComponent } from "../../../shared/admin/admin-edit-link.component";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { extrairMensagemErro, formatarDataBr } from "../../../core/utils/formatters";
import { ArmaResponseDTO, ExemplarArmaResponseDTO } from "../../../models/api.models";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";
import { AdminPaginationComponent } from "../../../shared/admin/admin-pagination.component";

@Component({
  selector: "app-admin-exemplares-page",
  imports: [AdminEditLinkComponent, RouterLink, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Catálogo Bélico 3NF · Cofre"
      title="Cofre de exemplares"
      subtitle="Gerencie exemplares serializados, rastreio SINAR, localização e disponibilidade."
    >
      <a routerLink="/admin/exemplares/novo" class="ed-btn ed-btn-primary ed-btn-sm">+ Novo exemplar</a>
    </app-admin-page-header>

    <section class="ed-card" aria-label="Exemplares registrados">
      <form class="filtros" (submit)="$event.preventDefault(); aplicar()">
        <label class="ed-field">
          Modelo
          <select id="cofre-modelo" class="ed-select" [value]="modelo()" (change)="selecionarArma($event)">
            <option value="">Todos os modelos</option>
            @for (arma of armas(); track arma.id) {
              <option [value]="slugAdmin(arma.nome, arma.id)" [selected]="arma.id === armaId()">{{ arma.nome }} · {{ arma.sku }}</option>
            }
          </select>
        </label>
        <label class="ed-field busca">
          Buscar série/lote
          <input
            class="ed-input"
            type="search"
            placeholder="Série, lote ou modelo"
            [value]="busca()"
            (input)="busca.set($any($event.target).value)"
          />
        </label>
        <label class="ed-field">
          Ordenar
          <select class="ed-select" [value]="ordenar()" (change)="ordenar.set($any($event.target).value); aplicar()">
            <option value="recentes">Mais recentes</option>
            <option value="serie">Número de série</option>
            <option value="ano-desc">Ano de fabricação</option>
          </select>
        </label>
        <button type="submit" class="ed-btn ed-btn-outline" [disabled]="carregando()">Buscar</button>
      </form>

      @if (carregando()) {
        <p role="status">Carregando exemplares…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" (click)="carregar()">
          Recarregar dados atuais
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
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (exemplar of exemplares(); track exemplar.id) {
                <tr>
                  <th scope="row">
                    <span class="ed-mono">{{ exemplar.numeroSerie }}</span>
                    <small>{{ exemplar.armaNome }} · {{ exemplar.armaSku }}</small>
                  </th>
                  <td class="ed-mono">{{ exemplar.codigoRastreioSinar || "—" }}</td>
                  <td>{{ exemplar.loteFabricacao }} / {{ exemplar.anoFabricacao }}</td>
                  <td>{{ exemplar.localizacaoCofreLoja || "—" }}</td>
                  <td>{{ formatarDataBr(exemplar.dataEntradaEstoque) }}</td>
                  <td><span class="ed-badge">{{ exemplar.statusExemplar.id === 1 ? 'Disponível' : exemplar.statusExemplar.label }}</span></td>
                  <td>
                    <app-admin-edit-link [rota]="['/admin/exemplares', slugAdmin('exemplar', exemplar.id)]"
                      [rotulo]="'Editar exemplar ' + exemplar.numeroSerie" />
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !erro()) {
        <p>Nenhum exemplar encontrado.</p>
      }
      @if (!carregando()) {
        <app-admin-pagination
          label="Páginas de exemplares"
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
    .busca { flex: 1 1 14rem; max-width: 20rem; }
    small { display: block; color: var(--ink-muted); font-size: 0.82rem; }
  `,
})
export class AdminExemplaresPageComponent {
  private readonly api = inject(AdminApiService);
  readonly armas = signal<ArmaResponseDTO[]>([]);
  readonly exemplares = signal<ExemplarArmaResponseDTO[]>([]);
  readonly armaId = signal<number | null>(null);
  readonly busca = signal("");
  readonly ordenar = signal("recentes");
  readonly pagina = signal(0);
  readonly tamanhoPagina = signal(20);
  readonly totalPaginas = signal(0);
  readonly totalElementos = signal(0);
  readonly carregando = signal(false);
  readonly erro = signal("");
  readonly formatarDataBr = formatarDataBr;

  readonly urlLista = usarUrlListaAdmin();
  readonly slugAdmin = slugAdmin;
  readonly modelo = signal("");
  private consulta = 0;

  constructor() {
    void this.api.listarArmas().then((lista) => this.armas.set(lista)).catch(() => {});
    this.urlLista.observar((params, pagina, tamanho) => {
      this.modelo.set(params.get("modelo") ?? "");
      this.armaId.set(idDeSlugAdmin(this.modelo()));
      this.ordenar.set(filtroAdmin(params, "ordenar", "recentes", ["recentes", "serie", "ano-desc"]));
      this.tamanhoPagina.set(tamanho);
      void this.carregar(pagina);
    });
  }

  selecionarArma(evento: Event): void {
    const modelo = (evento.target as HTMLSelectElement).value;
    void this.urlLista.filtrar({ modelo: modelo || null });
  }

  aplicar(): void {
    void this.urlLista.filtrar({
      ordenar: this.ordenar() === "recentes" ? null : this.ordenar(),
    }).then((navegou) => { if (!navegou) void this.carregar(0); });
  }

  async carregar(page = this.pagina()): Promise<void> {
    const consulta = ++this.consulta;
    this.carregando.set(true);
    this.erro.set("");
    try {
      const res = await this.api.paginaExemplares(
        this.armaId(), this.busca().trim(), null, this.ordenar(), page, this.tamanhoPagina(),
      );
      if (consulta !== this.consulta) return;
      this.exemplares.set(res.content);
      void this.urlLista.corrigir(page, res.page);
      this.pagina.set(res.page);
      this.totalPaginas.set(res.totalPages);
      this.totalElementos.set(res.totalElements);
    } catch (erro) {
      if (consulta === this.consulta) this.erro.set(extrairMensagemErro(erro, "Não foi possível consultar os exemplares."));
    } finally {
      if (consulta === this.consulta) this.carregando.set(false);
    }
  }
}
