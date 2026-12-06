import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="sidebar-brand">
          <a routerLink="/admin">
            <img src="/images/brand/logo-inverted.svg" alt="Arsenal Legal Admin" height="32" />
          </a>
          <span class="sidebar-role">Mesa do Armeiro &amp; Gestão</span>
        </div>

        <nav class="sidebar-nav" aria-label="Navegação administrativa">
          <span class="nav-group-label">Operação &amp; Compliance</span>
          <a
            routerLink="/admin"
            [routerLinkActiveOptions]="{ exact: true }"
            routerLinkActive="nav-active"
            class="side-link"
          >
            <span class="material-icons">dashboard</span>
            Visão Geral
          </a>
          <a routerLink="/admin/pedidos" routerLinkActive="nav-active" class="side-link">
            <span class="material-icons">fact_check</span>
            Pedidos &amp; Dossiês
          </a>
          <a routerLink="/admin/clientes" routerLinkActive="nav-active" class="side-link">
            <span class="material-icons">badge</span>
            Clientes &amp; Credenciais
          </a>

          <span class="nav-group-label">Catálogo Bélico 3NF</span>
          <a routerLink="/admin/armas" routerLinkActive="nav-active" class="side-link">
            <span class="material-icons">inventory_2</span>
            Armas do Catálogo
          </a>
          <a routerLink="/admin/exemplares" routerLinkActive="nav-active" class="side-link">
            <span class="material-icons">qr_code_2</span>
            Cofre (Nº de Série)
          </a>
          <a routerLink="/admin/marcas" routerLinkActive="nav-active" class="side-link">
            <span class="material-icons">factory</span>
            Marcas &amp; Categorias
          </a>
          <a routerLink="/admin/calibres" routerLinkActive="nav-active" class="side-link">
            <span class="material-icons">tune</span>
            Calibres &amp; Engenharia
          </a>

          <span class="nav-group-label">Logística &amp; Comercial</span>
          <a routerLink="/admin/logistica" routerLinkActive="nav-active" class="side-link">
            <span class="material-icons">local_shipping</span>
            Transportadoras &amp; TECA
          </a>
          <a routerLink="/admin/cupons" routerLinkActive="nav-active" class="side-link">
            <span class="material-icons">confirmation_number</span>
            Cupons Institucionais
          </a>
        </nav>

        <div class="sidebar-footer">
          <a routerLink="/" class="side-link">
            <span class="material-icons">storefront</span>
            Voltar para a Loja
          </a>
        </div>
      </aside>

      <div class="admin-main">
        <header class="admin-topbar">
          <div class="topbar-left">
            <span class="ed-badge ed-badge-forest">Ambiente Regulamentado SINARM/SIGMA</span>
          </div>
          <div class="topbar-right">
            <div class="user-chip">
              <span class="material-icons">verified_user</span>
              <div>
                <strong>{{ auth.usuario()?.nomeCompleto }}</strong>
                <small>{{ auth.usuario()?.matriculaAdmin ?? 'Armeiro / Admin' }}</small>
              </div>
            </div>
            <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" (click)="sair()">
              Sair
            </button>
          </div>
        </header>

        <section class="admin-content">
          <router-outlet />
        </section>
      </div>
    </div>
  `,
  styles: `
    .admin-layout {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 260px 1fr;
      background: var(--bg-stone);
    }
    .admin-sidebar {
      background: var(--bg-dark-strip);
      color: #e6e3dc;
      display: flex;
      flex-direction: column;
      padding: 22px 16px;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
    }
    .sidebar-brand {
      padding: 4px 8px 18px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .sidebar-role {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #9cb2a6;
    }
    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-top: 16px;
      flex: 1;
    }
    .nav-group-label {
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #82968b;
      padding: 14px 10px 6px;
    }
    .side-link {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: var(--radius-xs);
      font-size: 13.5px;
      color: #d7d3cb;
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .side-link .material-icons {
      font-size: 18px;
      opacity: 0.85;
    }
    .side-link:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
    }
    .nav-active {
      background: var(--brand-forest);
      color: #ffffff;
      font-weight: 600;
    }
    .sidebar-footer {
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    .admin-main {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .admin-topbar {
      background: var(--bg-canvas);
      border-bottom: 1px solid var(--border-subtle);
      padding: 12px 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .topbar-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .user-chip {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }
    .user-chip .material-icons {
      color: var(--brand-forest);
    }
    .user-chip strong {
      display: block;
      line-height: 1.2;
    }
    .user-chip small {
      color: var(--ink-muted);
      font-size: 11.5px;
    }
    .admin-content {
      padding: 28px;
      max-width: 1360px;
      width: 100%;
    }
    @media (max-width: 960px) {
      .admin-layout {
        grid-template-columns: 1fr;
      }
      .admin-sidebar {
        position: static;
        height: auto;
      }
    }
  `,
})
export class AdminShellComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/login']);
  }
}
