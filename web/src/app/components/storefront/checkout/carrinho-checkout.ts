import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { StripeCheckoutService } from '../../../services/stripe-checkout.service';
import { BreadcrumbsComponent } from '../../shared/breadcrumbs/breadcrumbs';
import { urlPedidoCliente } from '../../../utils/rotas-cliente';
import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { extrairMensagemErro } from '../../../utils/formatters';
import { CarrinhoCatalogoService } from '../../../services/carrinho-catalogo.service';
import type { ProdutoCatalogo } from '../../../models/catalogo.model';
import type { Modalidade } from '../../../models/pedido-catalogo.model';
import { ComprasApiService } from '../../../services/compras-api.service';

@Component({
  selector: 'app-checkout-catalogo',
  imports: [BreadcrumbsComponent, CurrencyPipe, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './carrinho-checkout.html',
  styleUrl: './carrinho-checkout.css',
})
export class CarrinhoCheckoutPageComponent {
  private readonly feedback = inject(FeedbackModalService);
  private readonly api = inject(ComprasApiService);
  private readonly stripe = inject(StripeCheckoutService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  readonly carrinho = inject(CarrinhoCatalogoService);
  readonly checkout = inject(ActivatedRoute).snapshot.data['checkout'] === true;
  readonly catalogo = signal<ProdutoCatalogo[]>([]);
  readonly quantidades = this.carrinho.quantidades;
  readonly itens = computed(() => this.catalogo().filter(p => (this.quantidades()[p.codigo] ?? 0) > 0));
  readonly total = computed(() => this.itens().reduce((soma, p) => soma + p.precoCentavos * this.quantidades()[p.codigo], 0));
  readonly indisponivel = computed(() => this.itens().some(item => this.acimaDoEstoque(item)));
  readonly criando = signal(false);
  readonly carregando = signal(true);
  readonly erroCatalogo = signal('');
  modalidade: Exclude<Modalidade, 'ENTREGA_PADRAO'> = 'RETIRADA';

  ngOnInit(): void { void this.carregarCatalogo(); }

  limite(produto: ProdutoCatalogo): number { return Math.min(5, produto.disponivel); }

  acimaDoEstoque(produto: ProdutoCatalogo): boolean {
    return (this.quantidades()[produto.codigo] ?? 0) > this.limite(produto);
  }

  quantidade(produto: ProdutoCatalogo, valor: number | null): void {
    if (valor === null || !Number.isFinite(valor)) return;
    this.carrinho.definir(produto.codigo, Math.min(this.limite(produto), Math.max(0, Math.trunc(valor))));
  }

  async carregarCatalogo(): Promise<void> {
    this.carregando.set(true);
    this.erroCatalogo.set('');
    try {
      const produtos = (await this.api.catalogo()).filter(item => item.exigeAnalise);
      this.carrinho.manterProdutos(produtos.map(p => p.codigo));
      this.catalogo.set(produtos);
    } catch (erro) {
      this.erroCatalogo.set(extrairMensagemErro(erro, 'Não foi possível carregar os produtos.'));
    } finally {
      this.carregando.set(false);
    }
  }

  async criar(): Promise<void> {
    if (this.criando() || !this.itens().length || this.indisponivel()) return;
    this.criando.set(true);
    try {
      const resultado = await this.api.criar({
        modalidade: this.modalidade,
        itens: this.itens().map(item => ({ codigo: item.codigo, quantidade: this.quantidades()[item.codigo] })),
      });
      this.carrinho.limpar();
      if (resultado.stripe) {
        try {
          const checkout = await this.api.iniciarCheckout(resultado.pedido.id);
          this.stripe.abrir(checkout.url);
          return;
        } catch {
          // Reopen the saved order so the customer can retry without recreating it.
        }
        this.feedback.erro('Pedido criado. Não foi possível abrir o pagamento. Tente novamente pelo pedido.');
      } else {
        this.feedback.sucesso('Pedido criado.');
      }
      await this.router.navigateByUrl(urlPedidoCliente(resultado.pedido.id));
    } catch (erro) {
      this.feedback.erro(extrairMensagemErro(erro, 'Não foi possível criar o pedido.'));
    } finally {
      this.criando.set(false);
    }
  }
}
