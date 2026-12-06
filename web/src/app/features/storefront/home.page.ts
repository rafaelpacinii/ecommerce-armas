import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CatalogoApiService } from "../../core/api/catalogo-api.service";
import { extrairMensagemErro } from "../../core/utils/formatters";
import { ArmaResponseDTO } from "../../models/api.models";

const ATOS = [
  {
    titulo: "Guarda responsável",
    texto:
      "Cuidados com o acesso e o armazenamento fazem parte da responsabilidade de quem mantém um acervo.",
    foto: "hero-02-defesa-residencial",
  },
  {
    titulo: "Prática esportiva",
    texto:
      "A documentação e o contexto de uso fazem parte da história da prática desportiva.",
    foto: "hero-03-tiro-desportivo-cac",
  },
  {
    titulo: "Rastreabilidade",
    texto:
      "A identificação do exemplar preserva o vínculo entre o acervo e os registros que o acompanham.",
    foto: "hero-04-logistica-pce-teca",
  },
];
const ETAPAS = [
  {
    titulo: "Reserva",
    texto: "Registro inicial do processo no protótipo acadêmico.",
  },
  {
    titulo: "Autorização",
    texto: "A documentação é submetida à análise da autoridade competente.",
  },
  {
    titulo: "NF-e e série",
    texto: "A identificação do exemplar é vinculada ao registro fiscal.",
  },
  {
    titulo: "CRAF e GT",
    texto: "O registro e a guia vinculam o exemplar à documentação do titular.",
  },
  {
    titulo: "Entrega PCE",
    texto:
      "A etapa final depende da validação documental e da identificação do titular.",
  },
];

