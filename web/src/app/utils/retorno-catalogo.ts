import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';

export function usarRetornoCatalogo() {
  const router = inject(Router);
  const rota = computed(() => {
    const navegacao = router.currentNavigation() ?? router.lastSuccessfulNavigation();
    const retorno = navegacao?.extras.state?.['retornoCatalogo'];
    if (typeof retorno === 'string' && /^\/catalogo(?:[?#]|$)/.test(retorno)) {
      return router.parseUrl(retorno);
    }
    return router.createUrlTree(['/catalogo']);
  });

  return {
    rota,
    estado: computed(() => ({ retornoCatalogo: router.serializeUrl(rota()) })),
  };
}
