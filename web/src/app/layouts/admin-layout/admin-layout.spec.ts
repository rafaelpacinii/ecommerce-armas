import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FeedbackModalService } from '../../services/feedback-modal.service';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { adminGuard, clienteGuard } from '../../guards/auth.guard';
import { adminRoutes } from '../../resolvers/admin.routes';
import { AuthService } from '../../services/auth.service';
import { AdminShellComponent } from './admin-layout';

@Component({ template: '' })
class AdminPageFixture {}

describe('Administrative navigation', () => {
  async function abrir(perfis: string[], caminho: string, compacta = false, senhaProvisoria = false) {
    const trocaSenhaObrigatoria = signal(senhaProvisoria);
    const alterarSenha = vi.fn().mockImplementation(async () => trocaSenhaObrigatoria.set(false));
    const perfil = adminRoutes.find(({ path }) => path === 'perfil')!;
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(),
        provideRouter([{
          path: 'admin',
          component: AdminShellComponent,
          canActivate: [adminGuard],
          canActivateChild: [adminGuard],
          children: [
            { path: '', component: AdminPageFixture },
            { path: 'cupons', component: AdminPageFixture, canActivate: adminRoutes.find(r => r.path === 'cupons')!.canActivate },
            { path: 'categorias/:slug', component: AdminPageFixture },
            perfil,
          ],
        }, { path: 'minha-conta', canActivate: [clienteGuard], component: AdminPageFixture }]),
        { provide: AuthService, useValue: {
          obterAccessToken: () => null, usuario: signal({ nomeCompleto: 'Conta de teste', email: 'staff@example.invalid', perfis,
            permissoes: perfis.includes('ADMINISTRADOR') ? ['TABELAS_REFERENCIA', 'EQUIPE_ACESSOS'] : [] }),
          isAuthenticated: () => true,
          isAdmin: () => true,
          trocaSenhaObrigatoria,
          alterarSenha,
          disponibilidadeEmail: async () => ({ email: true }),
        } },
        { provide: BreakpointObserver, useValue: { observe: () => of({ matches: compacta }) } },
      ],
    });
    const harness = await RouterTestingHarness.create(caminho);
    return { harness, shell: harness.routeNativeElement!, alterarSenha };
  }

  it('redirects direct access to a module absent from the session', async () => {
    await abrir(['ADMINISTRADOR'], '/admin/cupons');
    expect(TestBed.inject(Router).url).toBe('/admin');
  });

  it('places maintenance links in settings and highlights the catalog from a category editor', async () => {
    const { shell } = await abrir(['ADMINISTRADOR'], '/admin/categorias/exemplo-12?itens=5');
    const grupo = shell.querySelector('[aria-labelledby="admin-nav-configuracoes"]');

    expect(Array.from(grupo?.querySelectorAll('a') ?? [], (link) => link.getAttribute('href')))
      .toEqual(['/admin/perfil', '/admin/equipe']);
    expect(adminRoutes.some(({ path }) => path === 'midia')).toBe(false);
    expect(shell.querySelector('a[href="/admin/marcas"]')?.getAttribute('aria-current')).toBe('true');
    expect(shell.querySelector('#admin-nav-operacao')).toBeNull();
    expect(shell.querySelector('a[href="/admin/armas"]')).toBeNull();
    expect(shell.querySelector('header a[href="/admin/alterar-senha"]')).toBeNull();
  });

  it('places the compliance password form before the email form in the profile', async () => {
    const { harness, shell } = await abrir(['ARMEIRO_COMPLIANCE'], '/admin/perfil');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const grupo = shell.querySelector('[aria-labelledby="admin-nav-configuracoes"]');
    expect(Array.from(grupo?.querySelectorAll('a') ?? [], (link) => link.getAttribute('href')))
      .toEqual(['/admin/perfil']);
    expect(grupo?.querySelector('a')?.getAttribute('aria-current')).toBe('page');
    const controles = shell.querySelectorAll('input[autocomplete="new-password"], input[type="email"]');
    expect(Array.from(controles, (controle) => controle.getAttribute('type')))
      .toEqual(['password', 'password', 'email']);
    expect(adminRoutes.some(({ path }) => path === 'alterar-senha')).toBe(false);
  });

  it.each(['/admin/categorias/exemplo-12', '/minha-conta'])(
    'requires the provisional password change before opening %s', async (caminho) => {
      const { shell } = await abrir(['ARMEIRO_COMPLIANCE'], caminho, false, true);
      expect(TestBed.inject(Router).url).toBe('/admin/perfil');
      expect(shell.querySelector('#alterar-senha-atual')).toBeTruthy();
      expect(shell.querySelector('#endereco-email-titulo')).toBeNull();
      expect(shell.querySelector('#perfil-dados')).toBeNull();
    },
  );

  it.each([false, true])('updates the password with rotation required set to %s', async (obrigatoria) => {
    const { alterarSenha, harness, shell } = await abrir(['ADMINISTRADOR'], '/admin/perfil', false, obrigatoria);
    const senhaAtual = 'senha-atual-fixture';
    const novaSenha = 'nova-senha-fixture';
    const campos = shell.querySelectorAll<HTMLInputElement>('app-alterar-senha-page input');
    [senhaAtual, novaSenha, novaSenha].forEach((valor, indice) => {
      campos[indice].value = valor;
      campos[indice].dispatchEvent(new Event('input', { bubbles: true }));
    });
    shell.querySelector('app-alterar-senha-page form')?.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();

    expect(alterarSenha).toHaveBeenCalledExactlyOnceWith({ senhaAtual, novaSenha });
    expect(TestBed.inject(Router).url).toBe(obrigatoria ? '/admin' : '/admin/perfil');
    if (!obrigatoria) {
      expect(TestBed.inject(FeedbackModalService).atual()?.mensagem).toContain('Senha atualizada');
    }
  });

  it('keeps the compact navigation in a closed dialog controlled by the menu button', async () => {
    const { shell } = await abrir(['ADMINISTRADOR'], '/admin/perfil', true);
    const botao = shell.querySelector('[aria-label="Abrir menu administrativo"]');
    const painel = shell.querySelector<HTMLDialogElement>('dialog');

    expect(botao?.getAttribute('aria-expanded')).toBe('false');
    expect(botao?.getAttribute('aria-controls')).toBe(painel?.id);
    expect(painel?.open).toBe(false);
    expect(painel?.querySelector('nav a[href="/admin/equipe"]')).toBeTruthy();
    expect(shell.querySelector('.admin-sidebar')).toBeNull();
  });
});
