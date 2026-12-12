import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { vi } from 'vitest';
import { AdminDashboardPageComponent } from '../components/dashboard/admin-dashboard/admin-dashboard';
import { AdminNotificacoesService } from './admin-notificacoes.service';
import { AuthService } from './auth.service';
import { AdminApiService } from './admin-api.service';

describe('Staff inbox', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('retries a failed stream and reconciles the inbox by polling', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockRejectedValue(new Error('offline'));
    vi.stubGlobal('fetch', fetchMock);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        AdminNotificacoesService,
        {
          provide: AuthService,
          useValue: { obterAccessToken: () => 'fixture' },
        },
      ],
    });
    const central = TestBed.inject(AdminNotificacoesService);
    const http = TestBed.inject(HttpTestingController);
    const responder = (n: number) => {
      http
        .expectOne((req) => req.url.endsWith('/notificacoes'))
        .flush({ notificacoes: [], naoLidas: n });
      http
        .expectOne((req) => req.url.endsWith('/pendencias-abertas'))
        .flush([]);
    };
    responder(0);
    await vi.advanceTimersByTimeAsync(2999);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(27001);
    responder(4);
    await vi.advanceTimersByTimeAsync(0);
    expect(central.naoLidas()).toBe(4);
    http.verify();
    TestBed.resetTestingModule();
  });

  it('receives fragmented authenticated SSE, updates the queue and reloads dashboard counters', async () => {
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        controller = c;
      },
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(body, {
          headers: { 'Content-Type': 'text/event-stream' },
        }),
      );
    vi.stubGlobal('fetch', fetchMock);
    const obterDashboardResumo = vi
      .fn()
      .mockResolvedValueOnce({ credenciaisAguardandoAnalise: 0 })
      .mockResolvedValue({ credenciaisAguardandoAnalise: 1 });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        AdminNotificacoesService,
        {
          provide: AuthService,
          useValue: {
            obterAccessToken: () => 'fixture',
            usuario: () => ({ permissoes: ['CLIENTES_CREDENCIAIS'] }),
          },
        },
        { provide: AdminApiService, useValue: { obterDashboardResumo } },
      ],
    });
    const fixture = TestBed.createComponent(AdminDashboardPageComponent);
    const central = TestBed.inject(AdminNotificacoesService);
    const http = TestBed.inject(HttpTestingController);
    const url = 'http://localhost:8080/admin/';
    const item = {
      id: 3,
      titulo: 'Conta de teste',
      grupo: 'Credenciais de clientes',
      rotaDestino: '/admin/clientes/cliente-1/detalhes',
    };
    function responder(itens: (typeof item)[]) {
      http
        .expectOne(url + 'notificacoes')
        .flush({ notificacoes: itens, naoLidas: itens.length });
      http.expectOne(url + 'pendencias-abertas').flush(itens);
    }
    responder([]);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe(
      'Bearer fixture',
    );
    const encoder = new TextEncoder();
    for (const chunk of ['data: heartbeat\n\ndata: atua', 'lizar\r\n\r\n'])
      controller.enqueue(encoder.encode(chunk));
    await vi.waitFor(() => responder([item]));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(central.naoLidas()).toBe(1);
    expect(central.toast()).toBe(item.titulo);
    expect(fixture.nativeElement.textContent).toContain(item.titulo);
    expect(obterDashboardResumo).toHaveBeenCalledTimes(2);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(
        fixture.nativeElement.querySelector('.indicador dd').textContent.trim(),
      ).toBe('1');
    });
    http.verify();
    controller.close();
  });
});
