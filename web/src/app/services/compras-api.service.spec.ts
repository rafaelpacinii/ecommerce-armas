import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RuntimeConfigService } from '../config/runtime-config.service';
import { ComprasApiService } from './compras-api.service';

describe('API de compras', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    TestBed.inject(RuntimeConfigService).setForTesting({ apiUrl: '/api' });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('consulta pedidos de cliente e equipe pelas rotas de compras', async () => {
    const service = TestBed.inject(ComprasApiService);
    const http = TestBed.inject(HttpTestingController);
    const page = { pedidos: [], total: 0, pagina: 0, tamanho: 10 };

    const customer = service.listar(false, 1, 10, '');
    http.expectOne({ method: 'GET', url: '/api/compras/pedidos?page=1&size=10' }).flush(page);
    await expect(customer).resolves.toEqual(page);

    const staff = service.listar(true, 1, 10, 'reservado');
    http.expectOne({ method: 'GET', url: '/api/compras/equipe/pedidos?page=1&size=10&etapa=reservado' }).flush(page);
    await expect(staff).resolves.toEqual(page);
  });

  it('baixa a referência pelo mesmo endereço que usa para conferir o arquivo', async () => {
    const service = TestBed.inject(ComprasApiService);
    const request = service.amostra('LEGIVEL');
    const response = TestBed.inject(HttpTestingController).expectOne({
      method: 'GET', url: '/api/compras/amostras/legivel',
    });
    expect(service.urlAmostra('LEGIVEL')).toEqual(response.request.url);
    expect(response.request.responseType).toBe('text');
    response.flush('Arquivo de referência');
    await expect(request).resolves.toBe('Arquivo de referência');
  });
});
