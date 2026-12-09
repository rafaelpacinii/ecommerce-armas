import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ativoDaUrl, idDeSlugAdmin, slugAdmin, usarUrlListaAdmin } from './admin-list-url';

@Component({ template: '' })
class ListaFixture {
  readonly url = usarUrlListaAdmin();
  estado = { pagina: 0, tamanho: 20, ativo: '' };

  constructor() {
    this.url.observar((params, pagina, tamanho) => {
      this.estado = { pagina, tamanho, ativo: ativoDaUrl(params) };
    });
  }
}

describe('Administrative list links', () => {
  it('uses a readable slug with an unambiguous ID and accepts saved numeric links', () => {
    expect(slugAdmin('São Luís 2', 41)).toBe('sao-luis-2-41');
    expect(idDeSlugAdmin('sao-luis-2-41')).toBe(41);
    expect(idDeSlugAdmin('41')).toBe(41);
    expect(idDeSlugAdmin('sao-luis')).toBeNull();
    expect(idDeSlugAdmin('sao-luis-9999999999999999999')).toBeNull();
  });

  it('restores URL state and replaces a stale page with the last valid page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'lista', component: ListaFixture }])] });
    const harness = await RouterTestingHarness.create();
    const lista = await harness.navigateByUrl('/lista?itens=5&pagina=4&ativo=sim', ListaFixture);
    const router = TestBed.inject(Router);

    expect(lista.estado).toEqual({ pagina: 3, tamanho: 5, ativo: 'true' });
    await lista.url.corrigir(3, 1);
    expect(router.parseUrl(router.url).queryParams).toEqual({ itens: '5', pagina: '2', ativo: 'sim' });
    await lista.url.filtrar({ ativo: 'nao' });
    expect(lista.estado).toEqual({ pagina: 0, tamanho: 5, ativo: 'false' });
    expect(router.parseUrl(router.url).queryParams).toEqual({ itens: '5', ativo: 'nao' });
  });
});
