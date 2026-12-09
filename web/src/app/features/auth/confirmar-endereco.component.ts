import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { extrairMensagemErro } from '../../core/utils/formatters';

@Component({
  selector: 'app-confirmar-endereco',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ed-card" aria-labelledby="endereco-email-titulo">
      <h2 id="endereco-email-titulo">{{ permiteAlteracao() ? 'E-mail de acesso' : 'Confirmar e-mail' }}</h2>
      <p>{{ endereco() }} · {{ verificado() ? 'Confirmado' : 'Aguardando confirmação' }}</p>
      @if (disponivel() === false) {
        <p>O envio de e-mails está indisponível no momento.</p>
      }
      @if (disponivel()) {
        <p>{{ permiteAlteracao() ? 'Confirme seu endereço atual ou receba um link no novo endereço.'
          : 'Confirme o seu endereço para habilitar a recuperação de senha por e-mail.' }}</p>
        @if (permiteAlteracao() || !verificado()) {
          <form [formGroup]="form" (ngSubmit)="enviar()">
            @if (permiteAlteracao()) {
              <label class="ed-field">E-mail a confirmar
                <input class="ed-input" formControlName="email" type="email" autocomplete="email" maxlength="254" required />
              </label>
            }
            <label class="ed-field">Senha atual
              <input class="ed-input" formControlName="senhaAtual" type="password"
                autocomplete="current-password" maxlength="128" required />
            </label>
            <button class="ed-btn ed-btn-primary" [disabled]="enviando()">
              {{ enviando() ? 'Enviando…' : 'Enviar link de confirmação' }}
            </button>
          </form>
        }
      }
      @if (mensagem()) { <p class="ed-alert ed-alert-success" role="status">{{ mensagem() }}</p> }
      @if (erro()) { <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p> }
    </section>
  `,
  styles: `
    :host { display: block; }
    .ed-card { display: grid; gap: 0.85rem; }
    h2, p, .ed-field { margin: 0; }
    h2 { font-size: 1.15rem; }
    form { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.75rem; }
    .ed-field { flex: 1 1 14rem; }
    button { flex: 0 1 auto; }
  `,
})
export class ConfirmarEnderecoComponent {
  readonly endereco = input.required<string>();
  readonly verificado = input(false);
  readonly permiteAlteracao = input(false);
  private readonly auth = inject(AuthService);
  readonly disponivel = signal<boolean | null>(null);
  readonly enviando = signal(false);
  readonly mensagem = signal('');
  readonly erro = signal('');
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
      this.erro.set('Informe um e-mail válido e a senha atual.');
      return;
    }
    const { email, senhaAtual } = this.form.getRawValue();
    const destino = email.trim();
    this.erro.set('');
    this.mensagem.set('');
    this.enviando.set(true);
    try {
      await this.auth.solicitarConfirmacaoEmail(destino, senhaAtual);
      this.form.controls.senhaAtual.reset();
      this.mensagem.set(`Enviamos um link para ${destino}. O link vale por 15 minutos.`);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível enviar a confirmação.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
