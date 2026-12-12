import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { usarAptidaoCarrinho } from '../../../services/aptidao-carrinho';
import { idDaReferenciaRota, referenciaRota } from '../../../utils/referencia-rota';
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
} from "../../../services/catalogo-api.service";
import { ClienteApiService } from "../../../services/cliente-api.service";
import { AuthService } from "../../../services/auth.service";
import { extrairMensagemErro, formatarBrl, slugify } from "../../../utils/formatters";
import { ArmaResponseDTO, CatalogoFacetasResponseDTO } from '../../../models/catalogo.model';
import { PageResponse } from '../../../models/page-response.model';
import { CartService } from "../../../services/cart.service";
import { AdminPaginationComponent } from "../../shared/admin-pagination/admin-pagination";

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
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class CatalogoPageComponent {
  private readonly feedback = inject(FeedbackModalService);
  protected readonly referenciaRota = referenciaRota;
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly formatarBrl = formatarBrl;
  private readonly api = inject(CatalogoApiService);
  private readonly cliente = inject(ClienteApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly estadoCatalogo = computed(() => ({
    retornoCatalogo: this.router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? this.router.url,
  }));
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
  readonly adicionadoId = signal<number | null>(null);
  readonly favoritos = signal(new Set<number>());
  readonly pendente = signal(new Set<number>());
  readonly favoritosProntos = signal(false);
  readonly resultado = signal<PageResponse<ArmaResponseDTO> | null>(null);
  protected readonly aptidaoCarrinho = usarAptidaoCarrinho(
    computed(() => this.resultado()?.content.map(({ id }) => id) ?? []),
  );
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
      .subscribe((params) => {
        void this.pesquisar(params);
      });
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

  adicionarAoCarrinho(arma: ArmaResponseDTO): void {
    if (this.aptidaoCarrinho.situacao(arma.id) !== 'apto' || arma.quantidadeEstoque <= 0) return;
    this.cart.adicionar(arma, 1);
    this.adicionadoId.set(arma.id);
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
        ? referenciaRota(opt.slug, opt.id) : opt.slug,
    }));
  }

  private slugParaId(campo: FiltroCampo, slug: string | null, idLegado: string | null): number | null {
    const opcoes = this.slugs(campo);
    if (slug) {
      const atual = opcoes.find((opt) => opt.slug === slug);
      if (atual) return atual.id;
      const legado = opcoes.find(({ id, label }) => slug === `${slugify(label) || "item"}~${id}`);
      if (legado) return legado.id;
      if (slug.includes("--") || slug.startsWith("item-")) return idDaReferenciaRota(slug);
      const antigas = opcoes.filter((opt) => slugify(opt.label) === slug);
      if (antigas.length === 1) return antigas[0].id;
    }
    const id = Number(slug ?? idLegado);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  }

  private idParaSlug(campo: FiltroCampo, id: number | null | undefined): string | null {
    if (!id) return null;
    return this.slugs(campo).find((opt) => opt.id === id)?.slug ?? referenciaRota("item", id);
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
    if (!this.auth.isAuthenticated()) {
      await this.router.navigate(["/login"], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (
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
      this.feedback.erro(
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
