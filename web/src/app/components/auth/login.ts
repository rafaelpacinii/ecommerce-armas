import { FeedbackModalService } from '../../services/feedback-modal.service';
import { CampoSenhaComponent } from '../shared/campo-senha/campo-senha';
import { cpfValido } from "../../utils/field-formats";
import { DADOS_PESSOAIS_URL, idPedidoCliente } from "../../utils/rotas-cliente";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { extrairMensagemErro } from "../../utils/formatters";
import { InputMaskDirective } from "../../directives/input-mask.directive";

@Component({
  selector: "app-login-page",
  imports: [CampoSenhaComponent, ReactiveFormsModule, RouterLink, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginPageComponent {
  private readonly feedback = inject(FeedbackModalService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly opcoesEmail = signal<{email: boolean; acesso: boolean} | null>(null);
  readonly etapa = signal<"email" | "senha" | "convite">("email");
  readonly enviando = signal(false);
  readonly erroConfirmacaoSenha = signal("");
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    codigo: "", nomeCompleto: "", cpf: "", dataNascimento: "",
    confirmacaoSenha: "",
    senha: [
      "",
      [Validators.required, Validators.minLength(6), Validators.maxLength(128)],
    ],
  });

  ngOnInit(): void {
    void this.auth.disponibilidadeEmail().then((opcoes) => this.opcoesEmail.set(opcoes)).catch(() => {});
  }

  reiniciar(): void {
    this.form.reset();
    this.erroConfirmacaoSenha.set("");
    this.etapa.set("email");
  }

  async entrar(): Promise<void> {
    if (this.enviando()) return;
    this.enviando.set(true);
    this.erroConfirmacaoSenha.set("");
    try {
      const { email, senha } = this.form.getRawValue();
      if (this.etapa() === "email") {
        const convite = this.form.controls.email.valid && (await this.auth.etapa(email.trim())).convite;
        this.etapa.set(convite ? "convite" : "senha");
        return;
      }
      if (this.etapa() === "convite") {
        const { codigo, nomeCompleto, cpf, dataNascimento, confirmacaoSenha } = this.form.getRawValue();
        if (!/^\d{6}$/.test(codigo) || nomeCompleto.trim().length < 3
            || !cpfValido(cpf) || !dataNascimento || senha.length < 12 || this.form.controls.senha.invalid) {
          this.feedback.erro("Revise o código, o nome, o CPF, a data de nascimento e a senha do convite.");
          return;
        }
        if (confirmacaoSenha !== senha) {
          this.erroConfirmacaoSenha.set(confirmacaoSenha ? "As senhas devem ser iguais." : "Confirme a senha.");
          return;
        }
        await this.auth.ativarConvite({ codigo, nomeCompleto: nomeCompleto.trim(), cpf, dataNascimento, email: email.trim(), senha });
        this.etapa.set("senha");
      }
      if (!this.form.controls.email.valid || !this.form.controls.senha.valid) {
        this.feedback.erro("Dados de acesso inválidos.");
        return;
      }
      const sessao = await this.auth.login({ email: email.trim(), senha });
      const retorno = this.route.snapshot.queryParamMap.get("returnUrl") ?? "";
      const caminho = retorno.split(/[?#]/, 1)[0];
      const pedidoNaConta = caminho.startsWith("/minha-conta/")
        && idPedidoCliente(caminho.slice("/minha-conta/".length));
      const retornoValido = Boolean(pedidoNaConta) ||
        /^\/(?:catalogo|como-funciona|armas\/[a-z0-9-]+(?:\/avaliacoes\/novo)?|minha-conta(?:\/(?:meus-pedidos|dados-pessoais|favoritos)|\/enderecos(?:\/(?:novo|[a-z0-9-]+))?|\/credenciais(?:\/novo)?)?|carrinho|checkout|pedidos\/(?:\d+|PED-\d{4}-\d{6})\/pagamento|meus-pedidos\/(?:\d+|[a-f0-9-]{36}))?$/i.test(caminho);
      const destino =
        sessao.trocaSenhaObrigatoria || this.auth.trocaSenhaObrigatoria()
          ? this.auth.isAdmin() ? "/admin/perfil" : DADOS_PESSOAIS_URL
          : this.auth.isAdmin()
            ? "/admin"
            : retornoValido
              ? retorno
              : "/minha-conta";
      this.feedback.sucesso('Acesso autorizado.');
      await this.router.navigateByUrl(destino);
    } catch (erro) {
      this.feedback.erro(this.etapa() === "senha" ? "Dados de acesso inválidos." : extrairMensagemErro(erro, "Não foi possível entrar."));
    } finally {
      this.enviando.set(false);
    }
  }
}
