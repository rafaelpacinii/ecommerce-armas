import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { RuntimeConfigService } from '../config/runtime-config.service';
import { AuthService } from '../services/auth.service';

export const authBearerInterceptor: HttpInterceptorFn = (req, next) => {
  const config = inject(RuntimeConfigService);
  const auth = inject(AuthService);
  const router = inject(Router);

  const apiBase = config.apiUrl();
  const isApiCall = req.url.startsWith(apiBase + '/') || req.url === apiBase;
  if (!isApiCall) {
    return next(req);
  }

  const isAuthLifecycleEndpoint =
    req.url.endsWith('/auth/login') || req.url.endsWith('/auth/convites/ativar') || req.url.endsWith('/auth/etapa') ||
    req.url.endsWith('/auth/cadastro') ||
    req.url.endsWith('/auth/refresh') ||
    req.url.endsWith('/auth/logout') ||
    (req.url.includes('/auth/email/') && !req.url.endsWith('/auth/email/confirmacao/solicitar'));

  const token = auth.obterAccessToken();
  const apiReq =
    token && !isAuthLifecycleEndpoint
      ? req.clone({
          withCredentials: true,
          setHeaders: { Authorization: `Bearer ${token}` },
        })
      : req.clone({ withCredentials: true });

  return next(apiReq).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 401 && !isAuthLifecycleEndpoint) {
          return from(auth.renovarSessao()).pipe(
            switchMap((novaSessao) =>
              next(
                req.clone({
                  withCredentials: true,
                  setHeaders: { Authorization: `Bearer ${novaSessao.accessToken}` },
                }),
              ),
            ),
            catchError((refreshErr) => {
              auth.limparEstadoLocal();
              void router.navigate(['/login'], {
                queryParams: { returnUrl: router.url },
              });
              return throwError(() => refreshErr);
            }),
          );
        }
      }
      return throwError(() => err);
    }),
  );
};
