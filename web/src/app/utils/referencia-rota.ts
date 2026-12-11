import { slugify } from './formatters';

// Odd multipliers are inverses modulo 2^53. The reference is a one-to-one
// representation of a safe-integer key and does not provide access control.
const MASCARA = (1n << 53n) - 1n;
const MULTIPLICADOR = 0x1779b97f4a7c15n;
const INVERSO = 0x1e83e19937733dn;

export function referenciaRota(rotulo: string, id: number): string {
  const nome = slugify(rotulo).slice(0, 100).replace(/-+$/, '');
  const referencia = (BigInt(id) * MULTIPLICADOR) & MASCARA;
  return `${nome || 'registro'}--${referencia.toString(36)}`;
}

export function idDaReferenciaRota(referencia: string | null): number | null {
  if (!referencia) return null;
  const sufixo = referencia.match(/^[a-z0-9]+(?:-[a-z0-9]+)*--([a-z0-9]{1,11})$/)?.[1];
  if (sufixo) {
    const valor = Number.parseInt(sufixo, 36);
    if (!Number.isSafeInteger(valor) || valor <= 0 || valor.toString(36) !== sufixo) return null;
    return Number((BigInt(valor) * INVERSO) & MASCARA);
  }

  // Previously issued links used a raw ID or a readable label ending in the ID.
  const anterior = referencia.match(/^(?:[a-z0-9]+(?:-[a-z0-9]+)*-)?([1-9][0-9]*)$/)?.[1];
  const id = Number(anterior);
  return Number.isSafeInteger(id) ? id : null;
}
