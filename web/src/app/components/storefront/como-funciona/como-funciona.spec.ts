import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { AuthService } from '../../../services/auth.service';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { ComprasApiService } from '../../../services/compras-api.service';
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

describe('Guia Como funciona', () => {
  function configurar(usuario: { usuarioId: number } | null) {
    const listar = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'como-funciona', component: ComoFuncionaPageComponent }]),
        { provide: AuthService, useValue: {
          usuario: () => usuario, isAuthenticated: () => !!usuario, isAdmin: () => false,
          trocaSenhaObrigatoria: () => false,
        } },
        { provide: CatalogoApiService, useValue: {} },
        { provide: ComprasApiService, useValue: {
          elegibilidade: vi.fn().mockResolvedValue({ apto: true, pendencias: [] }),
        } },
        { provide: PedidoApiService, useValue: { paginaMeusPedidos: listar } },
      ],
    });
    return listar;
  }

  it('expõe todos os capítulos e permite abrir o histórico com um link direto', async () => {
    const listar = configurar(null);
    const harness = await RouterTestingHarness.create('/como-funciona#historico');
    const tela = harness.routeNativeElement!;
    const indice = tela.querySelector('nav[aria-label="Capítulos do guia"]')!;
    const links = Array.from(indice.querySelectorAll('a'));
    expect(links.map(link => new URL(link.href).hash)).toEqual(['#conta', '#catalogo', '#historico']);
    for (const link of links) {
      const id = new URL(link.href).hash;
      expect(tela.querySelector(id)?.getAttribute('tabindex')).toBe('-1');
    }
    expect(tela.querySelector('[aria-labelledby="historico"] a[href^="/login"]')).toBeTruthy();
    expect(listar).not.toHaveBeenCalled();
  });

  it('mostra erro ao consultar os pedidos e restaura o histórico pelo botão de retry', async () => {
    const listar = configurar({ usuarioId: 1 })
      .mockRejectedValueOnce(new Error('API indisponível'))
      .mockResolvedValueOnce({ content: [] });
    const harness = await RouterTestingHarness.create('/como-funciona#historico');
    const historico = harness.routeNativeElement!.querySelector('.historico')!;
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(historico.querySelector('[role="alert"]')).toBeTruthy();
    });

    historico.querySelector('button')!.click();
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(historico.querySelector('[role="alert"]')).toBeNull();
      expect(historico.textContent).toContain('Não encontramos pedidos recentes');
    });
    expect(listar).toHaveBeenCalledTimes(2);
    expect(historico.querySelector('a[href="/minha-conta/meus-pedidos"]')).toBeTruthy();
  });
});
