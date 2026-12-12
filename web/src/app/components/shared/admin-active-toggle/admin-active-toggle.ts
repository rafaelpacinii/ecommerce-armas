import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { AdminApiService } from '../../../services/admin-api.service';
import { extrairMensagemErro } from '../../../utils/formatters';

@Component({
  selector: 'app-admin-active-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-active-toggle.html',
  styleUrl: './admin-active-toggle.css',
})
export class AdminActiveToggleComponent {
  private readonly feedback = inject(FeedbackModalService);
  private readonly api = inject(AdminApiService);

  readonly colecao = input.required<string>();
  readonly id = input.required<number>();
  readonly nome = input.required<string>();
  readonly ativo = input.required<boolean>();
  readonly versao = input.required<number>();
  readonly desabilitado = input(false);
  readonly atualizado = output();
  readonly enviando = signal(false);

  async alternar(): Promise<void> {
    if (this.desabilitado() || this.enviando()) return;
    this.enviando.set(true);
    try {
      await this.api.atualizarAtivo(this.colecao(), this.id(), !this.ativo(), this.versao());
      this.feedback.sucesso('Situação atualizada.');
      this.atualizado.emit();
    } catch (erro) {
      this.feedback.erro(extrairMensagemErro(erro, 'Não foi possível alterar a situação. Recarregue a lista.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
