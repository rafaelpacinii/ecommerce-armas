import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { ContaDoTitularComponent } from './conta-do-titular';

@Component({
  selector: 'app-minha-conta-page',
  imports: [ContaDoTitularComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './minha-conta.html',
})
export class MinhaContaPageComponent {
  protected readonly auth = inject(AuthService);
}
