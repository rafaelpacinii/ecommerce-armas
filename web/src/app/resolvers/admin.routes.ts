import type { Permissao } from '../models/auth.model';
import { Routes } from '@angular/router';
import { permissaoAdminGuard } from '../guards/auth.guard';
import { carregarPedidoCatalogo, pedidoCatalogo } from './pedido.routes';
import { redirecionamentosAdmin } from './rotas-compatibilidade';

const carregarMarcas = () => import('../components/marcas/admin-marcas-categorias/admin-marcas-categorias')
  .then((m) => m.AdminMarcasCategoriasPageComponent);
const carregarEngenharia = () => import('../components/calibres/admin-calibres-engenharia/admin-calibres-engenharia')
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

const rotas: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../components/dashboard/admin-dashboard/admin-dashboard').then(
        (m) => m.AdminDashboardPageComponent,
      ),
  },
  ...redirecionamentosAdmin,
  { matcher: pedidoCatalogo('pedidos'), data: { equipe: true }, loadComponent: carregarPedidoCatalogo },
  {
    path: 'pedidos',
    loadComponent: () =>
      import('../components/pedidos/admin-pedido-list').then(
        (m) => m.AdminPedidosListPageComponent,
      ),
  },
  {
    path: 'pedidos/:slug',
    loadComponent: () =>
      import('../components/pedidos/admin-pedido-detalhe').then(
        (m) => m.AdminPedidoDetalhePageComponent,
      ),
  },
  {
    path: 'armas',
    loadComponent: () =>
      import('../components/armas/arma-list/arma-list').then((m) => m.AdminArmasPageComponent),
  },
  {
    path: 'armas/novo',
    loadComponent: () =>
      import('../components/armas/arma-form/arma-form').then((m) => m.AdminArmaFormPageComponent),
  },
  {
    path: 'armas/:slug',
    loadComponent: () =>
      import('../components/armas/arma-form/arma-form').then((m) => m.AdminArmaFormPageComponent),
  },
  {
    path: 'exemplares',
    loadComponent: () =>
      import('../components/exemplares/exemplar-list/exemplar-list').then(
        (m) => m.AdminExemplaresPageComponent,
      ),
  },
  {
    path: 'exemplares/novo',
    loadComponent: () =>
      import('../components/exemplares/exemplar-form/exemplar-form').then(
        (m) => m.AdminExemplarFormPageComponent,
      ),
  },
  {
    path: 'exemplares/:slug',
    loadComponent: () =>
      import('../components/exemplares/exemplar-form/exemplar-form').then(
        (m) => m.AdminExemplarFormPageComponent,
      ),
  },
  ...rotasCadastro(['marcas', 'categorias', 'paises'], carregarMarcas),
  ...rotasCadastro(['calibres', 'materiais', 'acabamentos', 'miras'], carregarEngenharia),
  {
    path: 'logistica',
    loadComponent: () =>
      import('../components/logistica/logistica-list/logistica-list').then(
        (m) => m.AdminLogisticaPageComponent,
      ),
  },
  {
    path: 'logistica/transportadoras/novo',
    data: { tipo: 'transportadoras' },
    loadComponent: () =>
      import('../components/logistica/logistica-form/logistica-form').then(
        (m) => m.AdminLogisticaFormPageComponent,
      ),
  },
  {
    path: 'logistica/transportadoras/:slug',
    data: { tipo: 'transportadoras' },
    loadComponent: () =>
      import('../components/logistica/logistica-form/logistica-form').then(
        (m) => m.AdminLogisticaFormPageComponent,
      ),
  },
  {
    path: 'logistica/unidades/novo',
    data: { tipo: 'unidades' },
    loadComponent: () =>
      import('../components/logistica/logistica-form/logistica-form').then(
        (m) => m.AdminLogisticaFormPageComponent,
      ),
  },
  {
    path: 'logistica/unidades/:slug',
    data: { tipo: 'unidades' },
    loadComponent: () =>
      import('../components/logistica/logistica-form/logistica-form').then(
        (m) => m.AdminLogisticaFormPageComponent,
      ),
  },
  {
    path: 'cupons',
    loadComponent: () =>
      import('../components/cupons/cupom-list/cupom-list').then(
        (m) => m.AdminCuponsPageComponent,
      ),
  },
  {
    path: 'cupons/novo',
    loadComponent: () =>
      import('../components/cupons/cupom-form/cupom-form').then(
        (m) => m.AdminCupomFormPageComponent,
      ),
  },
  {
    path: 'cupons/:slug',
    loadComponent: () =>
      import('../components/cupons/cupom-form/cupom-form').then(
        (m) => m.AdminCupomFormPageComponent,
      ),
  },
  ...['equipe', 'equipe/novo'].map((path) => ({
    path,
    data: { novo: path.endsWith('/novo') },
    loadComponent: () => import('../components/equipe/admin-equipe/admin-equipe')
      .then((m) => m.AdminEquipePageComponent),
  })),
  {
    path: 'perfil',
    loadComponent: () =>
      import('../components/perfil/admin-perfil/admin-perfil').then((m) => m.AdminPerfilPageComponent),
  },
  ...['clientes', 'clientes/:slug/detalhes'].map((path) => ({
    path,
    loadComponent: () => import('../components/clientes/cliente-list/cliente-list')
      .then((m) => m.AdminClientesPageComponent),
  })),
];

const modulosPorRota: Record<string, Permissao> = {
  pedidos: 'PEDIDOS_COMPLIANCE',
  clientes: 'CLIENTES_CREDENCIAIS',
  armas: 'CATALOGO_ARMAS',
  exemplares: 'COFRE_EXEMPLARES',
  marcas: 'TABELAS_REFERENCIA',
  categorias: 'TABELAS_REFERENCIA',
  paises: 'TABELAS_REFERENCIA',
  calibres: 'TABELAS_REFERENCIA',
  materiais: 'TABELAS_REFERENCIA',
  acabamentos: 'TABELAS_REFERENCIA',
  miras: 'TABELAS_REFERENCIA',
  logistica: 'LOGISTICA',
  cupons: 'COMERCIAL_CUPONS',
  equipe: 'EQUIPE_ACESSOS',
};

export const adminRoutes: Routes = rotas.map(rota => {
  if (rota.redirectTo || rota.path === '' || rota.path === 'perfil') return rota;
  const grupo = rota.matcher ? 'pedidos' : rota.path!.split('/')[0];
  return { ...rota, canActivate: [permissaoAdminGuard(modulosPorRota[grupo])] };
});
