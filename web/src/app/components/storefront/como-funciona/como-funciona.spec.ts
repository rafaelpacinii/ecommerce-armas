import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { AuthService } from '../../../services/auth.service';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { PedidoApiService } from '../../../services/pedido-api.service';
import { referenciaRota } from '../../../utils/referencia-rota';
import { ComoFuncionaPageComponent } from './como-funciona';

describe('Conformidade do modelo', () => {
  it('exibe a classificação e a situação da conta para a referência da ficha', async () => {
    const ficha = { id: 12, nome: 'Modelo de referência', classificacaoLegal: { id: 2, label: 'Uso restrito' } };
    const usuario = { usuarioId: 1 };
    const paginaMeusPedidos = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'como-funciona', component: ComoFuncionaPageComponent }]),
        { provide: AuthService, useValue: {
          usuario: () => usuario, isAuthenticated: () => true, isAdmin: () => false,
          trocaSenhaObrigatoria: () => false,
        } },
        { provide: CatalogoApiService, useValue: { buscarDetalhe: vi.fn().mockResolvedValue(ficha) } },
        { provide: PedidoApiService, useValue: {
          consultarAptidaoCarrinho: vi.fn().mockResolvedValue([]), paginaMeusPedidos,
        } },
      ],
    });
    const referencia = referenciaRota(ficha.nome, ficha.id);
    const harness = await RouterTestingHarness.create('/como-funciona?arma=' + referencia);
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(harness.routeNativeElement?.textContent).toContain('A conta ainda não atende');
    });
    const tela = harness.routeNativeElement!;
    expect(tela.querySelector('h2')?.textContent).toBe(ficha.nome);
    expect(tela.querySelector('a[href="/armas/' + referencia + '"]')).toBeTruthy();
    expect(tela.querySelector('app-orientacao-conta')).toBeNull();
    expect(paginaMeusPedidos).not.toHaveBeenCalled();
  });
});
