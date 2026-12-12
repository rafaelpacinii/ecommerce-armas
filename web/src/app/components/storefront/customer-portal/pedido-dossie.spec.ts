import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { PedidoApiService } from '../../../services/pedido-api.service';
import { hojeLocal } from '../../../utils/field-formats';
import { PedidoDossiePageComponent } from './pedido-dossie';

describe('Guided order dossier', () => {
  async function abrir(etapa: number, estados: number[][] = []) {
    const documentos = estados.map(([tipo, status], id) => ({
      id,
      tipoDocumento: { id: tipo },
      statusValidacao: { id: status },
      orgaoEmissor: {},
      numeroDocumento: 'ANTERIOR',
      dataEmissao: hojeLocal(),
      motivoRejeicao: status === 4 ? 'Arquivo ilegível' : '',
    }));
    const pedido = {
      id: 1,
      codigoPedido: 'PED-2026-000001',
      status: { id: etapa },
      modalidadeEntrega: {},
      enderecoGuarda: {},
      criadoEm: new Date().toISOString(),
      conformidade: { documentos },
      itens: [],
      eventos: [],
      guiasTrafego: [],
      notaFiscal: etapa === 4 ? { emitidaEm: new Date().toISOString() } : null,
    };
    const api = {
      buscarMeuPedido: async () => pedido,
      uploadArquivo: vi.fn().mockResolvedValue({ url: 'teste' }),
      enviarDocumento: vi.fn().mockResolvedValue(pedido),
    };
    const erro = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: ':id', component: PedidoDossiePageComponent }]),
        { provide: PedidoApiService, useValue: api },
        { provide: FeedbackModalService, useValue: { erro, sucesso: vi.fn() } },
      ],
    });
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/1', PedidoDossiePageComponent);
    await harness.fixture.whenStable();
    harness.detectChanges();
    return { el: harness.routeNativeElement!, page, api, erro };
  }

  it('fixes the authorization type before invoicing', async () => {
    const { el } = await abrir(2);
    expect(el.querySelector('[name=tipoDoc]')).toBeNull();
    expect(el.querySelectorAll('form')).toHaveLength(1);
    expect(el.querySelector('form')?.textContent).toContain('Autorização');
  });

  it.each([2, 3])(
    'hides submitted or approved documents (%i)',
    async (status) => {
      const { el } = await abrir(4, [
        [5, status],
        [6, status],
      ]);
      expect(el.querySelector('form')).toBeNull();
    },
  );

  it('opens only the refused form and validates CRAF before uploading', async () => {
    const { el, page, api, erro } = await abrir(4, [
      [5, 4],
      [6, 2],
    ]);
    expect(el.textContent).toContain('Arquivo ilegível');
    expect(el.querySelectorAll('form')).toHaveLength(1);
    expect(el.querySelector<HTMLInputElement>('[name=numDoc]')?.value).toBe('');
    expect(el.querySelector<HTMLInputElement>('[name=validade]')?.min).toBe(
      hojeLocal(),
    );
    page['arquivoSelecionado'] = new File([], 'teste.pdf');
    page['docForm'].numeroDocumento = 'CRAF-12345678';
    for (const data of ['', '2000-01-01']) {
      page['docForm'].dataValidade = data;
      await page['submeterDocumento'](1);
    }
    expect(erro).toHaveBeenCalledTimes(2);
    expect(api.uploadArquivo).not.toHaveBeenCalled();
    page['docForm'].dataValidade = hojeLocal();
    await page['submeterDocumento'](1);
    expect(api.enviarDocumento).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ tipoDocumentoId: 5 }),
    );
  });

  it('shows only the separate guide after CRAF approval', async () => {
    const { el } = await abrir(4, [[5, 3]]);
    expect(el.querySelectorAll('form')).toHaveLength(1);
    expect(el.querySelector('[name=numGt]')).not.toBeNull();
    expect(el.querySelector('[name=desmuniciada]:checked')).toBeNull();
  });
});
