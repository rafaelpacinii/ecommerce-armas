import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminNotificacoesService } from '../../../services/admin-notificacoes.service';

@Component({
  selector: 'app-pendencias',
  imports: [RouterLink],
  templateUrl: './pendencias.html',
  styleUrl: './pendencias.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PendenciasComponent {
  readonly central = inject(AdminNotificacoesService);
}
