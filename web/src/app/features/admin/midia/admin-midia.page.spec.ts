import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { AdminApiService } from '../../../core/api/admin-api.service';
import { AdminMidiaPage } from './admin-midia.page';

describe('Public media cleanup', () => {
  it('continues past filtered pages, requires confirmation and retains the row on provider failure', async () => {
    const api = {
      urlArquivoPublico: (destino: string, nome: string) => `/api/arquivos/${destino}/${nome}`,
      midiaOrfa: vi.fn().mockResolvedValueOnce({disponivel: true, objetos: [], proximoCursor: 'continuar'})
        .mockResolvedValueOnce({disponivel: true, objetos: [{nome: 'exemplo.png', bytes: 70, alteradoEm: '2020-01-01'}], proximoCursor: null}),
      excluirMidia: vi.fn().mockRejectedValueOnce(new Error('Falha no provedor')).mockResolvedValueOnce(undefined),
    };
    TestBed.configureTestingModule({providers: [
      provideRouter([{ path: 'midia', component: AdminMidiaPage }]),
      {provide: AdminApiService, useValue: api},
    ]});
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/midia', AdminMidiaPage);
    const fixture = harness.fixture;
    await fixture.whenStable();
    page.proxima();
    await fixture.whenStable();
    expect(api.midiaOrfa).toHaveBeenLastCalledWith('armas', 'continuar', 20);
    const router = TestBed.inject(Router);
    expect(router.parseUrl(router.url).queryParams).toEqual({ pagina: '2', cursor: 'continuar' });
    await page.excluir('exemplo.png');
    expect(api.excluirMidia).not.toHaveBeenCalled();
    page.confirmacao.set('exemplo.png');
    await page.excluir('exemplo.png');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Falha no provedor');
    expect(page.pagina()?.objetos).toHaveLength(1);
    page.confirmacao.set('exemplo.png');
    await page.excluir('exemplo.png');
    expect(page.pagina()?.objetos).toEqual([]);
  });
});
