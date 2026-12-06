import {
  ChangeDetectionStrategy,
  Component,
  inject,
  isDevMode,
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
      <form [formGroup]="form" (ngSubmit)="entrar()">
        <label class="ed-field"
          >E-mail
          <input
            class="ed-input"
            type="email"
            formControlName="email"
            autocomplete="username"
            required
          />
        </label>
        <label class="ed-field"
          >Senha
          <input
            class="ed-input"
            type="password"
            formControlName="senha"
            autocomplete="current-password"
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
          {{ enviando() ? "Entrando…" : "Entrar" }}
        </button>
      </form>
      <p>Ainda não tem cadastro? <a routerLink="/cadastro">Criar conta</a></p>
      @if (demonstracao) {
        <aside
          class="ed-card-stone"
          aria-label="Contas de demonstração acadêmica"
        >
          <strong>Contas de demonstração acadêmica</strong>
          <div class="demo">
            <button
              type="button"
              class="ed-btn ed-btn-sm ed-btn-outline"
              (click)="preencherEmail('cliente.cac@ecommerce-armas.local')"
            >
              Cliente CAC
            </button>
            <button
              type="button"
              class="ed-btn ed-btn-sm ed-btn-outline"
              (click)="preencherEmail('admin@ecommerce-armas.local')"
            >
              Admin Armeiro
            </button>
          </div>
        </aside>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
      width: min(100% - 2rem, 480px);
      margin: clamp(2rem, 7vw, 6rem) auto;
    }
    form,
    .demo {
      display: grid;
      gap: 0.8rem;
    }
    .demo {
      grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
      margin-top: 0.65rem;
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
  readonly demonstracao = isDevMode();
  readonly enviando = signal(false);
  readonly erro = signal("");
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    senha: [
      "",
      [Validators.required, Validators.minLength(6), Validators.maxLength(128)],
    ],
  });

  preencherEmail(email: string): void {
    this.form.setValue({ email, senha: "" });
    this.erro.set("");
  }

  async entrar(): Promise<void> {
    if (this.enviando()) return;
    if (this.form.invalid) {
      this.erro.set(
        "Informe um e-mail válido e uma senha de pelo menos seis caracteres.",
      );
      return;
    }
    this.enviando.set(true);
    this.erro.set("");
    try {
      const { email, senha } = this.form.getRawValue();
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
      this.erro.set(extrairMensagemErro(erro, "Não foi possível entrar."));
    } finally {
      this.enviando.set(false);
    }
  }
}
