import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { CartService } from '../../core/cart/cart.service';

const LEGAL_GATE_KEY = 'armas_gate_legal_aceito_v1';

@Component({
  selector: 'app-public-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pub-wrapper">
      <!-- Tier 1: Legal Compliance Strip -->
      <div class="top-legal-strip">
        <div class="store-container strip-inner">
          <span>
            Comércio Regulamentado · Lei 10.826/2003 &amp; Decreto 11.615/2023 · SINARM/PF &amp;
            SIGMA/Exército
          </span>
          <span class="strip-right">Entrega física exclusiva após NF-e, CRAF e Guia de Tráfego</span>
        </div>
      </div>

      <!-- Tier 2: Main Editorial Header -->
      <header class="main-header">
        <div class="store-container header-inner">
          <a routerLink="/" class="brand-link" aria-label="Arsenal Legal — Página inicial">
            <img src="/images/brand/logo-primary.svg" alt="Arsenal Legal" height="36" />
          </a>

          <form class="header-search" (ngSubmit)="pesquisar()">
            <span class="material-icons search-icon">search</span>
            <input
              type="search"
              name="q"
              [(ngModel)]="termoBusca"
              placeholder="Buscar por modelo, calibre, marca ou SKU..."
              aria-label="Buscar armas no catálogo"
            />
          </form>

          <nav class="header-actions" aria-label="Ações da conta e carrinho">
            <a routerLink="/catalogo" routerLinkActive="active-link" class="nav-link">Catálogo</a>

            @if (auth.isAdmin()) {
              <a routerLink="/admin/pedidos" class="nav-link nav-admin">
                <span class="material-icons">verified_user</span>
                Painel Armeiro
              </a>
            }

            @if (auth.isAuthenticated()) {
              @if (!auth.isAdmin()) {
                <a routerLink="/minha-conta" routerLinkActive="active-link" class="nav-link">
                  <span class="material-icons">person_outline</span>
                  {{ primeiroNome() }}
                </a>
              }
              <button type="button" class="nav-link btn-reset" (click)="sair()">Sair</button>
            } @else {
              <a routerLink="/login" routerLinkActive="active-link" class="nav-link">
                <span class="material-icons">login</span>
                Entrar
              </a>
            }

            <a routerLink="/carrinho" class="cart-pill" aria-label="Carrinho de compras">
              <span class="material-icons">shopping_bag</span>
              <span>Carrinho</span>
              @if (cart.totalItens() > 0) {
                <span class="cart-count">{{ cart.totalItens() }}</span>
              }
            </a>
          </nav>
        </div>

        <!-- Tier 3: Category Sub-navigation -->
        <div class="category-bar">
          <div class="store-container cat-inner">
            <a routerLink="/catalogo" class="cat-link">Todo o Acervo</a>
            <a routerLink="/catalogo" [queryParams]="{ especie: 'pistola' }" class="cat-link">Pistolas</a>
            <a routerLink="/catalogo" [queryParams]="{ especie: 'revolver' }" class="cat-link">Revólveres</a>
            <a routerLink="/catalogo" [queryParams]="{ especie: 'carabina' }" class="cat-link">Carabinas</a>
            <a routerLink="/catalogo" [queryParams]="{ especie: 'espingarda' }" class="cat-link">Espingardas</a>
            <a routerLink="/catalogo" [queryParams]="{ classificacao: 'uso-permitido' }" class="cat-link">
              Uso Permitido
            </a>
            <a routerLink="/catalogo" [queryParams]="{ classificacao: 'uso-restrito' }" class="cat-link">
              Uso Restrito (CAC / Forças)
            </a>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="main-content">
        <router-outlet />
      </main>

      <!-- 2-Tier Editorial Cream/Sand Footer -->
      <footer class="pub-footer">
        <div class="footer-steps-band">
          <div class="store-container steps-grid">
            <div class="step-item">
              <span class="step-num">01</span>
              <div>
                <strong>Seleção &amp; Reserva</strong>
                <p>Escolha a arma compatível com sua categoria e confirme o pagamento seguro.</p>
              </div>
            </div>
            <div class="step-item">
              <span class="step-num">02</span>
              <div>
                <strong>Dossiê Etapa 1</strong>
                <p>Envie sua Autorização de Aquisição e documentos para análise do Armeiro.</p>
              </div>
            </div>
            <div class="step-item">
              <span class="step-num">03</span>
              <div>
                <strong>NF-e &amp; Número de Série</strong>
                <p>Alocação do exemplar no cofre e comunicação legal em até 48 horas.</p>
              </div>
            </div>
            <div class="step-item">
              <span class="step-num">04</span>
              <div>
                <strong>CRAF, GT &amp; Entrega PCE</strong>
                <p>Retirada presencial ou transporte blindado exclusivo ao titular do CPF.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="footer-links-band">
          <div class="store-container footer-cols">
            <div class="footer-brand-col">
              <img src="/images/brand/logo-primary.svg" alt="Arsenal Legal" height="32" />
              <p>
                Comércio regulamentado de Produtos Controlados pelo Exército (PCE) e armas de fogo
                com rastreabilidade integral SINARM/PF e SIGMA.
              </p>
            </div>
            <div>
              <h4>Catálogo</h4>
              <ul>
                <li><a routerLink="/catalogo">Todas as Armas</a></li>
                <li><a routerLink="/catalogo" [queryParams]="{ especie: 'pistola' }">Pistolas</a></li>
                <li><a routerLink="/catalogo" [queryParams]="{ especie: 'revolver' }">Revólveres</a></li>
                <li><a routerLink="/catalogo" [queryParams]="{ especie: 'carabina' }">Carabinas</a></li>
              </ul>
            </div>
            <div>
              <h4>Portal do Adquirente</h4>
              <ul>
                @if (!auth.isAdmin()) {
                  <li><a routerLink="/minha-conta">Perfil &amp; Credenciais CR</a></li>
                  <li><a routerLink="/checkout">Checkout Regulamentado</a></li>
                }
                <li><a routerLink="/carrinho">Meu Carrinho</a></li>
                <li><a routerLink="/login">Acessar Conta</a></li>
              </ul>
            </div>
            <div>
              <h4>Conformidade Legal</h4>
              <ul>
                <li>Lei nº 10.826/2003 (Estatuto do Desarmamento)</li>
                <li>Decreto nº 11.615/2023 &amp; 12.345/2024</li>
                <li>Envio exclusivo via Transportadora PCE / TECA</li>
                <li>Cofre Central — Palmas / TO</li>
              </ul>
            </div>
          </div>
          <div class="store-container footer-bottom">
            <span>© 2026 Arsenal Legal — Projeto Acadêmico Unitins (Tópicos em Programação 2)</span>
            <span>Venda proibida para menores de 25 anos (salvo exceções legais)</span>
          </div>
        </div>
      </footer>

      <!-- First-Visit Legal Age Gate Modal -->
      @if (mostrarGateLegal()) {
        <div class="gate-backdrop" role="dialog" aria-modal="true" aria-labelledby="gate-title">
          <div class="gate-modal">
            <span class="ed-eyebrow">Acesso Regulamentado · Lei 10.826/2003</span>
            <h2 id="gate-title">Declaração de Maioridade e Ciência Legal</h2>
            <p>
              Este portal comercializa Produtos Controlados (armas de fogo) exclusivamente para
              pessoas físicas legalmente habilitadas no Brasil (SINARM/PF ou SIGMA/Exército),
              mediante comprovação documental, emissão de CRAF e Guia de Tráfego.
            </p>
            <div class="gate-actions">
              <button type="button" class="ed-btn ed-btn-primary" (click)="aceitarGateLegal()">
                Tenho 25 anos ou mais (ou habilitação legal) e estou ciente
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .pub-wrapper {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .top-legal-strip {
      background: var(--bg-dark-strip);
      color: #e8e4dc;
      font-size: 12px;
      padding: 8px 0;
    }
    .strip-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .strip-right {
      color: #c8d5cd;
      font-weight: 500;
    }
    .main-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: var(--bg-canvas);
      border-bottom: 1px solid var(--border-subtle);
    }
    .header-inner {
      display: flex;
      align-items: center;
      gap: 24px;
      padding: 14px 0;
    }
    .brand-link {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
    }
    .header-search {
      flex: 1;
      max-width: 440px;
      position: relative;
      display: flex;
      align-items: center;
    }
    .search-icon {
      position: absolute;
      left: 12px;
      color: var(--ink-muted);
      font-size: 18px;
      pointer-events: none;
    }
    .header-search input {
      width: 100%;
      padding: 9px 14px 9px 38px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-subtle);
      background: var(--bg-stone);
      font-family: var(--font-body);
      font-size: 13.5px;
      color: var(--ink-primary);
    }
    .header-search input:focus {
      outline: none;
      background: var(--bg-canvas);
      border-color: var(--brand-forest);
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-left: auto;
    }
    .nav-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 14px;
      font-weight: 500;
      color: var(--ink-secondary);
      white-space: nowrap;
    }
    .nav-link:hover,
    .active-link {
      color: var(--brand-forest);
      font-weight: 600;
    }
    .nav-admin {
      color: var(--brand-terracotta);
      font-weight: 600;
    }
    .btn-reset {
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      font-family: inherit;
    }
    .cart-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: var(--brand-forest);
      color: #ffffff;
      padding: 8px 14px;
      border-radius: var(--radius-pill);
      font-size: 13.5px;
      font-weight: 600;
    }
    .cart-pill:hover {
      background: var(--brand-forest-hover);
    }
    .cart-count {
      background: var(--brand-terracotta);
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      border-radius: var(--radius-pill);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .category-bar {
      background: var(--bg-stone);
      border-top: 1px solid var(--border-subtle);
    }
    .cat-inner {
      display: flex;
      align-items: center;
      gap: 24px;
      padding: 9px 0;
      overflow-x: auto;
    }
    .cat-link {
      font-size: 13px;
      font-weight: 500;
      color: var(--ink-secondary);
      white-space: nowrap;
    }
    .cat-link:hover {
      color: var(--brand-forest);
    }
    .main-content {
      flex: 1;
    }
    .pub-footer {
      margin-top: 64px;
      border-top: 1px solid var(--border-subtle);
    }
    .footer-steps-band {
      background: var(--bg-stone);
      padding: 36px 0;
      border-bottom: 1px solid var(--border-subtle);
    }
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
    }
    .step-item {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .step-num {
      font-family: var(--font-display);
      font-size: 22px;
      font-weight: 600;
      color: var(--brand-terracotta);
      line-height: 1;
    }
    .step-item strong {
      display: block;
      font-size: 14px;
      margin-bottom: 4px;
    }
    .step-item p {
      margin: 0;
      font-size: 13px;
      color: var(--ink-muted);
      line-height: 1.45;
    }
    .footer-links-band {
      background: var(--bg-sand);
      padding: 44px 0 24px;
    }
    .footer-cols {
      display: grid;
      grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
      gap: 32px;
      padding-bottom: 32px;
      border-bottom: 1px solid var(--border-strong);
    }
    .footer-brand-col p {
      margin: 12px 0 0;
      font-size: 13.5px;
      color: var(--ink-muted);
      max-width: 34ch;
    }
    .footer-cols h4 {
      margin: 0 0 12px;
      font-size: 14px;
      font-family: var(--font-body);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--ink-primary);
    }
    .footer-cols ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 13.5px;
      color: var(--ink-secondary);
    }
    .footer-cols a:hover {
      color: var(--brand-forest);
      text-decoration: underline;
    }
    .footer-bottom {
      padding-top: 18px;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 12.5px;
      color: var(--ink-muted);
    }
    .gate-backdrop {
      position: fixed;
      inset: 0;
      z-index: 100;
      background: rgba(28, 36, 32, 0.65);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .gate-modal {
      background: var(--bg-canvas);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      max-width: 520px;
      width: 100%;
      padding: 32px;
      box-shadow: var(--shadow-hover);
    }
    .gate-modal h2 {
      margin: 10px 0 12px;
      font-size: 26px;
    }
    .gate-modal p {
      margin: 0 0 24px;
      color: var(--ink-secondary);
      font-size: 14.5px;
    }
    .gate-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    @media (max-width: 960px) {
      .steps-grid,
      .footer-cols {
        grid-template-columns: repeat(2, 1fr);
      }
      .header-search {
        display: none;
      }
    }
    @media (max-width: 600px) {
      .steps-grid,
      .footer-cols {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class PublicShellComponent {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);
  private readonly router = inject(Router);

  protected termoBusca = '';
  protected readonly mostrarGateLegal = signal(this.deveMostrarGate());

  protected primeiroNome(): string {
    const nome = this.auth.usuario()?.nomeCompleto ?? 'Conta';
    return nome.split(' ')[0];
  }

  protected pesquisar(): void {
    const q = this.termoBusca.trim();
    this.router.navigate(['/catalogo'], { queryParams: q ? { busca: q } : {} });
  }

  protected aceitarGateLegal(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LEGAL_GATE_KEY, '1');
    }
    this.mostrarGateLegal.set(false);
  }

  protected async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/']);
  }

  private deveMostrarGate(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(LEGAL_GATE_KEY) !== '1';
  }
}
