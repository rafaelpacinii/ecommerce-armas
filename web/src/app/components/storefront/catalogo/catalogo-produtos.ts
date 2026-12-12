import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { extrairMensagemErro, slugify } from '../../../utils/formatters';
import { usarElegibilidadePedido } from '../../../services/elegibilidade-pedido';
import { CarrinhoCatalogoService } from '../../../services/carrinho-catalogo.service';
import type { ProdutoCatalogo } from '../../../models/catalogo.model';
import { ComprasApiService } from '../../../services/compras-api.service';

@Component({
  selector: 'app-catalogo-produtos',
  imports: [CurrencyPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalogo-produtos.html',
  styleUrl: './catalogo-produtos.css',
})
export class CatalogoProdutosComponent {
  private readonly feedback = inject(FeedbackModalService);
  private readonly api = inject(ComprasApiService);
  readonly auth = inject(AuthService);
  readonly carrinho = inject(CarrinhoCatalogoService);
  readonly busca = input('');
  readonly produtos = signal<ProdutoCatalogo[]>([]);
  readonly situacao = usarElegibilidadePedido();
  readonly carregandoCatalogo = signal(true);
  readonly erroCatalogo = signal('');
  readonly visiveis = computed(() => {
    const busca = slugify(this.busca());
    return this.produtos().filter(p => !busca || slugify(p.nome).includes(busca));
  });

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregandoCatalogo.set(true);
    this.erroCatalogo.set('');
    try {
      const produtos = (await this.api.catalogo()).filter(item => item.exigeAnalise);
      this.carrinho.manterProdutos(produtos.map(p => p.codigo));
      this.produtos.set(produtos);
    } catch (erro) {
      this.erroCatalogo.set(extrairMensagemErro(erro, 'Não foi possível carregar os produtos.'));
    } finally {
      this.carregandoCatalogo.set(false);
    }
  }

  atingiuLimite(produto: ProdutoCatalogo): boolean {
    return (this.carrinho.quantidades()[produto.codigo] ?? 0) >= Math.min(5, produto.disponivel);
  }

  podeAdicionar(produto: ProdutoCatalogo): boolean {
    return this.auth.isAuthenticated() && !this.auth.isAdmin() && !this.atingiuLimite(produto)
      && this.situacao.resultado()?.apto === true;
  }

  adicionar(produto: ProdutoCatalogo): void {
    if (!this.podeAdicionar(produto)) return;
    const quantidade = (this.carrinho.quantidades()[produto.codigo] ?? 0) + 1;
    this.carrinho.definir(produto.codigo, quantidade);
    this.feedback.sucesso(produto.nome + ' no carrinho (' + quantidade + ').');
  }
}
