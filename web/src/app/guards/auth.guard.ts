import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { DADOS_PESSOAIS_URL } from '../utils/rotas-cliente';

export const clienteGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  if (auth.isAdmin()) {
    return router.createUrlTree([auth.trocaSenhaObrigatoria() ? '/admin/perfil' : '/admin']);
  }
  if (auth.trocaSenhaObrigatoria() && !route.data['permiteTrocaSenha']) {
    return router.createUrlTree([DADOS_PESSOAIS_URL]);
  }
  return true;
};

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  if (!auth.isAdmin()) return router.createUrlTree(['/']);
  if (auth.trocaSenhaObrigatoria() && state.url.split(/[?#]/, 1)[0] !== '/admin/perfil') {
    return router.createUrlTree(['/admin/perfil']);
  }
  return true;
};

export const administradorGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.usuario()?.perfis.includes('ADMINISTRADOR') || inject(Router).createUrlTree(['/admin']);
};
