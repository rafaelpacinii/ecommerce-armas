import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { usarRetornoCatalogo } from '../../../utils/retorno-catalogo';
import { BreadcrumbsComponent } from '../../shared/breadcrumbs/breadcrumbs';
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
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { CatalogoApiService } from "../../../services/catalogo-api.service";
import { ClienteApiService } from "../../../services/cliente-api.service";
import { AuthService } from "../../../services/auth.service";
import { CartService } from "../../../services/cart.service";
import {
  extrairMensagemErro,
  formatarBrl,
  formatarDataBr,
} from "../../../utils/formatters";
import {
  ArmaResponseDTO,
  AvaliacaoArmaResponseDTO,
  AvaliacoesArmaResumoResponseDTO,
} from '../../../models/catalogo.model';
import { AdminPaginationComponent } from "../../shared/admin-pagination/admin-pagination";

@Component({
  selector: "app-arma-detalhe-page",
  imports: [BreadcrumbsComponent, ReactiveFormsModule, RouterLink, AdminPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './arma-detalhe.html',
  styleUrl: './arma-detalhe.css',
})
export class ArmaDetalhePageComponent {
  private readonly feedback = inject(FeedbackModalService);
  protected readonly referenciaRota = referenciaRota;
  protected readonly retornoCatalogo = usarRetornoCatalogo();
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly novaAvaliacao = Boolean(this.route.snapshot.data["novaAvaliacao"]);
  protected readonly api = inject(CatalogoApiService);
  private readonly cliente = inject(ClienteApiService);
  private consulta = 0;
  private consultaAvaliacoes = 0;
  readonly quantidade = signal(1);
  readonly adicionadoCarrinho = signal(false);
  readonly favorito = signal(false);
  readonly favoritoPronto = signal(false);
  readonly pendenteFavorito = signal(false);
  readonly erroFavorito = signal("");
  readonly arma = signal<ArmaResponseDTO | null>(null);
  protected readonly aptidaoCarrinho = usarAptidaoCarrinho(computed(() => {
    const arma = this.arma();
    return arma ? [arma.id] : [];
  }));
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
  readonly formatarBrl = formatarBrl;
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
      .subscribe((params) => void this.carregar(idDaReferenciaRota(params.get("slug")) ?? 0));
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
      this.feedback.erro(extrairMensagemErro(erro, "Não foi possível atualizar o favorito."));
    } finally {
      this.pendenteFavorito.set(false);
    }
  }

  alterarQuantidade(delta: number, estoque: number): void {
    const limite = Math.max(1, estoque);
    this.quantidade.update((atual) => Math.min(limite, Math.max(1, atual + delta)));
  }

  adicionarAoCarrinho(ficha: ArmaResponseDTO): void {
    if (this.aptidaoCarrinho.situacao(ficha.id) !== 'apto' || ficha.quantidadeEstoque <= 0) return;
    this.cart.adicionar(ficha, this.quantidade());
    this.adicionadoCarrinho.set(true);
    this.feedback.sucesso("Modelo adicionado ao carrinho.");
  }

  async comprarAgora(ficha: ArmaResponseDTO): Promise<void> {
    if (this.aptidaoCarrinho.situacao(ficha.id) !== 'apto' || ficha.quantidadeEstoque <= 0) return;
    this.cart.adicionar(ficha, this.quantidade());
    await this.router.navigate(['/checkout']);
  }

  recarregar(): void {
    void this.carregar(idDaReferenciaRota(this.route.snapshot.paramMap.get("slug")) ?? 0);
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
      this.feedback.sucesso("Avaliação enviada.");
      const slug = this.route.snapshot.paramMap.get("slug");
      const arma = this.arma();
      await this.router.navigate(["/armas", arma ? referenciaRota(arma.nome, arma.id) : slug], {
        fragment: "avaliacoes",
        state: this.retornoCatalogo.estado(),
      });
    } catch (erro) {
      if (consulta === this.consulta)
        this.feedback.erro(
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
    this.quantidade.set(1);
    this.adicionadoCarrinho.set(false);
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
