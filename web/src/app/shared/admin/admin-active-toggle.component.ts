import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { AdminApiService } from '../../core/api/admin-api.service';
import { extrairMensagemErro } from '../../core/utils/formatters';

@Component({
  selector: 'app-admin-active-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="ativo-toggle" role="switch"
      [attr.aria-checked]="ativo()" [attr.aria-label]="'Ativo: ' + nome()"
      [attr.title]="ativo() ? 'Ativo' : 'Inativo'"
      [disabled]="desabilitado() || enviando()" [attr.aria-busy]="enviando()"
      (click)="alternar()">
      <span class="trilho" aria-hidden="true"><span></span></span>
    </button>
    @if (erro()) { <small class="falha" role="alert">{{ erro() }}</small> }
  `,
  styles: `
    .ativo-toggle {
      display: inline-grid;
      place-items: center;
      min-width: 44px;
      min-height: 40px;
      border: 0;
      border-radius: var(--radius-xs);
      background: transparent;
      cursor: pointer;
    }
    .trilho {
      width: 2.4rem;
      height: 1.35rem;
      display: flex;
      align-items: center;
      padding: 2px;
      border: 1px solid var(--ink-muted);
      border-radius: 2rem;
      background: var(--bg-stone);
    }
    .trilho span {
      width: .9rem;
      height: .9rem;
      border-radius: 100%;
      background: var(--ink-muted);
    }
    .ativo-toggle[aria-checked="true"] .trilho {
      justify-content: flex-end;
      background: var(--brand-forest);
      border-color: var(--brand-forest);
    }
    .ativo-toggle[aria-checked="true"] .trilho span { background: var(--bg-canvas); }
    .ativo-toggle:disabled { opacity: .65; cursor: default; }
    .falha { display: block; color: var(--status-danger); min-width: 9rem; }
  `,
})
export class AdminActiveToggleComponent {
  private readonly api = inject(AdminApiService);

  readonly colecao = input.required<string>();
  readonly id = input.required<number>();
  readonly nome = input.required<string>();
  readonly ativo = input.required<boolean>();
  readonly versao = input.required<number>();
  readonly desabilitado = input(false);
  readonly atualizado = output();
  readonly enviando = signal(false);
  readonly erro = signal('');

  async alternar(): Promise<void> {
    if (this.desabilitado() || this.enviando()) return;
    this.enviando.set(true);
    this.erro.set('');
    try {
      await this.api.atualizarAtivo(this.colecao(), this.id(), !this.ativo(), this.versao());
      this.atualizado.emit();
    } catch (erro) {
      this.erro.set(extrairMensagemErro(erro, 'Não foi possível alterar a situação. Recarregue a lista.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
