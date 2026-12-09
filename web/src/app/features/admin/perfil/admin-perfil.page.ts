import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { extrairMensagemErro, formatarCpf } from '../../../core/utils/formatters';
import { AdminPageHeaderComponent } from '../../../shared/admin/admin-page-header.component';
import { ConfirmarEnderecoComponent } from '../../auth/confirmar-endereco.component';

const PERFIS: Record<string, string> = {
  ADMINISTRADOR: 'Administrador',
  ARMEIRO_COMPLIANCE: 'Armeiro de compliance',
};

@Component({
  selector: 'app-admin-perfil-page',
  imports: [AdminPageHeaderComponent, ConfirmarEnderecoComponent, ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header title="Meu perfil">
      <a class="ed-btn ed-btn-outline" routerLink="/admin/alterar-senha">Alterar senha</a>
    </app-admin-page-header>

    @if (auth.usuario(); as usuario) {
      <div class="perfil">
        <section class="ed-card" aria-labelledby="perfil-dados">
          <h2 id="perfil-dados">Dados pessoais</h2>
          <dl>
            <div><dt>CPF</dt><dd>{{ formatarCpf(usuario.cpf) }}</dd></div>
            @if (usuario.matriculaAdmin) {
              <div><dt>Matrícula</dt><dd>{{ usuario.matriculaAdmin }}</dd></div>
            }
            <div><dt>Perfil de acesso</dt><dd>{{ formatarPerfis(usuario.perfis) }}</dd></div>
          </dl>
          <form [formGroup]="form" (ngSubmit)="salvar()">
            <label class="ed-field">Nome completo
              <input class="ed-input" formControlName="nomeCompleto" autocomplete="name"
                minlength="3" maxlength="150" required />
            </label>
            <button class="ed-btn ed-btn-primary" [disabled]="salvando()">
              {{ salvando() ? 'Salvando…' : 'Salvar nome' }}
            </button>
          </form>
          @if (mensagem()) { <p class="ed-alert ed-alert-success" role="status">{{ mensagem() }}</p> }
          @if (erro()) { <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p> }
        </section>

        <app-confirmar-endereco [endereco]="usuario.email" [verificado]="!!usuario.emailVerificado"
          [permiteAlteracao]="true" />
      </div>
    }
  `,
  styles: `
    .perfil { display: grid; gap: 1rem; }
    .ed-card { display: grid; gap: 0.85rem; }
    h2, p, dl, dd, .ed-field { margin: 0; }
    h2 { font-size: 1.15rem; }
    dl, form { display: flex; gap: 0.75rem 1.5rem; flex-wrap: wrap; }
    dt { font-size: 0.85rem; color: var(--ink-secondary); }
    form { align-items: flex-end; }
    .ed-field { flex: 1 1 16rem; }
  `,
})
export class AdminPerfilPageComponent {
  readonly auth = inject(AuthService);
  readonly formatarCpf = formatarCpf;
  readonly salvando = signal(false);
  readonly erro = signal('');
  readonly mensagem = signal('');
  readonly form = inject(FormBuilder).nonNullable.group({
    nomeCompleto: [this.auth.usuario()?.nomeCompleto ?? '', [Validators.required, Validators.maxLength(150)]],
  });

  formatarPerfis(perfis: string[]): string {
    return perfis.map((perfil) => PERFIS[perfil] ?? perfil).join(', ');
  }

  async salvar(): Promise<void> {
    if (this.salvando()) return;
    const nome = this.form.controls.nomeCompleto.value.trim();
    this.erro.set('');
    this.mensagem.set('');
    if (this.form.invalid || nome.length < 3 || /[\u0000-\u001f\u007f-\u009f]/.test(nome)) {
      this.erro.set('Informe um nome válido de 3 a 150 caracteres.');
      return;
    }
    this.salvando.set(true);
    try {
      await this.auth.atualizarNome(nome);
      this.form.controls.nomeCompleto.setValue(nome);
      this.mensagem.set('Nome atualizado.');
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível salvar o nome.'));
    } finally {
      this.salvando.set(false);
    }
  }
}
