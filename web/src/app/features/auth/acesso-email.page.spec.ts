import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { AcessoEmailPageComponent } from './acesso-email.page';

@Component({ template: '' })
class LoginFixture {}

describe('Recuperação de senha por e-mail', () => {
  it('aceita o link aberto na mesma página em que o usuário o solicitou', async () => {
    const auth = {
      isAuthenticated: () => false,
      solicitarRecuperacao: vi.fn().mockResolvedValue(undefined),
      redefinirSenha: vi.fn().mockResolvedValue(undefined),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'recuperar-senha', component: AcessoEmailPageComponent, data: { fluxo: 'recuperar-senha' } },
          { path: 'login', component: LoginFixture },
        ]),
        { provide: AuthService, useValue: auth },
      ],
    });
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/recuperar-senha', AcessoEmailPageComponent);
    page.form.controls.email.setValue('cliente@example.invalid');
    await page.solicitar();
    expect(page.concluido()).toBe(true);

    const token = '11111111-1111-4111-8111-111111111111.' + 'x'.repeat(43);
    const samePage = await harness.navigateByUrl('/recuperar-senha#token=' + token, AcessoEmailPageComponent);
    expect(samePage).toBe(page);
    expect(page.token()).toBe(token);
    expect(page.concluido()).toBe(false);
    expect(harness.routeNativeElement?.querySelector('input[autocomplete="new-password"]')).toBeTruthy();

    page.senhas.setValue({ nova: 'SenhaExemplo1!', confirmacao: 'OutraSenha1!' });
    await page.redefinirSenha();
    expect(auth.redefinirSenha).not.toHaveBeenCalled();
    page.senhas.controls.confirmacao.setValue('SenhaExemplo1!');
    await page.redefinirSenha();
    expect(auth.redefinirSenha).toHaveBeenCalledWith(token, 'SenhaExemplo1!');
  });
});
