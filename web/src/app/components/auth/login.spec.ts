import { FeedbackModalService } from '../../services/feedback-modal.service';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../services/auth.service';
import { LoginPageComponent } from './login';

describe('Login em duas etapas', () => {
  async function criarPagina(convite: boolean, returnUrl = '', administrador = false) {
    const auth = {
      disponibilidadeEmail: vi.fn().mockResolvedValue({ email: false, acesso: false }),
      etapa: vi.fn().mockResolvedValue({ convite }),
      isAdmin: () => administrador,
      trocaSenhaObrigatoria: () => false,
      ativarConvite: vi.fn().mockResolvedValue(undefined),
      login: vi.fn().mockRejectedValue(new Error('unauthorized')),
    };
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ returnUrl }) } } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(LoginPageComponent);
    fixture.detectChanges();
    return { fixture, page: fixture.componentInstance, auth };
  }

  it.each(['sem-arroba', 'desconhecida@example.invalid'])(
    'pede senha e exibe erro genérico para %s', async (email) => {
      const { fixture, page } = await criarPagina(false);
      page.form.controls.email.setValue(email);
      await page.entrar();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('input[type=password]')).toBeTruthy();
      expect(TestBed.inject(FeedbackModalService).atual()).toBeUndefined();
      page.form.controls.senha.setValue('senha-da-fixture');
      await page.entrar();
      expect(TestBed.inject(FeedbackModalService).atual()?.mensagem).toBe('Dados de acesso inválidos.');
    },
  );

  it('solicita o código só para convites ativos e permite trocar de e-mail', async () => {
    const { fixture, page, auth } = await criarPagina(true);
    page.form.controls.email.setValue('staff@example.invalid');
    await page.entrar();
    fixture.detectChanges();
    expect(auth.etapa).toHaveBeenCalledWith('staff@example.invalid');
    expect(fixture.nativeElement.querySelector('input[autocomplete="one-time-code"]')).toBeTruthy();
    page.reiniciar();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[type=password]')).toBeNull();
  });
  it.each([
    ['/minha-conta/meus-pedidos', '/minha-conta/meus-pedidos'],
    ['/minha-conta/dados-pessoais', '/minha-conta/dados-pessoais'],
    ['/minha-conta/credenciais', '/minha-conta/credenciais'],
    ['/minha-conta/enderecos', '/minha-conta/enderecos'],
    ['/minha-conta/favoritos', '/minha-conta/favoritos'],
    ['/armas/modelo--12ab34/avaliacoes/novo', '/armas/modelo--12ab34/avaliacoes/novo'],
    ['/minha-conta/enderecos/endereco--123abc?origem=checkout', '/minha-conta/enderecos/endereco--123abc?origem=checkout'],
    ['/pedidos/PED-2026-441015/pagamento', '/pedidos/PED-2026-441015/pagamento'],
    ['/minha-conta/meus-pedidos-PED-2026-441015', '/minha-conta/meus-pedidos-PED-2026-441015'],
    ['/minha-conta/meus-pedidos-42', '/minha-conta/meus-pedidos-42'],
    ['/minha-conta/meus-pedidos-11111111-1111-4111-8111-111111111111?pagamento=retorno',
      '/minha-conta/meus-pedidos-11111111-1111-4111-8111-111111111111?pagamento=retorno'],
    ['//example.invalid/minha-conta', '/minha-conta'],
  ])('validates return destination %s', async (retorno, destino) => {
    const { page, auth } = await criarPagina(false, retorno);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    auth.login.mockResolvedValue({ trocaSenhaObrigatoria: false });
    page.form.controls.email.setValue('cliente@example.invalid');
    await page.entrar();
    page.form.controls.senha.setValue('senha-da-fixture');
    await page.entrar();
    expect(navegar).toHaveBeenCalledWith(destino);
  });

  it('opens the administrative profile when the password must be changed', async () => {
    const { page, auth } = await criarPagina(false, '', true);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    auth.login.mockResolvedValue({ trocaSenhaObrigatoria: true });
    page.form.controls.email.setValue('staff@example.invalid');
    await page.entrar();
    page.form.controls.senha.setValue('senha-da-fixture');
    await page.entrar();
    expect(navegar).toHaveBeenCalledWith('/admin/perfil');
  });

  it('exige confirmação para ativar um convite e envia somente a senha', async () => {
    const { fixture, page, auth } = await criarPagina(true);
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    auth.login.mockResolvedValue({ trocaSenhaObrigatoria: false });
    page.form.controls.email.setValue('staff@example.invalid');
    await page.entrar();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#login-confirmar-senha')).toBeTruthy();

    page.form.patchValue({
      codigo: '123456', nomeCompleto: 'Pessoa de Exemplo', cpf: '123.456.789-09', dataNascimento: '1980-09-30',
      senha: 'senha-da-fixture', confirmacaoSenha: 'outra-senha-fixture',
    });
    await page.entrar();
    expect(auth.ativarConvite).not.toHaveBeenCalled();
    expect(page.erroConfirmacaoSenha()).toBe('As senhas devem ser iguais.');

    page.form.controls.confirmacaoSenha.setValue('senha-da-fixture');
    await page.entrar();
    expect(auth.ativarConvite).toHaveBeenCalledOnce();
    expect(auth.ativarConvite.mock.calls[0][0]).not.toHaveProperty('confirmacaoSenha');
  });

});
