export const FORMATO_CREDENCIAL = /^(RM[0-9]{1,2}-|PF-|CAC-|SIGMA-|FA-)?[A-Z0-9]{5,20}(-[0-9]{1,4})?$/i;
export const FORMATO_GUIA = /^GT-(PF|CAC|EB)-[0-9]{4}-[0-9]{6,10}$/i;
export const FORMATO_AUTORIZACAO = /^(SINARM|SCAC|SIGMA)-[0-9]{4}-[0-9]{6,10}$/i;
export const FORMATO_CRAF = /^(CRAF-)?[0-9]{8,14}$/i;

const PESOS_CNPJ = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function digitoMod11(digitos: string, pesos: number[]): number {
  const resto = pesos.reduce((soma, peso, indice) => soma + Number(digitos[indice]) * peso, 0) % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function cpfValido(cpf: string): boolean {
  if (!/^(?:[0-9]{11}|[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2})$/.test(cpf)) return false;
  const digitos = cpf.replace(/\D/g, "");
  if (/^(.)\1+$/.test(digitos)) return false;
  const pesos = Array.from({ length: 10 }, (_, i) => 11 - i);
  return digitoMod11(digitos, pesos.slice(1)) === Number(digitos[9])
    && digitoMod11(digitos, pesos) === Number(digitos[10]);
}

export function cnpjValido(cnpj: string): boolean {
  if (!/^(?:[0-9]{14}|[0-9]{2}\.[0-9]{3}\.[0-9]{3}\/[0-9]{4}-[0-9]{2})$/.test(cnpj)) return false;
  const digitos = cnpj.replace(/\D/g, "");
  return !/^(.)\1+$/.test(digitos)
    && digitoMod11(digitos, PESOS_CNPJ.slice(1)) === Number(digitos[12])
    && digitoMod11(digitos, PESOS_CNPJ) === Number(digitos[13]);
}

export function chaveNfeValida(chave: string): boolean {
  const pesos = Array.from({ length: 43 }, (_, i) => 2 + (42 - i) % 8);
  return /^[0-9]{44}$/.test(chave) && digitoMod11(chave, pesos) === Number(chave[43]);
}
