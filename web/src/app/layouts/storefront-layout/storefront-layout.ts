import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { PublicHeaderComponent } from './public-header';

const LEGAL_GATE_KEY = 'armas_gate_legal_aceito_v1';

@Component({
  selector: 'app-public-shell',
  imports: [RouterOutlet, RouterLink, PublicHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './storefront-layout.html',
  styleUrl: './storefront-layout.css',
})
export class PublicShellComponent {
  protected readonly auth = inject(AuthService);
  protected readonly mostrarGateLegal = signal(this.deveMostrarGate());

  protected aceitarGateLegal(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LEGAL_GATE_KEY, '1');
    }
    this.mostrarGateLegal.set(false);
  }

  private deveMostrarGate(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(LEGAL_GATE_KEY) !== '1';
  }
}
