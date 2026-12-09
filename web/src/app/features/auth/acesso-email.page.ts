import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { extrairMensagemErro } from '../../core/utils/formatters';
import { InputMaskDirective } from '../../shared/directives/input-mask.directive';

@Component({
  selector: 'app-acesso-email-page',
  imports: [ReactiveFormsModule, RouterLink, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ed-card" aria-labelledby="titulo-email">
      <h1 id="titulo-email">{{ titulo }}</h1>
      @if (mensagem()) {
        <p class="ed-alert ed-alert-success" role="status">{{ mensagem() }}</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
      }
      @if (!concluido()) {
        @if (token()) {
          @if (recuperacao) {
            <form [formGroup]="senhas" (ngSubmit)="redefinirSenha()">
              <label class="ed-field">Nova senha
                <input class="ed-input" type="password" autocomplete="new-password" formControlName="nova"
                  minlength="8" maxlength="128" required aria-describedby="regra-senha" />
              </label>
              <small id="regra-senha">Use pelo menos 8 caracteres.</small>
              <label class="ed-field">Confirme a nova senha
                <input class="ed-input" type="password" autocomplete="new-password" formControlName="confirmacao"
                  minlength="8" maxlength="128" required />
              </label>
              <button class="ed-btn ed-btn-primary" [disabled]="enviando()">Redefinir senha</button>
            </form>
          } @else {
            <button type="button" class="ed-btn ed-btn-primary" [disabled]="enviando()" (click)="usarLink()">
              {{ confirmacao ? 'Confirmar e-mail' : 'Entrar na conta' }}
            </button>
          }
        } @else if (confirmacao) {
          <p>Abra o link enviado para seu e-mail para concluir a confirmação.</p>
        } @else {
          <form [formGroup]="form" (ngSubmit)="solicitar()">
            <label class="ed-field">E-mail
              <input class="ed-input" type="email" autocomplete="email" formControlName="email" maxlength="254" required />
            </label>
            <button class="ed-btn ed-btn-primary" [disabled]="enviando()">
              {{ recuperacao ? 'Enviar link de recuperação' : 'Enviar código e link de acesso' }}
            </button>
          </form>
          @if (!recuperacao && solicitado()) {
            <form [formGroup]="form" (ngSubmit)="usarCodigo()">
              <label class="ed-field">Código de acesso
                <input class="ed-input" formControlName="codigo" appMask="convite"
                  inputmode="numeric" autocomplete="one-time-code" maxlength="6" required />
              </label>
              <button class="ed-btn ed-btn-outline" [disabled]="enviando()">Entrar com código</button>
            </form>
          }
        }
      }
      <div class="links">
        @if (token() && !confirmacao && !concluido()) {
          <a [routerLink]="['/', fluxo]" (click)="solicitarNovo()">Solicitar um novo e-mail</a>
        }
        <a [routerLink]="auth.isAuthenticated() ? (auth.isAdmin() ? '/admin/perfil' : '/minha-conta') : '/login'">
          {{ auth.isAuthenticated() ? 'Voltar para minha conta' : 'Voltar ao login' }}
        </a>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; width: min(100% - 2rem, 32rem); margin: clamp(2rem, 7vw, 6rem) auto; }
    section, form { display: grid; gap: 0.85rem; }
    h1, p { margin: 0; }
    .ed-field { margin: 0; }
    .links { display: flex; flex-wrap: wrap; gap: 0.75rem 1.25rem; }
    a { color: var(--brand-forest); text-decoration: underline; }
  `,
})
export class AcessoEmailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly destroyRef = inject(DestroyRef);
  readonly auth = inject(AuthService);
  readonly fluxo = this.route.snapshot.data['fluxo'] as string;
  readonly recuperacao = this.fluxo === 'recuperar-senha';
  readonly confirmacao = this.fluxo === 'confirmar-email';
  readonly titulo = this.recuperacao ? 'Recuperar senha' : this.confirmacao ? 'Confirmar e-mail' : 'Entrar por e-mail';
  readonly token = signal<string | null>(null);
  readonly enviando = signal(false);
  readonly solicitado = signal(false);
  readonly concluido = signal(false);
  readonly mensagem = signal('');
  readonly erro = signal('');
  private readonly fb = inject(FormBuilder).nonNullable;
  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    codigo: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
  });
  readonly senhas = this.fb.group({
    nova: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
    confirmacao: ['', Validators.required],
  });

  ngOnInit(): void {
    this.route.fragment.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((fragment) => {
      const token = new URLSearchParams(fragment ?? '').get('token');
      if (!token) return;
      this.token.set(token);
      this.concluido.set(false);
      this.erro.set('');
      this.mensagem.set('');
      this.location.replaceState('/' + this.fluxo);
    });
  }

  solicitarNovo(): void {
    this.token.set(null);
    this.erro.set('');
  }

  async solicitar(): Promise<void> {
    if (this.form.controls.email.invalid) {
      this.erro.set('Informe um e-mail válido.');
      return;
    }
    await this.executar(async () => {
      const email = this.form.controls.email.value.trim();
      if (this.recuperacao) {
        await this.auth.solicitarRecuperacao(email);
        this.concluido.set(true);
        this.mensagem.set('Se houver uma conta ativa com esse e-mail confirmado, você receberá o link de recuperação.');
      } else {
        await this.auth.solicitarAcessoEmail(email);
        this.solicitado.set(true);
        this.mensagem.set('Se o endereço estiver confirmado em uma conta ativa, você receberá um código e um link de acesso.');
      }
    });
  }

  async usarCodigo(): Promise<void> {
    if (this.form.invalid) {
      this.erro.set('Confira o e-mail e informe o código de seis dígitos.');
      return;
    }
    await this.executar(async () => {
      const { email, codigo } = this.form.getRawValue();
      await this.auth.entrarComEmail({ email: email.trim(), codigo });
      await this.irParaConta();
    });
  }

  async usarLink(): Promise<void> {
    const token = this.token();
    if (!token) return;
    await this.executar(async () => {
      if (this.confirmacao) {
        await this.auth.confirmarEmail(token);
        this.concluido.set(true);
        this.mensagem.set('E-mail confirmado. Use o endereço atualizado no próximo login.');
      } else {
        await this.auth.entrarComEmail({ token });
        await this.irParaConta();
      }
    });
  }

  async redefinirSenha(): Promise<void> {
    const token = this.token();
    if (!token) return;
    const { nova, confirmacao } = this.senhas.getRawValue();
    if (this.senhas.invalid || nova !== confirmacao || !nova.trim()) {
      this.erro.set('Digite pelo menos 8 caracteres e repita a mesma senha.');
      return;
    }
    await this.executar(async () => {
      await this.auth.redefinirSenha(token, nova);
      this.senhas.reset();
      this.concluido.set(true);
      this.mensagem.set('Senha redefinida. Entre com a sua nova senha.');
    });
  }

  private async irParaConta(): Promise<void> {
    await this.router.navigateByUrl(this.auth.isAdmin() ? '/admin' : '/minha-conta', { replaceUrl: true });
  }

  private async executar(acao: () => Promise<void>): Promise<void> {
    if (this.enviando()) return;
    this.enviando.set(true);
    this.erro.set('');
    try {
      await acao();
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Não foi possível concluir a solicitação.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
