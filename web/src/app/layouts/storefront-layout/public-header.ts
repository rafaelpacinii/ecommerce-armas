import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatMenuModule } from '@angular/material/menu';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CatalogoApiService } from '../../services/catalogo-api.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { CarrinhoCatalogoService } from '../../services/carrinho-catalogo.service';
import { MarcaResponseDTO } from '../../models/catalogo.model';
import { slugify } from '../../utils/formatters';

@Component({
  selector: 'app-public-header',
  imports: [FormsModule, MatMenuModule, RouterLink, RouterLinkActive],
  templateUrl: './public-header.html',
  styleUrl: './public-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicHeaderComponent {
  protected readonly auth = inject(AuthService);
  protected readonly slugify = slugify;
  private readonly router = inject(Router);
  private readonly catalogo = inject(CatalogoApiService);
  private readonly cart = inject(CartService);
  private readonly carrinhoCatalogo = inject(CarrinhoCatalogoService);

  protected readonly termoBusca = signal('');
  protected readonly marcas = signal<MarcaResponseDTO[] | 'carregando' | 'erro' | null>(null);
  protected readonly categorias = signal([
    { nome: 'Pistolas', slug: 'pistolas' },
    { nome: 'Revólveres', slug: 'revolveres' },
    { nome: 'Carabinas e Rifles', slug: 'carabinas-e-rifles' },
    { nome: 'Espingardas', slug: 'espingardas' },
  ]);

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

  protected async carregarMarcas(): Promise<void> {
    const marcas = this.marcas();
    if (marcas && marcas !== 'erro') return;
    this.marcas.set('carregando');
    try {
      const facetas = await this.catalogo.obterFacetas();
      this.marcas.set(facetas.marcas);
      if (facetas.categorias.length) {
        this.categorias.set(facetas.categorias.map(({ nome, slug }) => ({ nome, slug })));
      }
    } catch {
      this.marcas.set('erro');
    }
  }

  protected async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/']);
  }
}