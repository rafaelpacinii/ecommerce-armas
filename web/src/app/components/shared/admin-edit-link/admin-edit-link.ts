import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-edit-link',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-edit-link.html',
})
export class AdminEditLinkComponent {
  readonly rota = input.required<(string | number)[]>();
  readonly rotulo = input.required<string>();
}
