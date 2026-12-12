import { FeedbackModalService } from '../../services/feedback-modal.service';
import { CampoSenhaComponent } from '../shared/campo-senha/campo-senha';
import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { extrairMensagemErro } from '../../utils/formatters';
import { InputMaskDirective } from '../../directives/input-mask.directive';

@Component({
  selector: 'app-acesso-email-page',
  imports: [CampoSenhaComponent, ReactiveFormsModule, RouterLink, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './acesso-email.html',
  styleUrl: './acesso-email.css',
})
export class AcessoEmailPageComponent {
  private readonly feedback = inject(FeedbackModalService);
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
      this.location.replaceState('/' + this.fluxo);
    });
  }

  solicitarNovo(): void {
    this.token.set(null);
  }

  async solicitar(): Promise<void> {
    if (this.form.controls.email.invalid) {
      this.feedback.erro('Informe um e-mail válido.');
      return;
    }
    await this.executar(async () => {
      const email = this.form.controls.email.value.trim();
      if (this.recuperacao) {
        await this.auth.solicitarRecuperacao(email);
        this.concluido.set(true);
        this.feedback.sucesso('Se houver uma conta ativa com esse e-mail confirmado, você receberá o link de recuperação.');
      } else {
        await this.auth.solicitarAcessoEmail(email);
        this.solicitado.set(true);
        this.feedback.sucesso('Se o endereço estiver confirmado em uma conta ativa, você receberá um código e um link de acesso.');
      }
    });
  }

  async usarCodigo(): Promise<void> {
    if (this.form.invalid) {
      this.feedback.erro('Confira o e-mail e informe o código de seis dígitos.');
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
        this.feedback.sucesso('E-mail confirmado. Use o endereço atualizado no próximo login.');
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
      this.feedback.erro('Digite pelo menos 8 caracteres e repita a mesma senha.');
      return;
    }
    await this.executar(async () => {
      await this.auth.redefinirSenha(token, nova);
      this.senhas.reset();
      this.concluido.set(true);
      this.feedback.sucesso('Senha redefinida. Entre com a sua nova senha.');
    });
  }

  private async irParaConta(): Promise<void> {
    this.feedback.sucesso("Acesso autorizado.");
    await this.router.navigateByUrl(this.auth.isAdmin() ? '/admin' : '/minha-conta', { replaceUrl: true });
  }

  private async executar(acao: () => Promise<void>): Promise<void> {
    if (this.enviando()) return;
    this.enviando.set(true);
    try {
      await acao();
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Não foi possível concluir a solicitação.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
