import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { slugify } from '../../core/utils/formatters';

export function slugAdmin(nome: string, id: number): string {
  const rotulo = slugify(nome).slice(0, 100).replace(/-+$/, '');
  return `${rotulo || 'registro'}-${id}`;
}

export function idDeSlugAdmin(slug: string | null): number | null {
  // The numeric suffix keeps links stable when a record is renamed.
  const parte = slug?.match(/^(?:[a-z0-9]+(?:-[a-z0-9]+)*-)?([1-9][0-9]*)$/)?.[1];
  const id = Number(parte);
  return Number.isSafeInteger(id) ? id : null;
}

export function filtroAdmin(params: ParamMap, chave: string, padrao: string, opcoes: string[]): string {
  const valor = params.get(chave);
  return valor !== null && opcoes.includes(valor) ? valor : padrao;
}

export function ativoNaUrl(valor: string): string | null {
  return valor === 'true' ? 'sim' : valor === 'false' ? 'nao' : null;
}

export function ativoDaUrl(params: ParamMap): string {
  const ativo = params.get('ativo');
  return ativo === 'sim' ? 'true' : ativo === 'nao' ? 'false' : '';
}

export function usarUrlListaAdmin(padrao = 20) {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const destroyRef = inject(DestroyRef);
  const gravar = (queryParams: Record<string, string | number | null>, replaceUrl = false) =>
    router.navigate([], { relativeTo: route, queryParams, queryParamsHandling: 'merge', replaceUrl });
  const paginaParam = (pagina: number) => pagina > 0 ? pagina + 1 : null;

  return {
    observar(atualizar: (params: ParamMap, pagina: number, tamanho: number) => void) {
      return route.queryParamMap.pipe(takeUntilDestroyed(destroyRef)).subscribe((params) => {
        const pagina = Number(params.get('pagina'));
        const itens = Number(params.get('itens'));
        atualizar(params, Number.isSafeInteger(pagina) && pagina >= 1 && pagina <= 10001 ? pagina - 1 : 0,
          Number.isInteger(itens) && itens >= 1 && itens <= 50 ? itens : padrao);
      });
    },
    filtrar(filtros: Record<string, string | number | null>) {
      return gravar({ ...filtros, pagina: null });
    },
    paginar(pagina: number, cursor?: string | null) {
      return gravar({ pagina: paginaParam(pagina), ...(cursor !== undefined ? { cursor } : {}) });
    },
    limitar(tamanho: number, limparCursor = false) {
      return gravar({ pagina: null, itens: tamanho === padrao ? null : tamanho, ...(limparCursor ? { cursor: null } : {}) });
    },
    corrigir(pedida: number, efetiva: number) {
      if (pedida !== efetiva) return gravar({ pagina: paginaParam(efetiva) }, true);
      return Promise.resolve(false);
    },
  };
}
