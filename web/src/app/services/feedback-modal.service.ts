import { computed, Injectable, signal } from '@angular/core';

type Tipo = 'erro' | 'sucesso';
interface Feedback {
  tipo: Tipo;
  mensagem: string;
  resolver: () => void;
}

@Injectable({ providedIn: 'root' })
export class FeedbackModalService {
  private readonly fila = signal<Feedback[]>([]);
  readonly atual = computed(() => this.fila()[0]);

  erro(mensagem: string) { return this.abrir('erro', mensagem); }
  sucesso(mensagem: string) { return this.abrir('sucesso', mensagem); }

  private abrir(tipo: Tipo, mensagem: string): Promise<void> {
    return new Promise<void>(resolver =>
      this.fila.update(fila => [...fila, { tipo, mensagem, resolver }]));
  }

  confirmar(): void {
    const mensagem = this.atual();
    this.fila.update(fila => fila.slice(1));
    mensagem?.resolver();
  }
}
