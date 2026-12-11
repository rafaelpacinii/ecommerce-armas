import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../../services/auth.service';
import { CatalogoProdutosComponent } from './catalogo-produtos';
import { ComprasApiService } from '../../../services/compras-api.service';

describe('Seleção no catálogo', () => {
  it('só adiciona o item sujeito a análise depois de confirmar o perfil da conta', async () => {
    const item = { codigo: 'produto-teste', nome: 'Produto de teste', exigeAnalise: true, precoCentavos: 2000, disponivel: 5 };
    const usuario = signal({ usuarioId: 1 });
    const elegibilidade = vi.fn().mockResolvedValueOnce({ apto: false, motivo: 'Perfil incompleto' })
      .mockResolvedValueOnce({ apto: true, motivo: null });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { usuario, isAuthenticated: () => true, isAdmin: () => false } },
        { provide: ComprasApiService, useValue: { elegibilidade, catalogo: () => Promise.resolve([item]) } },
      ],
    });
    const fixture = TestBed.createComponent(CatalogoProdutosComponent);
    const page = fixture.componentInstance;
    page.carrinho.limpar();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const botao = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(botao().disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Perfil incompleto');
    page.adicionar(item);
    expect(page.carrinho.totalItens()).toBe(0);

    usuario.set({ usuarioId: 2 });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(botao().disabled).toBe(false);
    botao().click();
    expect(page.carrinho.totalItens()).toBe(1);
    page.carrinho.limpar();
  });
});
