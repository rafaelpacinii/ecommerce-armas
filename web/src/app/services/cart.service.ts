import { Injectable, computed, signal } from '@angular/core';
import { ArmaResponseDTO } from '../models/catalogo.model';

export interface CartItem {
  armaId: number;
  sku: string;
  nome: string;
  marca: string;
  calibre: string;
  classificacaoLegalLabel: string;
  classificacaoLegalId: number;
  preco: number;
  imagemUrl: string | null;
  quantidadeEstoque: number;
  quantidade: number;
}

const CART_STORAGE_KEY = 'armas_cart_v1';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsState = signal<CartItem[]>(this.carregarDoStorage());

  readonly items = this.itemsState.asReadonly();
  readonly totalItens = computed(() => this.itemsState().reduce((acc, i) => acc + i.quantidade, 0));
  readonly subtotal = computed(() =>
    this.itemsState().reduce((acc, i) => acc + i.preco * i.quantidade, 0),
  );
  readonly possuiUsoRestrito = computed(() =>
    this.itemsState().some((i) => i.classificacaoLegalId === 2),
  );

  adicionar(arma: ArmaResponseDTO, quantidade = 1): void {
    const qtd = Math.max(1, quantidade);
    const capa = arma.imagens.find((i) => i.capa)?.url ?? arma.imagens[0]?.url ?? null;
    const atual = [...this.itemsState()];
    const idx = atual.findIndex((i) => i.armaId === arma.id);
    if (idx >= 0) {
      const novaQtd = Math.min(arma.quantidadeEstoque || 1, atual[idx].quantidade + qtd);
      atual[idx] = { ...atual[idx], quantidade: novaQtd, preco: arma.preco };
    } else {
      atual.push({
        armaId: arma.id,
        sku: arma.sku,
        nome: arma.nome,
        marca: arma.marca.nome,
        calibre: arma.calibre.codigoNominal,
        classificacaoLegalLabel: arma.classificacaoLegal.label,
        classificacaoLegalId: arma.classificacaoLegal.id,
        preco: arma.preco,
        imagemUrl: capa,
        quantidadeEstoque: arma.quantidadeEstoque,
        quantidade: Math.min(arma.quantidadeEstoque || 1, qtd),
      });
    }
    this.persistir(atual);
  }

  atualizarQuantidade(armaId: number, quantidade: number): void {
    if (quantidade <= 0) {
      this.remover(armaId);
      return;
    }
    const atual = this.itemsState().map((item) =>
      item.armaId === armaId
        ? { ...item, quantidade: Math.min(Math.max(1, quantidade), item.quantidadeEstoque || 10) }
        : item,
    );
    this.persistir(atual);
  }

  remover(armaId: number): void {
    this.persistir(this.itemsState().filter((item) => item.armaId !== armaId));
  }

  limpar(): void {
    this.persistir([]);
  }

  private persistir(items: CartItem[]): void {
    this.itemsState.set(items);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  }

  private carregarDoStorage(): CartItem[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
