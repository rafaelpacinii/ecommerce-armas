import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { referenciaRota } from '../../../utils/referencia-rota';
import { HomePageComponent } from './home';

const destaques = [
  {
    id: 1, nome: 'Modelo A', modeloComercial: 'A', marca: { nome: 'São Luís' },
    categoria: { id: 10, nome: 'Categoria A' }, calibre: { codigoNominal: 'A' },
    preco: 10, classificacaoLegal: { id: 1, label: 'Uso permitido' }, imagens: [],
  },
  {
    id: 2, nome: 'Modelo B', modeloComercial: 'B', marca: { nome: 'Outra marca' },
    categoria: { id: 11, nome: 'Categoria B' }, calibre: { codigoNominal: 'B' },
    preco: 20, classificacaoLegal: { id: 2, label: 'Uso restrito' }, imagens: [],
  },
];

async function renderizarHome(listarDestaques = vi.fn().mockResolvedValue(destaques)) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: CatalogoApiService, useValue: { listarDestaques } }],
  });
  const fixture = TestBed.createComponent(HomePageComponent);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return { fixture, tela: fixture.nativeElement as HTMLElement };
}

describe('Página inicial', () => {
  it('associa cada etapa à sua ilustração e descrição', async () => {
    const { tela } = await renderizarHome();
    const imagens = [...tela.querySelectorAll<HTMLImageElement>('.legal-stage img')];
    expect(imagens.map(img => img.getAttribute('src'))).toEqual(
      ['01-reserva', '02-autorizacao', '03-nfe-e-serie', '04-craf-e-gt', '05-entrega-pce'].map(nome => `/images/rito-legal/${nome}.svg`));
    expect(imagens.every(img => img.alt.trim())).toBe(true);
  });

  it('exibe todos os destaques da API e o link para o catálogo completo', async () => {
    const { tela } = await renderizarHome();
    const secao = tela.querySelector('#catalogo')!;
    expect([...secao.querySelectorAll('article h3')].map((titulo) => titulo.textContent.trim()))
      .toEqual(['Modelo A', 'Modelo B']);
    expect(secao.querySelector('a[href="/armas/' + referenciaRota('Modelo A', 1) + '"]')).toBeTruthy();
    expect(secao.querySelector('a[href="/catalogo"]')?.textContent.trim()).toBe('Ver catálogo completo');
    expect(secao.querySelector('input, button')).toBeNull();
  });

  it('exibe uma mensagem quando não há destaques', async () => {
    const { tela } = await renderizarHome(vi.fn().mockResolvedValue([]));
    expect(tela.querySelector('#catalogo')?.textContent).toContain('Nenhum modelo em destaque.');
    expect(tela.querySelector('#catalogo article')).toBeNull();
  });

  it('atualiza as perspectivas e as etapas legais a partir dos controles', async () => {
    const { fixture, tela } = await renderizarHome();
    const imagens = Array.from(tela.querySelectorAll('#perspectiva-imagem img'));
    const perspectiva = tela.querySelectorAll<HTMLButtonElement>('.view-row button')[1];
    perspectiva.click();
    const etapa = tela.querySelectorAll<HTMLButtonElement>('.legal-controls button')[2];
    etapa.click();
    fixture.detectChanges();

    expect(perspectiva.getAttribute('aria-pressed')).toBe('true');
    const descricoes = Array.from(tela.querySelectorAll('#perspectiva-descricao p:not([aria-hidden])'));
    expect(descricoes).toHaveLength(1);
    expect(descricoes[0].textContent).toContain('prática esportiva');
    expect(Array.from(tela.querySelectorAll('#perspectiva-imagem img'))).toEqual(imagens);
    expect(etapa.getAttribute('aria-pressed')).toBe('true');
    const etapaVisivel = tela.querySelector('#etapa-detalhe .legal-stage:not([aria-hidden])');
    expect(etapaVisivel?.querySelector('h3')?.textContent).toContain('NF-e e série');
    expect(etapaVisivel?.textContent).toContain('não tem validade fiscal');
    expect(tela.querySelector('.legal-announcement')?.textContent).toContain('NF-e e série');
  });

  it('permite recarregar os destaques após uma falha', async () => {
    const listarDestaques = vi.fn().mockRejectedValueOnce(new Error('Rede indisponível'))
      .mockResolvedValueOnce(destaques);
    const { fixture, tela } = await renderizarHome(listarDestaques);
    expect(tela.querySelector('#catalogo [role="alert"]')?.textContent).toContain('Rede indisponível');
    tela.querySelector<HTMLButtonElement>('#catalogo button')!.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(tela.querySelectorAll('.catalog-card')).toHaveLength(2);
    });
    expect(listarDestaques).toHaveBeenCalledTimes(2);
  });
});
