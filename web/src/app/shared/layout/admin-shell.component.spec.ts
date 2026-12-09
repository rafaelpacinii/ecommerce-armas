import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../core/auth/auth.service';
import { AdminShellComponent } from './admin-shell.component';

@Component({ template: '' })
class AdminPageFixture {}

describe('Administrative navigation', () => {
  async function abrir(perfis: string[], caminho: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{
          path: 'admin',
          component: AdminShellComponent,
          children: [
            { path: 'categorias/:slug', component: AdminPageFixture },
            { path: 'alterar-senha', component: AdminPageFixture },
          ],
        }]),
        { provide: AuthService, useValue: { usuario: signal({ nomeCompleto: 'Conta de teste', perfis }) } },
      ],
    });
    const harness = await RouterTestingHarness.create(caminho);
    return harness.routeNativeElement!;
  }

  it('places maintenance links in settings and highlights the catalog from a category editor', async () => {
    const shell = await abrir(['ADMINISTRADOR'], '/admin/categorias/exemplo-12?itens=5');
    const grupo = shell.querySelector('[aria-labelledby="admin-nav-configuracoes"]');

    expect(Array.from(grupo?.querySelectorAll('a') ?? [], (link) => link.getAttribute('href')))
      .toEqual(['/admin/perfil', '/admin/equipe', '/admin/midia']);
    expect(shell.querySelector('a[href="/admin/marcas"]')?.getAttribute('aria-current')).toBe('true');
    expect(shell.querySelector('header a[href="/admin/alterar-senha"]')).toBeTruthy();
  });

  it('keeps the password link available to the compliance profile', async () => {
    const shell = await abrir(['ARMEIRO_COMPLIANCE'], '/admin/alterar-senha');

    const grupo = shell.querySelector('[aria-labelledby="admin-nav-configuracoes"]');
    expect(Array.from(grupo?.querySelectorAll('a') ?? [], (link) => link.getAttribute('href')))
      .toEqual(['/admin/perfil']);
    expect(shell.querySelector('header a[href="/admin/alterar-senha"]')?.getAttribute('aria-current')).toBe('page');
  });
});
