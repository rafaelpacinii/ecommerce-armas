import { expect, test } from '@playwright/test';

const origem = 'http://localhost';
const usuario = { usuarioId: 1, pessoaId: 1, nomeCompleto: 'Ana Lima', email: 'ana@example.org',
  emailVerificado: false, perfis: ['CLIENTE'] };
const opcao = { id: 1, label: 'Registro' };
const respostas: Record<string, unknown> = {
  '/config.json': { apiUrl: '/api' },
  '/api/auth/refresh': { usuario, accessToken: 'fixture', expiresIn: 3600 },
  '/api/auth/email/disponibilidade': { email: true },
  '/api/clientes/me': { ...usuario, categoriaAdquirente: opcao, telefones: [
    { ddd: '63', numero: '900000000', tipoTelefone: opcao, principal: true },
  ] },
  '/api/clientes/me/credenciais': [{ id: 2, tipoCredencial: opcao, statusValidacao: { id: 1, label: 'Pendente' },
    numeroCredencial: 'TESTE', orgaoEmissor: { label: 'Emissor' }, ufOuRegiaoMilitar: 'TO' }],
  '/api/clientes/me/enderecos': [{ id: 1, apelido: 'Residência', municipio: {nome: 'Palmas', uf: 'TO'},
    logradouro: 'Rua de teste', numero: '42', bairro: 'Centro', cep: '77000000', principal: true }],
  '/api/catalogo/dominios': { tiposCredencial: [opcao], orgaosReguladores: [opcao], tiposEndereco: [opcao] },
  '/api/localidades/estados': [{sigla: 'TO', nome: 'Tocantins'}],
  '/api/desejos/pagina': { content: [{ id: 1, nome: 'Modelo de exemplo', calibre: {codigoNominal: 'A'},
    imagens: [{capa: true, url: '/images/brand/logo-primary.svg'}]}], totalElements: 1, totalPages: 1, page: 0 },
};

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`account sections fit at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await page.addInitScript(() => localStorage.setItem('armas_gate_legal_aceito_v1', '1'));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origem) return route.abort();
      const path = url.pathname;
      if (path in respostas || path.startsWith('/api/')) return route.fulfill({json: respostas[path] ?? []});
      return route.fulfill({path: 'dist/web/browser' + (route.request().isNavigationRequest() ? '/index.html' : path)});
    });
    for (const secao of ['dados-pessoais', 'credenciais', 'credenciais/novo', 'enderecos', 'enderecos/novo', 'favoritos']) {
      await page.goto(origem + '/minhas-compras/' + secao);
      const conteudo = page.locator('.conteudo');
      await expect(conteudo.locator('.ed-card').first()).toBeVisible();
      if (secao === 'dados-pessoais') {
        const cards = conteudo.locator('.ed-card');
        await expect(cards).toHaveCount(4);
        const estilos = await cards.evaluateAll(items => items.map(card => {
          const titulo = getComputedStyle(card.querySelector('h2,h3')!);
          return [getComputedStyle(card).padding, titulo.fontSize, titulo.margin, titulo.borderBottom].join('|');
        }));
        expect(new Set(estilos).size).toBe(1);
      } else if (secao === 'favoritos') {
        await expect(conteudo.locator('.capa img')).toBeVisible();
      } else if (secao.endsWith('/novo')) {
        await expect(conteudo.locator('form.formulario-conta')).toBeVisible();
      } else {
        await expect(conteudo.locator('article.item-conta')).toBeVisible();
      }
      await page.evaluate(() => document.fonts.ready);
      expect(await conteudo.evaluate(el => el.scrollWidth - el.clientWidth), secao).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), secao).toBeLessThanOrEqual(width);
    }
  });
}
