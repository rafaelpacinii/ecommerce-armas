import { aoAtualizarCentral } from '../../../services/admin-notificacoes.service';
import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { filtroAdmin, idDeSlugAdmin, usarUrlListaAdmin } from "../../../utils/admin-list-url";
import { AdminActiveToggleComponent } from "../../shared/admin-active-toggle/admin-active-toggle";
import { AdminEditLinkComponent } from "../../shared/admin-edit-link/admin-edit-link";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { AuthService } from "../../../services/auth.service";
import { ContatosComponent } from "../../shared/contatos/contatos";
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";
import { AdminPaginationComponent } from "../../shared/admin-pagination/admin-pagination";
import { AdminApiService } from "../../../services/admin-api.service";
import {
  badgeClasseValidacao,
  extrairMensagemErro,
  formatarCpf,
  formatarDataBr,
} from "../../../utils/formatters";
import {
  ClienteResponseDTO,
  ClienteResumoDTO,
  ContatosClienteDTO,
} from '../../../models/cliente.model';

const RECUSADO = 4;
const FORMATO_CONFERIDO = 3;

@Component({
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, RouterLink, ContatosComponent, AdminPageHeaderComponent, AdminPaginationComponent],
  selector: "app-admin-clientes-page",
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cliente-list.html',
  styleUrl: './cliente-list.css',
})
export class AdminClientesPageComponent {
  private readonly feedback = inject(FeedbackModalService);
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

  readonly podeEditar = () => this.auth.usuario()?.perfis?.includes("ADMINISTRADOR") ?? false;
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly busca = signal("");
  readonly erro = signal("");
  readonly idCliente = signal<number | null>(null);
  readonly confirmacao = signal<number | null>(null);
  readonly recusado = RECUSADO;
  readonly formatarCpf = formatarCpf;
  readonly formatarDataBr = formatarDataBr;
  readonly badgeValidacao = badgeClasseValidacao;
  constructor() {
    aoAtualizarCentral(() => this.idCliente() ? void this.carregarDetalhe(this.idCliente()!, true) : void this.carregar());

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

  async carregarDetalhe(id: number, silencioso = false): Promise<void> {
    const consulta = ++this.consultaDetalhe;
    if (id < 1) return;
    if (!silencioso) {
      this.carregando.set(true);
      this.detalhe.set(null);
      this.confirmacao.set(null);
    }
    this.erro.set("");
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
    try {
      this.detalhe.set(await this.api.atualizarContatos(id, dto));
      this.feedback.sucesso("Contatos atualizados.");
    } catch (erro) {
      this.feedback.erro(extrairMensagemErro(erro));
    } finally {
      this.salvando.set(false);
    }
  }

  async registrarRevisao(clienteId: number, credId: number, aprovado: boolean): Promise<void> {
    if ((!aprovado && this.confirmacao() !== credId) || this.salvando() || this.carregando())
      return;
    this.salvando.set(true);
    this.erro.set("");
    try {
      const atualizada = await this.api.validarCredencial(clienteId, credId, {
        statusValidacaoId: aprovado ? FORMATO_CONFERIDO : RECUSADO,
      });
      this.detalhe.update(ficha => ficha && ({ ...ficha,
        credenciais: ficha.credenciais.map(cred => cred.id === credId ? atualizada : cred),
      }));
      this.confirmacao.set(null);
      this.feedback.sucesso(aprovado ? "Credencial aprovada." : "Credencial reprovada.");
    } catch (erro) {
      this.feedback.erro(
        extrairMensagemErro(erro, "Não foi possível registrar a conferência."),
      );
    } finally {
      this.salvando.set(false);
    }
  }
}
