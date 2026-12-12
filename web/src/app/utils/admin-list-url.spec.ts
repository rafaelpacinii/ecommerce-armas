import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { redirecionamentosAdmin } from '../resolvers/rotas-compatibilidade';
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
  it('uses unique references with readable suffixes and accepts legacy links', () => {
    const ids = [1, 2, 41, 42, 2 ** 32, Number.MAX_SAFE_INTEGER];
    const referencias = ids.map(id => slugAdmin('São Luís 2', id));
    expect(new Set(referencias).size).toBe(ids.length);
    expect(referencias.every(ref => /^sao-luis-2-[0-9]+$/.test(ref))).toBe(true);
    expect(referencias.map(idDeSlugAdmin)).toEqual(ids);
    expect(idDeSlugAdmin(slugAdmin('Novo nome', 41))).toBe(41);
    expect(idDeSlugAdmin('sao-luis-2-41')).toBe(41);
    expect(idDeSlugAdmin('41')).toBe(41);
    expect(idDeSlugAdmin('sao-luis--zzzzzzzzzzz')).toBeNull();
    expect(idDeSlugAdmin('sao-luis-9999999999999999999')).toBeNull();
  });

  it('redirects customer bookmarks while preserving list state', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'admin', children: [
      ...redirecionamentosAdmin, { path: 'clientes/:id/detalhes', component: ListaFixture },
    ] }])] });
    await RouterTestingHarness.create('/admin/clientes/cliente--1nm4gtu0ckk?pagina=3#dados');
    expect(TestBed.inject(Router).url).toBe('/admin/clientes/20/detalhes?pagina=3#dados');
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
