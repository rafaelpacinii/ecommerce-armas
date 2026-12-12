import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { extrairMensagemErro, formatarCpf } from '../../../utils/formatters';
import { AdminPageHeaderComponent } from '../../shared/admin-page-header/admin-page-header';
import { AlterarSenhaPageComponent } from '../../auth/alterar-senha';
import { ConfirmarEnderecoComponent } from '../../auth/confirmar-endereco';

const PERFIS: Record<string, string> = {
  ADMINISTRADOR: 'Administrador',
  ARMEIRO_COMPLIANCE: 'Armeiro de compliance',
};

@Component({
  selector: 'app-admin-perfil-page',
  imports: [AdminPageHeaderComponent, AlterarSenhaPageComponent, ConfirmarEnderecoComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-perfil.html',
  styleUrl: './admin-perfil.css',
})
export class AdminPerfilPageComponent {
  private readonly feedback = inject(FeedbackModalService);
  readonly auth = inject(AuthService);
  readonly formatarCpf = formatarCpf;
  readonly salvando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    nomeCompleto: [this.auth.usuario()?.nomeCompleto ?? '', [Validators.required, Validators.maxLength(150)]],
  });

  formatarPerfis(perfis: string[]): string {
    return perfis.map((perfil) => PERFIS[perfil] ?? perfil).join(', ');
  }

  async salvar(): Promise<void> {
    if (this.salvando()) return;
    const nome = this.form.controls.nomeCompleto.value.trim();
    if (this.form.invalid || nome.length < 3 || /[\u0000-\u001f\u007f-\u009f]/.test(nome)) {
      this.feedback.erro('Informe um nome válido de 3 a 150 caracteres.');
      return;
    }
    this.salvando.set(true);
    try {
      await this.auth.atualizarNome(nome);
      this.form.controls.nomeCompleto.setValue(nome);
      this.feedback.sucesso('Nome atualizado.');
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Não foi possível salvar o nome.'));
    } finally {
      this.salvando.set(false);
    }
  }
}
