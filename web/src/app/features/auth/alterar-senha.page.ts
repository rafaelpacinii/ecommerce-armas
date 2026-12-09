import { AdminPageHeaderComponent } from "../../shared/admin/admin-page-header.component";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../core/auth/auth.service";
import { extrairMensagemErro } from "../../core/utils/formatters";

@Component({
  selector: "app-alterar-senha-page",
  imports: [AdminPageHeaderComponent, ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (auth.isAdmin()) {
      <app-admin-page-header title="Alterar senha">
        @if (!auth.trocaSenhaObrigatoria()) {
          <a routerLink="/admin/perfil" class="ed-btn ed-btn-outline">Voltar ao perfil</a>
        }
      </app-admin-page-header>
    }
    <section class="ed-card" [class.senha-admin]="auth.isAdmin()" aria-label="Alterar senha">
      @if (!auth.isAdmin()) { <h1>Alterar senha</h1> }
      @if (auth.trocaSenhaObrigatoria()) {
        <p class="ed-alert ed-alert-info">
          Substitua sua senha provisória antes de continuar.
        </p>
      }
      @if (auth.isAuthenticated()) {
        <form [formGroup]="form" (ngSubmit)="salvar()">
          <label class="ed-field"
            >Senha atual
            <input
              class="ed-input"
              type="password"
              formControlName="senhaAtual"
              autocomplete="current-password"
              maxlength="128"
              required
            />
          </label>
          <label class="ed-field"
            >Nova senha
            <input
              class="ed-input"
              type="password"
              formControlName="novaSenha"
              autocomplete="new-password"
              minlength="8"
              maxlength="128"
              aria-describedby="senha-regra"
              required
            />
          </label>
          <small id="senha-regra">Use pelo menos oito caracteres.</small>
          <label class="ed-field"
            >Confirmar nova senha
            <input
              class="ed-input"
              type="password"
              formControlName="confirmacao"
              autocomplete="new-password"
              required
            />
          </label>
          @if (erro()) {
            <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
          }
          <button
            class="ed-btn ed-btn-primary"
            type="submit"
            [disabled]="enviando()"
          >
            {{ enviando() ? "Salvando…" : "Salvar nova senha" }}
          </button>
        </form>
      } @else {
        <p>Entre na sua conta para alterar a senha.</p>
        <a routerLink="/login" class="ed-btn ed-btn-primary">Entrar</a>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .ed-card {
      width: min(100% - 2rem, 480px);
      margin: clamp(2rem, 7vw, 6rem) auto;
    }
    .senha-admin { margin: 0; }
    form {
      display: grid;
      gap: 0.9rem;
    }
    small {
      color: var(--ink-muted);
    }
  `,
})
export class AlterarSenhaPageComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly enviando = signal(false);
  readonly erro = signal("");
  readonly form = inject(FormBuilder).nonNullable.group({
    senhaAtual: ["", [Validators.required, Validators.maxLength(128)]],
    novaSenha: [
      "",
      [Validators.required, Validators.minLength(8), Validators.maxLength(128)],
    ],
    confirmacao: ["", Validators.required],
  });

  async salvar(): Promise<void> {
    if (this.enviando() || !this.auth.isAuthenticated()) return;
    const { senhaAtual, novaSenha, confirmacao } = this.form.getRawValue();
    if (
      this.form.invalid ||
      novaSenha !== confirmacao ||
      senhaAtual === novaSenha
    ) {
      this.erro.set(
        "Informe a senha atual e confirme uma nova senha diferente, com pelo menos oito caracteres.",
      );
      return;
    }
    this.enviando.set(true);
    this.erro.set("");
    try {
      const trocaObrigatoria = this.auth.trocaSenhaObrigatoria();
      await this.auth.alterarSenha({ senhaAtual, novaSenha });
      this.form.reset();
      await this.router.navigateByUrl(
        this.auth.isAdmin() ? (trocaObrigatoria ? "/admin" : "/admin/perfil") : "/minha-conta",
      );
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível alterar a senha."),
      );
    } finally {
      this.enviando.set(false);
    }
  }
}
