import { ActivatedRoute, RouterLink } from "@angular/router";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { AuthService } from "../../../services/auth.service";
import { extrairMensagemErro } from "../../../utils/formatters";
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";

@Component({
  selector: "app-admin-equipe-page",
  imports: [RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-equipe.html',
  styleUrl: './admin-equipe.css',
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
