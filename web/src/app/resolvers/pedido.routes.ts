import { inject } from '@angular/core';
import { Router, Routes, UrlMatcher, UrlSegment } from '@angular/router';
import { clienteGuard } from '../guards/auth.guard';
import { ID_DOSSIE_CLIENTE, ID_PEDIDO_CATALOGO, idPedidoCliente, urlPedidoCliente } from '../utils/rotas-cliente';

export const carregarPedidoCatalogo = () =>
  import('../components/pedidos/pedido-detalhe').then((m) => m.PedidoDetalhePageComponent);

export function pedidoCatalogo(caminho: string): UrlMatcher {
  return segmentos => {
    const [raiz, id] = segmentos;
    return segmentos.length === 2 && raiz.path === caminho && ID_PEDIDO_CATALOGO.test(id.path)
      ? { consumed: segmentos, posParams: { id } }
      : null;
  };
}

function pedidoNaConta(formato: RegExp): UrlMatcher {
  return segmentos => {
    if (segmentos.length !== 3 || segmentos[0].path !== 'meus-pedidos' || segmentos[2].path !== 'detalhes') return null;
    const id = segmentos[1].path;
    return formato.test(id)
      ? { consumed: segmentos, posParams: { id: new UrlSegment(id, {}) } }
      : null;
  };
}

const pagamento = {
  canActivate: [clienteGuard],
  loadComponent: () =>
    import('../components/storefront/customer-portal/pagamento').then((m) => m.PagamentoPageComponent),
};

export const detalhesPedidoNaConta: Routes = [
  { path: 'meus-pedidos/:referencia/pagamento', ...pagamento },
  {
    matcher: segmentos => segmentos.length === 1 && idPedidoCliente(segmentos[0].path)
      ? { consumed: segmentos } : null,
    redirectTo: ({ url, queryParams, fragment }) => inject(Router).createUrlTree(
      [urlPedidoCliente(idPedidoCliente(url[0].path))], { queryParams, fragment: fragment ?? undefined }),
  },
  {
    matcher: pedidoNaConta(ID_PEDIDO_CATALOGO),
    canActivate: [clienteGuard],
    loadComponent: carregarPedidoCatalogo,
  },
  {
    matcher: pedidoNaConta(ID_DOSSIE_CLIENTE),
    canActivate: [clienteGuard],
    loadComponent: () =>
      import('../components/storefront/customer-portal/pedido-dossie').then((m) => m.PedidoDossiePageComponent),
  },
];

export const customerOrderRoutes: Routes = [
  { path: 'pedidos/:referencia/pagamento', ...pagamento },
];
