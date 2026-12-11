import { effect, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';
import type { ElegibilidadePedido } from '../models/cliente.model';
import { ComprasApiService } from './compras-api.service';

export function usarElegibilidadePedido() {
  const api = inject(ComprasApiService);
  const auth = inject(AuthService);
  const resultado = signal<ElegibilidadePedido | null>(null);
  const erro = signal(false);
  const consulta = signal(0);

  effect(onCleanup => {
    consulta();
    resultado.set(null);
    erro.set(false);
    if (!auth.usuario() || auth.isAdmin()) return;
    let cancelada = false;
    onCleanup(() => { cancelada = true; });
    void api.elegibilidade().then(resposta => {
      if (!cancelada) resultado.set(resposta);
    }).catch(() => {
      if (!cancelada) erro.set(true);
    });
  });

  return {
    resultado: resultado.asReadonly(),
    erro: erro.asReadonly(),
    recarregar: () => consulta.update(atual => atual + 1),
  };
}
