import { ativoDaUrl, ativoNaUrl, filtroAdmin, slugAdmin, usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminEditLinkComponent } from "../../../shared/admin/admin-edit-link.component";
import { AdminActiveToggleComponent } from "../../../shared/admin/admin-active-toggle.component";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { extrairMensagemErro, formatarBrl, formatarDataHoraBr } from "../../../core/utils/formatters";
import { CupomResponseDTO } from "../../../models/api.models";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";
import { AdminPaginationComponent } from "../../../shared/admin/admin-pagination.component";

@Component({
  selector: "app-admin-cupons-page",
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, RouterLink, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Comercial · Campanhas"
      title="Cupons institucionais"
      subtitle="Consulte vigências, crie novos cupons, edite regras ou inative códigos."
    >
      <a routerLink="/admin/cupons/novo" class="ed-btn ed-btn-primary ed-btn-sm">+ Novo cupom</a>
    </app-admin-page-header>

    <section class="ed-card" aria-label="Cupons cadastrados">
      <form class="filtros" (submit)="$event.preventDefault(); aplicar()">
        <label class="ed-field busca">
          Buscar
          <input class="ed-input" type="search" placeholder="Código ou descrição" [value]="busca()" (input)="busca.set($any($event.target).value)" />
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
            <option value="recentes">Mais recentes</option>
            <option value="codigo">Código (A–Z)</option>
            <option value="validade">Validade</option>
          </select>
        </label>
        <button type="submit" class="ed-btn ed-btn-outline" [disabled]="carregando()">Buscar</button>
      </form>

      @if (carregando()) {
        <p role="status">Carregando cupons…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button class="ed-btn ed-btn-sm ed-btn-outline" type="button" (click)="carregar()">Recarregar dados atuais</button>
      }
      @if (cupons().length) {
        <div class="ed-table-wrap">
          <table class="ed-table" aria-label="Cupons institucionais">
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Tipo / valor</th>
                <th scope="col">Pedido mínimo</th>
                <th scope="col">Usos</th>
                <th scope="col">Vigência</th>
                <th scope="col">Ativo?</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (cupom of cupons(); track cupom.id) {
                <tr>
                  <th scope="row"><span class="ed-mono">{{ cupom.codigo }}</span></th>
                  <td>{{ cupom.tipoDesconto.label }}<small>{{ valorCupom(cupom) }}</small></td>
                  <td>{{ formatarBrl(cupom.valorMinimoPedido) }}</td>
                  <td>{{ cupom.quantidadeUsada }} / {{ cupom.limiteUsos ?? "sem limite" }}</td>
                  <td>{{ formatarDataHoraBr(cupom.validoDe) }}<small>até {{ formatarDataHoraBr(cupom.validoAte) }}</small>
                    @if (cupom.ativo && !cupom.vigenteAgora) { <small>Fora da vigência ou do limite de uso</small> }
                  </td>
                  <td>
                    <app-admin-active-toggle colecao="cupons" [id]="cupom.id" [nome]="cupom.codigo"
                      [ativo]="cupom.ativo" [versao]="cupom.versao" [desabilitado]="carregando()"
                      (atualizado)="carregar()" />
                  </td>
                  <td>
                    <app-admin-edit-link [rota]="['/admin/cupons', slugAdmin(cupom.codigo, cupom.id)]"
                      [rotulo]="'Editar ' + cupom.codigo" />
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !erro()) {
        <p>Nenhum cupom encontrado.</p>
      }
      @if (!carregando()) {
        <app-admin-pagination
          label="Páginas de cupons"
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
  `,
})
export class AdminCuponsPageComponent {
  private readonly api = inject(AdminApiService);
  readonly cupons = signal<CupomResponseDTO[]>([]);
  readonly busca = signal("");
  readonly ativoFiltro = signal("");
  readonly ordenar = signal("recentes");
  readonly pagina = signal(0);
  readonly tamanhoPagina = signal(20);
  readonly totalPaginas = signal(0);
  readonly totalElementos = signal(0);
  readonly carregando = signal(false);
  readonly erro = signal("");
  readonly urlLista = usarUrlListaAdmin(20);
  readonly slugAdmin = slugAdmin;
  readonly formatarBrl = formatarBrl;
  readonly formatarDataHoraBr = formatarDataHoraBr;

  private consulta = 0;

  constructor() {
    this.urlLista.observar((params, pagina, tamanho) => {
      this.busca.set(params.get("busca") ?? "");
      this.ativoFiltro.set(ativoDaUrl(params));
      this.ordenar.set(filtroAdmin(params, "ordenar", "recentes", ["recentes", "codigo", "validade"]));
      this.tamanhoPagina.set(tamanho);
      void this.carregar(pagina);
    });
  }

  aplicar(): void {
    void this.urlLista.filtrar({
      busca: this.busca().trim() || null, ativo: ativoNaUrl(this.ativoFiltro()),
      ordenar: this.ordenar() === "recentes" ? null : this.ordenar(),
    }).then((navegou) => { if (!navegou) void this.carregar(0); });
  }

  valorCupom(cupom: CupomResponseDTO): string {
    return cupom.tipoDesconto.nome === "PERCENTUAL"
      ? `${cupom.valorDesconto.toLocaleString("pt-BR")}%`
      : formatarBrl(cupom.valorDesconto);
  }

  async carregar(page = this.pagina()): Promise<void> {
    const consulta = ++this.consulta;
    this.carregando.set(true);
    this.erro.set("");
    try {
      const ativo = this.ativoFiltro() === "" ? null : this.ativoFiltro() === "true";
      const res = await this.api.paginaCupons(this.busca().trim(), ativo, this.ordenar(), page, this.tamanhoPagina());
      if (consulta !== this.consulta) return;
      this.cupons.set(res.content);
      void this.urlLista.corrigir(page, res.page);
      this.pagina.set(res.page);
      this.totalPaginas.set(res.totalPages);
      this.totalElementos.set(res.totalElements);
    } catch (erro) {
      if (consulta === this.consulta) this.erro.set(extrairMensagemErro(erro, "Não foi possível consultar os cupons."));
    } finally {
      if (consulta === this.consulta) this.carregando.set(false);
    }
  }
}
