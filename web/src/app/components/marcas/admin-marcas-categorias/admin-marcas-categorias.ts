import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { idDeSlugAdmin, slugAdmin, usarUrlListaAdmin } from "../../../utils/admin-list-url";
import { AdminActiveToggleComponent } from "../../shared/admin-active-toggle/admin-active-toggle";
import { AdminEditLinkComponent } from "../../shared/admin-edit-link/admin-edit-link";
import { cnpjValido } from "../../../utils/field-formats";
import { InputMaskDirective } from "../../../directives/input-mask.directive";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminImageActionsComponent } from "../../shared/admin-image-actions/admin-image-actions";
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { AdminApiService } from "../../../services/admin-api.service";
import { CatalogoApiService } from "../../../services/catalogo-api.service";
import { PedidoApiService } from "../../../services/pedido-api.service";
import { extrairMensagemErro } from "../../../utils/formatters";
import {
  CategoriaArmaResponseDTO,
  MarcaResponseDTO,
  PaisResponseDTO,
} from '../../../models/catalogo.model';
import { EnumItemDTO } from '../../../models/api.model';
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";
import { AdminPaginationComponent } from "../../shared/admin-pagination/admin-pagination";

const ABAS = [
  { id: "marcas", titulo: "Marcas / Fabricantes", novo: "Nova marca" },
  { id: "categorias", titulo: "Categorias", novo: "Nova categoria" },
  { id: "paises", titulo: "Países", novo: "Novo país" },
] as const;
type Aba = (typeof ABAS)[number]["id"];

