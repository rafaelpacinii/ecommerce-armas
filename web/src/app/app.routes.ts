import { inject } from '@angular/core';
import { CanMatchFn, Routes } from '@angular/router';
import { adminGuard, clienteGuard } from './guards/auth.guard';
import { CartService } from './services/cart.service';
import { CarrinhoCatalogoService } from './services/carrinho-catalogo.service';
import { AdminShellComponent } from './layouts/admin-layout/admin-layout';
import { adminRoutes } from './resolvers/admin.routes';
import { customerOrderRoutes } from './resolvers/pedido.routes';
import { rotasMinhaConta } from './resolvers/minha-conta.routes';
import { redirecionamentosPublicos } from './resolvers/rotas-compatibilidade';

const compraCatalogo = () =>
  import('./components/storefront/checkout/carrinho-checkout').then((m) => m.CarrinhoCheckoutPageComponent);

const carrinhoDoCatalogo: CanMatchFn = () => {
  const catalogo = inject(CarrinhoCatalogoService);
  return catalogo.totalItens() > 0;
};

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layouts/storefront-layout/storefront-layout').then((m) => m.PublicShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./components/storefront/home/home').then((m) => m.HomePageComponent),
      },
      {
        path: 'como-funciona',
        loadComponent: () =>
          import('./components/storefront/como-funciona/como-funciona').then((m) => m.ComoFuncionaPageComponent),
      },
      {
        path: 'catalogo',
        loadComponent: () =>
          import('./components/storefront/catalogo/catalogo').then((m) => m.CatalogoPageComponent),
      },
      {
        path: 'armas/:slug/avaliacoes/novo',
        canActivate: [clienteGuard],
        data: { novaAvaliacao: true },
        loadComponent: () =>
          import('./components/storefront/arma-detalhe/arma-detalhe').then((m) => m.ArmaDetalhePageComponent),
      },
      {
        path: 'armas/:slug',
        loadComponent: () =>
          import('./components/storefront/arma-detalhe/arma-detalhe').then((m) => m.ArmaDetalhePageComponent),
      },
      { path: 'carrinho', canMatch: [carrinhoDoCatalogo], loadComponent: compraCatalogo },
      {
        path: 'carrinho',
        loadComponent: () =>
          import('./components/storefront/carrinho/carrinho').then((m) => m.CarrinhoPageComponent),
      },
      ...redirecionamentosPublicos,
      {
        path: 'login',
        loadComponent: () =>
          import('./components/auth/login').then((m) => m.LoginPageComponent),
      },
      ...['acesso-email', 'recuperar-senha', 'confirmar-email'].map((path) => ({
        path,
        data: { fluxo: path },
        loadComponent: () =>
          import('./components/auth/acesso-email').then((m) => m.AcessoEmailPageComponent),
      })),
      {
        path: 'cadastro',
        loadComponent: () =>
          import('./components/auth/cadastro').then((m) => m.CadastroPageComponent),
      },
      { path: 'minha-conta', children: rotasMinhaConta },
      {
        path: 'checkout',
        data: { checkout: true },
        canMatch: [carrinhoDoCatalogo],
        canActivate: [clienteGuard],
        loadComponent: compraCatalogo,
      },
      {
        path: 'checkout',
        canActivate: [clienteGuard],
        loadComponent: () =>
          import('./components/storefront/checkout/checkout').then((m) => m.CheckoutPageComponent),
      },
      ...customerOrderRoutes,
    ],
  },
  {
    path: 'admin',
    component: AdminShellComponent,
    canActivate: [adminGuard],
    canActivateChild: [adminGuard],
    children: adminRoutes,
  },
  { path: '**', redirectTo: '' },
];
