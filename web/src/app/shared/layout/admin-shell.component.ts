import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { isActive, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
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
          <a
            routerLink="/admin"
            [routerLinkActiveOptions]="{ paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' }"
            routerLinkActive="nav-active"
            ariaCurrentWhenActive="page"
            class="side-link"
          >
            <span class="material-icons" aria-hidden="true">dashboard</span>
            Visão geral
          </a>

          <div class="nav-group" role="group" aria-labelledby="admin-nav-operacao">
            <h2 class="nav-group-label" id="admin-nav-operacao">Operação</h2>
            <a routerLink="/admin/pedidos" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
              <span class="material-icons" aria-hidden="true">fact_check</span>
              Pedidos e dossiês
            </a>
            <a routerLink="/admin/clientes" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
              <span class="material-icons" aria-hidden="true">badge</span>
              Clientes e credenciais
            </a>
          </div>

          <div class="nav-group" role="group" aria-labelledby="admin-nav-catalogo">
            <h2 class="nav-group-label" id="admin-nav-catalogo">Catálogo e estoque</h2>
            <a routerLink="/admin/armas" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
              <span class="material-icons" aria-hidden="true">inventory_2</span>
              Armas do catálogo
            </a>
            <a routerLink="/admin/exemplares" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
              <span class="material-icons" aria-hidden="true">qr_code_2</span>
              Cofre de exemplares
            </a>
            <a routerLink="/admin/marcas" [class.nav-active]="referenciasAtivas()"
              [attr.aria-current]="referenciasAtivas() ? 'true' : null" class="side-link">
              <span class="material-icons" aria-hidden="true">factory</span>
              Marcas, categorias e países
            </a>
            <a routerLink="/admin/calibres" [class.nav-active]="engenhariaAtiva()"
              [attr.aria-current]="engenhariaAtiva() ? 'true' : null" class="side-link">
              <span class="material-icons" aria-hidden="true">tune</span>
              Calibres e engenharia
            </a>
          </div>

          <div class="nav-group" role="group" aria-labelledby="admin-nav-logistica">
            <h2 class="nav-group-label" id="admin-nav-logistica">Logística</h2>
            <a routerLink="/admin/logistica" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
              <span class="material-icons" aria-hidden="true">local_shipping</span>
              Transportadoras e retiradas
            </a>
          </div>

          <div class="nav-group" role="group" aria-labelledby="admin-nav-comercial">
            <h2 class="nav-group-label" id="admin-nav-comercial">Comercial</h2>
            <a routerLink="/admin/cupons" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
              <span class="material-icons" aria-hidden="true">confirmation_number</span>
              Cupons
            </a>
          </div>

          <div class="nav-group nav-settings" role="group" aria-labelledby="admin-nav-configuracoes">
            <h2 class="nav-group-label" id="admin-nav-configuracoes">Configurações</h2>
            <a routerLink="/admin/perfil" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
              <span class="material-icons" aria-hidden="true">manage_accounts</span>
              Perfil
            </a>
            @if (auth.usuario()?.perfis?.includes('ADMINISTRADOR')) {
              <a routerLink="/admin/equipe" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
                <span class="material-icons" aria-hidden="true">admin_panel_settings</span>
                Equipe e convites
              </a>
              <a routerLink="/admin/midia" routerLinkActive="nav-active" ariaCurrentWhenActive="page" class="side-link">
                <span class="material-icons" aria-hidden="true">perm_media</span>
                Imagens sem vínculo
              </a>
            }
          </div>
        </nav>

        <div class="sidebar-footer">
          <a routerLink="/" class="side-link">
            <span class="material-icons" aria-hidden="true">storefront</span>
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
              <span class="material-icons" aria-hidden="true">verified_user</span>
              <div>
                <strong>{{ auth.usuario()?.nomeCompleto }}</strong>
                <div class="account-links">
                  <small>{{ auth.usuario()?.matriculaAdmin ?? 'Armeiro / Admin' }}</small>
                  <a routerLink="/admin/alterar-senha" routerLinkActive="account-active"
                    ariaCurrentWhenActive="page" class="account-link">Alterar senha</a>
                </div>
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
      grid-template-columns: 260px minmax(0, 1fr);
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
      gap: 0.65rem;
      margin: 0.85rem 0;
      flex: 1;
    }
    .nav-group {
      display: grid;
      gap: 2px;
    }
    .nav-settings {
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding-top: 0.65rem;
    }
    .nav-group-label {
      margin: 0;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #82968b;
      padding: 0.35rem 0.75rem 0.2rem;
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
    .account-links {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 0.2rem 0.65rem;
      margin-top: 0.1rem;
    }
    .account-link {
      color: var(--brand-forest);
      font-size: 12px;
      text-decoration: underline;
      text-underline-offset: 0.15em;
    }
    .account-active {
      font-weight: 700;
    }
    .admin-content {
      min-width: 0;
      padding: clamp(1rem, 3vw, 1.75rem);
      width: 100%;
    }
    @media (max-width: 960px) {
      .admin-layout {
        grid-template-columns: minmax(0, 1fr);
      }
      .admin-sidebar {
        position: static;
        height: auto;
      }
    }
    @media (max-width: 600px) {
      .admin-topbar {
        flex-wrap: wrap;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
      }
      .topbar-right {
        width: 100%;
        justify-content: space-between;
        gap: 0.75rem;
      }
      .user-chip {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .topbar-left .ed-badge {
        white-space: normal;
      }
    }
  `,
})
export class AdminShellComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly referenciasAtivas = this.ativarGrupo('marcas', 'categorias', 'paises');
  protected readonly engenhariaAtiva = this.ativarGrupo('calibres', 'materiais', 'acabamentos', 'miras');

  private ativarGrupo(...caminhos: string[]) {
    const rotas = caminhos.map((caminho) => isActive(`/admin/${caminho}`, this.router));
    return computed(() => rotas.some((ativa) => ativa()));
  }

  protected async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/login']);
  }
}
