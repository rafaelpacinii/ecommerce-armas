import {
  afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, linkedSignal, signal,
  type WritableSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArmaResponseDTO, MarcaResponseDTO } from '../../../models/catalogo.model';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { extrairMensagemErro, formatarBrl } from '../../../utils/formatters';
import { referenciaRota } from '../../../utils/referencia-rota';

type Cena = 'perspectivas' | 'rito-legal';

const ATOS = [
  {
    titulo: 'Guarda responsável',
    texto: 'O cuidado com o acesso e a guarda faz parte da responsabilidade de manter um acervo.',
    foto: 'hero-02-defesa-residencial',
    alt: 'Imagem editorial sobre guarda responsável',
  },
  {
    titulo: 'Prática responsável',
    texto: 'Na prática esportiva, a responsabilidade também envolve conhecer as regras e o contexto da atividade.',
    foto: 'hero-03-tiro-desportivo-cac',
    alt: 'Imagem editorial sobre a prática esportiva',
  },
  {
    titulo: 'Rastreabilidade',
    texto: 'A identificação de cada exemplar preserva seu vínculo com o registro que o acompanha.',
    foto: 'hero-04-logistica-pce-teca',
    alt: 'Imagem editorial sobre a rastreabilidade do acervo',
  },
];

const ETAPAS = [
  {
    ilustracao: '01-reserva',
    alt: 'Pessoa confirma a reserva do pedido no notebook.',
    titulo: 'Reserva',
    texto: 'A reserva registra o pedido e seu estado inicial. O histórico distingue a confirmação do pagamento da análise documental e da liberação para entrega.',
  },
  {
    ilustracao: '02-autorizacao',
    alt: 'Especialista examina a autorização com uma lupa.',
    titulo: 'Autorização',
    texto: 'A equipe confere a autorização emitida pelo órgão competente. O histórico registra o resultado da análise e indica quando há uma pendência documental.',
  },
  {
    ilustracao: '03-nfe-e-serie',
    alt: 'Nota fiscal e etiqueta de série vinculadas ao estojo.',
    titulo: 'NF-e e série',
    texto: 'O registro fiscal vincula o pedido ao número de série do exemplar, permitindo rastrear a unidade. No ambiente de teste, o comprovante interno não tem validade fiscal.',
  },
  {
    ilustracao: '04-craf-e-gt',
    alt: 'CRAF e Guia de Tráfego lado a lado para conferência.',
    titulo: 'CRAF e GT',
    texto: 'O Certificado de Registro de Arma de Fogo (CRAF) identifica o vínculo com o titular. A Guia de Tráfego (GT) registra a autorização de deslocamento, e a equipe confere a correspondência entre os registros.',
  },
  {
    ilustracao: '05-entrega-pce',
    alt: 'Entrega do estojo lacrado após a confirmação da identidade.',
    titulo: 'Entrega PCE',
    texto: 'A liberação depende da conclusão da análise documental. A confirmação da identidade do titular e o registro da entrega encerram o acompanhamento.',
  },
];

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomePageComponent {
  private readonly api = inject(CatalogoApiService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cenas: Partial<Record<Cena, ScrollTrigger>> = {};
  protected readonly destaques = signal<ArmaResponseDTO[]>([]);

  protected readonly carregando = signal(false);
  protected readonly erro = signal('');
  protected readonly atoAtivo = signal(0);
  protected readonly etapaAtiva = signal(0);
  protected readonly atos = ATOS;
  protected readonly etapas = ETAPAS;
  private readonly fotosProntas = signal<ReadonlySet<number>>(new Set());
  protected readonly fotosDaPerspectiva = linkedSignal<
    { indice: number; pronta: boolean },
    { atual: number; anterior: number | null }
  >({
    source: () => {
      const indice = this.atoAtivo();
      return { indice, pronta: this.fotosProntas().has(indice) };
    },
    computation: ({ indice, pronta }, anterior) => {
      const exibida = anterior?.value ?? { atual: 0, anterior: null };
      return pronta && indice !== exibida.atual ? { atual: indice, anterior: exibida.atual } : exibida;
    },
  });
  protected readonly etapaAtual = computed(() => this.etapas[this.etapaAtiva()]);
  protected readonly formatoPreco = formatarBrl;
  protected readonly referenciaRota = referenciaRota;

  protected readonly marcas = signal<MarcaResponseDTO[]>([]);
  protected readonly erroMarcas = signal(false);

  protected readonly cuidados = [
    {
      arquivo: 'fluxo-rito-legal',
      titulo: 'Documentação organizada',
      texto: 'Documentos e registros reunidos para facilitar a consulta ao histórico.',
    },
    {
      arquivo: 'cofre-guarda-dsa',
      titulo: 'Guarda segura',
      texto: 'O armazenamento seguro faz parte do cuidado com o acervo.',
    },
    {
      arquivo: 'armaria-inspecao-serial',
      titulo: 'Inspeção e rastreabilidade',
      texto: 'A identificação permite relacionar cada exemplar aos seus registros.',
    },
  ];

  constructor() {
    void this.carregar();
    void this.carregarMarcas();
    afterNextRender(() => this.animarRolagem());
  }

  protected selecionarCena(cena: Cena, indice: number): void {
    const perspectivas = cena === 'perspectivas';
    const selecionada = perspectivas ? this.atoAtivo : this.etapaAtiva;
    const momentos = perspectivas ? this.atos.length : this.etapas.length;
    const gatilho = this.cenas[cena];
    if (gatilho) {
      const progresso = (indice + 0.5) / momentos;
      gatilho.scroll(gatilho.start + (gatilho.end - gatilho.start) * progresso);
    }
    selecionada.set(indice);
  }

  protected imagem(arma: ArmaResponseDTO) {
    return arma.imagens.find(({ capa }) => capa) ?? arma.imagens[0];
  }

  protected async prepararFoto(foto: HTMLImageElement, indice: number): Promise<void> {
    await foto.decode().catch(() => undefined);
    if (foto.naturalWidth) {
      this.fotosProntas.update((prontas) => new Set([...prontas, indice]));
    }
  }

  protected async carregarMarcas(): Promise<void> {
    this.erroMarcas.set(false);
    try {
      const { marcas } = await this.api.obterFacetas();
      this.marcas.set(marcas.filter(marca => marca.ativo));
    } catch {
      this.erroMarcas.set(true);
    }
  }

  protected ocultarLogo(id: number): void {
    this.marcas.update(lista => lista.map(marca =>
      marca.id === id ? { ...marca, logomarcaUrl: null } : marca));
  }

  protected async carregar(): Promise<void> {
    if (this.carregando()) return;
    this.erro.set('');
    this.carregando.set(true);
    try {
      this.destaques.set(await this.api.listarDestaques());
    } catch (erro) {
      this.erro.set(extrairMensagemErro(erro, 'Não foi possível carregar os destaques.'));
    } finally {
      this.carregando.set(false);
    }
  }

  private animarRolagem(): void {
    if (!window.matchMedia) return;
    gsap.registerPlugin(ScrollTrigger);
    const raiz = this.host.nativeElement;
    const preferencia = gsap.matchMedia();

    preferencia.add('(prefers-reduced-motion: no-preference)', () => {
      for (const bloco of raiz.querySelectorAll<HTMLElement>('.catalog-head, .care-card')) {
        gsap.fromTo(bloco, { y: 22 }, {
          y: 0,
          duration: 0.45,
          immediateRender: false,
          scrollTrigger: { trigger: bloco, start: 'top 90%', once: true },
        });
      }
    }, raiz);

    const cenaCabeNaTela = '(prefers-reduced-motion: no-preference) and (min-height: 680px)';
    preferencia.add({
      telaLarga: cenaCabeNaTela + ' and (min-width: 1025px)',
      telaMedia: cenaCabeNaTela + ' and (921px <= width <= 1024px)',
      tablet: cenaCabeNaTela + ' and (561px <= width <= 920px)',
      celular: cenaCabeNaTela + ' and (max-width: 560px)',
    }, () => {
      this.cenas.perspectivas = this.fixarCena('perspectivas', this.atoAtivo, this.atos.length);
      this.cenas['rito-legal'] = this.fixarCena('rito-legal', this.etapaAtiva, this.etapas.length);
      const catalogo = raiz.querySelector('#catalogo');
      const observer = catalogo && this.cenas['rito-legal'] && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => ScrollTrigger.refresh())
        : null;
      if (catalogo) observer?.observe(catalogo);

      return () => {
        observer?.disconnect();
        delete this.cenas.perspectivas;
        delete this.cenas['rito-legal'];
      };
    }, raiz);

    this.destroyRef.onDestroy(() => preferencia.revert());
  }

  private fixarCena(cena: Cena, ativa: WritableSignal<number>, momentos: number): ScrollTrigger | undefined {
    const raiz = this.host.nativeElement;
    const painel = raiz.querySelector<HTMLElement>(`#${cena} .story-panel`);
    const cabecalho = raiz.ownerDocument.querySelector('app-public-header header');
    const topo = () => Math.ceil(cabecalho?.getBoundingClientRect().height ?? 0) + 16;
    if (!painel || painel.offsetHeight > window.innerHeight - topo()) return undefined;

    return ScrollTrigger.create({
      trigger: painel,
      pin: true,
      start: () => `top ${topo()}px`,
      end: () => `+=${momentos * window.innerHeight * 0.5}`,
      onUpdate: ({ progress }) => ativa.set(Math.min(momentos - 1, Math.floor(progress * momentos))),
    });
  }

}
