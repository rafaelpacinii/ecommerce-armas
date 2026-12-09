import { idDeSlugAdmin, slugAdmin, usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminActiveToggleComponent } from "../../../shared/admin/admin-active-toggle.component";
import { AdminEditLinkComponent } from "../../../shared/admin/admin-edit-link.component";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminPaginationComponent } from "../../../shared/admin/admin-pagination.component";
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
import { extrairMensagemErro } from "../../../core/utils/formatters";
import {
  AcabamentoResponseDTO,
  CalibreResponseDTO,
  DominiosCatalogoResponse,
  MaterialResponseDTO,
  SistemaMiraResponseDTO,
} from "../../../models/api.models";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";

const ABAS = [
  { id: "calibres", titulo: "Calibres", novo: "Novo calibre" },
  { id: "materiais", titulo: "Materiais", novo: "Novo material" },
  { id: "acabamentos", titulo: "Acabamentos", novo: "Novo acabamento" },
  { id: "miras", titulo: "Sistemas de mira", novo: "Novo sistema de mira" },
] as const;
type Aba = (typeof ABAS)[number]["id"];

@Component({
  selector: "app-admin-calibres-engenharia-page",
  imports: [AdminActiveToggleComponent, AdminEditLinkComponent, RouterLink, AdminPaginationComponent, ReactiveFormsModule, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Catálogo Bélico 3NF · Engenharia"
      title="Calibres e engenharia"
      subtitle="Gerencie calibres, materiais, acabamentos e sistemas de mira."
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
    <nav class="abas" aria-label="Cadastros técnicos">
      @for (item of abas; track item.id) {
        <a class="ed-btn ed-btn-outline" [attr.aria-current]="aba() === item.id ? 'true' : null"
          [routerLink]="['/admin', item.id]">{{ item.titulo }}</a>
      }
    </nav>
    <section class="ed-card" [attr.aria-label]="abaAtual().titulo">
      @if (carregando()) {
        <p role="status">Carregando registros técnicos…</p>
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
      @if (abaAtual().novo; as rotulo) {
        <a class="ed-btn ed-btn-primary novo" [routerLink]="['/admin', aba(), 'novo']">{{ rotulo }}</a>
      }
      @if (linhas().length) {
        <div class="ed-table-wrap">
          <table class="ed-table" [attr.aria-label]="abaAtual().titulo">
            <thead>
              <tr>
                <th scope="col">Registro</th>
                <th scope="col">Referência técnica</th>
                <th scope="col">Ativo?</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (linha of linhasPaginadas(); track linha.id) {
                <tr>
                  <th scope="row">{{ linha.nome }}</th>
                  <td>{{ linha.info }}</td>
                  <td>
                    <app-admin-active-toggle [colecao]="aba() === 'miras' ? 'sistemas-mira' : aba()" [id]="linha.id" [nome]="linha.nome"
                      [ativo]="linha.ativo" [versao]="linha.versao" [desabilitado]="carregando()"
                      (atualizado)="carregar()" />
                  </td>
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
        <app-admin-pagination [page]="pagina()" [size]="tamanhoPagina()"
          [totalPages]="totalPaginas()" [totalElements]="linhas().length"
          (pageChange)="urlLista.paginar($event)" (sizeChange)="urlLista.limitar($event)" />
      }
    </section>
    }
    @if (editor(); as registro) {
      <section class="ed-card editor" aria-labelledby="engenharia-edicao">
        <div class="cabecalho">
          <h2 id="engenharia-edicao" #tituloEditor tabindex="-1">
            {{
              registro.id === null ? abaAtual().novo : "Editar registro técnico"
            }}
          </h2>
          <a class="ed-btn ed-btn-outline ed-btn-sm" [routerLink]="['/admin', aba()]" queryParamsHandling="preserve">Voltar à lista</a>
        </div>
        @if (erroEditor()) {
          <p class="ed-alert ed-alert-danger" role="alert">
            {{ erroEditor() }}
          </p>
        }
        @switch (aba()) {
          @case ("calibres") {
            <form class="grade" [formGroup]="calibre" (ngSubmit)="salvar()">
              <label class="ed-field">Código nominal <input class="ed-input" formControlName="codigoNominal" required /></label>
              <label class="ed-field">Nome comercial <input class="ed-input" formControlName="nomeComercial" required /></label>
              <label class="ed-field">Equivalência métrica <input class="ed-input" formControlName="equivalenciaMetrica" /></label>
              <label class="ed-field">Diâmetro nominal (mm) <input class="ed-input" type="number" step="any" formControlName="diametroNominalMm" required /></label>
              <label class="ed-field">Comprimento do estojo (mm) <input class="ed-input" type="number" step="any" formControlName="comprimentoEstojoMm" /></label>
              <label class="ed-field">Energia de referência (J) <input class="ed-input" type="number" min="1" formControlName="energiaReferenciaJoules" required /></label>
              <label class="ed-field">Velocidade de referência (m/s) <input class="ed-input" type="number" formControlName="velocidadeReferenciaMs" /></label>
              <label class="ed-field">Ignição
                <select class="ed-select" formControlName="tipoIgnicaoId">
                  <option [ngValue]="0">Selecione</option>
                  @for (opcao of dominios()['tiposIgnicao'] ?? []; track opcao.id) {
                    <option [ngValue]="opcao.id">{{ opcao.label }}</option>
                  }
                </select>
              </label>
              <label class="ed-field">Alma compatível
                <select class="ed-select" formControlName="tipoAlmaCompativelId">
                  <option [ngValue]="0">Selecione</option>
                  @for (opcao of dominios()['tiposAlma'] ?? []; track opcao.id) {
                    <option [ngValue]="opcao.id">{{ opcao.label }}</option>
                  }
                </select>
              </label>
              <label class="ed-field">Classificação
                <select class="ed-select" formControlName="classificacaoPadraoId">
                  <option [ngValue]="0">Selecione</option>
                  @for (opcao of dominios()['classificacoesLegais'] ?? []; track opcao.id) {
                    <option [ngValue]="opcao.id">{{ opcao.label }}</option>
                  }
                </select>
              </label>
              <label class="ed-field largo">Descrição <textarea class="ed-textarea" formControlName="descricao"></textarea></label>
              <label class="largo"><input type="checkbox" formControlName="ativo" /> Ativo</label>
              <button class="ed-btn ed-btn-primary largo" type="submit" [disabled]="salvando()">Salvar calibre</button>
            </form>
          }
          @case ("materiais") {
            <form class="grade" [formGroup]="material" (ngSubmit)="salvar()">
              <label class="ed-field"
                >Nome<input class="ed-input" formControlName="nome" required
              /></label>
              <div class="ed-field">
                <label for="engenharia-material-categoria">Categoria</label>
                <select
                  id="engenharia-material-categoria"
                  class="ed-select"
                  formControlName="categoriaMaterialId"
                  required
                >
                  <option [ngValue]="0">Selecione</option>
                  @for (opcao of categoriasMaterial(); track opcao.id) {
                    <option [ngValue]="opcao.id">{{ opcao.label }}</option>
                  }
                </select>
              </div>
              <label class="ed-field largo"
                >Descrição<textarea
                  class="ed-textarea"
                  formControlName="descricao"
                  rows="3"
                ></textarea>
              </label>
              <label
                ><input
                  type="checkbox"
                  formControlName="resistenciaCorrosaoAlta"
                />
                Alta resistência à corrosão</label
              >
              <label
                ><input type="checkbox" formControlName="ativo" /> Ativo</label
              >
              <button
                class="ed-btn ed-btn-primary largo"
                type="submit"
                [disabled]="salvando()"
              >
                {{ salvando() ? "Salvando…" : "Salvar material" }}
              </button>
            </form>
          }
          @case ("acabamentos") {
            <form class="grade" [formGroup]="acabamento" (ngSubmit)="salvar()">
              <label class="ed-field"
                >Nome<input class="ed-input" formControlName="nome" required
              /></label>
              <label class="ed-field"
                >Cor predominante<input
                  class="ed-input"
                  formControlName="corPredominante"
                  required
              /></label>
              <label class="ed-field largo"
                >Tratamento<input
                  class="ed-input"
                  formControlName="tipoTratamento"
                  required
              /></label>
              <label
                ><input type="checkbox" formControlName="resistenteAbrasao" />
                Resistente à abrasão</label
              >
              <label
                ><input type="checkbox" formControlName="ativo" /> Ativo</label
              >
              <button
                class="ed-btn ed-btn-primary largo"
                type="submit"
                [disabled]="salvando()"
              >
                {{ salvando() ? "Salvando…" : "Salvar acabamento" }}
              </button>
            </form>
          }
          @case ("miras") {
            <form class="grade" [formGroup]="mira" (ngSubmit)="salvar()">
              <label class="ed-field"
                >Modelo<input
                  class="ed-input"
                  formControlName="modelo"
                  required
              /></label>
              <label class="ed-field"
                >Fabricante<input
                  class="ed-input"
                  formControlName="fabricante"
                  required
              /></label>
              <div class="ed-field">
                <label for="engenharia-mira-tipo">Tipo de mira</label>
                <select
                  id="engenharia-mira-tipo"
                  class="ed-select"
                  formControlName="tipoMiraId"
                  required
                >
                  <option [ngValue]="0">Selecione</option>
                  @for (opcao of tiposMira(); track opcao.id) {
                    <option [ngValue]="opcao.id">{{ opcao.label }}</option>
                  }
                </select>
              </div>
              <label class="ed-field"
                >Padrão de montagem óptica (opcional)<input
                  class="ed-input"
                  formControlName="padraoFootprintOptico"
              /></label>
              <label
                ><input type="checkbox" formControlName="compativelRedDot" />
                Compatível com Red Dot</label
              >
              <label
                ><input type="checkbox" formControlName="ativo" /> Ativo</label
              >
              <button
                class="ed-btn ed-btn-primary largo"
                type="submit"
                [disabled]="salvando()"
              >
                {{ salvando() ? "Salvando…" : "Salvar sistema de mira" }}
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
    @media (max-width: 560px) {
      .grade {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class AdminCalibresEngenhariaPageComponent {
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
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly calibres = signal<CalibreResponseDTO[]>([]);
  private readonly materiais = signal<MaterialResponseDTO[]>([]);
  private readonly acabamentos = signal<AcabamentoResponseDTO[]>([]);
  private readonly miras = signal<SistemaMiraResponseDTO[]>([]);
  protected readonly dominios = signal<DominiosCatalogoResponse>({});
  readonly categoriasMaterial = computed(
    () => this.dominios()["categoriasMaterial"] ?? [],
  );
  readonly tiposMira = computed(() => this.dominios()["tiposMira"] ?? []);
  readonly abas = ABAS;
  readonly aba = signal<Aba>(this.route.snapshot.data["aba"] ?? "calibres");
  readonly abaAtual = computed(() =>
    ABAS.find((item) => item.id === this.aba())!,
  );
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly falhaCarga = signal(false);
  readonly erro = signal("");
  readonly erroEditor = signal("");
  readonly editor = signal<{ id: number | null; versao?: number } | null>(null);
  readonly linhas = computed(() => {
    switch (this.aba()) {
      case "calibres":
        return this.calibres().map((item) => ({
          id: item.id,
          nome: item.codigoNominal,
          info: `${item.nomeComercial} · ${item.energiaReferenciaJoules} J · ${item.classificacaoPadrao.label}`,
          ativo: item.ativo,
          versao: item.versao,
        }));
      case "materiais":
        return this.materiais().map((item) => ({
          id: item.id,
          nome: item.nome,
          info: item.categoriaMaterial.label,
          ativo: item.ativo,
          versao: item.versao,
        }));
      case "acabamentos":
        return this.acabamentos().map((item) => ({
          id: item.id,
          nome: item.nome,
          info: `${item.corPredominante} · ${item.tipoTratamento}`,
          ativo: item.ativo,
          versao: item.versao,
        }));
      case "miras":
        return this.miras().map((item) => ({
          id: item.id,
          nome: item.modelo,
          info: `${item.fabricante} · ${item.tipoMira.label}`,
          ativo: item.ativo,
          versao: item.versao,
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
  readonly calibre = this.fb.group({
    codigoNominal: ["", Validators.required],
    nomeComercial: ["", Validators.required],
    equivalenciaMetrica: "",
    diametroNominalMm: [0, [Validators.required, Validators.min(0.001)]],
    comprimentoEstojoMm: [null as number | null],
    energiaReferenciaJoules: [0, [Validators.required, Validators.min(1)]],
    velocidadeReferenciaMs: [null as number | null],
    tipoIgnicaoId: [0, Validators.min(1)],
    tipoAlmaCompativelId: [0, Validators.min(1)],
    classificacaoPadraoId: [0, Validators.min(1)],
    descricao: "",
    ativo: true,
  });
  readonly material = this.fb.group({
    nome: ["", Validators.required],
    categoriaMaterialId: [0, Validators.min(1)],
    descricao: "",
    resistenciaCorrosaoAlta: false,
    ativo: true,
  });
  readonly acabamento = this.fb.group({
    nome: ["", Validators.required],
    corPredominante: ["", Validators.required],
    tipoTratamento: ["", Validators.required],
    resistenteAbrasao: false,
    ativo: true,
  });
  readonly mira = this.fb.group({
    modelo: ["", Validators.required],
    fabricante: ["", Validators.required],
    tipoMiraId: [0, Validators.min(1)],
    padraoFootprintOptico: "",
    compativelRedDot: false,
    ativo: true,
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
    if (this.salvando() || this.carregando()) return;
    this.erroEditor.set("");
    const calibre = this.calibres().find((item) => item.id === id);
    this.calibre.reset(this.aba() === "calibres" && calibre ? {
      codigoNominal: calibre.codigoNominal, nomeComercial: calibre.nomeComercial,
      equivalenciaMetrica: calibre.equivalenciaMetrica ?? "", diametroNominalMm: calibre.diametroNominalMm,
      comprimentoEstojoMm: calibre.comprimentoEstojoMm, energiaReferenciaJoules: calibre.energiaReferenciaJoules,
      velocidadeReferenciaMs: calibre.velocidadeReferenciaMs, tipoIgnicaoId: calibre.tipoIgnicao.id,
      tipoAlmaCompativelId: calibre.tipoAlmaCompativel.id, classificacaoPadraoId: calibre.classificacaoPadrao.id,
      descricao: calibre.descricao ?? "", ativo: calibre.ativo,
    } : {});
    const material = this.materiais().find((item) => item.id === id);
    const acabamento = this.acabamentos().find((item) => item.id === id);
    const mira = this.miras().find((item) => item.id === id);
    this.material.reset(
      this.aba() === "materiais" && material
        ? {
            nome: material.nome,
            categoriaMaterialId: material.categoriaMaterial.id,
            descricao: material.descricao ?? "",
            resistenciaCorrosaoAlta: material.resistenciaCorrosaoAlta,
            ativo: material.ativo,
          }
        : {},
    );
    this.acabamento.reset(
      this.aba() === "acabamentos" && acabamento
        ? {
            nome: acabamento.nome,
            corPredominante: acabamento.corPredominante,
            tipoTratamento: acabamento.tipoTratamento,
            resistenteAbrasao: acabamento.resistenteAbrasao,
            ativo: acabamento.ativo,
          }
        : {},
    );
    this.mira.reset(
      this.aba() === "miras" && mira
        ? {
            modelo: mira.modelo,
            fabricante: mira.fabricante,
            tipoMiraId: mira.tipoMira.id,
            padraoFootprintOptico: mira.padraoFootprintOptico ?? "",
            compativelRedDot: mira.compativelRedDot,
            ativo: mira.ativo,
          }
        : {},
    );
    const versao = { calibres: calibre?.versao, materiais: material?.versao,
      acabamentos: acabamento?.versao, miras: mira?.versao }[this.aba()];
    this.editor.set({ id, versao });
    afterNextRender(() => this.tituloEditor()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  async carregar(): Promise<void> {
    if (this.carregando() || this.salvando()) return;
    this.carregando.set(true);
    this.falhaCarga.set(false);
    this.erro.set("");
    try {
      const [calibres, materiais, acabamentos, miras, dominios] =
        await Promise.all([
          this.api.listarCalibres(),
          this.api.listarMateriais(),
          this.api.listarAcabamentos(),
          this.api.listarMiras(),
          this.catalogo.obterDominios(),
        ]);
      this.calibres.set(calibres);
      this.materiais.set(materiais);
      this.acabamentos.set(acabamentos);
      this.miras.set(miras);
      this.dominios.set(dominios);
      this.carregado = true;
    } catch (erro) {
      this.falhaCarga.set(true);
      this.erro.set(
        extrairMensagemErro(
          erro,
          "Não foi possível carregar os cadastros técnicos.",
        ),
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
        case "calibres": {
          const dados = this.calibre.getRawValue();
          if (this.calibre.invalid || !dados.codigoNominal.trim() || !dados.nomeComercial.trim()) {
            this.erroEditor.set("Revise os campos obrigatórios do calibre.");
            return;
          }
          await this.api.salvarCalibre(editor.id, {
            ...dados, codigoNominal: dados.codigoNominal.trim(), nomeComercial: dados.nomeComercial.trim(),
            equivalenciaMetrica: dados.equivalenciaMetrica.trim() || null, descricao: dados.descricao.trim() || null,
            versao: editor.versao,
          });
          break;
        }
        case "materiais": {
          const dados = this.material.getRawValue();
          if (
            this.material.invalid ||
            !dados.nome.trim() ||
            !this.categoriasMaterial().some(
              ({ id }) => id === dados.categoriaMaterialId,
            )
          ) {
            this.erroEditor.set("Informe o nome e a categoria do material.");
            return;
          }
          const registro = await this.api.salvarMaterial(editor.id, {
            ...dados,
            nome: dados.nome.trim(),
            descricao: dados.descricao.trim() || null,
            versao: editor.versao,
          });
          this.materiais.update((itens) => this.inserir(itens, registro));
          break;
        }
        case "acabamentos": {
          const dados = this.acabamento.getRawValue();
          const nome = dados.nome.trim();
          const corPredominante = dados.corPredominante.trim();
          const tipoTratamento = dados.tipoTratamento.trim();
          if (
            this.acabamento.invalid ||
            !nome ||
            !corPredominante ||
            !tipoTratamento
          ) {
            this.erroEditor.set(
              "Informe o nome, a cor predominante e o tratamento.",
            );
            return;
          }
          const registro = await this.api.salvarAcabamento(editor.id, {
            ...dados,
            nome,
            corPredominante,
            tipoTratamento,
            versao: editor.versao,
          });
          this.acabamentos.update((itens) => this.inserir(itens, registro));
          break;
        }
        case "miras": {
          const dados = this.mira.getRawValue();
          if (
            this.mira.invalid ||
            !dados.modelo.trim() ||
            !dados.fabricante.trim() ||
            !this.tiposMira().some(({ id }) => id === dados.tipoMiraId)
          ) {
            this.erroEditor.set(
              "Informe o modelo, o fabricante e o tipo de mira.",
            );
            return;
          }
          const registro = await this.api.salvarMira(editor.id, {
            ...dados,
            modelo: dados.modelo.trim(),
            fabricante: dados.fabricante.trim(),
            padraoFootprintOptico: dados.padraoFootprintOptico.trim() || null,
            versao: editor.versao,
          });
          this.miras.update((itens) => this.inserir(itens, registro));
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

  private inserir<T extends { id: number }>(itens: T[], registro: T): T[] {
    const indice = itens.findIndex(({ id }) => id === registro.id);
    return indice === -1
      ? [...itens, registro]
      : itens.map((item) => (item.id === registro.id ? registro : item));
  }
}
