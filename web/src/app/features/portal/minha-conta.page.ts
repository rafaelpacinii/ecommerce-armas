import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { debounceTime, distinctUntilChanged, map, tap } from "rxjs";
import { CatalogoApiService } from "../../core/api/catalogo-api.service";
import { ClienteApiService } from "../../core/api/cliente-api.service";
import { PedidoApiService } from "../../core/api/pedido-api.service";
import { AuthService } from "../../core/auth/auth.service";
import {
  extrairMensagemErro,
  formatarCep,
  formatarCpf,
  formatarDataBr,
} from "../../core/utils/formatters";
import {
  ArmaResponseDTO,
  ClienteResponseDTO,
  CredencialResponseDTO,
  EnderecoResponseDTO,
  EnumItemDTO,
  EstadoResponseDTO,
  PedidoResponseDTO,
} from "../../models/api.models";

const SECOES = [
  { id: "pedidos", nome: "Meus pedidos" },
  { id: "perfil", nome: "Dados pessoais" },
  { id: "credenciais", nome: "Credenciais CR / Funcional" },
  { id: "enderecos", nome: "Endereços de guarda (DSA)" },
  { id: "favoritos", nome: "Favoritos" },
] as const;
type Secao = (typeof SECOES)[number]["id"];

@Component({
  selector: "app-minha-conta-page",
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container pagina">
      <h1>Minha conta</h1>
      @if (auth.usuario(); as usuario) {
        <p>Olá, {{ usuario.nomeCompleto }}.</p>
        <div class="conta">
          <nav class="ed-card-stone" aria-label="Seções da conta">
            @for (item of secoes; track item.id) {
              <button
                type="button"
                [attr.aria-current]="secao() === item.id ? 'true' : null"
                (click)="abrir(item.id)"
              >
                {{ item.nome }}
              </button>
            }
            <a routerLink="/alterar-senha">Alterar senha</a>
          </nav>
          <section aria-labelledby="conta-titulo">
            <h2 id="conta-titulo">{{ tituloSecao() }}</h2>
            @if (carregando().has(secao())) {
              <p role="status">Carregando…</p>
            }
            @if (erros()[secao()]; as mensagem) {
              <p class="ed-alert ed-alert-danger" role="alert">
                {{ mensagem }}
              </p>
              @if (!salvando()) {
                <button
                  type="button"
                  class="ed-btn ed-btn-outline ed-btn-sm"
                  (click)="carregar(secao())"
                >
                  Recarregar seção
                </button>
              }
            }
            @if (sucesso()?.secao === secao()) {
              <p class="ed-alert ed-alert-success" role="status">
                {{ sucesso()?.mensagem }}
              </p>
            }
            @switch (secao()) {
              @case ("pedidos") {
                @for (pedido of pedidos(); track pedido.id) {
                  <details class="ed-card">
                    <summary>
                      <strong>{{ pedido.codigoPedido }}</strong> ·
                      {{ formatarDataBr(pedido.criadoEm) }} ·
                      {{ pedido.status.label }}
                    </summary>
                    <ul>
                      @for (item of pedido.itens; track item.id) {
                        <li>{{ item.nomeArma }} · {{ item.quantidade }} un.</li>
                      }
                    </ul>
                  </details>
                } @empty {
                  @if (semResultado("pedidos")) {
                    <p>Nenhum pedido registrado.</p>
                  }
                }
              }
              @case ("perfil") {
                @if (perfil(); as dados) {
                  <form
                    class="ed-card grade"
                    [formGroup]="formPerfil"
                    (ngSubmit)="salvarPerfil()"
                  >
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
                      >E-mail
                      <input class="ed-input" [value]="dados.email" readonly />
                    </label>
                    <label class="ed-field"
                      >CPF
                      <input
                        class="ed-input"
                        [value]="formatarCpf(dados.cpf)"
                        readonly
                      />
                    </label>
                    <label class="ed-field"
                      >Nascimento
                      <input
                        class="ed-input"
                        type="date"
                        formControlName="dataNascimento"
                        required
                      />
                    </label>
                    <label class="ed-field"
                      >Ocupação
                      <input
                        class="ed-input"
                        formControlName="ocupacaoLicita"
                      />
                    </label>
                    <label class="ed-field"
                      >RG
                      <input class="ed-input" formControlName="rgNumero" />
                    </label>
                    <label class="ed-field"
                      >Órgão expedidor
                      <input
                        class="ed-input"
                        formControlName="rgOrgaoExpedidor"
                      />
                    </label>
                    <label class="ed-field"
                      >UF do RG
                      <input
                        class="ed-input"
                        formControlName="rgUfSigla"
                        maxlength="2"
                      />
                    </label>
                    <label class="ed-field"
                      >Nome da mãe
                      <input class="ed-input" formControlName="nomeMae" />
                    </label>
                    <p class="wide">
                      Perfil cadastrado: {{ dados.categoriaAdquirente.label }}
                    </p>
                    <button
                      type="submit"
                      class="ed-btn ed-btn-primary wide"
                      [disabled]="salvando()"
                    >
                      Salvar dados
                    </button>
                  </form>
                }
              }
              @case ("credenciais") {
                @for (credencial of credenciais(); track credencial.id) {
                  <article class="ed-card">
                    <h3>
                      {{ credencial.tipoCredencial.label }} ·
                      {{ credencial.numeroCredencial }}
                    </h3>
                    <p>
                      {{ credencial.orgaoEmissor.label }} ·
                      {{ credencial.ufOuRegiaoMilitar }}
                    </p>
                    <p>
                      Validade {{ formatarDataBr(credencial.dataValidade) }}
                    </p>
                    <span class="ed-badge ed-badge-info">{{
                      credencial.statusValidacao.label
                    }}</span>
                    <div class="acoes">
                      @if (remocao() === credencial.id) {
                        <button
                          type="button"
                          class="ed-btn ed-btn-danger ed-btn-sm"
                          [disabled]="salvando()"
                          (click)="removerCredencial(credencial.id)"
                        >
                          Confirmar remoção
                        </button>
                        <button
                          type="button"
                          class="ed-btn ed-btn-outline ed-btn-sm"
                          (click)="remocao.set(null)"
                        >
                          Cancelar
                        </button>
                      } @else {
                        <button
                          type="button"
                          class="ed-btn ed-btn-outline ed-btn-sm"
                          (click)="remocao.set(credencial.id)"
                        >
                          Remover registro
                        </button>
                      }
                    </div>
                  </article>
                } @empty {
                  @if (semResultado("credenciais")) {
                    <p>Nenhuma credencial cadastrada.</p>
                  }
                }
              }
              @case ("enderecos") {
                @for (endereco of enderecos(); track endereco.id) {
                  <article class="ed-card">
                    <h3>
                      {{ endereco.apelido }} · {{ endereco.municipio.nome }} /
                      {{ endereco.municipio.uf }}
                    </h3>
                    <p>
                      {{ endereco.logradouro }}, {{ endereco.numero }} ·
                      {{ endereco.bairro }} · {{ formatarCep(endereco.cep) }}
                    </p>
                    @if (endereco.possuiCofreHomologado) {
                      <span class="ed-badge ed-badge-forest"
                        >Cofre declarado</span
                      >
                    }
                  </article>
                } @empty {
                  @if (semResultado("enderecos")) {
                    <p>Nenhum endereço de guarda registrado.</p>
                  }
                }
                <form
                  class="ed-card-stone grade"
                  [formGroup]="formEndereco"
                  (ngSubmit)="salvarEndereco()"
                >
                  <h3 class="wide">Cadastrar endereço de guarda</h3>
                  <label class="ed-field"
                    >Identificação
                    <input
                      class="ed-input"
                      formControlName="apelido"
                      placeholder="Ex.: residência principal"
                      required
                    />
                  </label>
                  <label class="ed-field"
                    >Destinatário
                    <input
                      class="ed-input"
                      formControlName="destinatario"
                      autocomplete="section-guarda name"
                      required
                    />
                  </label>
                  <label class="ed-field"
                    >CEP
                    <input
                      class="ed-input"
                      formControlName="cep"
                      inputmode="numeric"
                      autocomplete="section-guarda postal-code"
                      maxlength="9"
                      (input)="mascararCep($event)"
                      aria-describedby="cep-retorno"
                      required
                    />
                  </label>
                  <label class="ed-field"
                    >Tipo de endereço
                    <select
                      class="ed-select"
                      formControlName="tipoEnderecoId"
                      required
                    >
                      <option [ngValue]="0">Selecione</option>
                      @for (tipo of tiposEndereco(); track tipo.id) {
                        <option [ngValue]="tipo.id">{{ tipo.label }}</option>
                      }
                    </select>
                  </label>
                  <p id="cep-retorno" class="wide cep-retorno" role="status">
                    {{ mensagemCep() }}
                  </p>
                  <label class="ed-field"
                    >UF
                    <select
                      class="ed-select"
                      formControlName="uf"
                      autocomplete="section-guarda address-level1"
                      (change)="limparIbge()"
                      required
                    >
                      <option value="">Selecione</option>
                      @for (estado of estados(); track estado.sigla) {
                        <option [value]="estado.sigla">
                          {{ estado.nome }}
                        </option>
                      }
                    </select>
                  </label>
                  <label class="ed-field"
                    >Município
                    <input
                      class="ed-input"
                      formControlName="municipioNome"
                      (input)="limparIbge()"
                      autocomplete="section-guarda address-level2"
                      required
                    />
                  </label>
                  <label class="ed-field wide"
                    >Logradouro
                    <input
                      class="ed-input"
                      formControlName="logradouro"
                      autocomplete="section-guarda address-line1"
                      required
                    />
                  </label>
                  <label class="ed-field"
                    >Número
                    <input class="ed-input" formControlName="numero" required />
                  </label>
                  <label class="ed-field"
                    >Complemento (opcional)
                    <input
                      class="ed-input"
                      formControlName="complemento"
                      autocomplete="section-guarda address-line2"
                    />
                  </label>
                  <label class="ed-field"
                    >Bairro
                    <input
                      class="ed-input"
                      formControlName="bairro"
                      autocomplete="section-guarda address-level3"
                      required
                    />
                  </label>
                  <label class="ed-field"
                    >Código IBGE (opcional)
                    <input
                      class="ed-input"
                      formControlName="codigoIbge"
                      inputmode="numeric"
                      maxlength="7"
                    />
                  </label>
                  <label class="wide"
                    ><input
                      type="checkbox"
                      formControlName="possuiCofreHomologado"
                    />
                    Declaro que o endereço possui cofre homologado</label
                  >
                  <label class="wide"
                    ><input type="checkbox" formControlName="principal" />
                    Definir como endereço principal</label
                  >
                  <button
                    type="submit"
                    class="ed-btn ed-btn-primary wide"
                    [disabled]="
                      salvando() ||
                      consultandoCep() ||
                      !estados().length ||
                      !tiposEndereco().length
                    "
                  >
                    Salvar endereço
                  </button>
                </form>
              }
              @case ("favoritos") {
                <ul class="favoritos">
                  @for (arma of favoritos(); track arma.id) {
                    <li>
                      <a [routerLink]="['/armas', arma.id]">{{ arma.nome }}</a>
                      · {{ arma.calibre.codigoNominal }}
                    </li>
                  } @empty {
                    @if (semResultado("favoritos")) {
                      <li>Nenhum modelo salvo.</li>
                    }
                  }
                </ul>
              }
            }
          </section>
        </div>
      } @else {
        <p>Entre na sua conta para consultar seus dados.</p>
        <a routerLink="/login" class="ed-btn ed-btn-primary">Entrar</a>
      }
    </div>
  `,
  styles: `
    .pagina {
      padding-block: 2.5rem 5rem;
    }
    h1 {
      font-size: clamp(2.25rem, 5vw, 3.75rem);
      margin-bottom: 0.4rem;
    }
    h2 {
      margin-top: 0;
    }
    .conta {
      display: grid;
      grid-template-columns: minmax(190px, 245px) minmax(0, 1fr);
      gap: 2rem;
      margin-top: 2rem;
    }
    nav {
      display: grid;
      gap: 0.35rem;
      align-self: start;
    }
    nav > * {
      background: transparent;
      text-align: left;
      color: var(--brand-forest);
      padding: 0.55rem 0.7rem;
      border: 0;
      border-radius: var(--radius-xs);
      font: inherit;
      cursor: pointer;
    }
    nav [aria-current="true"] {
      background: var(--brand-forest-soft);
      font-weight: 700;
    }
    .grade {
      display: grid;
      gap: 0.85rem;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      margin-top: 1rem;
    }
    .wide {
      grid-column: 1 / -1;
    }
    .cep-retorno {
      color: var(--ink-secondary);
      margin: 0;
    }
    .ed-card + .ed-card {
      margin-top: 0.6rem;
    }
    summary {
      cursor: pointer;
    }
    .acoes {
      display: flex;
      flex-wrap: wrap;
      gap: 0.55rem;
      margin-top: 0.8rem;
    }
    .favoritos {
      padding-left: 1.2rem;
    }
    .favoritos a {
      color: var(--brand-forest);
      text-decoration: underline;
    }
    @media (max-width: 760px) {
      .conta {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    @media (max-width: 500px) {
      .grade {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class MinhaContaPageComponent {
  readonly auth = inject(AuthService);
  private readonly cliente = inject(ClienteApiService);
  private readonly catalogo = inject(CatalogoApiService);
  private readonly pedidoApi = inject(PedidoApiService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private consultaCep = 0;
  private cepPreenchido = false;

  readonly secoes = SECOES;
  readonly secao = signal<Secao>("pedidos");
  readonly tituloSecao = () =>
    SECOES.find(({ id }) => id === this.secao())?.nome;
  readonly perfil = signal<ClienteResponseDTO | null>(null);
  readonly pedidos = signal<PedidoResponseDTO[]>([]);
  readonly credenciais = signal<CredencialResponseDTO[]>([]);
  readonly enderecos = signal<EnderecoResponseDTO[]>([]);
  readonly favoritos = signal<ArmaResponseDTO[]>([]);
  readonly estados = signal<EstadoResponseDTO[]>([]);
  readonly tiposEndereco = signal<EnumItemDTO[]>([]);
  readonly carregando = signal(new Set<Secao>());
  readonly erros = signal<Partial<Record<Secao, string>>>({});
  readonly sucesso = signal<{ secao: Secao; mensagem: string } | null>(null);
  readonly salvando = signal(false);
  readonly consultandoCep = signal(false);
  readonly mensagemCep = signal(
    "Ao informar o CEP, você pode conferir ou completar os dados abaixo.",
  );
  readonly remocao = signal<number | null>(null);
  readonly formatarDataBr = formatarDataBr;
  readonly formatarCpf = formatarCpf;
  readonly formatarCep = formatarCep;

  readonly formPerfil = this.fb.group({
    nomeCompleto: [
      "",
      [Validators.required, Validators.minLength(3), Validators.maxLength(150)],
    ],
    dataNascimento: ["", Validators.required],
    rgNumero: [""],
    rgOrgaoExpedidor: [""],
    rgUfSigla: ["", Validators.pattern(/^[a-z]{2}$/i)],
    nomeMae: [""],
    ocupacaoLicita: [""],
  });
  readonly formEndereco = this.fb.group({
    apelido: ["", Validators.required],
    destinatario: ["", Validators.required],
    cep: ["", Validators.pattern(/^\d{5}-\d{3}$/)],
    logradouro: ["", Validators.required],
    numero: ["", Validators.required],
    complemento: [""],
    bairro: ["", Validators.required],
    codigoIbge: ["", Validators.pattern(/^\d{7}$/)],
    uf: ["", Validators.required],
    municipioNome: ["", Validators.required],
    tipoEnderecoId: [0, Validators.min(1)],
    possuiCofreHomologado: [false],
    principal: [false],
  });

  constructor() {
    this.formEndereco.controls.cep.valueChanges
      .pipe(
        map((cep) => cep.replace(/\D/g, "")),
        distinctUntilChanged(),
        tap((cep) => {
          ++this.consultaCep;
          this.limparIbge();
          if (this.cepPreenchido) {
            this.formEndereco.patchValue({
              logradouro: "",
              bairro: "",
              uf: "",
              municipioNome: "",
            });
            this.cepPreenchido = false;
          }
          this.consultandoCep.set(cep.length === 8);
          this.mensagemCep.set(
            cep.length === 8
              ? "Consultando CEP…"
              : "Informe os oito dígitos do CEP.",
          );
        }),
        debounceTime(350),
        takeUntilDestroyed(),
      )
      .subscribe((cep) => {
        if (cep.length === 8) void this.preencherCep(cep, this.consultaCep);
      });
    if (this.auth.isAuthenticated()) void this.carregar("pedidos");
  }

  abrir(secao: Secao): void {
    if (this.secao() === secao) return;
    this.secao.set(secao);
    this.sucesso.set(null);
    void this.carregar(secao);
  }

  semResultado(secao: Secao): boolean {
    return !this.carregando().has(secao) && !this.erros()[secao];
  }

  async carregar(secao: Secao): Promise<void> {
    if (!this.auth.isAuthenticated() || this.carregando().has(secao)) return;
    this.carregando.update((lista) => new Set(lista).add(secao));
    this.informarErro(secao, "");
    try {
      switch (secao) {
        case "pedidos":
          this.pedidos.set(await this.pedidoApi.listarMeusPedidos());
          break;
        case "perfil":
          this.exibirPerfil(await this.cliente.obterPerfil());
          break;
        case "credenciais":
          this.credenciais.set(await this.cliente.listarCredenciais());
          break;
        case "enderecos":
          await Promise.all([
            this.cliente
              .listarEnderecos()
              .then((lista) => this.enderecos.set(lista)),
            this.catalogo
              .listarEstados()
              .then((lista) => this.estados.set(lista)),
            this.catalogo
              .obterDominios()
              .then((dominios) =>
                this.tiposEndereco.set(dominios["tiposEndereco"] ?? []),
              ),
          ]);
          break;
        case "favoritos":
          this.favoritos.set(await this.cliente.listarDesejos());
          break;
      }
    } catch (erro) {
      this.informarErro(
        secao,
        extrairMensagemErro(erro, "Não foi possível carregar esta seção."),
      );
    } finally {
      this.carregando.update(
        (lista) => new Set([...lista].filter((item) => item !== secao)),
      );
    }
  }

  async salvarPerfil(): Promise<void> {
    const perfil = this.perfil();
    if (!perfil || this.salvando()) return;
    const valores = this.formPerfil.getRawValue();
    if (this.formPerfil.invalid || valores.nomeCompleto.trim().length < 3) {
      this.informarErro(
        "perfil",
        "Revise o nome, a data de nascimento e a UF informada.",
      );
      return;
    }
    await this.executar("perfil", "Dados pessoais atualizados.", async () => {
      this.exibirPerfil(
        await this.cliente.atualizarPerfil({
          nomeCompleto: valores.nomeCompleto.trim(),
          dataNascimento: valores.dataNascimento,
          rgNumero: valores.rgNumero.trim() || null,
          rgOrgaoExpedidor: valores.rgOrgaoExpedidor.trim() || null,
          rgUfSigla: valores.rgUfSigla.trim().toUpperCase() || null,
          nomeMae: valores.nomeMae.trim() || null,
          ocupacaoLicita: valores.ocupacaoLicita.trim() || null,
          categoriaAdquirenteId: perfil.categoriaAdquirente.id,
          versao: perfil.versao,
        }),
      );
    });
  }

  async removerCredencial(id: number): Promise<void> {
    if (this.remocao() !== id) return;
    await this.executar("credenciais", "Credencial removida.", async () => {
      await this.cliente.removerCredencial(id);
      this.credenciais.update((lista) =>
        lista.filter((registro) => registro.id !== id),
      );
      this.remocao.set(null);
    });
  }

  mascararCep(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    campo.value = formatarCep(campo.value);
    this.formEndereco.controls.cep.setValue(campo.value);
  }

  limparIbge(): void {
    this.formEndereco.controls.codigoIbge.setValue("");
  }

  async salvarEndereco(): Promise<void> {
    if (this.salvando() || this.consultandoCep()) return;
    const dados = this.formEndereco.getRawValue();
    const campos = [
      dados.apelido,
      dados.destinatario,
      dados.logradouro,
      dados.numero,
      dados.bairro,
      dados.municipioNome,
    ];
    if (
      !/^\d{5}-\d{3}$/.test(dados.cep) ||
      this.formEndereco.invalid ||
      !campos.every((campo) => campo.trim()) ||
      !this.estados().some(({ sigla }) => sigla === dados.uf) ||
      !this.tiposEndereco().some(({ id }) => id === dados.tipoEnderecoId)
    ) {
      this.informarErro(
        "enderecos",
        "Revise o CEP, a UF, o município e os demais campos obrigatórios.",
      );
      return;
    }
    await this.executar(
      "enderecos",
      "Endereço de guarda cadastrado.",
      async () => {
        const novo = await this.cliente.criarEndereco({
          ...dados,
          apelido: dados.apelido.trim(),
          destinatario: dados.destinatario.trim(),
          cep: dados.cep.replace(/\D/g, ""),
          logradouro: dados.logradouro.trim(),
          numero: dados.numero.trim(),
          bairro: dados.bairro.trim(),
          complemento: dados.complemento.trim() || null,
          municipioNome: dados.municipioNome.trim(),
          uf: dados.uf,
          codigoIbge: dados.codigoIbge.trim() || null,
        });
        this.enderecos.update((lista) => [
          ...lista.map((item) =>
            novo.principal ? { ...item, principal: false } : item,
          ),
          novo,
        ]);
        this.formEndereco.reset();
      },
    );
  }

  private async preencherCep(cep: string, consulta: number): Promise<void> {
    try {
      const retorno = await this.catalogo.consultarCep(cep);
      if (consulta !== this.consultaCep) return;
      if (!retorno.servicoDisponivel || !retorno.encontrado) {
        this.mensagemCep.set(
          retorno.servicoDisponivel
            ? "CEP não encontrado. Preencha o endereço manualmente."
            : "A consulta de CEP está indisponível. Preencha o endereço manualmente.",
        );
        return;
      }
      this.formEndereco.patchValue({
        logradouro: retorno.logradouro ?? "",
        bairro: retorno.bairro ?? "",
        uf: retorno.uf ?? "",
        municipioNome: retorno.municipioNome ?? "",
        codigoIbge: retorno.codigoIbge ?? "",
      });
      this.cepPreenchido = true;
      this.mensagemCep.set(
        "CEP encontrado. Confira os dados e preencha os campos restantes.",
      );
    } catch {
      if (consulta === this.consultaCep)
        this.mensagemCep.set(
          "Não foi possível consultar o CEP. Preencha o endereço manualmente.",
        );
    } finally {
      if (consulta === this.consultaCep) this.consultandoCep.set(false);
    }
  }

  private exibirPerfil(perfil: ClienteResponseDTO): void {
    this.perfil.set(perfil);
    this.formPerfil.setValue({
      nomeCompleto: perfil.nomeCompleto,
      dataNascimento: perfil.dataNascimento,
      rgNumero: perfil.rgNumero ?? "",
      rgOrgaoExpedidor: perfil.rgOrgaoExpedidor ?? "",
      rgUfSigla: perfil.rgUfSigla ?? "",
      nomeMae: perfil.nomeMae ?? "",
      ocupacaoLicita: perfil.ocupacaoLicita ?? "",
    });
  }

  private informarErro(secao: Secao, mensagem: string): void {
    this.erros.update((erros) => ({ ...erros, [secao]: mensagem }));
  }

  private async executar(
    secao: Secao,
    mensagem: string,
    operacao: () => Promise<void>,
  ): Promise<void> {
    if (this.salvando() || !this.auth.isAuthenticated()) return;
    this.salvando.set(true);
    this.sucesso.set(null);
    this.informarErro(secao, "");
    try {
      await operacao();
      this.sucesso.set({ secao, mensagem });
    } catch (erro) {
      this.informarErro(secao, extrairMensagemErro(erro));
    } finally {
      this.salvando.set(false);
    }
  }
}
