import { cpfValido } from "../../core/utils/field-formats";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { CatalogoApiService } from "../../core/api/catalogo-api.service";
import { AuthService } from "../../core/auth/auth.service";
import { extrairMensagemErro } from "../../core/utils/formatters";
import { InputMaskDirective } from "../../shared/directives/input-mask.directive";
import { EnumItemDTO } from "../../models/api.models";

@Component({
  selector: "app-cadastro-page",
  imports: [ReactiveFormsModule, RouterLink, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ed-card" aria-labelledby="cadastro-title">
      <h1 id="cadastro-title">Criar conta</h1>
      <p>Preencha seus dados conforme o documento oficial.</p>
      <form [formGroup]="form" (ngSubmit)="cadastrar()">
        <label class="ed-field wide"
          >Nome completo
          <input
            class="ed-input"
            formControlName="nomeCompleto"
            autocomplete="name"
            required
          />
        </label>
        <label class="ed-field"
          >CPF
          <input
            class="ed-input"
            formControlName="cpf"
            inputmode="numeric"
            maxlength="14"
            appMask="cpf"
            required
          />
        </label>
        <label class="ed-field"
          >Data de nascimento
          <input
            class="ed-input"
            type="date"
            formControlName="dataNascimento"
            autocomplete="bday"
            required
          />
        </label>
        <label class="ed-field wide"
          >Perfil do cadastro
          <select
            class="ed-select"
            formControlName="categoriaAdquirenteId"
            required
          >
            <option [ngValue]="0">
              {{ carregando() ? "Carregando perfis…" : "Selecione um perfil" }}
            </option>
            @for (perfil of perfis(); track perfil.id) {
              <option [ngValue]="perfil.id">{{ perfil.label }}</option>
            }
          </select>
        </label>
        @if (erroPerfis()) {
          <p class="wide ed-alert ed-alert-danger" role="alert">
            {{ erroPerfis() }}
            <button
              type="button"
              class="ed-btn ed-btn-outline ed-btn-sm"
              (click)="carregarPerfis()"
            >
              Tentar novamente
            </button>
          </p>
        }
        <label class="ed-field wide"
          >Ocupação
          <input
            class="ed-input"
            formControlName="ocupacaoLicita"
            autocomplete="organization-title"
          />
        </label>
        <label class="ed-field"
          >DDD
          <input
            class="ed-input"
            formControlName="ddd"
            appMask="ddd"
            inputmode="numeric"
            autocomplete="tel-area-code"
            maxlength="2"
          />
        </label>
        <label class="ed-field"
          >Telefone
          <input
            class="ed-input"
            formControlName="telefone"
            appMask="telefone"
            inputmode="numeric"
            autocomplete="tel-local"
            maxlength="10"
          />
        </label>
        <label class="ed-field"
          >E-mail
          <input
            class="ed-input"
            type="email"
            formControlName="email"
            autocomplete="email"
            required
          />
        </label>
        <label class="ed-field"
          >Senha
          <input
            class="ed-input"
            type="password"
            formControlName="senha"
            autocomplete="new-password"
            minlength="8"
            maxlength="128"
            required
          />
        </label>
        @if (erro()) {
          <p class="wide ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        }
        <button
          class="wide ed-btn ed-btn-primary"
          type="submit"
          [disabled]="enviando() || carregando() || !perfis().length"
        >
          {{ enviando() ? "Criando…" : "Criar minha conta" }}
        </button>
      </form>
      <p>Já possui conta? <a routerLink="/login">Entrar</a></p>
    </section>
  `,
  styles: `
    :host {
      display: block;
      width: min(100% - 2rem, 650px);
      margin: clamp(2rem, 6vw, 5rem) auto;
    }
    form {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.9rem;
    }
    .wide {
      grid-column: 1 / -1;
    }
    a {
      color: var(--brand-forest);
      text-decoration: underline;
    }
    @media (max-width: 520px) {
      form {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class CadastroPageComponent {
  private readonly auth = inject(AuthService);
  private readonly catalogo = inject(CatalogoApiService);
  private readonly router = inject(Router);
  readonly perfis = signal<EnumItemDTO[]>([]);
  readonly carregando = signal(false);
  readonly enviando = signal(false);
  readonly erro = signal("");
  readonly erroPerfis = signal("");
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
  });

  constructor() {
    void this.carregarPerfis();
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


  async cadastrar(): Promise<void> {
    if (this.enviando()) return;
    const dados = this.form.getRawValue();
    const perfil = this.perfis().find(
      ({ id }) => id === dados.categoriaAdquirenteId,
    );
    if (
      this.form.invalid ||
      !perfil ||
      !cpfValido(dados.cpf) ||
      dados.nomeCompleto.trim().length < 3 ||
      Boolean(dados.ddd) !== Boolean(dados.telefone)
    ) {
      this.erro.set(
        "Revise os campos obrigatórios e informe DDD e telefone juntos.",
      );
      return;
    }
    const minima = [
      "AGENTE_SEGURANCA_PUBLICA",
      "MILITAR_FORCAS_ARMADAS",
    ].includes(perfil.nome)
      ? 18
      : 25;
    const hoje = new Date();
    const limiteIso = [
      hoje.getFullYear() - minima,
      hoje.getMonth() + 1,
      hoje.getDate(),
    ]
      .map((parte) => String(parte).padStart(2, "0"))
      .join("-");
    if (dados.dataNascimento > limiteIso) {
      this.erro.set(
        `A idade mínima para o perfil selecionado é de ${minima} anos.`,
      );
      return;
    }
    this.enviando.set(true);
    this.erro.set("");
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
      await this.router.navigateByUrl(
        sessao.trocaSenhaObrigatoria ? "/alterar-senha" : "/minha-conta",
      );
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível criar a conta."),
      );
    } finally {
      this.enviando.set(false);
    }
  }
}
