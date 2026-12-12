import { expect, test } from '@playwright/test';
import { modulos } from '../src/app/models/auth.model';

const origem = 'http://localhost';
const usuario = {
  pessoaId: 1,
  nomeCompleto: 'Equipe',
  perfis: ['ADMINISTRADOR'],
  permissoes: modulos.map((m) => m.id),
  administradorGeral: true,
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('armas_gate_legal_aceito_v1', '1'));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origem) return route.abort();
    const path = url.pathname;
    if (path === '/config.json') return route.fulfill({ json: { apiUrl: '/api' } });
    if (path === '/api/auth/refresh')
      return route.fulfill({ json: { usuario, accessToken: 'fixture', expiresIn: 3600 } });
    if (path === '/api/admin/equipe') return route.fulfill({ json: [{ ...usuario, id: 1, ativo: true }] });
    if (path.startsWith('/api/')) return route.fulfill({ json: [] });
    const arquivo = route.request().isNavigationRequest() ? '/index.html' : path;
    return route.fulfill({ path: 'dist/web/browser' + arquivo });
  });
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`menu e ilustrações em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(origem + '/admin/equipe');
    await page.getByText('Ver permissões').click();
    await expect(page.getByRole('switch').first()).toBeDisabled();
    if (width <= 960) await page.getByLabel('Abrir menu administrativo').click();
    const links = page.locator('.side-link:visible');
    await expect(links).toHaveCount(12);
    await page.evaluate(() => document.fonts.ready);
    const falhas = await links.evaluateAll((items) =>
      items.flatMap((item) => {
        const label = item.querySelector('.side-label')!;
        const before = label.getBoundingClientRect();
        item.classList.add('nav-active');
        const after = label.getBoundingClientRect();
        return getComputedStyle(label).whiteSpace !== 'nowrap' ||
          label.scrollWidth > label.clientWidth ||
          before.height !== after.height ||
          before.x !== after.x
          ? [label.textContent]
          : [];
      }),
    );
    expect(falhas).toEqual([]);
    await page.goto(origem);
    const imagens = page.locator('.legal-stage img');
    await expect(imagens).toHaveCount(5);
    await imagens.evaluateAll((imgs) => Promise.all(imgs.map((img) => (img as HTMLImageElement).decode())));
    expect(
      await imagens.evaluateAll((imgs) =>
        imgs.every((img) => {
          const box = img.getBoundingClientRect();
          return box.width > 0 && Math.abs(box.width * 0.75 - box.height) < 1;
        }),
      ),
    ).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('salva uma seleção parcial e atualiza o resumo do integrante', async ({ page }) => {
  const integrante = {
    id: 2, nomeCompleto: 'Integrante', ativo: true, administradorGeral: false, permissoes: [],
  };
  await page.route('**/api/admin/equipe', route => route.fulfill({ json: [
    { ...usuario, id: 1, ativo: true }, integrante,
  ] }));
  await page.route('**/api/admin/equipe/2/permissoes', route =>
    route.fulfill({ json: { ...integrante, ...route.request().postDataJSON() } }));
  await page.goto(origem + '/admin/equipe');
  const card = page.getByRole('article').filter({ hasText: 'Integrante' });
  await card.getByText('Ver permissões').click();
  await card.getByRole('switch', { name: 'Cupons' }).click();
  const envio = page.waitForRequest('**/api/admin/equipe/2/permissoes');
  await card.getByText('Salvar permissões').click();
  const pedido = await envio;
  expect(pedido.method()).toBe('PUT');
  expect(pedido.postDataJSON()).toEqual({ permissoes: ['COMERCIAL_CUPONS'] });
  await expect(card.getByText('Cupons', { exact: true })).toBeVisible();
  await expect(card.getByRole('switch')).toHaveCount(0);
});

test('mantém a altura da etapa com movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(origem);
  const detalhe = page.locator('.legal-detail');
  await expect(detalhe).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const altura = await detalhe.evaluate(el => el.clientHeight);
  for (const botao of await page.locator('.legal-controls button').all()) {
    await botao.click();
    await expect(botao).toHaveAttribute('aria-pressed', 'true');
    expect(await detalhe.evaluate(el => el.clientHeight)).toEqual(altura);
    expect(await detalhe.evaluate(el => el.getAnimations({ subtree: true }).length)).toEqual(0);
  }
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`feedback de convite em ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 740});
    await page.emulateMedia({ reducedMotion: width === 375 ? 'reduce' : 'no-preference' });
    await page.route('**/api/auth/convites', route => route.fulfill({json: {emailEnviado: true}}));
    await page.goto(origem + '/admin/equipe/novo');
    await page.locator('input[type=email]').fill('teste@example.org');
    const enviar = page.getByRole('button', {name: 'Gerar convite'});
    await enviar.click();
    const dialog = page.getByRole('dialog', {name: 'Operação concluída'});
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'OK' })).toBeFocused();
    await expect(dialog.locator('form')).toHaveCSS('transform-origin', /px/);
    const animacao = await dialog.locator('form').evaluate(el => getComputedStyle(el).animationName);
    if (width === 375) expect(animacao).toBe('none');
    else expect(animacao).toContain('modal-pop');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (width === 320) await page.keyboard.press('Escape');
    else if (width === 768) await page.keyboard.press('Enter');
    else await dialog.getByRole('button').click();
    await expect(dialog).toBeHidden();
    await expect(enviar).toBeFocused();
  });
}

