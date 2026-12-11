import { computed, Injectable, signal } from '@angular/core';

const CHAVE = 'catalogo-checkout-itens-v2';

@Injectable({ providedIn: 'root' })
export class CarrinhoCatalogoService {
  private readonly estado = signal<Record<string, number>>(this.restaurar());
  readonly quantidades = this.estado.asReadonly();
  readonly totalItens = computed(() => Object.values(this.estado()).reduce((total, quantidade) => total + quantidade, 0));

  definir(codigo: string, quantidade: number): void {
    const itens = { ...this.estado() };
    if (quantidade > 0) itens[codigo] = quantidade;
    else delete itens[codigo];
    this.estado.set(itens);
    this.gravar(itens);
  }

  manterProdutos(codigos: string[]): void {
    const permitidos = new Set(codigos);
    const atuais = this.estado();
    const itens = Object.fromEntries(Object.entries(atuais).filter(([codigo]) => permitidos.has(codigo)));
    if (Object.keys(itens).length === Object.keys(atuais).length) return;
    this.estado.set(itens);
    this.gravar(itens);
  }

  limpar(): void {
    this.estado.set({});
    this.gravar({});
  }

  private restaurar(): Record<string, number> {
    try {
      sessionStorage.removeItem('loja-checkout-itens');
      const itens = JSON.parse(sessionStorage.getItem(CHAVE) ?? '{}') as Record<string, unknown>;
      return Object.fromEntries(Object.entries(itens).filter(([codigo, quantidade]) =>
        /^[a-z0-9-]{1,40}$/.test(codigo) && typeof quantidade === 'number'
        && Number.isInteger(quantidade) && quantidade > 0 && quantidade <= 5,
      )) as Record<string, number>;
    } catch {
      return {};
    }
  }

  private gravar(itens: Record<string, number>): void {
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      // The cart remains available in memory when browser storage is unavailable.
    }
  }
}
