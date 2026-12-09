import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { CatalogoApiService } from '../../core/api/catalogo-api.service';
import { ClienteApiService } from '../../core/api/cliente-api.service';
import { PedidoApiService } from '../../core/api/pedido-api.service';
import { ContaDoTitularComponent, MinhaContaPageComponent } from './minha-conta.page';
import { By } from '@angular/platform-browser';

describe('Account data and saved items', () => {
  async function setup() {
    const usuario = signal({usuarioId: 1, emailVerificado: true, nomeCompleto: 'Pessoa um'});
    const cliente = {
      listarDesejos: vi.fn().mockResolvedValue([{id: 1, nome: 'Item de exemplo', calibre: {codigoNominal: 'A'}}]),
      desfavoritar: vi.fn(),
    };
    const pedido = { paginaMeusPedidos: vi.fn().mockResolvedValue({ content: [], totalPages: 0 }) };
    await TestBed.configureTestingModule({
      imports: [MinhaContaPageComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: { usuario, isAuthenticated: () => true } },
        { provide: ClienteApiService, useValue: cliente }, { provide: PedidoApiService, useValue: pedido },
        { provide: CatalogoApiService, useValue: {} }],
    }).compileComponents();
    const fixture = TestBed.createComponent(MinhaContaPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const portal = fixture.debugElement.query(By.directive(ContaDoTitularComponent)).componentInstance as ContaDoTitularComponent;
    return {usuario, cliente, fixture, portal};
  }

  it('keeps a saved item on failure and confirms removal once per successful request', async () => {
    const {cliente, portal, fixture} = await setup();
    portal.abrir('favoritos');
    await fixture.whenStable();
    cliente.desfavoritar.mockRejectedValueOnce(new Error('Rede indisponível'));
    await portal.removerFavorito(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Item de exemplo');
    expect(fixture.nativeElement.textContent).toContain('Rede indisponível');
    let finish!: () => void;
    cliente.desfavoritar.mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve; }));
    const removal = portal.removerFavorito(1);
    await portal.removerFavorito(1);
    expect(cliente.desfavoritar).toHaveBeenCalledTimes(2);
    expect(portal.favoritos()).toHaveLength(1);
    finish();
    await removal;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum modelo salvo.');
  });

  it('discards late results when the account changes', async () => {
    const {cliente, portal, fixture, usuario} = await setup();
    let finish!: (items: unknown[]) => void;
    cliente.listarDesejos.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    portal.abrir('favoritos');
    usuario.set({usuarioId: 2, emailVerificado: true, nomeCompleto: 'Pessoa dois'});
    fixture.detectChanges();
    finish([{id: 1, nome: 'Registro privado', calibre: {codigoNominal: 'A'}}]);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Pessoa dois');
    expect(fixture.nativeElement.textContent).not.toContain('Registro privado');
  });
});
