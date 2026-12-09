import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { LoginPageComponent } from './login.page';

describe('Login em duas etapas', () => {
  async function criarPagina(convite: boolean) {
    const auth = {
      disponibilidadeEmail: vi.fn().mockResolvedValue({ email: false, acesso: false }),
      etapa: vi.fn().mockResolvedValue({ convite }),
      login: vi.fn().mockRejectedValue(new Error('unauthorized')),
    };
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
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
      expect(page.erro()).toBe('');
      page.form.controls.senha.setValue('senha-da-fixture');
      await page.entrar();
      expect(page.erro()).toBe('Dados de acesso inválidos.');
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
});
