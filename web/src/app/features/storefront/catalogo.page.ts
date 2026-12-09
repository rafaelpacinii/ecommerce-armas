import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule } from "@angular/forms";
import { ActivatedRoute, ParamMap, Router, RouterLink } from "@angular/router";
import { merge } from "rxjs";
import {
  CatalogoApiService,
  FiltroCatalogoParams,
} from "../../core/api/catalogo-api.service";
import { ClienteApiService } from "../../core/api/cliente-api.service";
import { AuthService } from "../../core/auth/auth.service";
import { extrairMensagemErro, slugify } from "../../core/utils/formatters";
import {
  ArmaResponseDTO,
  CatalogoFacetasResponseDTO,
  PageResponse,
} from "../../models/api.models";
import { AdminPaginationComponent } from "../../shared/admin/admin-pagination.component";

const FILTROS = [
  "marcaId",
  "categoriaId",
  "calibreId",
  "especieId",
  "classificacaoLegalId",
  "funcionamentoId",
] as const;

type FiltroCampo = (typeof FILTROS)[number];

const SLUG_PARAM: Record<FiltroCampo, string> = {
  marcaId: "marca",
  categoriaId: "categoria",
  calibreId: "calibre",
  especieId: "especie",
  classificacaoLegalId: "classificacao",
  funcionamentoId: "funcionamento",
};

