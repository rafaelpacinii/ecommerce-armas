import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { CatalogoApiService } from "../../core/api/catalogo-api.service";
import { ClienteApiService } from "../../core/api/cliente-api.service";
import { AuthService } from "../../core/auth/auth.service";
import {
  extrairMensagemErro,
  formatarDataBr,
} from "../../core/utils/formatters";
import {
  ArmaResponseDTO,
  AvaliacaoArmaResponseDTO,
  AvaliacoesArmaResumoResponseDTO,
} from "../../models/api.models";
import { AdminPaginationComponent } from "../../shared/admin/admin-pagination.component";

@Component({
  selector: "app-arma-detalhe-page",
  imports: [ReactiveFormsModule, RouterLink, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container pagina">
      <nav aria-label="Você está em">
        <a routerLink="/">Início</a> / <a routerLink="/catalogo">Acervo</a> /
        Detalhes
      </nav>
      @if (carregando()) {
        <p role="status">Carregando a ficha do modelo…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button
          class="ed-btn ed-btn-outline"
          type="button"
          (click)="recarregar()"
        >
          Tentar novamente
        </button>
      }
      @if (arma(); as ficha) {
        @if (novaAvaliacao) {
          <h1>Nova avaliação</h1>
          <p>{{ ficha.nome }}</p>
          <a class="ed-btn ed-btn-outline" [routerLink]="['/armas', ficha.id]" fragment="avaliacoes">Voltar ao item</a>
            <form
              class="ed-card-stone"
              [formGroup]="form"
              (ngSubmit)="publicar(ficha.id)"
            >
              <h3>Escrever avaliação</h3>
              <label class="ed-field"
                >Nota
                <select class="ed-select" formControlName="nota">
                  @for (nota of [5, 4, 3, 2, 1]; track nota) {
                    <option [ngValue]="nota">{{ nota }} de 5</option>
                  }
                </select>
              </label>
              <label class="ed-field"
                >Título (opcional)
                <input
                  class="ed-input"
                  formControlName="titulo"
                  maxlength="120"
                />
              </label>
              <label class="ed-field"
                >Comentário
                <small>Comentário público. Use dados fictícios e omita nomes e números de pedido.</small>
                <textarea
                  class="ed-textarea"
                  formControlName="comentario"
                  rows="4"
                  maxlength="2000"
                  required
                ></textarea>
              </label>
              @if (erroPublicacao()) {
                <p class="ed-alert ed-alert-danger" role="alert">
                  {{ erroPublicacao() }}
                </p>
              }
              <button
                type="submit"
                class="ed-btn ed-btn-primary"
                [disabled]="enviando()"
              >
                Publicar avaliação
              </button>
            </form>
        } @else {
        <div class="introducao">
          <section aria-label="Galeria do modelo">
            <div class="foto">
              @if (imagemAtual(); as foto) {
                <img
                  [src]="foto.url"
                  [alt]="foto.textoAlternativo || ficha.nome"
                  width="1000"
                  height="750"
                />
              } @else {
                <p>Imagem indisponível.</p>
              }
            </div>
            @if (galeria().length > 1) {
              <div class="miniaturas">
                @for (foto of galeria(); track foto.id; let posicao = $index) {
                  <button
                    type="button"
                    [attr.aria-pressed]="foto.id === imagemAtual()?.id"
                    [attr.aria-label]="'Mostrar imagem ' + (posicao + 1)"
                    (click)="fotoId.set(foto.id)"
                  >
                    <img [src]="foto.url" alt="" width="96" height="72" />
                  </button>
                }
              </div>
            }
          </section>
          <div>
            <p class="ed-eyebrow">
              {{ ficha.marca.nome }} · {{ ficha.paisFabricacao.nome }}
            </p>
            <h1>{{ ficha.nome }}</h1>
            <span
              class="ed-badge"
              [class.ed-badge-terracotta]="ficha.classificacaoLegal.id === 2"
              [class.ed-badge-forest]="ficha.classificacaoLegal.id !== 2"
              >{{ ficha.classificacaoLegal.label }}</span
            >
            <p>{{ ficha.calibre.codigoNominal }} · {{ ficha.especie.label }}</p>
            <p>{{ ficha.descricao }}</p>
            @if (auth.isAuthenticated() && !auth.isAdmin()) {
              <div style="margin: 0.75rem 0">
                <button
                  type="button"
                  class="ed-btn ed-btn-outline"
                  [disabled]="!favoritoPronto() || pendenteFavorito()"
                  [attr.aria-pressed]="favorito()"
                  (click)="alternarFavorito(ficha.id)"
                >
                  {{ favorito() ? "Salvo nos favoritos" : "Salvar nos favoritos" }}
                </button>
                @if (erroFavorito()) {
                  <p class="ed-alert ed-alert-danger" role="alert">{{ erroFavorito() }}</p>
                }
              </div>
            }
            @if (ficha.perfisHabilitados.length) {
              <section class="ed-card-stone" aria-labelledby="perfis">
                <h2 id="perfis">Perfis previstos na classificação</h2>
                <ul>
                  @for (perfil of ficha.perfisHabilitados; track perfil.id) {
                    <li>{{ perfil.label }}</li>
                  }
                </ul>
              </section>
            }
          </div>
        </div>
        <section aria-labelledby="especificacoes">
          <h2 id="especificacoes">Especificações técnicas</h2>
          <div class="ed-table-wrap">
            <table class="ed-table" aria-labelledby="especificacoes">
              <tbody>
                @for (entrada of especificacoes(); track entrada[0]) {
                  <tr>
                    <th scope="row">{{ entrada[0] }}</th>
                    <td>{{ entrada[1] }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
        <section aria-labelledby="avaliacoes">
          <h2 id="avaliacoes">Avaliações verificadas</h2>
          @if (carregandoAvaliacoes()) {
            <p role="status">Carregando avaliações…</p>
          }
          @if (erroAvaliacoes()) {
            <p class="ed-alert ed-alert-danger" role="alert">
              {{ erroAvaliacoes() }}
            </p>
            <button
              type="button"
              class="ed-btn ed-btn-outline"
              (click)="carregarAvaliacoes(ficha.id)"
            >
              Tentar novamente
            </button>
          }
          @if (avaliacoes(); as resumo) {
            @if (resumo.totalAvaliacoes) {
              <p>
                {{ resumo.mediaNotas }} de 5 ·
                {{ resumo.totalAvaliacoes }} avaliações
              </p>
              <label class="ed-field" style="max-width: 14rem; margin-bottom: 0.75rem">
                Ordenar avaliações
                <select
                  class="ed-select"
                  [value]="ordemAvaliacoes()"
                  [disabled]="carregandoAvaliacoes()"
                  (change)="mudarOrdemAvaliacoes($any($event.target).value, ficha.id)"
                >
                  <option value="recentes">Mais recentes</option>
                  <option value="maior-nota">Maior nota</option>
                  <option value="menor-nota">Menor nota</option>
                </select>
              </label>
            }
            @for (avaliacao of avaliacoesLista(); track avaliacao.id) {
              <article class="ed-card">
                <h3>
                  {{
                    avaliacao.titulo || "Avaliação"
                  }}
                </h3>
                <p>{{ avaliacao.comentario }}</p>
                <small
                  >Avaliação pública ·
                  {{ formatarDataBr(avaliacao.criadoEm) }} ·
                  {{ avaliacao.nota }} de 5</small
                >
              </article>
            } @empty {
              <p>Ainda não há avaliações deste modelo.</p>
            }
            @if (resumo.totalAvaliacoes > 0) {
              <app-admin-pagination
                label="Páginas de avaliações"
                [opcoes]="[5, 10, 20]"
                [page]="paginaAvaliacoes()"
                [size]="tamanhoAvaliacoes()"
                [totalPages]="totalPaginasAvaliacoes()"
                [totalElements]="resumo.totalAvaliacoes"
                [disabled]="carregandoAvaliacoes()"
                (pageChange)="carregarAvaliacoes(ficha.id, $event)"
                (sizeChange)="tamanhoAvaliacoes.set($event); carregarAvaliacoes(ficha.id, 0)"
              />
            }
          }
          @if (auth.isAuthenticated() && !auth.isAdmin()) {
            <a class="ed-btn ed-btn-outline" [routerLink]="['/armas', ficha.id, 'avaliacoes', 'novo']">Nova avaliação</a>
          }
        </section>
        }
      }
    </div>
  `,
  styles: `
    .pagina {
      padding-block: 2.5rem 5rem;
    }
    h1 {
      font-size: clamp(2rem, 4vw, 3.5rem);
      margin: 0.4rem 0 1rem;
    }
    h2 {
      font-size: 1.65rem;
    }
    .introducao {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      gap: 2rem;
      margin-top: 2rem;
    }
    .foto {
      display: grid;
      place-items: center;
      aspect-ratio: 4/3;
      background: var(--bg-stone);
    }
    .foto img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .miniaturas {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.75rem;
    }
    .miniaturas button {
      padding: 0;
      background: var(--bg-stone);
      border: 1px solid var(--border-subtle);
      cursor: pointer;
    }
    .miniaturas button[aria-pressed="true"] {
      border-color: var(--brand-forest);
    }
    .miniaturas img {
      display: block;
      object-fit: contain;
    }
    .pagina > section {
      margin-top: 3rem;
    }
    form {
      display: grid;
      gap: 0.8rem;
      margin-top: 1rem;
    }
    article + article {
      margin-top: 0.65rem;
    }
    @media (max-width: 760px) {
      .introducao {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class ArmaDetalhePageComponent {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly novaAvaliacao = Boolean(this.route.snapshot.data["novaAvaliacao"]);
  protected readonly api = inject(CatalogoApiService);
  private readonly cliente = inject(ClienteApiService);
  private consulta = 0;
  private consultaAvaliacoes = 0;
  readonly favorito = signal(false);
  readonly favoritoPronto = signal(false);
  readonly pendenteFavorito = signal(false);
  readonly erroFavorito = signal("");
  readonly arma = signal<ArmaResponseDTO | null>(null);
  readonly avaliacoes = signal<AvaliacoesArmaResumoResponseDTO | null>(null);
  readonly avaliacoesLista = signal<AvaliacaoArmaResponseDTO[]>([]);
  readonly paginaAvaliacoes = signal(0);
  readonly tamanhoAvaliacoes = signal(10);
  readonly totalPaginasAvaliacoes = signal(0);
  readonly ordemAvaliacoes = signal("recentes");
  readonly carregando = signal(true);
  readonly carregandoAvaliacoes = signal(false);
  readonly enviando = signal(false);
  readonly erro = signal("");
  readonly erroAvaliacoes = signal("");
  readonly erroPublicacao = signal("");
  readonly fotoId = signal<number | null>(null);
  readonly formatarDataBr = formatarDataBr;
  readonly form = inject(FormBuilder).nonNullable.group({
    nota: [5, [Validators.min(1), Validators.max(5)]],
    titulo: ["", Validators.maxLength(120)],
    comentario: ["", [Validators.required, Validators.maxLength(2000)]],
  });
  readonly galeria = computed(() =>
    [...(this.arma()?.imagens ?? [])].sort((a, b) => a.ordem - b.ordem),
  );
  readonly imagemAtual = computed(() => {
    const fotos = this.galeria();
    return (
      fotos.find(({ id }) => id === this.fotoId()) ??
      fotos.find(({ capa }) => capa) ??
      fotos[0]
    );
  });
  readonly especificacoes = computed(() => {
    const ficha = this.arma();
    if (!ficha) return [];
    const dimensao = (valor: number | null) =>
      valor === null ? "—" : `${valor} mm`;
    return [
      ["Calibre", ficha.calibre.nomeComercial],
      ["Energia de referência", `${ficha.calibre.energiaReferenciaJoules} J`],
      [
        "Funcionamento e ação",
        `${ficha.regimeFuncionamento.label} · ${ficha.sistemaAcao.label}`,
      ],
      [
        "Alimentação e capacidade",
        `${ficha.tipoAlimentacao.label} · ${ficha.capacidadeTiros}`,
      ],
      ["Alma do cano", ficha.tipoAlma.label],
      [
        "Raias",
        ficha.quantidadeRaias
          ? `${ficha.quantidadeRaias} · ${ficha.sentidoRaias.label}`
          : "—",
      ],
      ["Material da armação", ficha.materialArmacao.nome],
      ["Material do cano e ferrolho", ficha.materialCanoFerrolho.nome],
      ["Acabamento", ficha.acabamento.nome],
      ["Sistema de mira", ficha.sistemaMira?.modelo ?? "—"],
      [
        "Comprimento do cano",
        `${ficha.comprimentoCanoMm} mm · ${ficha.comprimentoCanoPol} pol.`,
      ],
      ["Comprimento total", dimensao(ficha.comprimentoTotalMm)],
      ["Altura", dimensao(ficha.alturaMm)],
      ["Largura", dimensao(ficha.larguraMm)],
      ["Peso desmuniciada", `${ficha.pesoDesmuniciadaGramas} g`],
      [
        "Mecanismos de segurança",
        ficha.mecanismosSeguranca.map(({ label }) => label).join(", ") || "—",
      ],
    ];
  });

  constructor() {
    this.route.paramMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => void this.carregar(Number(params.get("id"))));
    effect(() => {
      const usuario = this.auth.usuario();
      const modelo = this.arma();
      this.favorito.set(false);
      this.favoritoPronto.set(false);
      this.erroFavorito.set("");
      if (!usuario || this.auth.isAdmin() || !modelo) return;
      const contaId = usuario.usuarioId;
      const armaId = modelo.id;
      void this.cliente
        .listarDesejos()
        .then((lista) => {
          if (this.auth.usuario()?.usuarioId !== contaId || this.arma()?.id !== armaId) return;
          this.favorito.set(lista.some(({ id }) => id === armaId));
          this.favoritoPronto.set(true);
        })
        .catch((erro: unknown) => {
          if (this.auth.usuario()?.usuarioId !== contaId || this.arma()?.id !== armaId) return;
          this.erroFavorito.set(extrairMensagemErro(erro, "Não foi possível verificar seus favoritos."));
        });
    });
  }

  async alternarFavorito(id: number): Promise<void> {
    if (!this.auth.isAuthenticated() || this.auth.isAdmin() || !this.favoritoPronto() || this.pendenteFavorito()) return;
    this.pendenteFavorito.set(true);
    this.erroFavorito.set("");
    const salvo = this.favorito();
    try {
      if (salvo) await this.cliente.desfavoritar(id);
      else await this.cliente.favoritar(id);
      this.favorito.set(!salvo);
    } catch (erro) {
      this.erroFavorito.set(extrairMensagemErro(erro, "Não foi possível atualizar o favorito."));
    } finally {
      this.pendenteFavorito.set(false);
    }
  }

  recarregar(): void {
    void this.carregar(Number(this.route.snapshot.paramMap.get("id")));
  }

  mudarOrdemAvaliacoes(ordem: string, id: number): void {
    this.ordemAvaliacoes.set(ordem);
    void this.carregarAvaliacoes(id, 0);
  }

  async carregarAvaliacoes(id: number, page = this.paginaAvaliacoes()): Promise<void> {
    const consulta = ++this.consultaAvaliacoes;
    this.erroAvaliacoes.set("");
    this.carregandoAvaliacoes.set(true);
    try {
      const [resumo, pg] = await Promise.all([
        this.api.listarAvaliacoes(id, true),
        this.api.paginaAvaliacoes(id, this.ordemAvaliacoes(), page, this.tamanhoAvaliacoes()),
      ]);
      if (consulta === this.consultaAvaliacoes) {
        this.avaliacoes.set(resumo);
        this.avaliacoesLista.set(pg.content);
        this.paginaAvaliacoes.set(pg.page);
        this.totalPaginasAvaliacoes.set(pg.totalPages);
      }
    } catch (erro) {
      if (consulta === this.consultaAvaliacoes)
        this.erroAvaliacoes.set(
          extrairMensagemErro(erro, "Não foi possível carregar as avaliações."),
        );
    } finally {
      if (consulta === this.consultaAvaliacoes)
        this.carregandoAvaliacoes.set(false);
    }
  }

  async publicar(id: number): Promise<void> {
    if (this.enviando() || !this.auth.isAuthenticated() || this.auth.isAdmin())
      return;
    const dados = this.form.getRawValue();
    if (this.form.invalid || !dados.comentario.trim()) {
      this.erroPublicacao.set("Selecione a nota e escreva um comentário.");
      return;
    }
    const consulta = this.consulta;
    this.enviando.set(true);
    this.erroPublicacao.set("");
    try {
      await this.api.criarAvaliacao(id, {
        nota: dados.nota,
        titulo: dados.titulo.trim() || null,
        comentario: dados.comentario.trim(),
      });
      if (consulta !== this.consulta) return;
      this.form.reset();
      await this.router.navigate(["/armas", id], { fragment: "avaliacoes" });
    } catch (erro) {
      if (consulta === this.consulta)
        this.erroPublicacao.set(
          extrairMensagemErro(erro, "Não foi possível publicar a avaliação."),
        );
    } finally {
      this.enviando.set(false);
    }
  }

  private async carregar(id: number): Promise<void> {
    const consulta = ++this.consulta;
    ++this.consultaAvaliacoes;
    this.arma.set(null);
    this.avaliacoes.set(null);
    this.erro.set("");
    this.erroAvaliacoes.set("");
    this.erroPublicacao.set("");
    this.fotoId.set(null);
    this.form.reset();
    this.carregando.set(true);
    if (!Number.isSafeInteger(id) || id <= 0) {
      this.erro.set("Modelo inválido.");
      this.carregando.set(false);
      return;
    }
    try {
      const modelo = await this.api.buscarDetalhe(id);
      if (consulta !== this.consulta) return;
      this.arma.set(modelo);
      if (!this.novaAvaliacao) void this.carregarAvaliacoes(id);
    } catch (erro) {
      if (consulta === this.consulta)
        this.erro.set(
          extrairMensagemErro(erro, "Não foi possível consultar o modelo."),
        );
    } finally {
      if (consulta === this.consulta) this.carregando.set(false);
    }
  }
}
