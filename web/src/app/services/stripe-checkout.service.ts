import { Injectable, inject } from '@angular/core';
import { PedidoApiService } from './pedido-api.service';
import { PedidoResponseDTO } from '../models/pedido.model';

@Injectable({ providedIn: 'root' })
export class StripeCheckoutService {
  private readonly api = inject(PedidoApiService);

  async iniciar(pedido: PedidoResponseDTO, formaPagamentoId: number): Promise<boolean> {
    const pagamento = await this.api.iniciarPagamento(pedido.id, {
      chaveIdempotencia: pedido.chaveCheckout,
      formaPagamentoId,
      simularAprovacaoImediata: false,
    });
    if (!pagamento.stripeCheckoutUrl) return false;
    this.abrir(pagamento.stripeCheckoutUrl);
    return true;
  }

  abrir(url: string): void {
    if (new URL(url).origin !== 'https://checkout.stripe.com') {
      throw new Error('Endereço de pagamento inválido.');
    }
    window.location.assign(url);
  }
}
