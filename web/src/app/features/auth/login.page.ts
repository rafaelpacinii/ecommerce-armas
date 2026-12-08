import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AuthService } from "../../core/auth/auth.service";
import { extrairMensagemErro } from "../../core/utils/formatters";

@Component({
  selector: "app-login-page",
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ed-card" aria-labelledby="login-title">
      <img
        src="/images/brand/logo-primary.svg"
        width="220"
        height="44"
        alt="Arsenal Legal"
      />
      <h1 id="login-title">Entrar na sua conta</h1>
      <p>Acesse o acompanhamento dos seus registros e os dados da sua conta.</p>
      <form novalidate [formGroup]="form" (ngSubmit)="entrar()">
        <label class="ed-field"
          >E-mail
          <input
            class="ed-input"
            [readOnly]="etapa() !== 'email'"
            type="email"
            formControlName="email"
            autocomplete="username"
            required
          />
        </label>
        @if (etapa() === 'convite') {
          <label>Código de acesso <input class="ed-input" inputmode="numeric" maxlength="6" formControlName="codigo" autocomplete="one-time-code"></label>
          <label>Nome completo <input class="ed-input" formControlName="nomeCompleto"></label>
          <label>CPF fictício <input class="ed-input" formControlName="cpf"></label>
          <label>Data de nascimento <input class="ed-input" type="date" formControlName="dataNascimento"></label>
        }
        @if (etapa() !== 'email') {
          <label>{{ etapa() === 'convite' ? 'Crie sua senha (mínimo 12 caracteres)' : 'Senha' }}
            <input class="ed-input" type="password" formControlName="senha"
              [attr.autocomplete]="etapa() === 'convite' ? 'new-password' : 'current-password'">
          </label>
          <button type="button" [disabled]="enviando()" (click)="reiniciar()">Alterar e-mail</button>
        }
        @if (erro()) {
          <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        }
        <button
          class="ed-btn ed-btn-primary"
          type="submit"
          [disabled]="enviando()"
        >
          {{ enviando() ? "Aguarde…" : etapa() === "email" ? "Continuar" : etapa() === "convite" ? "Ativar conta" : "Entrar" }}
        </button>
      </form>
      <p>Ainda não tem cadastro? <a routerLink="/cadastro">Criar conta</a></p>
    </section>
  `,
  styles: `
    :host {
      display: block;
      width: min(100% - 2rem, 480px);
      margin: clamp(2rem, 7vw, 6rem) auto;
    }
    form {
      display: grid;
      gap: 0.8rem;
    }
    a {
      text-decoration: underline;
      color: var(--brand-forest);
    }
    img {
      max-width: 100%;
      object-fit: contain;
    }
  `,
})
export class LoginPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly etapa = signal<"email" | "senha" | "convite">("email");
  readonly enviando = signal(false);
  readonly erro = signal("");
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    codigo: "", nomeCompleto: "", cpf: "", dataNascimento: "",
    senha: [
      "",
      [Validators.required, Validators.minLength(6), Validators.maxLength(128)],
    ],
  });

  reiniciar(): void {
    this.form.reset();
    this.erro.set("");
    this.etapa.set("email");
  }

  async entrar(): Promise<void> {
    if (this.enviando()) return;
    this.enviando.set(true);
    this.erro.set("");
    try {
      const { email, senha } = this.form.getRawValue();
      if (this.etapa() === "email") {
        const convite = this.form.controls.email.valid && (await this.auth.etapa(email.trim())).convite;
        this.etapa.set(convite ? "convite" : "senha");
        return;
      }
      if (this.etapa() === "convite") {
        await this.auth.ativarConvite(this.form.getRawValue());
        this.etapa.set("senha");
      }
      if (!this.form.controls.email.valid || !this.form.controls.senha.valid) {
        this.erro.set("Dados de acesso inválidos.");
        return;
      }
      const sessao = await this.auth.login({ email: email.trim(), senha });
      const retorno = this.route.snapshot.queryParamMap.get("returnUrl") ?? "";
      const caminho = retorno.split(/[?#]/, 1)[0];
      const retornoValido =
        /^\/(?:catalogo|armas\/\d+|minha-conta|carrinho)?$/.test(caminho);
      const destino =
        sessao.trocaSenhaObrigatoria || this.auth.trocaSenhaObrigatoria()
          ? "/alterar-senha"
          : this.auth.isAdmin()
            ? "/admin"
            : retornoValido
              ? retorno
              : "/minha-conta";
      await this.router.navigateByUrl(destino);
    } catch (erro) {
      this.erro.set(this.etapa() === "senha" ? "Dados de acesso inválidos." : extrairMensagemErro(erro, "Não foi possível entrar."));
    } finally {
      this.enviando.set(false);
    }
  }
}
