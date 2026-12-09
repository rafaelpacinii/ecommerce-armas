import { idDeSlugAdmin, slugAdmin, usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminActiveToggleComponent } from "../../../shared/admin/admin-active-toggle.component";
import { AdminEditLinkComponent } from "../../../shared/admin/admin-edit-link.component";
import { cnpjValido } from "../../../core/utils/field-formats";
import { InputMaskDirective } from "../../../shared/directives/input-mask.directive";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminImageActionsComponent } from "../../../shared/admin/admin-image-actions.component";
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
import { AdminApiService } from "../../../core/api/admin-api.service";
import { CatalogoApiService } from "../../../core/api/catalogo-api.service";
import { PedidoApiService } from "../../../core/api/pedido-api.service";
import { extrairMensagemErro } from "../../../core/utils/formatters";
import {
  CategoriaArmaResponseDTO,
  EnumItemDTO,
  MarcaResponseDTO,
  PaisResponseDTO,
} from "../../../models/api.models";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";
import { AdminPaginationComponent } from "../../../shared/admin/admin-pagination.component";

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
  template: `
    <app-admin-page-header
      eyebrow="Catálogo Bélico 3NF · Domínios"
      title="Marcas, categorias e países"
      subtitle="Gerencie fabricantes, categorias do acervo e países de origem."
    />
    @if (rotaEdicao()) {
      @if (carregando()) { <p role="status">Carregando registro…</p> }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        @if (falhaCarga()) {
          <button type="button" class="ed-btn ed-btn-outline" (click)="carregar()">Tentar novamente</button>
        }
        <a class="ed-btn ed-btn-outline" [routerLink]="['/admin', aba()]" queryParamsHandling="preserve">Voltar à lista</a>
      }
    } @else {
    <nav class="abas" aria-label="Cadastros do acervo">
      @for (item of abas; track item.id) {
        <a
          class="ed-btn ed-btn-outline"
          [attr.aria-current]="aba() === item.id ? 'true' : null"
          [routerLink]="['/admin', item.id]"
        >
          {{ item.titulo }}
        </a>
      }
    </nav>

    <section class="ed-card" [attr.aria-label]="abaAtual().titulo">
      @if (carregando()) {
        <p role="status">Carregando registros…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        @if (falhaCarga()) {
          <button
            class="ed-btn ed-btn-outline ed-btn-sm"
            type="button"
            (click)="carregar()"
          >
            Tentar novamente
          </button>
        }
      }
      <a class="ed-btn ed-btn-primary novo" [routerLink]="['/admin', aba(), 'novo']">{{ abaAtual().novo }}</a>
      @if (linhas().length) {
        <div class="ed-table-wrap">
          <table class="ed-table" [attr.aria-label]="abaAtual().titulo">
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Referência</th>
                @if (aba() !== "paises") { <th scope="col">Ativo?</th> }
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (linha of linhasPaginadas(); track linha.id) {
                <tr>
                  <th scope="row">
                    <div class="nome-com-previa">
                      @if (linha.imagemUrl) {
                        <img [src]="linha.imagemUrl" [alt]="linha.nome" class="thumb-logo" width="44" height="32" loading="lazy" />
                      }
                      <span>{{ linha.nome }}</span>
                    </div>
                  </th>
                  <td>{{ linha.info }}</td>
                  @if (linha.ativo !== null && linha.versao !== null) {
                    <td>
                    <app-admin-active-toggle [colecao]="aba()" [id]="linha.id" [nome]="linha.nome"
                      [ativo]="linha.ativo" [versao]="linha.versao" [desabilitado]="carregando()"
                      (atualizado)="carregar()" />
                  </td>
                  }
                  <td>
                    <app-admin-edit-link [rota]="['/admin', aba(), slugAdmin(linha.nome, linha.id)]"
                      [rotulo]="'Editar ' + linha.nome" />
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !falhaCarga()) {
        <p>Nenhum registro cadastrado.</p>
      }
      @if (!carregando()) {
        <app-admin-pagination
          label="Páginas de cadastros"
          [page]="pagina()"
          [size]="tamanhoPagina()"
          [totalPages]="totalPaginas()"
          [totalElements]="linhas().length"
          [disabled]="salvando()"
          (pageChange)="urlLista.paginar($event)"
          (sizeChange)="urlLista.limitar($event)"
        />
      }
    </section>

    }
    @if (editor(); as edicao) {
      <section class="ed-card editor" aria-labelledby="referencia-edicao">
        <div class="cabecalho">
          <h2 id="referencia-edicao" #tituloEditor tabindex="-1">
            {{ edicao.id === null ? abaAtual().novo : "Editar registro" }}
          </h2>
          <a class="ed-btn ed-btn-outline ed-btn-sm" [routerLink]="['/admin', aba()]" queryParamsHandling="preserve">Voltar à lista</a>
        </div>
        @if (erroEditor()) {
          <p class="ed-alert ed-alert-danger" role="alert">
            {{ erroEditor() }}
          </p>
        }
        @switch (aba()) {
          @case ("marcas") {
            <form [formGroup]="marca" class="grade" (ngSubmit)="salvar()">
              <label class="ed-field"
                >Nome<input class="ed-input" formControlName="nome" required
              /></label>
              <label class="ed-field"
                >Razão social<input
                  class="ed-input"
                  formControlName="razaoSocial"
                  required
              /></label>
              <div class="ed-field">
                <label for="marca-pais">País de origem</label>
                <select
                  class="ed-select"
                  id="marca-pais"
                  formControlName="paisOrigemId"
                  required
                >
                  <option [ngValue]="0">Selecione</option>
                  @for (pais of paises(); track pais.id) {
                    <option [ngValue]="pais.id">{{ pais.nome }}</option>
                  }
                </select>
              </div>
              <label class="ed-field"
                >CNPJ<input
                  class="ed-input"
                  formControlName="cnpj" appMask="cnpj" inputmode="numeric" maxlength="18"
                  inputmode="numeric"
              /></label>
              <label class="ed-field"
                >CR do Exército<input
                  class="ed-input"
                  formControlName="numeroCrExercito"
              /></label>
              <label class="ed-field"
                >Ano de fundação<input
                  class="ed-input"
                  type="number"
                  formControlName="anoFundacao"
                  min="1"
              /></label>
              <label class="ed-field"
                >Garantia padrão (meses)<input
                  class="ed-input"
                  type="number"
                  formControlName="garantiaPadraoMeses"
                  min="0"
                  required
              /></label>
              <label class="ed-field"
                >Site oficial<input
                  class="ed-input"
                  type="url"
                  formControlName="siteOficial"
              /></label>
              <label class="ed-field"
                >E-mail de suporte<input
                  class="ed-input"
                  type="email"
                  formControlName="emailSuporte"
              /></label>
              <label class="ed-field"
                >Telefone de suporte<input
                  class="ed-input"
                  type="tel"
                  formControlName="telefoneSuporte" appMask="telefone-completo" inputmode="tel" maxlength="15"
              /></label>
              <label class="ed-field largo"
                >Descrição<textarea
                  class="ed-textarea"
                  formControlName="descricao"
                  rows="3"
                ></textarea>
              </label>
              <label class="ed-field largo"
                >Logotipo (WebP, PNG ou JPEG, até 8 MiB)
                <input
                  class="ed-input"
                  type="file"
                  accept="image/webp,image/png,image/jpeg"
                  (change)="selecionarLogo($event)"
                />
              </label>
              @if (logo(); as arquivo) {
                <small class="largo">{{ arquivo.name }}</small>
              } @else if (marca.controls.logomarcaUrl.value) {
                <img
                  class="logo largo"
                  [src]="marca.controls.logomarcaUrl.value"
                  alt="Logotipo atual"
                  width="140"
                  height="56"
                />
                <app-admin-image-actions class="largo" [url]="marca.controls.logomarcaUrl.value" />
              }
              <label
                ><input type="checkbox" formControlName="fabricanteNacional" />
                Fabricante nacional</label
              >
              <label
                ><input type="checkbox" formControlName="ativo" /> Ativa</label
              >
              <button
                class="ed-btn ed-btn-primary largo"
                type="submit"
                [disabled]="salvando()"
              >
                {{ salvando() ? "Salvando…" : "Salvar marca" }}
              </button>
            </form>
          }
          @case ("categorias") {
            <form [formGroup]="categoria" class="grade" (ngSubmit)="salvar()">
              <label class="ed-field"
                >Nome<input class="ed-input" formControlName="nome" required
              /></label>
              <div class="ed-field">
                <label for="categoria-porte">Porte</label>
                <select
                  class="ed-select"
                  id="categoria-porte"
                  formControlName="porteArmaId"
                  required
                >
                  <option [ngValue]="0">Selecione</option>
                  @for (porte of portes(); track porte.id) {
                    <option [ngValue]="porte.id">{{ porte.label }}</option>
                  }
                </select>
              </div>
              <label class="ed-field"
                >Ordem de exibição<input
                  class="ed-input"
                  type="number"
                  formControlName="ordemExibicao"
                  min="0"
                  required
              /></label>
              <label class="ed-field largo"
                >Descrição<textarea
                  class="ed-textarea"
                  formControlName="descricao"
                  rows="3"
                ></textarea>
              </label>
              <label class="largo"
                ><input type="checkbox" formControlName="ativo" /> Ativa</label
              >
              <button
                class="ed-btn ed-btn-primary largo"
                type="submit"
                [disabled]="salvando()"
              >
                {{ salvando() ? "Salvando…" : "Salvar categoria" }}
              </button>
            </form>
          }
          @case ("paises") {
            <form [formGroup]="pais" class="grade" (ngSubmit)="salvar()">
              <label class="ed-field"
                >Nome<input class="ed-input" formControlName="nome" required
              /></label>
              <label class="ed-field"
                >Sigla ISO<input
                  class="ed-input"
                  formControlName="siglaIso"
                  maxlength="2"
                  required
              /></label>
              <label class="ed-field"
                >Código Bacen<input
                  class="ed-input"
                  formControlName="codigoBacen"
                  inputmode="numeric"
              /></label>
              <button
                class="ed-btn ed-btn-primary largo"
                type="submit"
                [disabled]="salvando()"
              >
                {{ salvando() ? "Salvando…" : "Salvar país" }}
              </button>
            </form>
          }
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      background: var(--bg-stone);
    }
    h1 {
      font-size: clamp(2rem, 4vw, 3rem);
      margin-top: 0;
    }
    h2 {
      margin: 0;
    }
    .abas,
    .acoes,
    .cabecalho {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.6rem;
    }
    .abas,
    .novo {
      margin-bottom: 1rem;
    }
    .abas [aria-current="true"] {
      background: var(--brand-forest-soft);
      border-color: var(--brand-forest);
    }
    .editor {
      margin-top: 1rem;
    }
    .cabecalho {
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    .grade {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.85rem;
    }
    .largo {
      grid-column: 1 / -1;
    }
    .logo {
      max-width: 100%;
      object-fit: contain;
    }
    .nome-com-previa {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .thumb-logo {
      width: 44px;
      height: 32px;
      object-fit: contain;
      border-radius: 4px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-stone);
      padding: 2px;
    }
    @media (max-width: 580px) {
      .grade {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class AdminMarcasCategoriasPageComponent {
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
  readonly erroEditor = signal("");
  readonly linhas = computed(() => {
    switch (this.aba()) {
      case "marcas":
        return this.marcas().map((item) => ({
          id: item.id,
          nome: item.nome,
          info: item.paisOrigem.nome,
          ativo: item.ativo,
          versao: item.versao,
          imagemUrl: item.logomarcaUrl || null,
        }));
      case "categorias":
        return this.categorias().map((item) => ({
          id: item.id,
          nome: item.nome,
          info: item.porteArma.label,
          ativo: item.ativo,
          versao: item.versao,
          imagemUrl: null as string | null,
        }));
      case "paises":
        return this.paises().map((item) => ({
          id: item.id,
          nome: item.nome,
          info: item.siglaIso,
          ativo: null,
          versao: null,
          imagemUrl: null as string | null,
        }));
    }
  });
  readonly urlLista = usarUrlListaAdmin(10);
  readonly slugAdmin = slugAdmin;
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
    garantiaPadraoMeses: [0, [Validators.required, Validators.min(0)]],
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
    const id = this.codigo === "novo" ? null : idDeSlugAdmin(this.codigo);
    if (this.codigo !== "novo" && (id === null || !this.linhas().some((linha) => linha.id === id))) {
      this.erro.set("Registro não encontrado.");
      return;
    }
    this.erro.set("");
    this.editar(id);
  }

  private editar(id: number | null): void {
    if (this.salvando() || this.carregando() || this.falhaCarga()) return;
    this.erroEditor.set("");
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
    this.erroEditor.set("");
    if (
      logo &&
      (!["image/webp", "image/png", "image/jpeg"].includes(logo.type) ||
        logo.size > 8 * 1024 * 1024 ||
        logo.size === 0)
    ) {
      campo.value = "";
      this.logo.set(null);
      this.erroEditor.set(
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
    this.erroEditor.set("");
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
            this.erroEditor.set(
              "Revise o nome, a razão social e o país da marca.",
            );
            return;
          }
          if (dados.cnpj && !cnpjValido(dados.cnpj)) {
            this.erroEditor.set("Informe um CNPJ válido.");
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
            this.erroEditor.set(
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
            this.erroEditor.set("Informe o nome e a sigla ISO de duas letras.");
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
      await this.router.navigate(["/admin", this.aba()], { queryParamsHandling: "preserve" });
    } catch (erro) {
      this.erroEditor.set(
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
