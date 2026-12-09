import { ChangeDetectionStrategy, Component, input } from "@angular/core";

@Component({
  selector: "app-admin-page-header",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="admin-head">
      <div class="admin-head-text">
        <span class="ed-eyebrow">{{ eyebrow() }}</span>
        <h1>{{ title() }}</h1>
        @if (subtitle()) {
          <p class="admin-subtitle">{{ subtitle() }}</p>
        }
      </div>
      <div class="admin-head-actions">
        <ng-content />
      </div>
    </header>
  `,
  styles: `
    .admin-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1rem;
      margin-bottom: 1.25rem;
      flex-wrap: wrap;
      padding-bottom: 0.9rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .admin-head-text {
      min-width: 0;
    }
    .admin-head h1 {
      margin: 0.25rem 0 0;
      font-size: clamp(1.5rem, 2.5vw, 2rem);
      line-height: 1.15;
    }
    .admin-subtitle {
      margin: 0.35rem 0 0;
      color: var(--ink-secondary);
      font-size: 0.92rem;
    }
    .admin-head-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
    }
  `,
})
export class AdminPageHeaderComponent {
  readonly eyebrow = input("Administração · EcommerceArmas");
  readonly title = input.required<string>();
  readonly subtitle = input("");
}
