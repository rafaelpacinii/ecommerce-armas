import { AdminNotificacoesService } from '../../services/admin-notificacoes.service';
import { PendenciasComponent } from '../../components/dashboard/pendencias/pendencias';
import type { Permissao } from '../../models/auth.model';
import { BreakpointObserver } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { isActive, NavigationEnd, NavigationSkipped, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-shell',
  providers: [AdminNotificacoesService],
  imports: [PendenciasComponent, NgTemplateOutlet, RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminShellComponent {
  protected readonly central = inject(AdminNotificacoesService);
  protected readonly recentes = signal(false);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly menu = viewChild.required<ElementRef<HTMLDialogElement>>('menu');
  private readonly menuToggle = viewChild<ElementRef<HTMLButtonElement>>('menuToggle');
  protected readonly telaCompacta = toSignal(
    inject(BreakpointObserver).observe('(max-width: 960px)').pipe(map(({ matches }) => matches)),
    { initialValue: false },
  );
  protected readonly menuAberto = signal(false);
  protected readonly referenciasAtivas = this.ativarGrupo('marcas', 'categorias', 'paises');
  protected readonly engenhariaAtiva = this.ativarGrupo('calibres', 'materiais', 'acabamentos', 'miras');

  protected pode(modulo: Permissao) {
    return this.auth.usuario()?.permissoes?.includes(modulo) ?? false;
  }

  constructor() {
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd || evento instanceof NavigationSkipped),
      takeUntilDestroyed(),
    ).subscribe(() => {
      document.getElementById('central-admin')?.hidePopover?.();
      if (this.menuAberto()) this.fecharMenu();
    });
    effect(() => {
      if (!this.telaCompacta() && this.menuAberto()) this.fecharMenu();
    });
  }

  protected abrirMenu(): void {
    this.menuToggle()?.nativeElement.focus({ preventScroll: true });
    this.menu().nativeElement.showModal();
    this.menuAberto.set(true);
  }

  protected fecharMenu(): void {
    this.menu().nativeElement.close();
    this.menuAberto.set(false);
  }

  private ativarGrupo(...caminhos: string[]) {
    const rotas = caminhos.map((caminho) => isActive(`/admin/${caminho}`, this.router));
    return computed(() => rotas.some((ativa) => ativa()));
  }

  protected async sair(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/login']);
  }
}
