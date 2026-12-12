import { chaveNfeValida, referenciaFiscalPedido } from './field-formats';

describe('Order invoice references', () => {
  it('keeps the same key on retry and separates orders with matching last nine digits', () => {
    const ids = [1, 7, 451, 1000000007, Number.MAX_SAFE_INTEGER];
    const notas = ids.map(referenciaFiscalPedido);
    expect(new Set(notas.map(nota => nota.chaveAcessoNfe)).size).toBe(ids.length);
    expect(referenciaFiscalPedido(7)).toEqual(notas[1]);
    for (const nota of notas) {
      expect(chaveNfeValida(nota.chaveAcessoNfe)).toBe(true);
      expect(nota.chaveAcessoNfe.slice(25, 34)).toBe(nota.numeroNota);
    }
  });
});
