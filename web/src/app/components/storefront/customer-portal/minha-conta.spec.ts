import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { ComprasApiService } from '../../../services/compras-api.service';
import { type Resumo } from '../../../models/pedido-catalogo.model';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { AuthService } from '../../../services/auth.service';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { ClienteApiService } from '../../../services/cliente-api.service';
import { PedidoApiService } from '../../../services/pedido-api.service';
import { ContaDoTitularComponent } from './conta-do-titular';
import { MinhaContaPageComponent } from './minha-conta';
import { By } from '@angular/platform-browser';
import { redirecionamentosPublicos } from '../../../resolvers/rotas-compatibilidade';
import { CredencialFormPageComponent } from './credencial-form';
import { rotasMinhaConta } from '../../../resolvers/minha-conta.routes';
import { referenciaRota } from '../../../utils/referencia-rota';

describe('Account data and saved items', () => {
  async function setup(
    pedidosCatalogo: Resumo[] = [],
    caminho = '/minha-conta',
    autenticado = true,
    senhaObrigatoria = false,
  ) {
    const usuario = signal({ usuarioId: 1, emailVerificado: true, nomeCompleto: 'Pessoa um' });
    const trocaSenhaObrigatoria = signal(senhaObrigatoria);
    const alterarSenha = vi.fn().mockImplementation(() => {
      trocaSenhaObrigatoria.set(false);
      return Promise.resolve();
    });
    const cliente = {
      obterPerfil: vi.fn().mockResolvedValue(null),
      atualizarCredencial: vi.fn().mockResolvedValue({}),
      adicionarCredencial: vi.fn().mockResolvedValue({}),
      listarCredenciais: vi.fn().mockResolvedValue([]),
      listarEnderecos: vi.fn().mockResolvedValue([{
        id: 12, apelido: 'Local cadastrado', destinatario: 'Pessoa da fixture',
        cep: '77000000', logradouro: 'Rua da fixture', numero: '42', bairro: 'Centro',
        municipio: { uf: 'TO', nome: 'Palmas' }, tipoEndereco: { id: 1 },
        possuiCofreHomologado: false, principal: true,
      }]),
      listarDesejos: vi.fn().mockResolvedValue([{ id: 1, nome: 'Item de exemplo', calibre: { codigoNominal: 'A' } }]),
      desfavoritar: vi.fn(),
    };
    const pedido = { paginaMeusPedidos: vi.fn().mockResolvedValue({ content: [], totalPages: 0 }) };
    await TestBed.configureTestingModule({
      providers: [
        provideRouter([
          ...redirecionamentosPublicos,
          { path: 'minha-conta', children: rotasMinhaConta },
          { path: 'login', component: MinhaContaPageComponent },
        ]),
        { provide: AuthService, useValue: {
          usuario: autenticado ? usuario : signal(null),
          isAuthenticated: () => autenticado,
          isAdmin: () => false,
          trocaSenhaObrigatoria,
          alterarSenha,
        } },
        { provide: ClienteApiService, useValue: cliente },
        { provide: PedidoApiService, useValue: pedido },
        { provide: CatalogoApiService, useValue: {
          listarEstados: vi.fn().mockResolvedValue([]),
          obterDominios: vi.fn().mockResolvedValue({
            tiposCredencial: [{ id: 2, label: 'Registro' }], orgaosReguladores: [{ id: 1, label: 'Emissor' }],
          }),
        } },
        { provide: ComprasApiService, useValue: {
          listar: vi.fn().mockResolvedValue({ pedidos: pedidosCatalogo, total: pedidosCatalogo.length }),
        } },
      ],
    }).compileComponents();
    const harness = await RouterTestingHarness.create(caminho);
    const fixture = harness.fixture;
    await fixture.whenStable();
    fixture.detectChanges();
    return { usuario, cliente, fixture, harness, pedido, alterarSenha };
  }

  it.each([
    ['meus-pedidos', 'Meus pedidos'],
    ['dados-pessoais', 'Dados pessoais'],
    ['credenciais', 'Credenciais CR / Funcional'],
    ['enderecos', 'Endereços de guarda (DSA)'],
    ['favoritos', 'Favoritos'],
  ])('renders %s on a direct visit and marks its navigation link', async (caminho, titulo) => {
    const url = '/minha-conta/' + caminho;
    const { fixture, pedido } = await setup([], url);
    expect(TestBed.inject(Router).url).toBe(url);
    expect(fixture.nativeElement.querySelector('#conta-titulo').textContent.trim()).toBe(titulo);
    expect(fixture.nativeElement.querySelector('a[aria-current="page"]').getAttribute('href')).toBe(url);
    expect(pedido.paginaMeusPedidos).toHaveBeenCalledTimes(caminho === 'meus-pedidos' ? 1 : 0);
  });

  it('redirects old links and follows the account navigation', async () => {
    const { fixture } = await setup([], '/minha-conta?secao=perfil&origem=teste');
    expect(TestBed.inject(Router).url).toBe('/minha-conta/dados-pessoais?origem=teste');
    fixture.nativeElement.querySelector('a[href="/minha-conta/favoritos"]').click();
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/minha-conta/favoritos');
  });

  it('preserves the private destination when login is required', async () => {
    const destino = '/minha-conta/dados-pessoais';
    const { cliente } = await setup([], destino, false);
    const router = TestBed.inject(Router);
    expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe(destino);
    expect(cliente.obterPerfil).not.toHaveBeenCalled();
  });

  it.each([false, true])('changes the password inside personal data (required: %s)', async (senhaObrigatoria) => {
    const destino = '/minha-conta/dados-pessoais';
    const { cliente, fixture, alterarSenha } = await setup(
      [], senhaObrigatoria ? '/minha-conta/credenciais' : destino, true, senhaObrigatoria,
    );
    expect(TestBed.inject(Router).url).toBe(destino);
    const tela = fixture.nativeElement as HTMLElement;
    expect(cliente.obterPerfil).toHaveBeenCalledTimes(senhaObrigatoria ? 0 : 1);
    expect(Boolean(tela.querySelector('nav[aria-label="Seções da conta"]'))).toBe(!senhaObrigatoria);

    const form = tela.querySelector<HTMLFormElement>('section[aria-label="Alterar senha"] form')!;
    for (const [nome, valor] of Object.entries({
      senhaAtual: 'senha-atual-fixture',
      novaSenha: 'senha-nova-fixture',
      confirmacao: 'senha-nova-fixture',
    })) {
      const input = form.querySelector<HTMLInputElement>(`[formControlName="${nome}"]`)!;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    }
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(alterarSenha).toHaveBeenCalledOnce();
    expect(TestBed.inject(Router).url).toBe(destino);
    expect(TestBed.inject(FeedbackModalService).atual()?.mensagem).toContain('Senha atualizada');
    expect(form.querySelector<HTMLInputElement>('[autocomplete="current-password"]')?.value).toBe('');
    expect(cliente.obterPerfil).toHaveBeenCalledOnce();
  });

  it('preserves the address editor return to checkout', async () => {
    const { fixture } = await setup([], '/minha-conta/enderecos/novo?origem=checkout');
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('#conta-titulo')?.textContent).toContain('Novo endereço de guarda');
    expect(page.querySelector('a[aria-current="page"]')?.getAttribute('href')).toBe('/minha-conta/enderecos');
    expect(page.querySelector('.acoes a[href="/checkout"]')).toBeTruthy();
  });

  it('links to a stable address reference and reloads its owned record', async () => {
    const { fixture, harness } = await setup([], '/minha-conta/enderecos');
    const destino = '/minha-conta/enderecos/' + referenciaRota('endereco', 12);
    expect(fixture.nativeElement.querySelector(`a[href="${destino}"]`)).toBeTruthy();
    await harness.navigateByUrl(destino);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(TestBed.inject(Router).url).toBe(destino);
    expect(fixture.nativeElement.textContent).toContain('Editar endereço de guarda');
    await vi.waitFor(() => {
      fixture.detectChanges();
      const campo = fixture.nativeElement.querySelector('input[placeholder="Ex.: residência principal"]');
      expect(campo?.value).toBe('Local cadastrado');
    });
  });

  it('shows a catalog order in the normal account history', async () => {
    const id = '11111111-1111-4111-8111-111111111111';
    const { fixture } = await setup([{
      id, perfil: 'CIDADAO', modalidade: 'RETIRADA', etapa: 'RETIRADA_CONCLUIDA',
      pagamento: 'CONFIRMADO', criadoEm: '2026-12-09T12:00:00Z', atualizadoEm: '2026-12-09T12:30:00Z',
    }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[href="/minha-conta/meus-pedidos/' + id + '/detalhes"]')).toBeTruthy();
    expect(fixture.nativeElement.textContent).not.toContain('Nenhum pedido registrado');
  });

  it('links firearm orders to payment and compliance dossier pages', async () => {
    const usuario = signal({usuarioId: 1, emailVerificado: true, nomeCompleto: 'Pessoa um'});
    const pedido = {
      paginaMeusPedidos: vi.fn().mockResolvedValue({
        content: [{
          id: 42,
          codigoPedido: 'PED-2026-100042',
          criadoEm: '2026-12-09T12:00:00Z',
          status: { id: 1, nome: 'AGUARDANDO_PAGAMENTO', label: 'Aguardando pagamento' },
          itens: [{ id: 1, nomeArma: 'Pistola Taurus G3c', quantidade: 1 }],
        }],
        page: 0,
        totalPages: 1,
        totalElements: 1,
      }),
    };
    await TestBed.configureTestingModule({
      imports: [MinhaContaPageComponent],
      providers: [
        provideRouter([
          ...redirecionamentosPublicos,]),
        { provide: AuthService, useValue: { usuario, isAuthenticated: () => true, trocaSenhaObrigatoria: () => false } },
        { provide: ClienteApiService, useValue: { listarDesejos: vi.fn().mockResolvedValue([]) } },
        { provide: PedidoApiService, useValue: pedido },
        { provide: CatalogoApiService, useValue: {} },
        { provide: ComprasApiService, useValue: { listar: vi.fn().mockResolvedValue({pedidos: [], total: 0}) } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(MinhaContaPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('a[href="/minha-conta/meus-pedidos/PED-2026-100042/pagamento"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/minha-conta/meus-pedidos/PED-2026-100042/detalhes"]')).toBeTruthy();
  });

  it('keeps a saved item on failure and confirms removal once per successful request', async () => {
    const { cliente, fixture } = await setup([], '/minha-conta/favoritos');
    const portal = fixture.debugElement.query(By.directive(ContaDoTitularComponent)).componentInstance as ContaDoTitularComponent;
    cliente.desfavoritar.mockRejectedValueOnce(new Error('Rede indisponível'));
    await portal.removerFavorito(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Item de exemplo');
    expect(TestBed.inject(FeedbackModalService).atual()?.mensagem).toContain('Rede indisponível');
    let finish!: () => void;
    cliente.desfavoritar.mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve; }));
    const removal = portal.removerFavorito(1);
    await portal.removerFavorito(1);
    expect(cliente.desfavoritar).toHaveBeenCalledTimes(2);
    expect(portal.favoritos()).toHaveLength(1);
    finish();
    await removal;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum modelo salvo.');
    expect(portal.totalElementosFavoritos()).toBe(0);
    expect(portal.totalPaginasFavoritos()).toBe(0);
  });

  it('discards late results when the account changes', async () => {
    const { cliente, fixture, usuario, harness } = await setup();
    let finish!: (items: unknown[]) => void;
    cliente.listarDesejos.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    await harness.navigateByUrl('/minha-conta/favoritos');
    usuario.set({usuarioId: 2, emailVerificado: true, nomeCompleto: 'Pessoa dois'});
    fixture.detectChanges();
    finish([{id: 1, nome: 'Registro privado', calibre: {codigoNominal: 'A'}}]);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Pessoa dois');
    expect(fixture.nativeElement.textContent).not.toContain('Registro privado');
  });

  it('preserves query and fragment on nested account aliases', async () => {
    const { fixture } = await setup([], '/minhas-compras/enderecos/novo?origem=checkout#local');
    expect(TestBed.inject(Router).url).toBe('/minha-conta/enderecos/novo?origem=checkout#local');
    expect(fixture.nativeElement.querySelector('.acoes a[href="/checkout"]')).toBeTruthy();
    for (const [field, raw, masked] of [['cep', '77.000-000', '77000-000'], ['codigoIbge', '12abc345678', '1234567']]) {
      const input = fixture.nativeElement.querySelector('[formControlName="' + field + '"]');
      input.value = raw;
      input.dispatchEvent(new Event('input'));
      expect(input.value).toBe(masked);
    }
  });

  it('returns the same credential to review after an edit', async () => {
    const { fixture, cliente, harness } = await setup();
    cliente.listarCredenciais.mockResolvedValue([{
      id: 11, tipoCredencial: {id: 2}, orgaoEmissor: {id: 1}, numeroCredencial: 'CAC-123456',
      ufOuRegiaoMilitar: 'TO', dataEmissao: '2020-01-01', dataValidade: null,
    }]);
    await harness.navigateByUrl('/minha-conta/credenciais/credencial-11/editar');
    await fixture.whenStable();
    fixture.detectChanges();
    const editor = fixture.debugElement.query(By.directive(CredencialFormPageComponent)).componentInstance;
    expect(editor.form.controls.numeroCredencial.disabled).toBe(true);
    editor.form.controls.dataValidade.setValue(editor.hoje);
    await editor.salvar();
    expect(cliente.atualizarCredencial).toHaveBeenCalledWith(11, expect.objectContaining({dataValidade: editor.hoje}));
    expect(cliente.adicionarCredencial).not.toHaveBeenCalled();
  });

  it('uses the account shell, masks the credential and rejects inverted dates', async () => {
    const { fixture, cliente } = await setup([], '/minhas-compras/credenciais/novo');
    expect(cliente.listarCredenciais).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[aria-current="page"]').getAttribute('href')).toBe('/minha-conta/credenciais');
    const editor = fixture.debugElement.query(By.directive(CredencialFormPageComponent)).componentInstance;
    const input = fixture.nativeElement.querySelector('input[formControlName="numeroCredencial"]');
    input.value = 'cac-12 3456';
    input.dispatchEvent(new Event('input'));
    expect(input.value).toBe('CAC-123456');
    editor.form.patchValue({tipoCredencialId: 2, orgaoEmissorId: 1, ufOuRegiaoMilitar: 'TO',
      dataEmissao: '2026-01-01', dataValidade: '2025-01-01'});
    await editor.salvar();
    expect(cliente.adicionarCredencial).not.toHaveBeenCalled();
    editor.form.controls.dataValidade.setValue('');
    await editor.salvar();
    expect(cliente.adicionarCredencial).not.toHaveBeenCalled();
    editor.form.controls.dataValidade.setValue(editor.hoje);
    await editor.salvar();
    expect(cliente.adicionarCredencial).toHaveBeenCalledWith(expect.objectContaining({
      numeroCredencial: 'CAC-123456', dataValidade: editor.hoje,
    }));
    expect(TestBed.inject(Router).url).toBe('/minha-conta/credenciais');
  });

  it('prefers the cover, falls back to the first image and keeps items with no photo', async () => {
    const { fixture, cliente, harness } = await setup();
    const item = { nome: 'Modelo', calibre: {codigoNominal: 'A'} };
    const first = { url: '/first.jpg', capa: false };
    cliente.listarDesejos.mockResolvedValue([
      { ...item, id: 1, imagens: [first, {url: '/cover.jpg', capa: true}] },
      { ...item, id: 2, imagens: [first] },
      { ...item, id: 3, imagens: [] },
    ]);
    await harness.navigateByUrl('/minhas-compras/favoritos');
    await fixture.whenStable();
    fixture.detectChanges();
    const list = fixture.nativeElement.querySelector('.favoritos');
    expect(list.querySelectorAll('li')).toHaveLength(3);
    const images = list.querySelectorAll('img');
    expect(images).toHaveLength(2);
    expect(images[0].getAttribute('src')).toBe('/cover.jpg');
    expect(images[1].getAttribute('src')).toBe('/first.jpg');
    images[0].dispatchEvent(new Event('error'));
    expect(images[0].hidden).toBe(true);
  });
});
