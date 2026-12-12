import { filtroAdmin, idDeSlugAdmin, slugAdmin, usarUrlListaAdmin } from "../../../utils/admin-list-url";
import { AdminEditLinkComponent } from "../../shared/admin-edit-link/admin-edit-link";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../services/admin-api.service";
import { extrairMensagemErro, formatarDataBr } from "../../../utils/formatters";
import { ArmaResponseDTO, ExemplarArmaResponseDTO } from '../../../models/catalogo.model';
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";
import { AdminPaginationComponent } from "../../shared/admin-pagination/admin-pagination";

@Component({
  selector: "app-admin-exemplares-page",
  imports: [AdminEditLinkComponent, RouterLink, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './exemplar-list.html',
  styleUrl: './exemplar-list.css',
})
export class AdminExemplaresPageComponent {
  private readonly api = inject(AdminApiService);
  readonly armas = signal<Pick<ArmaResponseDTO, 'id' | 'nome' | 'sku'>[]>([]);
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
    void this.api.opcoesEstoque().then((lista) => this.armas.set(lista)).catch(() => {});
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
