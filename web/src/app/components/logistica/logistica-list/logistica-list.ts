import { ativoDaUrl, ativoNaUrl, filtroAdmin, slugAdmin, usarUrlListaAdmin } from "../../../utils/admin-list-url";
import { AdminEditLinkComponent } from "../../shared/admin-edit-link/admin-edit-link";
import { AdminActiveToggleComponent } from "../../shared/admin-active-toggle/admin-active-toggle";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../services/admin-api.service";
import { extrairMensagemErro, formatarBrl, formatarDataBr } from "../../../utils/formatters";
import {
  TransportadoraPceResponseDTO,
  UnidadeRetiradaResponseDTO,
} from '../../../models/logistica.model';
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";
import { AdminPaginationComponent } from "../../shared/admin-pagination/admin-pagination";

type Aba = "transportadoras" | "unidades";

@Component({
  selector: "app-admin-logistica-page",
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, RouterLink, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './logistica-list.html',
  styleUrl: './logistica-list.css',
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
