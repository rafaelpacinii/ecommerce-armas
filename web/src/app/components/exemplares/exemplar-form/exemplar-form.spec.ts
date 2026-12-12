import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { AdminApiService } from '../../../services/admin-api.service';
import { AdminExemplarFormPageComponent } from './exemplar-form';

describe('Vault form', () => {
  it.each([1, 5])('requires a reason when changing status %i and preserves identity', async status => {
    const api = {
      opcoesEstoque: async () => [],
      listarExemplares: async () => [{ id: 9, armaId: 1, numeroSerie: 'TEST', versao: 4,
        statusExemplar: { id: status }, loteFabricacao: 'A', anoFabricacao: 2026, dataEntradaEstoque: '2026-01-01' }],
      movimentacoes: async () => [{statusNovo: status, pedidoId: 23, motivo: 'Inspeção do lote'}],
      salvarExemplar: vi.fn().mockRejectedValue(new Error('Conflito')),
    };
    TestBed.configureTestingModule({ providers: [provideRouter([]),
      {provide: ActivatedRoute, useValue: {snapshot: {paramMap: convertToParamMap({slug: '9'})}}},
      {provide: AdminApiService, useValue: api}] });
    const fixture = TestBed.createComponent(AdminExemplarFormPageComponent);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Inspeção do lote');
    const page = fixture.componentInstance;
    expect(page.form.controls.numeroSerie.disabled).toBe(true);
    page.form.patchValue({ statusExemplarId: status === 1 ? 5 : 1, motivo: '  ' });
    await page.salvar();
    expect(api.salvarExemplar).not.toHaveBeenCalled();
    page.form.controls.motivo.setValue('Conferência');
    await page.salvar();
    expect(api.salvarExemplar).toHaveBeenCalledWith(9, expect.objectContaining({
      motivo: 'Conferência', versao: 4, numeroSerie: 'TEST' }));
  });
});
