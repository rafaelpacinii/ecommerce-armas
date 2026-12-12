export const DADOS_PESSOAIS_URL = '/minha-conta/dados-pessoais';
export const PREFIXO_PEDIDO_CLIENTE = 'meus-pedidos-';
export const ID_PEDIDO_CATALOGO = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const CODIGO_PEDIDO = /^PED-\d{4}-\d{6}$/i;
export const ID_DOSSIE_CLIENTE = /^(?:[1-9]\d*|PED-\d{4}-\d{6})$/i;

export function codigoOuIdPedido(referencia: string | null): string | number | null {
  if (!referencia) return null;
  if (CODIGO_PEDIDO.test(referencia)) return referencia.toUpperCase();
  const id = /^[1-9]\d*$/.test(referencia) ? Number(referencia) : NaN;
  return Number.isSafeInteger(id) ? id : null;
}

export function rotaPagamento(codigoPedido: string): string[] {
  return ['/minha-conta/meus-pedidos', codigoPedido, 'pagamento'];
}

export function urlPedidoCliente(id: string): string {
  return '/minha-conta/meus-pedidos/' + id + '/detalhes';
}

export function idPedidoCliente(segmento: string): string {
  const partes = segmento.split('/');
  if (partes.length === 3 && partes[0] === 'meus-pedidos') {
    const [, ref, acao] = partes;
    if (acao === 'pagamento') return codigoOuIdPedido(ref) ? ref : '';
    return acao === 'detalhes' && (ID_DOSSIE_CLIENTE.test(ref) || ID_PEDIDO_CATALOGO.test(ref)) ? ref : '';
  }
  if (!segmento.startsWith(PREFIXO_PEDIDO_CLIENTE)) return '';
  const id = segmento.slice(PREFIXO_PEDIDO_CLIENTE.length);
  return ID_DOSSIE_CLIENTE.test(id) || ID_PEDIDO_CATALOGO.test(id) ? id : '';
}
