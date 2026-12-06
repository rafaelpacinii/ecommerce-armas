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

const ABAS = [
  { id: "calibres", titulo: "Calibres", novo: null },
  { id: "materiais", titulo: "Materiais", novo: "Novo material" },
  { id: "acabamentos", titulo: "Acabamentos", novo: "Novo acabamento" },
  { id: "miras", titulo: "Sistemas de mira", novo: "Novo sistema de mira" },
] as const;
type Aba = (typeof ABAS)[number]["id"];

@Component({
  selector: "app-admin-calibres-engenharia-page",
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Calibres e engenharia</h1>
    <nav class="abas" aria-label="Cadastros técnicos">
      @for (item of abas; track item.id) {
        <button
          class="ed-btn ed-btn-outline"
          type="button"
          [attr.aria-current]="aba() === item.id ? 'true' : null"
          [disabled]="salvando()"
          (click)="abrir(item.id)"
        >
          {{ item.titulo }}
        </button>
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
      @if (mensagem()) {
        <p class="ed-alert ed-alert-success" role="status">{{ mensagem() }}</p>
      }
      @if (abaAtual().novo; as rotulo) {
        <button
          class="ed-btn ed-btn-primary novo"
          type="button"
          [disabled]="carregando() || salvando() || falhaCarga()"
          (click)="editar(null)"
        >
          {{ rotulo }}
        </button>
      }
      @if (linhas().length) {
        <div class="ed-table-wrap">
          <table class="ed-table" [attr.aria-label]="abaAtual().titulo">
            <thead>
              <tr>
                <th scope="col">Registro</th>
                <th scope="col">Referência técnica</th>
                <th scope="col">Situação</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (linha of linhas(); track linha.id) {
                <tr>
                  <th scope="row">{{ linha.nome }}</th>
                  <td>{{ linha.info }}</td>
                  <td>
                    <span
                      class="ed-badge"
                      [class.ed-badge-success]="linha.ativo"
                      [class.ed-badge-warning]="!linha.ativo"
                      >{{ linha.ativo ? "Ativo" : "Inativo" }}</span
                    >
                  </td>
                  <td>
                    <div class="acoes">
                      @if (aba() !== "calibres") {
                        <button
                          class="ed-btn ed-btn-outline ed-btn-sm"
                          type="button"
                          [disabled]="
                            salvando() || carregando() || falhaCarga()
                          "
                          (click)="editar(linha.id)"
                        >
                          Editar
                        </button>
                      }
                      @if (linha.ativo) {
                        @if (confirmacao() === linha.id) {
                          <button
                            class="ed-btn ed-btn-danger ed-btn-sm"
                            type="button"
                            [disabled]="salvando()"
                            (click)="inativar(linha.id)"
                          >
                            Confirmar inativação
                          </button>
                          <button
                            class="ed-btn ed-btn-outline ed-btn-sm"
                            type="button"
                            [disabled]="salvando()"
                            (click)="confirmacao.set(null)"
                          >
                            Cancelar
                          </button>
                        } @else {
                          <button
                            class="ed-btn ed-btn-outline ed-btn-sm"
                            type="button"
                            [disabled]="salvando()"
                            (click)="confirmacao.set(linha.id)"
                          >
                            Inativar
                          </button>
                        }
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !falhaCarga()) {
        <p>Nenhum registro cadastrado.</p>
      }
    </section>
    @if (editor(); as registro) {
      <section class="ed-card editor" aria-labelledby="engenharia-edicao">
        <div class="cabecalho">
          <h2 id="engenharia-edicao" #tituloEditor tabindex="-1">
            {{
              registro.id === null ? abaAtual().novo : "Editar registro técnico"
            }}
          </h2>
          <button
            class="ed-btn ed-btn-outline ed-btn-sm"
            type="button"
            [disabled]="salvando()"
            (click)="editor.set(null)"
          >
            Fechar formulário
          </button>
        </div>
        @if (erroEditor()) {
          <p class="ed-alert ed-alert-danger" role="alert">
            {{ erroEditor() }}
          </p>
        }
        @switch (aba()) {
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
  private readonly dominios = signal<DominiosCatalogoResponse>({});
  readonly categoriasMaterial = computed(
    () => this.dominios()["categoriasMaterial"] ?? [],
  );
  readonly tiposMira = computed(() => this.dominios()["tiposMira"] ?? []);
  readonly abas = ABAS;
  readonly aba = signal<Aba>("calibres");
  readonly abaAtual = computed(() =>
    ABAS.find((item) => item.id === this.aba())!,
  );
  readonly confirmacao = signal<number | null>(null);
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly falhaCarga = signal(false);
  readonly erro = signal("");
  readonly erroEditor = signal("");
  readonly mensagem = signal("");
  readonly editor = signal<{ id: number | null; versao?: number } | null>(null);
  readonly linhas = computed(() => {
    switch (this.aba()) {
      case "calibres":
        return this.calibres().map((item) => ({
          id: item.id,
          nome: item.codigoNominal,
          info: `${item.nomeComercial} · ${item.energiaReferenciaJoules} J · ${item.classificacaoPadrao.label}`,
          ativo: item.ativo,
        }));
      case "materiais":
        return this.materiais().map((item) => ({
          id: item.id,
          nome: item.nome,
          info: item.categoriaMaterial.label,
          ativo: item.ativo,
        }));
      case "acabamentos":
        return this.acabamentos().map((item) => ({
          id: item.id,
          nome: item.nome,
          info: `${item.corPredominante} · ${item.tipoTratamento}`,
          ativo: item.ativo,
        }));
      case "miras":
        return this.miras().map((item) => ({
          id: item.id,
          nome: item.modelo,
          info: `${item.fabricante} · ${item.tipoMira.label}`,
          ativo: item.ativo,
        }));
    }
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
    void this.carregar();
  }

  abrir(aba: Aba): void {
    if (this.salvando() || aba === this.aba()) return;
    this.aba.set(aba);
    this.editor.set(null);
    this.confirmacao.set(null);
    this.mensagem.set("");
  }

  editar(id: number | null): void {
    if (this.aba() === "calibres" || this.salvando() || this.carregando())
      return;
    this.erroEditor.set("");
    this.confirmacao.set(null);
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
    const versao =
      this.aba() === "materiais"
        ? material?.versao
        : this.aba() === "acabamentos"
          ? acabamento?.versao
          : mira?.versao;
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
  }

  async salvar(): Promise<void> {
    const editor = this.editor();
    if (!editor || this.salvando() || this.aba() === "calibres") return;
    this.salvando.set(true);
    this.erroEditor.set("");
    this.mensagem.set("");
    try {
      switch (this.aba()) {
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
      this.editor.set(null);
      this.mensagem.set("Registro salvo.");
    } catch (erro) {
      this.erroEditor.set(
        extrairMensagemErro(erro, "Não foi possível salvar o registro."),
      );
    } finally {
      this.salvando.set(false);
    }
  }

  async inativar(id: number): Promise<void> {
    if (this.salvando() || this.carregando() || this.confirmacao() !== id)
      return;
    this.salvando.set(true);
    this.erro.set("");
    this.mensagem.set("");
    let inativado = false;
    try {
      switch (this.aba()) {
        case "calibres":
          await this.api.inativarCalibre(id);
          this.calibres.update((itens) => this.inativos(itens, id));
          break;
        case "materiais":
          await this.api.inativarMaterial(id);
          this.materiais.update((itens) => this.inativos(itens, id));
          break;
        case "acabamentos":
          await this.api.inativarAcabamento(id);
          this.acabamentos.update((itens) => this.inativos(itens, id));
          break;
        case "miras":
          await this.api.inativarMira(id);
          this.miras.update((itens) => this.inativos(itens, id));
          break;
      }
      if (this.editor()?.id === id) this.editor.set(null);
      this.confirmacao.set(null);
      this.mensagem.set("Registro inativado.");
      inativado = true;
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível inativar o registro."),
      );
    } finally {
      this.salvando.set(false);
    }
    if (inativado) await this.carregar();
  }

  private inserir<T extends { id: number }>(itens: T[], registro: T): T[] {
    const indice = itens.findIndex(({ id }) => id === registro.id);
    return indice === -1
      ? [...itens, registro]
      : itens.map((item) => (item.id === registro.id ? registro : item));
  }

  private inativos<T extends { id: number; ativo: boolean }>(
    itens: T[],
    id: number,
  ): T[] {
    return itens.map((item) =>
      item.id === id ? { ...item, ativo: false } : item,
    );
  }
}
