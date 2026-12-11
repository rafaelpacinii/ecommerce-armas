import { usarAptidaoCarrinho } from '../../../services/aptidao-carrinho';
import { referenciaRota } from '../../../utils/referencia-rota';
import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AuthService } from "../../../services/auth.service";
import { CartService } from "../../../services/cart.service";
import { formatarBrl } from "../../../utils/formatters";

@Component({
  selector: "app-carrinho-page",
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './carrinho.html',
  styleUrl: './carrinho.css',
})
export class CarrinhoPageComponent {
  protected readonly referenciaRota = referenciaRota;
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  protected readonly aptidaoCarrinho = usarAptidaoCarrinho(computed(
    () => this.cart.items().map(({ armaId }) => armaId),
    { equal: (anteriores, atuais) => anteriores.length === atuais.length
      && anteriores.every((id, indice) => id === atuais[indice]) },
  ));

  protected aumentarQuantidade(armaId: number, quantidade: number): void {
    if (this.aptidaoCarrinho.situacao(armaId) === 'apto') {
      this.cart.atualizarQuantidade(armaId, quantidade + 1);
    }
  }

  readonly formatarBrl = formatarBrl;
}
