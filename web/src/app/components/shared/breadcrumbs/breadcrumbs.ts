import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, UrlTree } from '@angular/router';

export interface Breadcrumb {
  label: string;
  link?: string | UrlTree | readonly string[];
  fragment?: string;
  state?: Record<string, unknown>;
}

@Component({
  selector: 'app-breadcrumbs',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './breadcrumbs.html',
  styleUrl: './breadcrumbs.css',
})
export class BreadcrumbsComponent {
  readonly items = input.required<readonly Breadcrumb[]>();
}
