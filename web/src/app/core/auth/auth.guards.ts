import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const clienteGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  if (auth.isAdmin()) {
    return router.createUrlTree([auth.trocaSenhaObrigatoria() ? '/admin/alterar-senha' : '/admin']);
  }
  if (auth.trocaSenhaObrigatoria() && state.url.split(/[?#]/, 1)[0] !== '/alterar-senha') {
    return router.createUrlTree(['/alterar-senha']);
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
  if (auth.trocaSenhaObrigatoria() && state.url.split(/[?#]/, 1)[0] !== '/admin/alterar-senha') {
    return router.createUrlTree(['/admin/alterar-senha']);
  }
  return true;
};

export const administradorGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.usuario()?.perfis.includes('ADMINISTRADOR') || inject(Router).createUrlTree(['/admin']);
};
