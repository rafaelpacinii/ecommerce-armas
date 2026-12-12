import { aplicarMascara } from './input-mask.directive';

describe('Structured inputs', () => {
  it.each([
    ['guia', 'gtcac2026123456', 'GT-CAC-2026-123456'],
    ['guia', 'GT-PF-2026-123456', 'GT-PF-2026-123456'],
    ['autorizacao', 'sinarm2026123456', 'SINARM-2026-123456'],
    ['craf', 'craf12345678', 'CRAF-12345678'],
    ['craf', '12345678', '12345678'],
    ['credencial', 'rm1-ab123-9', 'RM1-AB123-9'],
    ['ncm', '12345678', '1234.56.78'],
    ['ufs', 'to, go sp', 'TO, GO, SP'],
    ['iata', 'p1mw', 'PMW'],
    ['iso', 'brz', 'BR'],
    ['nota', '0001234567', '000123456'],
    ['serie', '001', '001'],
  ] as const)('formats %s on paste', (tipo, valor, esperado) => {
    expect(aplicarMascara(tipo, valor)).toBe(esperado);
    expect(aplicarMascara(tipo, esperado)).toBe(esperado);
  });
});
