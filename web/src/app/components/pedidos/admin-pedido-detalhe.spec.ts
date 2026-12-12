import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AdminApiService } from '../../services/admin-api.service';
import { PedidoApiService } from '../../services/pedido-api.service';
import { chaveNfeValida } from '../../utils/field-formats';
import { AdminPedidoDetalhePageComponent } from './admin-pedido-detalhe';

describe('Invoice registration', () => {
  it('submits the per-order key and displays conflicts without clearing the form', async () => {
    const detail = 'Esta chave de acesso da NF-e já foi registrada.';
    const faturarEAlocar = vi.fn().mockRejectedValue(new HttpErrorResponse({ status: 409, error: { detail } }));
    const buscarPedido = vi.fn().mockResolvedValue({
      id: 7, codigoPedido: 'PED-2026-000007', status: { id: 3 }, modalidadeEntrega: {},
      itens: [], guiasTrafego: [], enderecoGuarda: {}, conformidade: { documentos: [] },
    });
    TestBed.configureTestingModule({ providers: [
      provideRouter([{ path: 'pedidos/:slug', component: AdminPedidoDetalhePageComponent }]),
      { provide: AdminApiService, useValue: { buscarPedido, faturarEAlocar } },
      { provide: PedidoApiService, useValue: {} },
    ] });
    const harness = await RouterTestingHarness.create('/pedidos/PED-2026-000007');
    await harness.fixture.whenStable();
    harness.detectChanges();
    await harness.fixture.whenStable();
    const tela = harness.routeNativeElement!;
    const campo = tela.querySelector<HTMLInputElement>('input[name="chaveNf"]')!;
    const chave = campo.value;
    expect(chaveNfeValida(chave)).toBe(true);
    campo.form!.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(faturarEAlocar).toHaveBeenCalledWith(7, expect.objectContaining({ chaveAcessoNfe: chave }));
    expect(tela.querySelector('[role="alert"]')?.textContent).toContain(detail);
    expect(campo.value).toBe(chave);
  });
});
