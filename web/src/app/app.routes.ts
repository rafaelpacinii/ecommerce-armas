import { Routes } from '@angular/router';
import { adminGuard, administradorGuard, clienteGuard } from './core/auth/auth.guards';
import { AdminShellComponent } from './shared/layout/admin-shell.component';
import { PublicShellComponent } from './shared/layout/public-shell.component';

const carregarMarcas = () => import('./features/admin/marcas/admin-marcas-categorias.page')
  .then((m) => m.AdminMarcasCategoriasPageComponent);
const carregarEngenharia = () => import('./features/admin/calibres/admin-calibres-engenharia.page')
  .then((m) => m.AdminCalibresEngenhariaPageComponent);

function rotasCadastro(
  abas: string[],
  loadComponent: NonNullable<Routes[number]['loadComponent']>,
): Routes {
  return abas.flatMap((aba) => {
    const lista = { path: aba, data: { aba }, loadComponent };
    return [
      lista,
      { path: `${aba}/novo`, data: { aba, novo: true }, loadComponent },
      { path: `${aba}/:slug`, data: { aba }, loadComponent },
    ];
  });
}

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
        path: 'armas/:id/avaliacoes/novo',
        canActivate: [clienteGuard],
        data: { novaAvaliacao: true },
        loadComponent: () =>
          import('./features/storefront/arma-detalhe.page').then((m) => m.ArmaDetalhePageComponent),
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
      ...['acesso-email', 'recuperar-senha', 'confirmar-email'].map((path) => ({
        path,
        data: { fluxo: path },
        loadComponent: () =>
          import('./features/auth/acesso-email.page').then((m) => m.AcessoEmailPageComponent),
      })),
      {
        path: 'cadastro',
        loadComponent: () =>
          import('./features/auth/cadastro.page').then((m) => m.CadastroPageComponent),
      },
      {
        path: 'alterar-senha',
        canActivate: [clienteGuard],
        loadComponent: () =>
          import('./features/auth/alterar-senha.page').then((m) => m.AlterarSenhaPageComponent),
      },
      {
        path: 'minha-conta',
        canActivate: [clienteGuard],
        loadComponent: () =>
          import('./features/portal/minha-conta.page').then((m) => m.MinhaContaPageComponent),
      },
      {
        path: 'minha-conta/credenciais/novo',
        canActivate: [clienteGuard],
        loadComponent: () => import('./features/portal/credencial-form.page').then((m) => m.CredencialFormPageComponent),
      },
      ...['minha-conta/enderecos', 'minha-conta/enderecos/novo', 'minha-conta/enderecos/:id'].map((path) => ({
        path,
        data: { enderecos: true, novo: path.endsWith('/novo') },
        canActivate: [clienteGuard],
        loadComponent: () => import('./features/portal/minha-conta.page').then((m) => m.MinhaContaPageComponent),
      })),
      {
        path: 'checkout',
        canActivate: [clienteGuard],
        loadComponent: () =>
          import('./features/checkout/checkout.page').then((m) => m.CheckoutPageComponent),
      },
      {
        path: 'pedidos/:id/pagamento',
        canActivate: [clienteGuard],
        loadComponent: () =>
          import('./features/pedidos/pagamento.page').then((m) => m.PagamentoPageComponent),
      },
      {
        path: 'meus-pedidos/:id',
        canActivate: [clienteGuard],
        loadComponent: () =>
          import('./features/pedidos/pedido-dossie.page').then((m) => m.PedidoDossiePageComponent),
      },
    ],
  },
  {
    path: 'admin',
    component: AdminShellComponent,
    canActivate: [adminGuard],
    canActivateChild: [adminGuard],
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
        path: 'pedidos/:slug',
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
        path: 'armas/novo',
        loadComponent: () =>
          import('./features/admin/armas/admin-arma-form.page').then((m) => m.AdminArmaFormPageComponent),
      },
      {
        path: 'armas/:slug',
        loadComponent: () =>
          import('./features/admin/armas/admin-arma-form.page').then((m) => m.AdminArmaFormPageComponent),
      },
      {
        path: 'exemplares',
        loadComponent: () =>
          import('./features/admin/exemplares/admin-exemplares.page').then(
            (m) => m.AdminExemplaresPageComponent,
          ),
      },
      {
        path: 'exemplares/novo',
        loadComponent: () =>
          import('./features/admin/exemplares/admin-exemplar-form.page').then(
            (m) => m.AdminExemplarFormPageComponent,
          ),
      },
      {
        path: 'exemplares/:slug',
        loadComponent: () =>
          import('./features/admin/exemplares/admin-exemplar-form.page').then(
            (m) => m.AdminExemplarFormPageComponent,
          ),
      },
      ...rotasCadastro(['marcas', 'categorias', 'paises'], carregarMarcas),
      ...rotasCadastro(['calibres', 'materiais', 'acabamentos', 'miras'], carregarEngenharia),
      {
        path: 'logistica',
        loadComponent: () =>
          import('./features/admin/logistica/admin-logistica.page').then(
            (m) => m.AdminLogisticaPageComponent,
          ),
      },
      {
        path: 'logistica/transportadoras/novo',
        data: { tipo: 'transportadoras' },
        loadComponent: () =>
          import('./features/admin/logistica/admin-logistica-form.page').then(
            (m) => m.AdminLogisticaFormPageComponent,
          ),
      },
      {
        path: 'logistica/transportadoras/:slug',
        data: { tipo: 'transportadoras' },
        loadComponent: () =>
          import('./features/admin/logistica/admin-logistica-form.page').then(
            (m) => m.AdminLogisticaFormPageComponent,
          ),
      },
      {
        path: 'logistica/unidades/novo',
        data: { tipo: 'unidades' },
        loadComponent: () =>
          import('./features/admin/logistica/admin-logistica-form.page').then(
            (m) => m.AdminLogisticaFormPageComponent,
          ),
      },
      {
        path: 'logistica/unidades/:slug',
        data: { tipo: 'unidades' },
        loadComponent: () =>
          import('./features/admin/logistica/admin-logistica-form.page').then(
            (m) => m.AdminLogisticaFormPageComponent,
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
        path: 'cupons/novo',
        loadComponent: () =>
          import('./features/admin/cupons/admin-cupom-form.page').then(
            (m) => m.AdminCupomFormPageComponent,
          ),
      },
      {
        path: 'cupons/:slug',
        loadComponent: () =>
          import('./features/admin/cupons/admin-cupom-form.page').then(
            (m) => m.AdminCupomFormPageComponent,
          ),
      },
      {
        path: 'midia',
        canActivate: [administradorGuard],
        loadComponent: () => import('./features/admin/midia/admin-midia.page').then(m => m.AdminMidiaPage),
      },
      ...['equipe', 'equipe/novo'].map((path) => ({
        path,
        data: { novo: path.endsWith('/novo') },
        canActivate: [administradorGuard],
        loadComponent: () => import('./features/admin/equipe/admin-equipe.page')
          .then((m) => m.AdminEquipePageComponent),
      })),
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/admin/perfil/admin-perfil.page').then((m) => m.AdminPerfilPageComponent),
      },
      {
        path: 'alterar-senha',
        loadComponent: () =>
          import('./features/auth/alterar-senha.page').then(
            (m) => m.AlterarSenhaPageComponent,
          ),
      },
      ...['clientes', 'clientes/:slug'].map((path) => ({
        path,
        loadComponent: () => import('./features/admin/clientes/admin-clientes.page')
          .then((m) => m.AdminClientesPageComponent),
      })),
    ],
  },
  { path: '**', redirectTo: '' },
];
