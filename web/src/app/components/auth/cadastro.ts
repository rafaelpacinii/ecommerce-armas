import { hojeLocal } from '../../utils/field-formats';
import { FeedbackModalService } from '../../services/feedback-modal.service';
import { CampoSenhaComponent } from '../shared/campo-senha/campo-senha';
import { cpfValido } from "../../utils/field-formats";
import { DADOS_PESSOAIS_URL } from "../../utils/rotas-cliente";
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { CatalogoApiService } from "../../services/catalogo-api.service";
import { AuthService } from "../../services/auth.service";
import { extrairMensagemErro } from "../../utils/formatters";
import { InputMaskDirective } from "../../directives/input-mask.directive";
import { CadastroClienteDTO } from '../../models/auth.model';
import { EnumItemDTO } from '../../models/api.model';

type ErrosCadastro = Partial<Record<keyof CadastroClienteDTO | "confirmacaoSenha", string>>;

@Component({
  selector: "app-cadastro-page",
  imports: [CampoSenhaComponent, ReactiveFormsModule, RouterLink, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css',
})
export class CadastroPageComponent {
  get hoje() { return hojeLocal(); }
  private readonly feedback = inject(FeedbackModalService);
  private readonly auth = inject(AuthService);
  private readonly catalogo = inject(CatalogoApiService);
  private readonly router = inject(Router);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private tentouEnviar = false;
  readonly perfis = signal<EnumItemDTO[]>([]);
  readonly carregando = signal(false);
  readonly enviando = signal(false);
  readonly erroPerfis = signal("");
  protected readonly errosCampos = signal<ErrosCadastro>({});
  readonly form = inject(FormBuilder).nonNullable.group({
    nomeCompleto: [
      "",
      [Validators.required, Validators.minLength(3), Validators.maxLength(150)],
    ],
    cpf: [
      "",
      [Validators.required, Validators.pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)],
    ],
    dataNascimento: ["", Validators.required],
    categoriaAdquirenteId: [0, Validators.min(1)],
    ocupacaoLicita: [""],
    ddd: ["", Validators.pattern(/^\d{2}$/)],
    telefone: ["", Validators.pattern(/^\d{4,5}-?\d{4}$/)],
    email: [
      "",
      [Validators.required, Validators.email, Validators.maxLength(254)],
    ],
    senha: [
      "",
      [Validators.required, Validators.minLength(8), Validators.maxLength(128)],
    ],
    confirmacaoSenha: ["", Validators.required],
  });

  constructor() {
    void this.carregarPerfis();
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.tentouEnviar) this.errosCampos.set(this.validarCampos());
    });
  }

  async carregarPerfis(): Promise<void> {
    this.carregando.set(true);
    this.erroPerfis.set("");
    try {
      const dominios = await this.catalogo.obterDominios();
      this.perfis.set(dominios["categoriasAdquirente"] ?? []);
      if (!this.perfis().length)
        this.erroPerfis.set("Nenhum perfil está disponível.");
    } catch (erro) {
      this.erroPerfis.set(
        extrairMensagemErro(erro, "Não foi possível carregar os perfis."),
      );
    } finally {
      this.carregando.set(false);
    }
  }


  private validarCampos(): ErrosCadastro {
    const dados = this.form.getRawValue();
    const controles = this.form.controls;
    const erros: ErrosCadastro = {};
    const perfil = this.perfis().find(
      ({ id }) => id === dados.categoriaAdquirenteId,
    );

    if (controles.nomeCompleto.invalid || dados.nomeCompleto.trim().length < 3) {
      erros.nomeCompleto = "Informe o nome completo, com 3 a 150 caracteres.";
    }
    if (controles.cpf.invalid || !cpfValido(dados.cpf)) {
      erros.cpf = "Informe um CPF válido.";
    }

    const data = new Date(dados.dataNascimento + "T00:00:00Z");
    if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== dados.dataNascimento) {
      erros.dataNascimento = "Informe uma data de nascimento válida.";
    } else if (perfil) {
      const minima = ["AGENTE_SEGURANCA_PUBLICA", "MILITAR_FORCAS_ARMADAS"].includes(perfil.nome)
        ? 18
        : 25;
      const hoje = new Date();
      const limiteIso = [hoje.getFullYear() - minima, hoje.getMonth() + 1, hoje.getDate()]
        .map((parte) => String(parte).padStart(2, "0"))
        .join("-");
      if (dados.dataNascimento > limiteIso) {
        erros.dataNascimento = `A idade mínima para o perfil selecionado é de ${minima} anos.`;
      }
    }
    if (!perfil) {
      erros.categoriaAdquirenteId = "Selecione um perfil do cadastro.";
    }
    if (controles.ddd.invalid || (!dados.ddd && dados.telefone)) {
      erros.ddd = "Informe um DDD com dois dígitos.";
    }
    if (controles.telefone.invalid || (!dados.telefone && dados.ddd)) {
      erros.telefone = "Informe um número de telefone com 8 ou 9 dígitos.";
    }
    if (controles.email.invalid) {
      erros.email = "Informe um e-mail válido.";
    }
    if (controles.senha.invalid) {
      erros.senha = "Informe uma senha de 8 a 128 caracteres.";
    }
    if (!dados.confirmacaoSenha) {
      erros.confirmacaoSenha = "Confirme a senha.";
    } else if (dados.confirmacaoSenha !== dados.senha) {
      erros.confirmacaoSenha = "As senhas devem ser iguais.";
    }
    return erros;
  }

  async cadastrar(): Promise<void> {
    if (this.enviando()) return;
    this.tentouEnviar = true;
    const erros = this.validarCampos();
    this.errosCampos.set(erros);
    const primeiroCampo = Object.keys(erros)[0];
    if (primeiroCampo) {
      afterNextRender(() => {
        this.elemento.nativeElement
          .querySelector<HTMLElement>(`[formControlName="${primeiroCampo}"]`)
          ?.focus();
      }, { injector: this.injector });
      return;
    }
    const { confirmacaoSenha: _confirmacaoSenha, ...dados } = this.form.getRawValue();
    this.enviando.set(true);
    try {
      const sessao = await this.auth.cadastrarCliente({
        ...dados,
        nomeCompleto: dados.nomeCompleto.trim(),
        cpf: dados.cpf.replace(/\D/g, ""),
        email: dados.email.trim(),
        ocupacaoLicita: dados.ocupacaoLicita.trim() || null,
        ddd: dados.ddd.replace(/\D/g, "") || null,
        telefone: dados.telefone.replace(/\D/g, "") || null,
      });
      this.feedback.sucesso('Conta criada.');
      await this.router.navigateByUrl(
        sessao.trocaSenhaObrigatoria ? `${DADOS_PESSOAIS_URL}?origem=cadastro` : "/como-funciona",
      );
    } catch (erro) {
      this.feedback.erro(
        extrairMensagemErro(erro, "Não foi possível criar a conta."),
      );
    } finally {
      this.enviando.set(false);
    }
  }
}