test('erro de convite mantém os dados e devolve o foco', async ({ page }) => {
  await page.route('**/api/auth/convites', route =>
    route.fulfill({status: 409, json: { detail: 'Convite já emitido.' }}));
  await page.goto(origem + '/admin/equipe/novo');
  const email = page.locator('input[type=email]');
  await email.fill('teste@example.org');
  const enviar = page.getByRole('button', {name: 'Gerar convite'});
  await enviar.click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toHaveAccessibleDescription('Convite já emitido.');
  await dialog.getByRole('button', {name: 'OK'}).click();
  await expect(enviar).toBeFocused();
  await expect(email).toHaveValue('teste@example.org');
});

test('galeria permite arrastar, reordenar e remover em telas pequenas', async ({ page }) => {
  let count = 0;
  await page.route('**/api/arquivos/upload/armas', route =>
    route.fulfill({ status: 201, json: { url: '/arquivos/armas/' + (++count) + '.png' } }));
  await page.route('http://localhost/arquivos/armas/*', route =>
    route.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64') }));
  await page.goto(origem + '/admin/armas/novo');
  await page.locator('input[type=file]').setInputFiles(['a', 'b'].map(name =>
    ({ name: name + '.png', mimeType: 'image/png', buffer: Buffer.from(name) })));
  const photos = page.locator('.img-card img');
  await expect(photos).toHaveCount(2);
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.locator('.galeria-admin').evaluate(el =>
      el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth)).toBe(true);
  }
  await photos.first().scrollIntoViewIfNeeded();
  const start = (await photos.first().boundingBox())!;
  const end = (await photos.last().boundingBox())!;
  await page.mouse.move(start.x + 40, start.y + 40);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width / 2, end.y + 40, { steps: 20 });
  await page.mouse.up();
  await expect(photos.first()).toHaveAttribute('src', '/arquivos/armas/2.png');
  await page.getByLabel('Remover imagem 1').click();
  await expect(photos).toHaveCount(1);
  await expect(page.locator('.img-card .ed-badge')).toHaveText('Capa');
});

test('nova marca ativa aparece na página inicial com a imagem enviada', async ({ page }) => {
  const pais = { id: 1, nome: 'Brasil' };
  const url = '/arquivos/marcas/nova.png';
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');
  const marcas: Record<string, unknown>[] = [];
  await page.route('**/api/admin/paises', route => route.fulfill({ json: [pais] }));
  await page.route('**/api/arquivos/upload/marcas', route => route.fulfill({ status: 201, json: { url } }));
  await page.route(origem + url, route => route.fulfill({ contentType: 'image/png', body: png }));
  await page.route('**/api/admin/marcas', route => {
    if (route.request().method() === 'GET') return route.fulfill({ json: marcas });
    const marca = { ...route.request().postDataJSON(), id: 10, paisOrigem: pais, versao: 0 };
    marcas.push(marca);
    return route.fulfill({ status: 201, json: marca });
  });
  await page.route('**/api/catalogo/filtros', route => route.fulfill({ json: { marcas, categorias: [] } }));
  await page.goto(origem + '/admin/marcas');
  await page.getByText('Nova marca', { exact: true }).click();
  await page.locator('[formControlName="nome"]').fill('Marca Nova');
  await page.locator('[formControlName="razaoSocial"]').fill('Marca Nova Ltda');
  await page.locator('#marca-pais').selectOption({ label: pais.nome });
  await page.locator('input[type=file]').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Salvar marca' }).click();
  await expect(page).toHaveURL(origem + '/admin/marcas');
  expect(marcas[0]).toMatchObject({ ativo: true, garantiaPadraoMeses: 12, logomarcaUrl: url });
  await page.goto(origem);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const logo = page.getByRole('img', { name: 'Marca Nova' });
  await expect(logo).toHaveAttribute('src', url);
  await logo.scrollIntoViewIfNeeded();
  await logo.evaluate(el => (el as HTMLImageElement).decode());
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await logo.evaluate(el => el.getBoundingClientRect().right <= innerWidth)).toBe(true);
  }
});

test('central e painel exibem a fila e as notificações em todas as larguras', async ({ page }) => {
  const item = {id: 1, titulo: 'Cliente de teste', grupo: 'Credenciais de clientes', entidadeId: 8,
    rotaDestino: '/admin/clientes/cliente-8/detalhes', lida: false};
  await page.route('**/api/admin/dashboard/resumo', route => route.fulfill({json: {
    credenciaisAguardandoAnalise: 1, filaPrioritaria: [], receitaConfirmada: 0,
  }}));
  await page.route('**/api/admin/notificacoes', route => route.fulfill({json: {naoLidas:1,notificacoes:[item]}}));
  await page.route('**/api/admin/pendencias-abertas', route => route.fulfill({json:[item]}));
  await page.goto(origem + '/admin');
  await expect(page.locator('app-admin-dashboard-page app-pendencias a')).toHaveAttribute('href', item.rotaDestino);
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({width,height:800});
    const painel = page.locator('#central-admin');
    await page.getByRole('button',{name:/Central de notificações/}).click();
    await painel.getByRole('button',{name:/Em aberto/}).click();
    await expect(painel.getByText(item.titulo)).toBeVisible();
    await painel.getByRole('button',{name:/Notificações recentes/}).click();
    await expect(painel.getByRole('link')).toHaveAttribute('href',item.rotaDestino);
    expect(await painel.evaluate(el => el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(painel).toBeHidden();
  }
});
