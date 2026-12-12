import { inject } from '@angular/core';
import { RedirectFunction, Router, Routes } from '@angular/router';
import { idDaReferenciaRota } from '../utils/referencia-rota';
import { urlPedidoCliente } from '../utils/rotas-cliente';

const redirecionarPedido: RedirectFunction = ({ params, queryParams, fragment }) =>
  inject(Router).createUrlTree([urlPedidoCliente(params['id'])], {
    queryParams,
    fragment: fragment ?? undefined,
  });

export const redirecionamentosPublicos: Routes = [
  {
    path: 'minhas-compras',
    children: [{
      path: '**',
      redirectTo: ({ url, queryParams, fragment }) => inject(Router).createUrlTree(
        ['/minha-conta', ...url.map(segment => segment.path)],
        { queryParams, fragment: fragment ?? undefined },
      ),
    }],
  },
  { path: 'loja', pathMatch: 'full', redirectTo: 'catalogo' },
  { path: 'loja/checkout', redirectTo: 'checkout' },
  { path: 'meus-pedidos/loja', pathMatch: 'full', redirectTo: 'minha-conta' },
  { path: 'meus-pedidos/loja/:id', pathMatch: 'full', redirectTo: redirecionarPedido },
  { path: 'meus-pedidos/:id', pathMatch: 'full', redirectTo: redirecionarPedido },
  { path: 'simulacao', pathMatch: 'full', redirectTo: 'catalogo' },
  { path: 'simulacao/pedidos/:id', pathMatch: 'full', redirectTo: redirecionarPedido },
];

export const redirecionamentosAdmin: Routes = [
  {
    path: 'clientes/:slug',
    pathMatch: 'full',
    redirectTo: ({ params, queryParams, fragment }) => {
      const id = idDaReferenciaRota(params['slug']);
      return inject(Router).createUrlTree(id ? ['/admin/clientes', id, 'detalhes'] : ['/admin/clientes'], {
        queryParams, fragment: fragment ?? undefined,
      });
    },
  },
  { path: 'pedidos/loja', pathMatch: 'full', redirectTo: 'pedidos' },
  { path: 'pedidos/loja/:id', redirectTo: 'pedidos/:id' },
  { path: 'simulacao', pathMatch: 'full', redirectTo: 'pedidos' },
  { path: 'simulacao/pedidos/:id', redirectTo: 'pedidos/:id' },
];
