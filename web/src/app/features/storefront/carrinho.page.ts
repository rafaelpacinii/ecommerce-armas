import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { CartService } from "../../core/cart/cart.service";
import { formatarBrl } from "../../core/utils/formatters";

@Component({
  selector: "app-carrinho-page",
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container pagina">
      <nav aria-label="Você está em">
        <a routerLink="/">Início</a> / Minha seleção
      </nav>
      <h1>Sua seleção</h1>
      @if (cart.possuiUsoRestrito()) {
        <p class="ed-alert ed-alert-warning" role="status">
          A seleção inclui itens classificados como Uso Restrito.
        </p>
      }
      @if (cart.items().length) {
        <div class="grade">
          <ul>
            @for (item of cart.items(); track item.armaId) {
              <li>
                @if (item.imagemUrl) {
                  <img [src]="item.imagemUrl" alt="" width="120" height="90" />
                }
                <div>
                  <p>{{ item.marca }} · {{ item.calibre }}</p>
                  <h2>
                    <a [routerLink]="['/armas', item.armaId]">{{
                      item.nome
                    }}</a>
                  </h2>
                  <p>
                    {{ item.classificacaoLegalLabel }} ·
                    {{ item.quantidade }} un.
                  </p>
                  <button
                    type="button"
                    class="ed-btn ed-btn-outline ed-btn-sm"
                    [attr.aria-label]="'Remover ' + item.nome"
                    (click)="cart.remover(item.armaId)"
                  >
                    Remover
                  </button>
                </div>
              </li>
            }
          </ul>
          <aside class="ed-card-stone" aria-labelledby="resumo">
            <h2 id="resumo">Resumo</h2>
            <p>
              Itens <strong>{{ cart.totalItens() }}</strong>
            </p>
            <p>
              Subtotal registrado
              <strong>{{ formatarBrl(cart.subtotal()) }}</strong>
            </p>
          </aside>
        </div>
      } @else {
        <p>A seleção está vazia.</p>
      }
      <a routerLink="/catalogo" class="ed-btn ed-btn-outline"
        >Voltar ao acervo</a
      >
    </div>
  `,
  styles: `
    .pagina {
      padding-block: 2.5rem 5rem;
    }
    h1 {
      font-size: clamp(2.2rem, 5vw, 3.6rem);
    }
    .grade {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(230px, 310px);
      gap: 2rem;
      margin-bottom: 1.5rem;
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    li {
      display: flex;
      gap: 1rem;
      padding: 1rem 0;
      border-bottom: 1px solid var(--border-subtle);
    }
    li img {
      max-width: 32%;
      object-fit: contain;
      background: var(--bg-stone);
    }
    li h2,
    li p {
      margin: 0 0 0.35rem;
    }
    aside {
      align-self: start;
    }
    aside p {
      display: flex;
      justify-content: space-between;
      gap: 0.6rem;
    }
    @media (max-width: 720px) {
      .grade {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class CarrinhoPageComponent {
  readonly cart = inject(CartService);
  readonly formatarBrl = formatarBrl;
}
