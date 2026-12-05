import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RuntimeConfigService } from './core/config/runtime-config.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="shell store-container">
      <header class="shell-header">
        <span class="badge">Conformidade SINARM / SIGMA / PCE</span>
        <h1>Arsenal Legal</h1>
        <p>
          Base Angular 22 pronta para desenvolvimento paralelo das telas de vitrine, checkout
          regulamentado, dossiê documental em 2 etapas e painel administrativo do armeiro.
        </p>
        <p class="api-pill">
          API Base configurada: <code>{{ config.apiUrl() }}</code>
        </p>
      </header>
      <router-outlet />
    </main>
  `,
  styles: `
    .shell {
      padding-block: 48px;
    }
    .shell-header {
      background: var(--surface-pure);
      border: 1px solid var(--neutral-200);
      border-radius: var(--radius-md);
      padding: 32px;
      box-shadow: var(--shadow-card);
    }
    .badge {
      display: inline-block;
      background: var(--prussian-blue);
      color: var(--golden-glow);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: var(--radius-xs);
    }
    h1 {
      margin: 16px 0 8px;
      color: var(--prussian-blue);
      font-family: var(--font-heading);
    }
    p {
      color: var(--neutral-700);
      max-width: 72ch;
      line-height: 1.6;
    }
    .api-pill code {
      font-family: var(--font-mono);
      background: var(--neutral-100);
      padding: 3px 8px;
      border-radius: var(--radius-xs);
      color: var(--prussian-blue);
    }
  `,
})
export class App {
  protected readonly config = inject(RuntimeConfigService);
}
