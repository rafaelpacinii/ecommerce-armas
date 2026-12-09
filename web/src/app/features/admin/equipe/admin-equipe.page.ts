import { ActivatedRoute, RouterLink } from "@angular/router";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { AuthService } from "../../../core/auth/auth.service";
import { extrairMensagemErro } from "../../../core/utils/formatters";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";

@Component({
  selector: "app-admin-equipe-page",
  imports: [RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Governança · Controle de Acesso"
      [title]="novo ? 'Convidar administrador' : 'Equipe administrativa'"
    >
      @if (novo) {
        <a routerLink="/admin/equipe" class="ed-btn ed-btn-outline">Voltar à equipe</a>
      } @else {
        <a routerLink="/admin/equipe/novo" class="ed-btn ed-btn-primary">Novo administrador</a>
      }
    </app-admin-page-header>

    @if (novo) {
      <section class="ed-card" aria-labelledby="convite-titulo">
        <h2 id="convite-titulo">Convidar novo administrador</h2>
        <p class="descricao">
          O convidado deverá ativar o acesso na página de login com o código temporário e definir sua própria senha.
        </p>
        <form class="form-convite" (submit)="$event.preventDefault(); convidar(email.value)">
          <label class="ed-field">
            E-mail do novo administrador
            <input
              #email
              class="ed-input"
              type="email"
              placeholder="nome@empresa.com"
              required
              maxlength="254"
            />
          </label>
          <button type="submit" class="ed-btn ed-btn-primary" [disabled]="emitindo()">
            {{ emitindo() ? "Gerando…" : "Gerar convite" }}
          </button>
        </form>
        @if (erro()) {
          <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        }
        @if (convite()) {
          <div class="ed-alert ed-alert-success" role="status">
            <strong>Convite emitido:</strong> {{ convite() }}
          </div>
        }
      </section>
    } @else {
      <section class="ed-card">
        <h2>Acesso administrativo</h2>
        <p class="descricao">Convide novos integrantes com um código de uso único, válido por 15 minutos.</p>
      </section>
    }
  `,
  styles: `
    .ed-card { display: grid; gap: 1rem; max-width: 44rem; }
    h2 { margin: 0; font-size: 1.15rem; }
    .descricao { margin: 0; color: var(--ink-secondary); }
    .form-convite { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-end; }
    .form-convite .ed-field { flex: 1 1 18rem; margin: 0; }
  `,
})
export class AdminEquipePageComponent {
  readonly novo = Boolean(inject(ActivatedRoute).snapshot.data["novo"]);
  readonly auth = inject(AuthService);
  readonly convite = signal("");
  readonly erro = signal("");
  readonly emitindo = signal(false);

  async convidar(email: string): Promise<void> {
    if (this.emitindo()) return;
    const limpo = email.trim();
    if (!limpo) return;
    this.emitindo.set(true);
    this.convite.set("");
    this.erro.set("");
    try {
      const { codigo, emailEnviado } = await this.auth.emitirConvite(limpo);
      this.convite.set(emailEnviado
        ? `Código de acesso enviado para ${limpo}.`
        : `Código para ${limpo} (válido por 15 minutos): ${codigo}`);
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Falha ao gerar convite."));
    } finally {
      this.emitindo.set(false);
    }
  }
}
