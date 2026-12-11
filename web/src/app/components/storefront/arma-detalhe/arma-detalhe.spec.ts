import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../../../services/auth.service';
import { CartService } from '../../../services/cart.service';
import { PedidoApiService } from '../../../services/pedido-api.service';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { ClienteApiService } from '../../../services/cliente-api.service';
import { ArmaDetalhePageComponent } from './arma-detalhe';
import { referenciaRota } from '../../../utils/referencia-rota';

async function abrirDetalhe(
  referencia: string,
  perfil: 'cliente' | 'admin' | 'visitante' = 'visitante',
  permitidas: number[] = [1],
  restrito = false,
) {
  const armaMock = {
    id: 1,
    sku: 'TAU-G3C',
    nome: 'Pistola Taurus G3c .380 ACP',
    modeloComercial: 'G3c',
    descricao: 'Modelo para porte e defesa.',
    marca: { id: 1, nome: 'Taurus Armas' },
    categoria: { id: 1, nome: 'Pistolas' },
    calibre: {
      id: 1,
      codigoNominal: '.380 ACP',
      nomeComercial: '.380 Auto',
      energiaReferenciaJoules: 290,
    },
    paisFabricacao: { id: 1, nome: 'Brasil' },
    especie: { id: 1, nome: 'PISTOLA', label: 'Pistola' },
    classificacaoLegal: restrito
      ? { id: 2, nome: 'USO_RESTRITO', label: 'Uso restrito' }
      : { id: 1, nome: 'USO_PERMITIDO', label: 'Uso permitido' },
    regimeFuncionamento: {
      id: 2,
      nome: 'SEMIAUTOMATICA',
      label: 'Semiautomática',
    },
    sistemaAcao: { id: 4, nome: 'STRIKER_FIRED', label: 'Striker Fired' },
    tipoAlimentacao: {
      id: 1,
      nome: 'CARREGADOR_DESTACAVEL',
      label: 'Carregador destacável',
    },
    tipoAlma: { id: 1, nome: 'RAIADA', label: 'Raiada' },
    quantidadeRaias: 6,
    sentidoRaias: { id: 1, nome: 'DEXTROGIRA', label: 'Dextrógira' },
    materialArmacao: { id: 1, nome: 'Polímero' },
    materialCanoFerrolho: { id: 1, nome: 'Aço carbono' },
    acabamento: { id: 1, nome: 'Tenox preto' },
    sistemaMira: null,
    capacidadeTiros: 12,
    quantidadeCarregadoresInclusos: 3,
    comprimentoCanoMm: 81,
    comprimentoCanoPol: 3.2,
    comprimentoTotalMm: 159,
    alturaMm: 128,
    larguraMm: 30,
    pesoDesmuniciadaGramas: 620,
    pesoGatilhoGf: 2500,
    possuiTrilhoPicatinny: true,
    destreza: { id: 1, nome: 'AMBIDESTRA', label: 'Ambidestra' },
    preco: 5890,
    quantidadeEstoque: 3,
    emEstoque: true,
    mecanismosSeguranca: [],
    perfisHabilitados: [],
    imagens: [
      {
        id: 10,
        url: '/primeira.webp',
        textoAlternativo: 'Vista principal',
        ordem: 0,
        capa: true,
      },
      {
        id: 11,
        url: '/segunda.webp',
        textoAlternativo: 'Vista alternativa',
        ordem: 1,
        capa: false,
      },
    ],
  };

  const clienteApi = {
    listarDesejos: vi.fn().mockResolvedValue([]),
    favoritar: vi.fn().mockResolvedValue(undefined),
    desfavoritar: vi.fn().mockResolvedValue(undefined),
  };
  const usuario = { usuarioId: 1 };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: { data: {}, paramMap: new Map([['slug', referencia]]) },
          paramMap: of(new Map([['slug', referencia]])),
        },
      },
      {
        provide: AuthService,
        useValue: {
          usuario: () => (perfil === 'visitante' ? null : usuario),
          isAuthenticated: () => perfil !== 'visitante',
          isAdmin: () => perfil === 'admin',
          trocaSenhaObrigatoria: () => false,
        },
      },
      {
        provide: CatalogoApiService,
        useValue: {
          buscarDetalhe: vi.fn().mockResolvedValue(armaMock),
          listarAvaliacoes: vi
            .fn()
            .mockResolvedValue({ totalAvaliacoes: 0, mediaNotas: 0 }),
          paginaAvaliacoes: vi
            .fn()
            .mockResolvedValue({ content: [], page: 0, totalPages: 0 }),
        },
      },
      { provide: ClienteApiService, useValue: clienteApi },
      { provide: PedidoApiService, useValue: { consultarAptidaoCarrinho: vi.fn().mockResolvedValue(permitidas) } },
    ],
  });

  const fixture = TestBed.createComponent(ArmaDetalhePageComponent);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return { fixture, clienteApi, tela: fixture.nativeElement as HTMLElement };
}

