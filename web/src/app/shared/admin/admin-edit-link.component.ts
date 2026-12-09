import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-edit-link',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="ed-btn ed-btn-outline ed-icon-btn" [routerLink]="rota()" queryParamsHandling="preserve"
      [attr.aria-label]="rotulo()" [attr.title]="rotulo()">
      <span class="material-icons" aria-hidden="true">edit</span>
    </a>
  `,
})
export class AdminEditLinkComponent {
  readonly rota = input.required<(string | number)[]>();
  readonly rotulo = input.required<string>();
}
