import { FeedbackModalService } from '../../services/feedback-modal.service';
import { CampoSenhaComponent } from '../shared/campo-senha/campo-senha';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { extrairMensagemErro } from '../../utils/formatters';

@Component({
  selector: 'app-confirmar-endereco',
  imports: [CampoSenhaComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './confirmar-endereco.html',
  styleUrl: './confirmar-endereco.css',
})
export class ConfirmarEnderecoComponent {
  private readonly feedback = inject(FeedbackModalService);
  readonly endereco = input.required<string>();
  readonly verificado = input(false);
  readonly permiteAlteracao = input(false);
  private readonly auth = inject(AuthService);
  readonly disponivel = signal<boolean | null>(null);
  readonly enviando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    senhaAtual: ['', [Validators.required, Validators.maxLength(128)]],
  });

  ngOnInit(): void {
    this.form.controls.email.setValue(this.endereco());
    void this.auth.disponibilidadeEmail().then(({ email }) => this.disponivel.set(email))
      .catch(() => this.disponivel.set(false));
  }

  async enviar(): Promise<void> {
    if (this.enviando()) return;
    if (this.form.invalid) {
      this.feedback.erro('Informe um e-mail válido e a senha atual.');
      return;
    }
    const { email, senhaAtual } = this.form.getRawValue();
    const destino = email.trim();
    this.enviando.set(true);
    try {
      await this.auth.solicitarConfirmacaoEmail(destino, senhaAtual);
      this.form.controls.senhaAtual.reset();
      this.feedback.sucesso(`Enviamos um link para ${destino}. O link vale por 15 minutos.`);
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Não foi possível enviar a confirmação.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
