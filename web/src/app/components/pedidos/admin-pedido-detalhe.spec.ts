import { FeedbackModalService } from '../../services/feedback-modal.service';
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
      itens: [{id: 1, quantidade: 1, numerosSerieAlocados: [], numerosSerieReservados: ['TEST']}], guiasTrafego: [], enderecoGuarda: {}, conformidade: { documentos: [] },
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
    const series = tela.querySelector<HTMLInputElement>('input[name="seriesFisicas"]')!;
    expect(series.value).toBe('TEST');
    series.value = 'TEST-2';
    series.dispatchEvent(new Event('input'));
    const chave = campo.value;
    expect(chaveNfeValida(chave)).toBe(true);
    campo.form!.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(faturarEAlocar).toHaveBeenCalledWith(7, expect.objectContaining({ chaveAcessoNfe: chave, numerosSerie: ['TEST-2'] }));
    expect(TestBed.inject(FeedbackModalService).atual()?.mensagem).toContain(detail);
    expect(campo.value).toBe(chave);
  });
});

it('records a fiscal reversal separately and hides the action after closure', async () => {
  const pedido = {
    id: 7, codigoPedido: 'PED-2026-000007', status: { id: 10 }, modalidadeEntrega: {},
    itens: [], guiasTrafego: [], enderecoGuarda: {}, notaFiscal: { alocacaoEncerrada: false },
  };
  const cancelarNf = vi.fn().mockResolvedValue({ ...pedido, notaFiscal: { alocacaoEncerrada: true } });
  TestBed.configureTestingModule({ providers: [
    provideRouter([{ path: 'pedidos/:slug', component: AdminPedidoDetalhePageComponent }]),
    { provide: AdminApiService, useValue: { buscarPedido: async () => pedido, cancelarNf } },
    { provide: PedidoApiService, useValue: {} },
  ] });
  const harness = await RouterTestingHarness.create('/pedidos/PED-2026-000007');
  await harness.fixture.whenStable();
  harness.detectChanges();
  const tela = harness.routeNativeElement!;
  for (const [name, value] of [['referenciaFiscal', '12345'], ['motivoFiscal', 'Retorno']]) {
    const campo = tela.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
    campo.value = value;
    campo.dispatchEvent(new Event('input'));
  }
  tela.querySelector<HTMLInputElement>('[name="referenciaFiscal"]')!.form!.requestSubmit();
  await harness.fixture.whenStable();
  harness.detectChanges();
  expect(cancelarNf).toHaveBeenCalledWith(7, { protocoloCancelamento: '12345', motivo: 'Retorno' });
  expect(tela.querySelector('[name="referenciaFiscal"]')).toBeNull();
  expect(TestBed.inject(FeedbackModalService).atual()?.tipo).toBe('sucesso');
});