@Component({
  selector: "app-home-page",
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <section class="hero" aria-labelledby="titulo-home">
        <img
          src="/images/banners/hero-01-engenharia-nacional.webp"
          alt=""
          width="1600"
          height="900"
          fetchpriority="high"
        />
        <div class="store-container hero-conteudo">
          <p class="ed-eyebrow">Engenharia e responsabilidade</p>
          <h1 id="titulo-home">Precisão, guarda e conformidade.</h1>
          <p>
            Um acervo técnico para conhecer modelos, classificações e a
            documentação que os acompanha.
          </p>
          <div class="acoes">
            <a routerLink="/catalogo" class="ed-btn ed-btn-primary"
              >Explorar o acervo</a
            >
            <a href="#rito-legal" class="ed-btn ed-btn-outline"
              >Entender as etapas legais</a
            >
          </div>
        </div>
      </section>

      <div class="faixa" aria-label="Fabricantes presentes no acervo">
        <div class="marcas store-container">
          @for (marca of marcas; track marca.arquivo) {
            <img
              [src]="'/images/marcas/' + marca.arquivo + '.svg'"
              [alt]="marca.nome"
              width="115"
              height="42"
              loading="lazy"
            />
          }
        </div>
      </div>

      <section class="portal store-container" aria-labelledby="portal-titulo">
        <h2 id="portal-titulo">Três perspectivas sobre o acervo</h2>
        <div class="portal-grade">
          <figure class="portal-foto">
            @for (ato of atos; track ato.foto; let indice = $index) {
              <img
                [src]="'/images/banners/' + ato.foto + '.webp'"
                alt=""
                [class.visivel]="atoAtivo() === indice"
                width="1600"
                height="900"
                loading="lazy"
              />
            }
          </figure>
          <div>
            @for (ato of atos; track ato.foto; let indice = $index) {
              <article class="ato">
                <h3>
                  <button
                    type="button"
                    [attr.aria-pressed]="atoAtivo() === indice"
                    (click)="atoAtivo.set(indice)"
                  >
                    {{ ato.titulo }}
                  </button>
                </h3>
                <p>{{ ato.texto }}</p>
              </article>
            }
          </div>
        </div>
      </section>

      <section
        class="destaques store-container"
        aria-labelledby="destaques-titulo"
      >
        <h2 id="destaques-titulo">Destaques do acervo</h2>
        @if (carregando()) {
          <p role="status">Carregando destaques…</p>
        }
        @if (erro()) {
          <p role="alert" class="ed-alert ed-alert-danger">{{ erro() }}</p>
          <button
            type="button"
            class="ed-btn ed-btn-outline"
            (click)="carregar()"
          >
            Tentar novamente
          </button>
        }
        @if (!carregando() && !erro() && !destaques().length) {
          <p>Nenhum modelo em destaque.</p>
        }
        <div class="grade grade-destaques">
          @for (coluna of colunas(); track $index) {
            <div class="coluna">
              @for (arma of coluna; track arma.id) {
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
                  <p>{{ arma.calibre.codigoNominal }}</p>
                  <h3>{{ arma.nome }}</h3>
                  <span
                    class="ed-badge"
                    [class.ed-badge-terracotta]="
                      arma.classificacaoLegal.id === 2
                    "
                    [class.ed-badge-forest]="arma.classificacaoLegal.id !== 2"
                    >{{ arma.classificacaoLegal.label }}</span
                  >
                  <a class="detalhes" [routerLink]="['/armas', arma.id]"
                    >Ver detalhes</a
                  >
                </article>
              }
            </div>
          }
        </div>
      </section>

      <section class="rito" id="rito-legal" aria-labelledby="rito-titulo">
        <div class="store-container">
          <h2 id="rito-titulo">As etapas do rito legal</h2>
          <ol class="nos">
            @for (etapa of etapas; track etapa.titulo; let indice = $index) {
              <li>
                <button
                  type="button"
                  [attr.aria-pressed]="etapaAtiva() === indice"
                  aria-controls="etapa-detalhe"
                  (click)="etapaAtiva.set(indice)"
                >
                  {{ etapa.titulo }}
                </button>
              </li>
            }
          </ol>
          <div
            class="ed-card detalhe-etapa"
            id="etapa-detalhe"
            aria-live="polite"
          >
            <h3>{{ etapas[etapaAtiva()].titulo }}</h3>
            <p>{{ etapas[etapaAtiva()].texto }}</p>
          </div>
        </div>
      </section>

      <section
        class="confianca store-container"
        aria-labelledby="confianca-titulo"
      >
        <h2 id="confianca-titulo">O cuidado por trás do acervo</h2>
        <div class="grade">
          @for (cena of instituicao; track cena.arquivo) {
            <article>
              <img
                [src]="'/images/institucional/' + cena.arquivo + '.webp'"
                alt=""
                width="1120"
                height="630"
                loading="lazy"
              />
              <h3>{{ cena.titulo }}</h3>
            </article>
          }
        </div>
        <a routerLink="/catalogo" class="ed-btn ed-btn-primary"
          >Consultar o acervo</a
        >
      </section>
    </div>
  `,
  styles: `
    .hero {
      min-height: clamp(470px, 52vw, 730px);
      display: grid;
      align-items: center;
      position: relative;
      isolation: isolate;
      background: var(--bg-stone);
    }
    .hero > img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      z-index: -1;
    }
    .hero-conteudo {
      padding-block: 2.5rem;
    }
    .hero-conteudo > :is(h1, p, .acoes) {
      max-width: min(43%, 35rem);
    }
    h1 {
      font-size: clamp(2.5rem, 5.4vw, 5.3rem);
      line-height: 1.03;
      margin: 0.35rem 0 0.8rem;
    }
    h2 {
      font-size: clamp(1.9rem, 4vw, 3.25rem);
    }
    h3 {
      font-size: 1.36rem;
      margin: 0.55rem 0;
    }
    .acoes {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }
    .faixa {
      background: var(--bg-sand);
      overflow: hidden;
      padding: 1.75rem 0;
    }
    .marcas {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-evenly;
      gap: 1.2rem;
    }
    .marcas img {
      object-fit: contain;
      max-width: 100%;
    }
    .portal,
    .destaques,
    .confianca,
    .rito {
      padding-block: clamp(2.5rem, 7vw, 6rem);
    }
    .portal-grade {
      display: grid;
      grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
      align-items: start;
      gap: clamp(1rem, 4vw, 3.5rem);
    }
    .portal-foto {
      position: sticky;
      top: 7rem;
      aspect-ratio: 16/9;
      background: var(--bg-stone);
      border: 1px solid var(--bg-dark-strip);
      margin: 0;
      overflow: hidden;
    }
    .portal-foto img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0;
      transition: opacity 0.32s;
    }
    .portal-foto img.visivel {
      opacity: 1;
    }
    .ato {
      min-height: clamp(145px, 19vw, 240px);
      border-bottom: 1px solid var(--border-subtle);
      padding: 1.2rem 0;
    }
    .ato button {
      font: inherit;
      color: inherit;
      text-align: left;
      padding: 0;
      border: 0;
      background: none;
      cursor: pointer;
    }
    .ato button[aria-pressed="true"] {
      color: var(--brand-terracotta);
      text-decoration: underline;
      text-underline-offset: 0.25em;
    }
    .grade {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.4rem;
    }
    .grade-destaques {
      padding-bottom: 2.5rem;
    }
    .foto {
      display: block;
      background: var(--bg-stone);
      aspect-ratio: 4/3;
    }
    .foto img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .coluna article {
      margin-bottom: 1.4rem;
    }
    .coluna p {
      color: var(--ink-muted);
      margin-bottom: 0;
    }
    .detalhes {
      display: block;
      text-decoration: underline;
      color: var(--brand-forest);
      margin-top: 0.7rem;
    }
    .rito {
      background: radial-gradient(var(--border-strong) 1px, transparent 1px)
        #faf9f6;
      background-size: 18px 18px;
    }
    .nos {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      justify-content: space-between;
      padding: 0;
      list-style: none;
    }
    .nos li {
      flex: 1 1 9rem;
      background: linear-gradient(
          var(--brand-terracotta),
          var(--brand-terracotta)
        )
        center / 100% 1px no-repeat;
      text-align: center;
    }
    @media (min-width: 900px) {
      .nos::before {
        content: "";
        position: absolute;
        inset: 50% 9% auto;
        border-top: 1px solid var(--brand-terracotta);
      }
      .nos li {
        position: relative;
        background: none;
      }
    }
    .nos button {
      background: var(--bg-canvas);
      border: 1px solid var(--brand-terracotta);
      color: var(--brand-terracotta);
      border-radius: var(--radius-pill);
      padding: 0.65rem 1rem;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .nos button[aria-pressed="true"] {
      background: var(--brand-terracotta-soft);
    }
    .detalhe-etapa {
      max-width: 45rem;
      margin: 1.5rem auto 0;
    }
    .detalhe-etapa p {
      margin-bottom: 0;
    }
    .confianca img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 16/9;
      object-fit: cover;
      background: var(--bg-stone);
    }
    .confianca a {
      margin-top: 1.2rem;
    }
    @media (max-width: 760px) {
      .hero {
        min-height: auto;
        display: flex;
        flex-direction: column;
      }
      .hero > img {
        position: static;
        height: auto;
        z-index: auto;
      }
      .hero-conteudo > :is(h1, p, .acoes) {
        max-width: 100%;
      }
      .portal-grade {
        grid-template-columns: minmax(0, 1fr);
      }
      .portal-foto {
        position: relative;
        top: 0;
      }
      .ato {
        min-height: auto;
      }
    }
    @media (max-width: 600px) {
      .grade {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .portal-foto img {
        transition: none;
      }
    }
  `,
})
export class HomePageComponent {
  private readonly api = inject(CatalogoApiService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  readonly destaques = signal<ArmaResponseDTO[]>([]);
  readonly colunas = computed(() =>
    [0, 1, 2].map((coluna) =>
      this.destaques().filter((_, indice) => indice % 3 === coluna),
    ),
  );
  readonly carregando = signal(false);
  readonly erro = signal("");
  readonly atoAtivo = signal(0);
  readonly etapaAtiva = signal(0);
  readonly atos = ATOS;
  readonly etapas = ETAPAS;
  readonly marcas = [
    { arquivo: "taurus", nome: "Taurus" },
    { arquivo: "cbc", nome: "CBC" },
    { arquivo: "imbel", nome: "Imbel" },
    { arquivo: "glock", nome: "Glock" },
    { arquivo: "cz", nome: "CZ" },
  ];
  readonly instituicao = [
    { arquivo: "fluxo-rito-legal", titulo: "Documentação organizada" },
    { arquivo: "cofre-guarda-dsa", titulo: "Guarda segura" },
    {
      arquivo: "armaria-inspecao-serial",
      titulo: "Inspeção e rastreabilidade",
    },
  ];

  constructor() {
    void this.carregar();
    afterNextRender(() => this.animar());
  }

  imagem(arma: ArmaResponseDTO) {
    return arma.imagens.find(({ capa }) => capa) ?? arma.imagens[0];
  }

  async carregar(): Promise<void> {
    if (this.carregando()) return;
    this.erro.set("");
    this.carregando.set(true);
    try {
      this.destaques.set(await this.api.listarDestaques());
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível carregar os destaques."),
      );
    } finally {
      this.carregando.set(false);
    }
  }

  private animar(): void {
    gsap.registerPlugin(ScrollTrigger);
    const raiz = this.host.nativeElement;
    const movimento = gsap.matchMedia();
    movimento.add(
      "(prefers-reduced-motion: no-preference) and (min-width: 761px)",
      () => {
        const elemento = (seletor: string) =>
          raiz.querySelector<HTMLElement>(seletor)!;
        const colunas = raiz.querySelectorAll<HTMLElement>(".coluna");
        gsap.fromTo(
          elemento(".marcas"),
          { xPercent: -3, rotate: -1.5 },
          {
            xPercent: 3,
            rotate: 1.5,
            ease: "none",
            scrollTrigger: {
              trigger: elemento(".faixa"),
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        gsap.fromTo(
          elemento(".portal-foto"),
          { clipPath: "inset(10% 12% 10% 12%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: elemento(".portal"),
              start: "top 90%",
              end: "top 25%",
              scrub: true,
            },
          },
        );
        raiz.querySelectorAll(".ato").forEach((ato, indice) =>
          ScrollTrigger.create({
            trigger: ato,
            start: "top 58%",
            end: "bottom 58%",
            onEnter: () => this.atoAtivo.set(indice),
            onEnterBack: () => this.atoAtivo.set(indice),
          }),
        );
        gsap.to(colunas, {
          y: (indice) => [0, 24, 46][indice],
          ease: "none",
          scrollTrigger: {
            trigger: elemento(".destaques"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
        for (const seletor of [".nos", ".confianca .grade"]) {
          gsap.from(elemento(seletor), {
            y: 24,
            opacity: 0.65,
            duration: 0.55,
            scrollTrigger: { trigger: elemento(seletor), start: "top 88%" },
          });
        }
      },
      raiz,
    );
    this.destroyRef.onDestroy(() => movimento.revert());
  }
}
