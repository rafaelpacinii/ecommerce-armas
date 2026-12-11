import { ativoDaUrl, ativoNaUrl, filtroAdmin, slugAdmin, usarUrlListaAdmin } from "../../../utils/admin-list-url";
import { AdminEditLinkComponent } from "../../shared/admin-edit-link/admin-edit-link";
import { AdminActiveToggleComponent } from "../../shared/admin-active-toggle/admin-active-toggle";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../services/admin-api.service";
import { extrairMensagemErro, formatarBrl, formatarDataHoraBr } from "../../../utils/formatters";
import { CupomResponseDTO } from '../../../models/cupom.model';
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";
import { AdminPaginationComponent } from "../../shared/admin-pagination/admin-pagination";

@Component({
  selector: "app-admin-cupons-page",
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, RouterLink, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cupom-list.html',
  styleUrl: './cupom-list.css',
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