@Component({
  selector: "app-catalogo-page",
  imports: [ReactiveFormsModule, RouterLink, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container pagina">
      <nav aria-label="Você está em"><a routerLink="/">Início</a> / Acervo</nav>
      <h1>Acervo de armas de fogo</h1>
      <p>Consulte a classificação legal e as especificações dos modelos.</p>
      <div class="catalogo">
        <aside class="ed-card-stone">
          <h2>Filtros</h2>
          <form [formGroup]="form" (ngSubmit)="aplicar()">
            <label class="ed-field"
              >Buscar no acervo
              <input
                class="ed-input"
                type="search"
                formControlName="busca"
                maxlength="120"
              />
            </label>
            @for (filtro of filtros(); track filtro.campo) {
              <div class="ed-field">
                <label [attr.for]="'acervo-' + filtro.campo">{{
                  filtro.rotulo
                }}</label>
                <select
                  class="ed-select"
                  [id]="'acervo-' + filtro.campo"
                  [formControlName]="filtro.campo"
                >
                  <option [ngValue]="null">Todos</option>
                  @for (opcao of filtro.opcoes; track opcao.id) {
                    <option [ngValue]="opcao.id">{{ opcao.label }}</option>
                  }
                </select>
              </div>
            }
            <label class="ed-field"
              >Preço mínimo (R$)
              <input
                class="ed-input"
                type="number"
                min="0"
                step="0.01"
                formControlName="precoMin"
              />
            </label>
            <label class="ed-field"
              >Preço máximo (R$)
              <input
                class="ed-input"
                type="number"
                min="0"
                step="0.01"
                formControlName="precoMax"
              />
            </label>
            <label>
              <input type="checkbox" formControlName="emEstoque" />
              Apenas em estoque
            </label>
            @if (erroFaixa()) {
              <p class="ed-alert ed-alert-danger" role="alert">{{ erroFaixa() }}</p>
            }
            <button class="ed-btn ed-btn-primary" type="submit">Buscar</button>
            <button
              class="ed-btn ed-btn-outline"
              type="button"
              (click)="limpar()"
            >
              Limpar filtros
            </button>
          </form>
          @if (erroFiltros()) {
            <p role="alert">{{ erroFiltros() }}</p>
            <button
              class="ed-btn ed-btn-outline ed-btn-sm"
              type="button"
              (click)="carregarFacetas()"
            >
              Recarregar filtros
            </button>
          }
        </aside>
        <section aria-label="Resultados" [attr.aria-busy]="carregando()">
          <div class="resultados">
            <p role="status">
              {{
                carregando()
                  ? "Buscando modelos…"
                  : (resultado()?.totalElements ?? 0) + " modelos"
              }}
            </p>
            <div [formGroup]="form" class="ed-field">
              <label for="acervo-ordenar">Ordenar</label>
              <select
                class="ed-select"
                id="acervo-ordenar"
                formControlName="ordenar"
              >
                <option value="recentes">Mais recentes</option>
                <option value="menor-preco">Menor preço</option>
                <option value="maior-preco">Maior preço</option>
                <option value="nome">Nome (A–Z)</option>
              </select>
            </div>
          </div>
          @if (erro()) {
            <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
            <button
              type="button"
              class="ed-btn ed-btn-outline"
              (click)="recarregar()"
            >
              Tentar novamente
            </button>
          }
          @if (erroFavoritos()) {
            <p class="ed-alert ed-alert-danger" role="alert">
              {{ erroFavoritos() }}
            </p>
          }
          <div class="produtos">
            @for (arma of resultado()?.content ?? []; track arma.id) {
              <article>
                <a
                  class="foto"
                  [routerLink]="['/armas', arma.id]"
                  [attr.aria-label]="'Ver detalhes de ' + arma.nome"
                >
                  @if (imagem(arma); as capa) {
                    <img
                      [src]="capa.url"
                      [alt]="capa.textoAlternativo || arma.nome"
                      width="1000"
                      height="750"
                      loading="lazy"
                    />
                  }
                </a>
                <p class="meta">
                  {{ arma.marca.nome }} · {{ arma.calibre.codigoNominal }}
                </p>
                <h2>
                  <a [routerLink]="['/armas', arma.id]">{{ arma.nome }}</a>
                </h2>
                <span
                  class="ed-badge"
                  [class.ed-badge-terracotta]="arma.classificacaoLegal.id === 2"
                  [class.ed-badge-forest]="arma.classificacaoLegal.id !== 2"
                  >{{ arma.classificacaoLegal.label }}</span
                >
                <div class="acoes">
                  <a
                    class="ed-btn ed-btn-outline ed-btn-sm"
                    [routerLink]="['/armas', arma.id]"
                    >Ver detalhes</a
                  >
                  @if (auth.isAuthenticated() && !auth.isAdmin()) {
                    <button
                      type="button"
                      class="ed-btn ed-btn-outline ed-btn-sm"
                      [disabled]="
                        !favoritosProntos() || pendente().has(arma.id)
                      "
                      [attr.aria-label]="'Favorito: ' + arma.nome"
                      [attr.aria-pressed]="favoritos().has(arma.id)"
                      (click)="alternarFavorito(arma.id)"
                    >
                      {{ favoritos().has(arma.id) ? "Salvo" : "Salvar" }}
                    </button>
                  }
                </div>
              </article>
            } @empty {
              @if (!carregando() && !erro()) {
                <p>Nenhum modelo corresponde aos filtros selecionados.</p>
              }
            }
          </div>
          @if (resultado(); as pagina) {
            <app-admin-pagination
              label="Páginas do acervo"
              [opcoes]="[6, 12, 24, 48]"
              [page]="pagina.page"
              [size]="tamanhoPagina()"
              [totalPages]="pagina.totalPages"
              [totalElements]="pagina.totalElements"
              [disabled]="carregando()"
              (pageChange)="aplicar($event)"
              (sizeChange)="mudarTamanho($event)"
            />
          }
        </section>
      </div>
    </div>
  `,
  styles: `
    .pagina {
      padding-block: 2.5rem 5rem;
    }
    h1 {
      font-size: clamp(2.2rem, 5vw, 4rem);
      margin-bottom: 0.25em;
    }
    .catalogo {
      display: grid;
      grid-template-columns: minmax(180px, 235px) minmax(0, 1fr);
      gap: 2rem;
      margin-top: 2rem;
    }
    aside {
      align-self: start;
    }
    aside h2 {
      margin-top: 0;
    }
    form,
    .produtos {
      display: grid;
      gap: 1rem;
    }
    .produtos {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 2rem 1.2rem;
      margin-top: 1rem;
    }
    .foto {
      display: block;
      aspect-ratio: 4/3;
      background: var(--bg-stone);
      overflow: hidden;
    }
    .foto img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    article h2 {
      font-size: 1.25rem;
      margin: 0.3rem 0 0.6rem;
    }
    .meta {
      color: var(--ink-secondary);
      margin: 0.65rem 0 0;
      font-size: 0.82rem;
    }
    .resultados,
    .acoes,
    .paginacao {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem;
    }
    .resultados {
      justify-content: space-between;
    }
    .acoes,
    .paginacao {
      margin-top: 1rem;
    }
    @media (max-width: 1024px) {
      .produtos {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 680px) {
      .catalogo {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    @media (max-width: 430px) {
      .produtos {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class CatalogoPageComponent {
  readonly auth = inject(AuthService);
  private readonly api = inject(CatalogoApiService);
  private readonly cliente = inject(ClienteApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private requisicao = 0;
  private facetasCarregamento: Promise<void> | null = null;

  readonly form = inject(FormBuilder).group({
    busca: "",
    marcaId: null as number | null,
    categoriaId: null as number | null,
    calibreId: null as number | null,
    especieId: null as number | null,
    classificacaoLegalId: null as number | null,
    funcionamentoId: null as number | null,
    precoMin: null as number | null,
    precoMax: null as number | null,
    emEstoque: false,
    ordenar: "recentes",
  });
  readonly carregando = signal(true);
  readonly erro = signal("");
  readonly erroFaixa = signal("");
  readonly erroFiltros = signal("");
  readonly erroFavoritos = signal("");
  readonly favoritos = signal(new Set<number>());
  readonly pendente = signal(new Set<number>());
  readonly favoritosProntos = signal(false);
  readonly resultado = signal<PageResponse<ArmaResponseDTO> | null>(null);
  readonly tamanhoPagina = signal(12);
  private readonly facetas = signal<CatalogoFacetasResponseDTO | null>(null);
  readonly filtros = computed(() => {
    const dados = this.facetas();
    if (!dados) return [];
    return [
      {
        campo: FILTROS[0],
        rotulo: "Fabricante",
        opcoes: dados.marcas.map(({ id, nome }) => ({ id, label: nome })),
      },
      {
        campo: FILTROS[1],
        rotulo: "Categoria",
        opcoes: dados.categorias.map(({ id, nome, slug }) => ({ id, label: nome, slug })),
      },
      {
        campo: FILTROS[2],
        rotulo: "Calibre",
        opcoes: dados.calibres.map(({ id, codigoNominal }) => ({
          id,
          label: codigoNominal,
        })),
      },
      { campo: FILTROS[3], rotulo: "Espécie", opcoes: dados.especies },
      {
        campo: FILTROS[4],
        rotulo: "Classificação legal",
        opcoes: dados.classificacoesLegais,
      },
      {
        campo: FILTROS[5],
        rotulo: "Funcionamento",
        opcoes: dados.regimesFuncionamento,
      },
    ];
  });

  constructor() {
    merge(
      ...FILTROS.map((campo) => this.form.controls[campo].valueChanges),
      this.form.controls.emEstoque.valueChanges,
      this.form.controls.ordenar.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.aplicar());
    void this.carregarFacetas();
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => void this.pesquisar(params));
    effect(() => {
      const usuario = this.auth.usuario();
      this.favoritos.set(new Set());
      this.favoritosProntos.set(false);
      this.erroFavoritos.set("");
      if (!usuario || this.auth.isAdmin()) return;
      const contaId = usuario.usuarioId;
      void this.cliente
        .listarDesejos()
        .then((lista) => {
          if (this.auth.usuario()?.usuarioId !== contaId) return;
          this.favoritos.set(new Set(lista.map(({ id }) => id)));
          this.favoritosProntos.set(true);
        })
        .catch((erro: unknown) => {
          if (this.auth.usuario()?.usuarioId !== contaId) return;
          this.erroFavoritos.set(
            extrairMensagemErro(
              erro,
              "Não foi possível carregar seus favoritos.",
            ),
          );
        });
    });
  }

  imagem(arma: ArmaResponseDTO) {
    return arma.imagens.find(({ capa }) => capa) ?? arma.imagens[0];
  }

  async carregarFacetas(): Promise<void> {
    this.erroFiltros.set("");
    this.facetasCarregamento = (async () => {
      try {
        this.facetas.set(await this.api.obterFacetas());
      } catch (erro) {
        this.erroFiltros.set(
          extrairMensagemErro(erro, "Não foi possível carregar os filtros."),
        );
      }
    })();
    await this.facetasCarregamento;
  }

  private slugs(campo: FiltroCampo): { id: number; slug: string; label: string }[] {
    const grupo = this.filtros().find((f) => f.campo === campo);
    const opcoes = grupo?.opcoes.map((opt) => ({
      ...opt,
      slug: ("slug" in opt ? opt.slug : slugify(opt.label)) || "item",
    })) ?? [];
    const totais = new Map<string, number>();
    for (const { slug } of opcoes) totais.set(slug, (totais.get(slug) ?? 0) + 1);
    return opcoes.map((opt) => ({
      ...opt,
      slug: campo !== "categoriaId" && ((totais.get(opt.slug) ?? 0) > 1 || opt.slug === "item")
        ? `${opt.slug}~${opt.id}` : opt.slug,
    }));
  }

  private slugParaId(campo: FiltroCampo, slug: string | null, idLegado: string | null): number | null {
    const opcoes = this.slugs(campo);
    if (slug) {
      const atual = opcoes.find((opt) => opt.slug === slug);
      if (atual) return atual.id;
      const antigas = opcoes.filter((opt) => slugify(opt.label) === slug);
      if (antigas.length === 1) return antigas[0].id;
    }
    const id = Number(slug ?? idLegado);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  }

  private idParaSlug(campo: FiltroCampo, id: number | null | undefined): string | null {
    if (!id) return null;
    return this.slugs(campo).find((opt) => opt.id === id)?.slug ?? String(id);
  }

  mudarTamanho(size: number): void {
    this.tamanhoPagina.set(size);
    this.aplicar(0);
  }

  aplicar(page = 0): void {
    const { busca, ordenar, precoMin, precoMax, emEstoque, ...filtros } =
      this.form.getRawValue();
    const min = precoMin !== null && precoMin !== undefined && String(precoMin) !== "" ? Number(precoMin) : null;
    const max = precoMax !== null && precoMax !== undefined && String(precoMax) !== "" ? Number(precoMax) : null;
    if ((min !== null && min < 0) || (max !== null && max < 0) || (min !== null && max !== null && min > max)) {
      this.erroFaixa.set("Faixa de preço inválida: o mínimo deve ser menor ou igual ao máximo.");
      return;
    }
    this.erroFaixa.set("");
    const ordemValida =
      ordenar === "nome" || ordenar === "menor-preco" || ordenar === "maior-preco"
        ? ordenar
        : null;
    const queryParams: Record<string, string | number | null> = {
      busca: busca?.trim() || null,
      precoMin: min !== null && Number.isFinite(min) ? min : null,
      precoMax: max !== null && Number.isFinite(max) ? max : null,
      emEstoque: emEstoque ? "true" : null,
      ordenar: ordemValida,
      pagina: page > 0 ? page + 1 : null,
      itens: this.tamanhoPagina() !== 12 ? this.tamanhoPagina() : null,
    };
    for (const campo of FILTROS) {
      queryParams[SLUG_PARAM[campo]] = this.idParaSlug(campo, filtros[campo]);
      queryParams[campo] = null;
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
    });
  }

  limpar(): void {
    this.erroFaixa.set("");
    this.form.reset({ ordenar: "recentes", emEstoque: false }, { emitEvent: false });
    this.aplicar();
  }

  recarregar(): void {
    void this.pesquisar(this.route.snapshot.queryParamMap);
  }

  async alternarFavorito(id: number): Promise<void> {
    if (
      !this.auth.isAuthenticated() ||
      !this.favoritosProntos() ||
      this.pendente().has(id)
    )
      return;
    this.pendente.update((ids) => new Set(ids).add(id));
    this.erroFavoritos.set("");
    const salvo = this.favoritos().has(id);
    try {
      if (salvo) await this.cliente.desfavoritar(id);
      else await this.cliente.favoritar(id);
      this.favoritos.update((ids) => {
        const atualizados = new Set(ids);
        if (salvo) atualizados.delete(id);
        else atualizados.add(id);
        return atualizados;
      });
    } catch (erro) {
      this.erroFavoritos.set(
        extrairMensagemErro(erro, "Não foi possível atualizar o favorito."),
      );
    } finally {
      this.pendente.update(
        (ids) => new Set([...ids].filter((pendente) => pendente !== id)),
      );
    }
  }

  private async pesquisar(params: ParamMap): Promise<void> {
    const token = ++this.requisicao;
    if (!this.facetas() && this.facetasCarregamento) {
      await this.facetasCarregamento;
      if (token !== this.requisicao) return;
    }
    const ordenarParam = params.get("ordenar");
    const ordenar =
      ordenarParam === "nome" ||
      ordenarParam === "menor-preco" ||
      ordenarParam === "maior-preco"
        ? ordenarParam
        : "recentes";
    const parsePreco = (raw: string | null) => {
      if (raw === null || raw.trim() === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) && n >= 0 ? n : null;
    };
    const precoMin = parsePreco(params.get("precoMin"));
    const precoMax = parsePreco(params.get("precoMax"));
    const emEstoque = params.get("emEstoque") === "true";
    const tamanhoParam = Number(params.get("itens") ?? params.get("size"));
    const size =
      Number.isSafeInteger(tamanhoParam) && tamanhoParam >= 1 && tamanhoParam <= 50
        ? tamanhoParam
        : 12;
    this.tamanhoPagina.set(size);
    const filtro: FiltroCatalogoParams = {
      busca: (params.get("busca") ?? "").trim().slice(0, 120),
      ordenar,
      precoMin,
      precoMax,
      emEstoque: emEstoque ? true : null,
      size,
    };
    for (const chave of FILTROS) {
      const valorSlug = params.get(SLUG_PARAM[chave]);
      const valorLegado = params.get(chave);
      filtro[chave] = this.slugParaId(chave, valorSlug, valorLegado);
    }
    const pagina = params.has("pagina") ? Number(params.get("pagina")) - 1 : Number(params.get("page"));
    filtro.page =
      Number.isSafeInteger(pagina) && pagina >= 0 && pagina <= 10000
        ? pagina
        : 0;
    this.form.patchValue({ ...filtro, emEstoque }, { emitEvent: false });
    if (precoMin !== null && precoMax !== null && precoMin > precoMax) {
      this.erroFaixa.set("Faixa de preço inválida: o mínimo deve ser menor ou igual ao máximo.");
      this.carregando.set(false);
      return;
    }
    this.erroFaixa.set("");
    this.carregando.set(true);
    this.erro.set("");
    this.resultado.set(null);
    try {
      const resultado = await this.api.pesquisarArmas(filtro);
      if (token !== this.requisicao) return;
      this.resultado.set(resultado);
      if (resultado.page !== filtro.page) {
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { pagina: resultado.page > 0 ? resultado.page + 1 : null, page: null },
          queryParamsHandling: "merge",
          replaceUrl: true,
        });
      }
    } catch (erro) {
      if (token === this.requisicao)
        this.erro.set(
          extrairMensagemErro(erro, "Não foi possível consultar o acervo."),
        );
    } finally {
      if (token === this.requisicao) this.carregando.set(false);
    }
  }
}
