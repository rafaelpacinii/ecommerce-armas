import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { RuntimeConfigService } from '../config/runtime-config.service';

export const ACCESS_TOKEN_STORAGE_KEY = 'armas_access_token';

export const authBearerInterceptor: HttpInterceptorFn = (req, next) => {
  const config = inject(RuntimeConfigService);
  const apiBase = config.apiUrl();
  const isApiCall = req.url.startsWith(apiBase + '/') || req.url === apiBase;
  if (!isApiCall || typeof localStorage === 'undefined') {
    return next(req);
  }
  const token = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  if (!token) {
    return next(req);
  }
  return next(
    req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};
