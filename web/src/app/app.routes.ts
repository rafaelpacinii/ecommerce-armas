import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/auth/auth.guards';
import { AdminShellComponent } from './shared/layout/admin-shell.component';
import { PublicShellComponent } from './shared/layout/public-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicShellComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/storefront/home.page').then((m) => m.HomePageComponent),
      },
      {
        path: 'catalogo',
        loadComponent: () =>
          import('./features/storefront/catalogo.page').then((m) => m.CatalogoPageComponent),
      },
      {
        path: 'armas/:id',
        loadComponent: () =>
          import('./features/storefront/arma-detalhe.page').then((m) => m.ArmaDetalhePageComponent),
      },
      {
        path: 'carrinho',
        loadComponent: () =>
          import('./features/storefront/carrinho.page').then((m) => m.CarrinhoPageComponent),
      },
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login.page').then((m) => m.LoginPageComponent),
      },
      {
        path: 'cadastro',
        loadComponent: () =>
          import('./features/auth/cadastro.page').then((m) => m.CadastroPageComponent),
      },
      {
        path: 'alterar-senha',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/auth/alterar-senha.page').then((m) => m.AlterarSenhaPageComponent),
      },
      {
        path: 'minha-conta',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/portal/minha-conta.page').then((m) => m.MinhaContaPageComponent),
      },
      {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/checkout/checkout.page').then((m) => m.CheckoutPageComponent),
      },
      {
        path: 'pedidos/:id/pagamento',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/pedidos/pagamento.page').then((m) => m.PagamentoPageComponent),
      },
      {
        path: 'meus-pedidos/:id',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/pedidos/pedido-dossie.page').then((m) => m.PedidoDossiePageComponent),
      },
    ],
  },
  {
    path: 'admin',
    component: AdminShellComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.page').then(
            (m) => m.AdminDashboardPageComponent,
          ),
      },
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./features/admin/pedidos/admin-pedidos-list.page').then(
            (m) => m.AdminPedidosListPageComponent,
          ),
      },
      {
        path: 'pedidos/:id',
        loadComponent: () =>
          import('./features/admin/pedidos/admin-pedido-detalhe.page').then(
            (m) => m.AdminPedidoDetalhePageComponent,
          ),
      },
      {
        path: 'armas',
        loadComponent: () =>
          import('./features/admin/armas/admin-armas.page').then((m) => m.AdminArmasPageComponent),
      },
      {
        path: 'exemplares',
        loadComponent: () =>
          import('./features/admin/exemplares/admin-exemplares.page').then(
            (m) => m.AdminExemplaresPageComponent,
          ),
      },
      {
        path: 'marcas',
        loadComponent: () =>
          import('./features/admin/marcas/admin-marcas-categorias.page').then(
            (m) => m.AdminMarcasCategoriasPageComponent,
          ),
      },
      {
        path: 'calibres',
        loadComponent: () =>
          import('./features/admin/calibres/admin-calibres-engenharia.page').then(
            (m) => m.AdminCalibresEngenhariaPageComponent,
          ),
      },
      {
        path: 'logistica',
        loadComponent: () =>
          import('./features/admin/logistica/admin-logistica.page').then(
            (m) => m.AdminLogisticaPageComponent,
          ),
      },
      {
        path: 'cupons',
        loadComponent: () =>
          import('./features/admin/cupons/admin-cupons.page').then(
            (m) => m.AdminCuponsPageComponent,
          ),
      },
      {
        path: 'clientes',
        loadComponent: () =>
          import('./features/admin/clientes/admin-clientes.page').then(
            (m) => m.AdminClientesPageComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
