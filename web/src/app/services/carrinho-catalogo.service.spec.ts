import { CarrinhoCatalogoService } from './carrinho-catalogo.service';

describe('Carrinho do catálogo', () => {
  it('descarta a seleção da vitrine retirada', () => {
    sessionStorage.setItem('loja-checkout-itens', JSON.stringify({ 'item-demo': 1 }));
    const carrinho = new CarrinhoCatalogoService();
    expect(carrinho.totalItens()).toBe(0);
    expect(sessionStorage.getItem('loja-checkout-itens')).toBeNull();
  });
});