describe('Detalhe da Arma', () => {
  it.each(['1', referenciaRota('Modelo de referência', 1)])(
    'abre o mesmo registro pela referência %s',
    async (referencia) => {
      localStorage.clear();
      const { fixture, tela: el } = await abrirDetalhe(referencia, 'cliente');
      const cart = TestBed.inject(CartService);
      cart.limpar();

      expect(
        TestBed.inject(CatalogoApiService).buscarDetalhe,
      ).toHaveBeenCalledWith(1);
      expect(el.textContent).toContain('5.890,00');
      expect(el.textContent).toContain('3 unidade(s)');

      const localizarBotao = () => Array.from(el.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Adicionar ao carrinho'),
      );
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(localizarBotao()).toBeTruthy();
      });
      const addBtn = localizarBotao();
      expect(el.textContent).not.toContain('Entender as etapas da aquisição');
      addBtn!.click();
      fixture.detectChanges();

      expect(cart.totalItens()).toBe(1);
      expect(el.querySelector('a[href="/carrinho"]')).toBeTruthy();
      expect(el.querySelector('a[href="/checkout"]')).toBeTruthy();
      cart.limpar();
    },
  );

  it('alterna a foto sem perder o controle de favoritos sobre a imagem', async () => {
    const { fixture, clienteApi, tela } = await abrirDetalhe('1', 'cliente');
    const galeria = tela.querySelector('.galeria')!;
    const favorito = galeria.querySelector<HTMLButtonElement>(
      '.foto button[aria-pressed]',
    )!;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(favorito.disabled).toBe(false);
    });
    expect(favorito.getAttribute('aria-pressed')).toBe('false');

    galeria
      .querySelector<HTMLButtonElement>(
        'button[aria-label="Mostrar imagem 2"]',
      )!
      .click();
    fixture.detectChanges();
    expect(galeria.querySelector('.foto img')?.getAttribute('alt')).toBe(
      'Vista alternativa',
    );

    favorito.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(favorito.getAttribute('aria-pressed')).toBe('true');
    });
    expect(clienteApi.favoritar).toHaveBeenCalledWith(1);

    favorito.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(favorito.getAttribute('aria-pressed')).toBe('false');
    });
    expect(clienteApi.desfavoritar).toHaveBeenCalledWith(1);
  });

  it.each(['admin', 'visitante'] as const)(
    'não apresenta o favorito para %s',
    async (perfil) => {
      const { tela } = await abrirDetalhe('1', perfil);
      expect(tela.querySelector('.foto .favorito')).toBeNull();
    },
  );

  it('bloqueia o carrinho e direciona uma conta pendente à orientação do modelo restrito', async () => {
    const { fixture, tela } = await abrirDetalhe('1', 'cliente', [], true);
    const cart = TestBed.inject(CartService);
    cart.limpar();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(tela.textContent).toContain('Entender as etapas da aquisição');
    });
    expect(tela.textContent).not.toContain('Adicionar ao carrinho');
    expect(tela.textContent).not.toContain('Comprar agora');
    const ficha = fixture.componentInstance.arma()!;
    fixture.componentInstance.adicionarAoCarrinho(ficha);
    await fixture.componentInstance.comprarAgora(ficha);
    expect(cart.totalItens()).toBe(0);
    const selo = tela.querySelector<HTMLAnchorElement>('.ed-badge-terracotta')!;
    const destino = new URL(selo.href, 'http://localhost');
    expect(destino.pathname).toBe('/como-funciona');
    expect(destino.searchParams.get('arma')).toBe(referenciaRota(ficha.nome, ficha.id));
  });

});
