import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatMenuModule } from '@angular/material/menu';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CatalogoApiService } from '../../services/catalogo-api.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { CarrinhoCatalogoService } from '../../services/carrinho-catalogo.service';
import { CategoriaArmaResponseDTO } from '../../models/catalogo.model';

@Component({
  selector: 'app-public-header',
  imports: [FormsModule, MatMenuModule, RouterLink, RouterLinkActive],
  templateUrl: './public-header.html',
  styleUrl: './public-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicHeaderComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly catalogo = inject(CatalogoApiService);
  private readonly cart = inject(CartService);
  private readonly carrinhoCatalogo = inject(CarrinhoCatalogoService);

  protected readonly termoBusca = signal('');
  protected readonly categorias = signal<CategoriaArmaResponseDTO[] | 'carregando' | 'erro' | null>(null);
  protected readonly atalhos = [
    { nome: 'Pistolas', slug: 'pistola' },
    { nome: 'Revólveres', slug: 'revolver' },
    { nome: 'Carabinas', slug: 'carabina' },
    { nome: 'Rifles', slug: 'rifle' },
    { nome: 'Espingardas', slug: 'espingarda' },
  ];

  constructor() {
    effect(() => {
      const url = this.router.lastSuccessfulNavigation()?.finalUrl;
      this.termoBusca.set(url?.queryParamMap.get('busca') ?? '');
    });
  }

  protected quantidadeCarrinho(): number {
    return this.carrinhoCatalogo.totalItens() || this.cart.totalItens();
  }

  protected nomeConta(): string {
    return this.auth.usuario()?.nomeCompleto.trim().split(/\s+/)[0] || 'Conta';
  }

  protected pesquisar(): void {
    const busca = this.termoBusca().trim();
    this.termoBusca.set(busca);
    void this.router.navigate(['/catalogo'], { queryParams: busca ? { busca } : {} });
  }

  protected async carregarCategorias(): Promise<void> {
    const categorias = this.categorias();
    if (categorias && categorias !== 'erro') return;
    this.categorias.set('carregando');
    try {
      this.categorias.set((await this.catalogo.obterFacetas()).categorias);
    } catch {
      this.categorias.set('erro');
    }
  }

  protected async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/']);
  }
}