@Component({
  selector: "app-admin-marcas-categorias-page",
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, InputMaskDirective, RouterLink, AdminImageActionsComponent, ReactiveFormsModule, AdminPageHeaderComponent, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-marcas-categorias.html',
  styleUrl: './admin-marcas-categorias.css',
})
export class AdminMarcasCategoriasPageComponent {
  private readonly feedback = inject(FeedbackModalService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly rotaEdicao = signal(false);
  private carregado = false;
  private codigo: string | null = null;
  private readonly api = inject(AdminApiService);
  private readonly injector = inject(Injector);
  private readonly tituloEditor =
    viewChild<ElementRef<HTMLElement>>("tituloEditor");
  private readonly catalogo = inject(CatalogoApiService);
  private readonly arquivos = inject(PedidoApiService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly marcas = signal<MarcaResponseDTO[]>([]);
  private readonly categorias = signal<CategoriaArmaResponseDTO[]>([]);
  readonly paises = signal<PaisResponseDTO[]>([]);
  readonly portes = signal<EnumItemDTO[]>([]);
  readonly abas = ABAS;
  readonly aba = signal<Aba>(this.route.snapshot.data["aba"] ?? "marcas");
  readonly abaAtual = computed(() =>
    ABAS.find((item) => item.id === this.aba())!,
  );
  readonly editor = signal<{ id: number | null; versao?: number } | null>(null);
  readonly logo = signal<File | null>(null);
  readonly salvando = signal(false);
  readonly carregando = signal(false);
  readonly falhaCarga = signal(false);
  readonly erro = signal("");
  readonly linhas = computed(() => {
    switch (this.aba()) {
      case "marcas":
        return this.marcas().map((item) => ({
          id: item.id,
          nome: item.nome,
          referencia: slugAdmin(item.nome, item.id),
          info: item.paisOrigem.nome,
          ativo: item.ativo,
          versao: item.versao,
          imagemUrl: item.logomarcaUrl || null,
        }));
      case "categorias":
        return this.categorias().map((item) => ({
          id: item.id,
          nome: item.nome,
          referencia: !item.slug || item.slug === "novo" || /^\d+$/.test(item.slug)
            ? slugAdmin(item.nome, item.id) : item.slug,
          info: item.porteArma.label,
          ativo: item.ativo,
          versao: item.versao,
          imagemUrl: null as string | null,
        }));
      case "paises":
        return this.paises().map((item) => ({
          id: item.id,
          nome: item.nome,
          referencia: slugAdmin(item.nome, item.id),
          info: item.siglaIso,
          ativo: null,
          versao: null,
          imagemUrl: null as string | null,
        }));
    }
  });
  readonly urlLista = usarUrlListaAdmin(10);
  readonly pagina = signal(0);
  readonly tamanhoPagina = signal(10);
  readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.linhas().length / this.tamanhoPagina())),
  );
  readonly linhasPaginadas = computed(() => {
    const inicio = this.pagina() * this.tamanhoPagina();
    return this.linhas().slice(inicio, inicio + this.tamanhoPagina());
  });
  readonly marca = this.fb.group({
    nome: ["", Validators.required],
    razaoSocial: ["", Validators.required],
    paisOrigemId: [0, Validators.min(1)],
    cnpj: ["", Validators.pattern(/^(?:\d{14}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/)],
    numeroCrExercito: "",
    logomarcaUrl: "",
    descricao: "",
    siteOficial: "",
    emailSuporte: ["", Validators.email],
    telefoneSuporte: ["", Validators.pattern(/^(?:\d{10,11}|\(\d{2}\) \d{4,5}-\d{4})$/)],
    anoFundacao: this.fb.control<number | null>(null, Validators.min(1)),
    garantiaPadraoMeses: [12, [Validators.required, Validators.min(1), Validators.max(120)]],
    fabricanteNacional: false,
    ativo: true,
  });
  readonly categoria = this.fb.group({
    nome: ["", Validators.required],
    descricao: "",
    porteArmaId: [0, Validators.min(1)],
    ordemExibicao: [0, [Validators.required, Validators.min(0)]],
    ativo: true,
  });
  readonly pais = this.fb.group({
    nome: ["", Validators.required],
    siglaIso: ["", [Validators.required, Validators.pattern(/^[a-z]{2}$/i)]],
    codigoBacen: ["", Validators.pattern(/^\d+$/)],
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.codigo = this.route.snapshot.data["novo"] ? "novo" : params.get("slug");
      this.rotaEdicao.set(this.codigo !== null);
      if (this.carregado) this.prepararEdicao();
    });
    this.urlLista.observar((_params, pagina, tamanho) => {
      this.pagina.set(pagina);
      this.tamanhoPagina.set(tamanho);
      if (this.carregado) this.limitarPagina();
    });
    void this.carregar();
  }

  private limitarPagina(): void {
    if (this.rotaEdicao()) return;
    const pedida = this.pagina();
    const efetiva = Math.min(pedida, this.totalPaginas() - 1);
    this.pagina.set(efetiva);
    void this.urlLista.corrigir(pedida, efetiva);
  }

  private prepararEdicao(): void {
    this.editor.set(null);
    if (this.codigo === null || this.falhaCarga()) return;
    const id = this.codigo === "novo" ? null
      : this.linhas().find((linha) => linha.referencia === this.codigo)?.id ?? idDeSlugAdmin(this.codigo);
    if (this.codigo !== "novo" && (id === null || !this.linhas().some((linha) => linha.id === id))) {
      this.erro.set("Registro não encontrado.");
      return;
    }
    this.erro.set("");
    this.editar(id);
  }

  private editar(id: number | null): void {
    if (this.salvando() || this.carregando() || this.falhaCarga()) return;
    this.logo.set(null);
    const marca = this.marcas().find((item) => item.id === id);
    const categoria = this.categorias().find((item) => item.id === id);
    const pais = this.paises().find((item) => item.id === id);
    this.marca.reset(
      this.aba() === "marcas" && marca
        ? {
            nome: marca.nome,
            razaoSocial: marca.razaoSocial,
            paisOrigemId: marca.paisOrigem.id,
            cnpj: marca.cnpj ?? "",
            numeroCrExercito: marca.numeroCrExercito ?? "",
            logomarcaUrl: marca.logomarcaUrl ?? "",
            descricao: marca.descricao ?? "",
            siteOficial: marca.siteOficial ?? "",
            emailSuporte: marca.emailSuporte ?? "",
            telefoneSuporte: marca.telefoneSuporte ?? "",
            anoFundacao: marca.anoFundacao,
            garantiaPadraoMeses: marca.garantiaPadraoMeses,
            fabricanteNacional: marca.fabricanteNacional,
            ativo: marca.ativo,
          }
        : {},
    );
    this.categoria.reset(
      this.aba() === "categorias" && categoria
        ? {
            nome: categoria.nome,
            descricao: categoria.descricao ?? "",
            porteArmaId: categoria.porteArma.id,
            ordemExibicao: categoria.ordemExibicao,
            ativo: categoria.ativo,
          }
        : {},
    );
    this.pais.reset(
      this.aba() === "paises" && pais
        ? {
            nome: pais.nome,
            siglaIso: pais.siglaIso,
            codigoBacen: pais.codigoBacen ?? "",
          }
        : {},
    );
    const versao =
      this.aba() === "marcas"
        ? marca?.versao
        : this.aba() === "categorias"
          ? categoria?.versao
          : undefined;
    this.editor.set({ id, versao });
    afterNextRender(() => this.tituloEditor()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  selecionarLogo(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const logo = campo.files?.[0];
    if (
      logo &&
      (!["image/webp", "image/png", "image/jpeg"].includes(logo.type) ||
        logo.size > 8 * 1024 * 1024 ||
        logo.size === 0)
    ) {
      campo.value = "";
      this.logo.set(null);
      this.feedback.erro(
        "Selecione uma imagem WebP, PNG ou JPEG de até 8 MiB.",
      );
      return;
    }
    this.logo.set(logo ?? null);
  }

  async carregar(): Promise<void> {
    if (this.carregando() || this.salvando()) return;
    this.carregando.set(true);
    this.erro.set("");
    this.falhaCarga.set(false);
    try {
      const [marcas, categorias, paises, dominios] = await Promise.all([
        this.api.listarMarcas(),
        this.api.listarCategorias(),
        this.api.listarPaises(),
        this.catalogo.obterDominios(),
      ]);
      this.marcas.set(marcas);
      this.categorias.set(categorias);
      this.paises.set(paises);
      this.portes.set(dominios["portesArma"] ?? []);
      this.carregado = true;
    } catch (erro) {
      this.falhaCarga.set(true);
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível carregar os cadastros."),
      );
    } finally {
      this.carregando.set(false);
    }
    this.limitarPagina();
    this.prepararEdicao();
  }

  async salvar(): Promise<void> {
    const editor = this.editor();
    if (!editor || this.salvando()) return;
    this.salvando.set(true);
    try {
      switch (this.aba()) {
        case "marcas": {
          const dados = this.marca.getRawValue();
          if (
            this.marca.invalid ||
            !dados.nome.trim() ||
            !dados.razaoSocial.trim() ||
            !this.paises().some(({ id }) => id === dados.paisOrigemId)
          ) {
            this.feedback.erro(
              "Revise os dados da marca e informe a garantia de 1 a 120 meses.",
            );
            return;
          }
          if (dados.cnpj && !cnpjValido(dados.cnpj)) {
            this.feedback.erro("Informe um CNPJ válido.");
            return;
          }
          const arquivo = this.logo();
          if (arquivo) {
            const upload = await this.arquivos.uploadArquivo("marcas", arquivo);
            this.marca.controls.logomarcaUrl.setValue(upload.url);
            dados.logomarcaUrl = upload.url;
            this.logo.set(null);
          }
          const registro = await this.api.salvarMarca(editor.id, {
            ...dados,
            nome: dados.nome.trim(),
            razaoSocial: dados.razaoSocial.trim(),
            cnpj: dados.cnpj.trim() || null,
            numeroCrExercito: dados.numeroCrExercito.trim() || null,
            descricao: dados.descricao.trim() || null,
            logomarcaUrl: dados.logomarcaUrl || null,
            siteOficial: dados.siteOficial.trim() || null,
            emailSuporte: dados.emailSuporte.trim() || null,
            telefoneSuporte: dados.telefoneSuporte.trim() || null,
            versao: editor.versao,
          });
          this.marcas.update((itens) => this.inserir(itens, registro));
          break;
        }
        case "categorias": {
          const dados = this.categoria.getRawValue();
          if (
            this.categoria.invalid ||
            !dados.nome.trim() ||
            !this.portes().some(({ id }) => id === dados.porteArmaId)
          ) {
            this.feedback.erro(
              "Revise o nome e o porte da categoria.",
            );
            return;
          }
          const registro = await this.api.salvarCategoria(editor.id, {
            ...dados,
            nome: dados.nome.trim(),
            slug: null,
            descricao: dados.descricao.trim() || null,
            versao: editor.versao,
          });
          this.categorias.update((itens) => this.inserir(itens, registro));
          break;
        }
        case "paises": {
          const dados = this.pais.getRawValue();
          if (this.pais.invalid || !dados.nome.trim()) {
            this.feedback.erro("Informe o nome e a sigla ISO de duas letras.");
            return;
          }
          const registro = await this.api.salvarPais(editor.id, {
            nome: dados.nome.trim(),
            siglaIso: dados.siglaIso.toUpperCase(),
            codigoBacen: dados.codigoBacen.trim() || null,
          });
          this.paises.update((itens) => this.inserir(itens, registro));
          break;
        }
      }
      this.feedback.sucesso('Registro salvo.');
      await this.router.navigate(["/admin", this.aba()], { queryParamsHandling: "preserve" });
    } catch (erro) {
      this.feedback.erro(
        extrairMensagemErro(erro, "Não foi possível salvar o registro."),
      );
    } finally {
      this.salvando.set(false);
    }
  }

  private inserir<T extends { id: number; nome: string }>(
    itens: T[],
    registro: T,
  ): T[] {
    return [...itens.filter((item) => item.id !== registro.id), registro].sort(
      (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
    );
  }
}
