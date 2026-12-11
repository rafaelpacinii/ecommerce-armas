import { effect, inject, signal, type Signal } from '@angular/core';
import { AuthService } from './auth.service';
import { PedidoApiService } from './pedido-api.service';
import type { UsuarioLogadoResponseDTO } from '../models/auth.model';

type Situacao = 'visitante' | 'equipe' | 'verificando' | 'erro' | 'pendente' | 'apto';

export function usarAptidaoCarrinho(armas: Signal<readonly number[]>) {
  const auth = inject(AuthService);
  const api = inject(PedidoApiService);
  const tentativa = signal(0);
  const consulta = signal<{
    usuario: UsuarioLogadoResponseDTO;
    armas: readonly number[];
    permitidas: ReadonlySet<number> | null;
  } | null>(null);

  effect((onCleanup) => {
    tentativa();
    const ids = armas();
    const usuario = auth.usuario();
    if (!usuario || auth.isAdmin() || auth.trocaSenhaObrigatoria() || !ids.length) return;
    consulta.set(null);
    let cancelada = false;
    onCleanup(() => { cancelada = true; });

    void api.consultarAptidaoCarrinho(ids).then((permitidas) => {
      if (!cancelada) consulta.set({ usuario, armas: ids, permitidas: new Set(permitidas) });
    }).catch(() => {
      if (!cancelada) consulta.set({ usuario, armas: ids, permitidas: null });
    });
  });

  return {
    situacao(armaId: number): Situacao {
      const usuario = auth.usuario();
      if (!usuario || !auth.isAuthenticated()) return 'visitante';
      if (auth.isAdmin()) return 'equipe';
      if (auth.trocaSenhaObrigatoria()) return 'pendente';
      const resultado = consulta();
      if (!resultado || resultado.usuario !== usuario || resultado.armas !== armas()) return 'verificando';
      if (!resultado.permitidas) return 'erro';
      return resultado.permitidas.has(armaId) ? 'apto' : 'pendente';
    },
    recarregar(): void {
      consulta.set(null);
      tentativa.update((valor) => valor + 1);
    },
  };
}
