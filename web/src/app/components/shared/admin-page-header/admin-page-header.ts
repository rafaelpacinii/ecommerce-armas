import { ChangeDetectionStrategy, Component, input } from "@angular/core";

@Component({
  selector: "app-admin-page-header",
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-page-header.html',
  styleUrl: './admin-page-header.css',
})
export class AdminPageHeaderComponent {
  readonly eyebrow = input("Administração · EcommerceArmas");
  readonly title = input.required<string>();
  readonly subtitle = input("");
}
