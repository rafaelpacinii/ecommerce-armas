import { CampoSenhaComponent } from '../shared/campo-senha/campo-senha';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
  signal,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { extrairMensagemErro } from "../../utils/formatters";

@Component({
  selector: "app-alterar-senha-page",
  imports: [CampoSenhaComponent, ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './alterar-senha.html',
  styleUrl: './alterar-senha.css',
})
export class AlterarSenhaPageComponent {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly enviando = signal(false);
  readonly erro = signal("");
  readonly sucesso = signal(false);
  readonly trocaObrigatoriaConcluida = output<void>();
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
    this.sucesso.set(false);
    this.enviando.set(true);
    this.erro.set("");
    try {
      const trocaObrigatoria = this.auth.trocaSenhaObrigatoria();
      await this.auth.alterarSenha({ senhaAtual, novaSenha });
      this.form.reset();
      if (trocaObrigatoria && this.auth.isAdmin()) {
        await this.router.navigateByUrl("/admin");
      } else if (trocaObrigatoria && this.route.snapshot.queryParamMap.get("origem") === "cadastro") {
        await this.router.navigateByUrl("/como-funciona");
      } else {
        this.sucesso.set(true);
        if (trocaObrigatoria) this.trocaObrigatoriaConcluida.emit();
      }
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível alterar a senha."),
      );
    } finally {
      this.enviando.set(false);
    }
  }
}
