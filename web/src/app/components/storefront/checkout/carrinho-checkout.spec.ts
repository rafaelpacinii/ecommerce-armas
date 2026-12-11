import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../../services/auth.service';
import { CarrinhoCatalogoService } from '../../../services/carrinho-catalogo.service';
import { ComprasApiService } from '../../../services/compras-api.service';
import { CarrinhoCheckoutPageComponent } from './carrinho-checkout';

describe('Checkout do catálogo', () => {
  it('descarta a seleção antiga e oferece as modalidades dos pedidos com revisão', async () => {
    const item = { codigo: 'produto-teste', nome: 'Produto de teste', precoCentavos: 20000, disponivel: 10, exigeAnalise: true };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{path: 'checkout', data: {checkout: true}, component: CarrinhoCheckoutPageComponent}]),
        { provide: AuthService, useValue: { usuario: () => null } },
        { provide: ComprasApiService, useValue: { catalogo: () => Promise.resolve([item]) } },
      ],
    });
    const carrinho = TestBed.inject(CarrinhoCatalogoService);
    carrinho.limpar();
    carrinho.definir('estojo-demo', 1);
    carrinho.definir(item.codigo, 1);
    const harness = await RouterTestingHarness.create();
    const pagina = await harness.navigateByUrl('/checkout', CarrinhoCheckoutPageComponent);
    await pagina.carregarCatalogo();
    harness.detectChanges();

    expect(carrinho.quantidades()).toEqual({ [item.codigo]: 1 });
    expect(pagina.total()).toBe(20000);
    expect(harness.routeNativeElement?.querySelector('option[value="ENTREGA_PADRAO"]')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('option[value="ENTREGA_APOS_ANALISE"]')).toBeTruthy();
    expect(harness.routeNativeElement?.textContent).toContain('Confirmação de pagamento processada com segurança via Stripe.');
    carrinho.limpar();
  });
});
