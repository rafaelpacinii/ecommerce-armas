import { ConfirmarEnderecoComponent } from '../auth/confirmar-endereco.component';
import { InputMaskDirective } from "../../shared/directives/input-mask.directive";
import { ContatosComponent } from '../../shared/contatos/contatos.component';
import { AdminPaginationComponent } from '../../shared/admin/admin-pagination.component';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Signal,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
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
  ContatosClienteDTO,
  CredencialResponseDTO,
  EnderecoResponseDTO,
  EnumItemDTO,
  EstadoResponseDTO,
  PedidoHistoricoDTO,
} from "../../models/api.models";

const SECOES = [
  { id: "pedidos", nome: "Meus pedidos" },
  { id: "perfil", nome: "Dados pessoais" },
  { id: "credenciais", nome: "Credenciais CR / Funcional" },
  { id: "enderecos", nome: "Endereços de guarda (DSA)" },
  { id: "favoritos", nome: "Favoritos" },
] as const;
type Secao = (typeof SECOES)[number]["id"];

function paginarLocalmente<T>(lista: Signal<T[]>) {
  const indice = signal(0);
  const tamanho = signal(10);
  const total = computed(() => Math.ceil(lista().length / tamanho()));
  const pagina = computed(() => Math.min(indice(), Math.max(0, total() - 1)));
  const itens = computed(() => {
    const inicio = pagina() * tamanho();
    return lista().slice(inicio, inicio + tamanho());
  });
  return {
    pagina, tamanho, total, itens,
    mudarPagina: (proxima: number) => indice.set(proxima),
    mudarTamanho(novo: number) {
      tamanho.set(novo);
      indice.set(0);
    },
  };
}

@Component({
  selector: "app-conta-do-titular",
  imports: [InputMaskDirective, ReactiveFormsModule, RouterLink, ContatosComponent, AdminPaginationComponent, ConfirmarEnderecoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container pagina">
      <h1>{{ paginaEndereco() ? (codigoEndereco() === "novo" ? "Novo endereço de guarda" : "Editar endereço de guarda") : "Minha conta" }}</h1>
      @if (auth.usuario(); as usuario) {
        <p>Olá, {{ usuario.nomeCompleto }}.</p>
        <div class="conta">
          <nav class="ed-card-stone" aria-label="Seções da conta">
            @for (item of secoes; track item.id) {
              @if (item.id === "enderecos" || paginaEndereco()) {
                <a [routerLink]="item.id === 'enderecos' ? '/minha-conta/enderecos' : '/minha-conta'"
                  [queryParams]="item.id === 'enderecos' ? {} : { secao: item.id }"
                  [attr.aria-current]="secao() === item.id ? 'true' : null">{{ item.nome }}</a>
              } @else {
                <button type="button" [attr.aria-current]="secao() === item.id ? 'true' : null"
                  (click)="abrir(item.id)">{{ item.nome }}</button>
              }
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
                <label class="ed-field">Ordenar histórico
                  <select #ordem class="ed-input" [value]="ordemPedidos()" [disabled]="carregando().has('pedidos')"
                    (change)="ordemPedidos.set(ordem.value); mudarPaginaPedidos(0)">
                    <option value="recentes">Mais recentes</option><option value="antigos">Mais antigos</option>
                  </select>
                </label>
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
                @if (!carregando().has("pedidos")) {
                  <app-admin-pagination
                    label="Páginas do histórico"
                    [opcoes]="[5, 10, 20, 50]"
                    [page]="paginaPedidos()"
                    [size]="tamanhoPedidos()"
                    [totalPages]="totalPaginasPedidos()"
                    [totalElements]="totalElementosPedidos()"
                    [disabled]="carregando().has('pedidos')"
                    (pageChange)="mudarPaginaPedidos($event)"
                    (sizeChange)="tamanhoPedidos.set($event); mudarPaginaPedidos(0)"
                  />
                }
              }
              @case ("perfil") {
                @if (!usuario.emailVerificado) {
                  <app-confirmar-endereco [endereco]="usuario.email" />
                }
                @if (perfil(); as dados) {
                  <article class="ed-card">
                    <h3>{{ dados.nomeCompleto }}</h3>
                    <p>{{ dados.email }} · {{ formatarCpf(dados.cpf) }}</p>
                    <p>Nascimento {{ dados.dataNascimento }} · {{ dados.categoriaAdquirente.label }}</p>
                    @if (dados.rgNumero) { <p>RG {{ dados.rgNumero }} {{ dados.rgOrgaoExpedidor }} {{ dados.rgUfSigla }}</p> }
                    @if (dados.nomeMae) { <p>Nome da mãe · {{ dados.nomeMae }}</p> }
                  </article>
                  <app-contatos [perfil]="dados" [ocupado]="salvando() || carregando().has('perfil')" (salvar)="salvarPerfil($event)" />
                }
              }
              @case ("credenciais") {
                <div class="acoes"><a routerLink="/minha-conta/credenciais/novo" class="ed-btn ed-btn-primary">Nova credencial</a></div>
                @for (credencial of paginasCredenciais.itens(); track credencial.id) {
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
                    @if (credencial.statusValidacao.id === 1) {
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
                    }
                  </article>
                } @empty {
                  @if (semResultado("credenciais")) {
                    <p>Nenhuma credencial cadastrada.</p>
                  }
                }
                @if (!carregando().has("credenciais")) {
                  <app-admin-pagination label="Páginas de credenciais" [page]="paginasCredenciais.pagina()"
                    [size]="paginasCredenciais.tamanho()" [totalPages]="paginasCredenciais.total()"
                    [totalElements]="credenciais().length" [disabled]="salvando()"
                    (pageChange)="paginasCredenciais.mudarPagina($event)"
                    (sizeChange)="paginasCredenciais.mudarTamanho($event)" />
                }
              }
              @case ("enderecos") {
                @if (!paginaEndereco()) {
                  <div class="acoes"><a routerLink="/minha-conta/enderecos/novo" class="ed-btn ed-btn-primary">Novo endereço</a></div>
                @for (endereco of paginasEnderecos.itens(); track endereco.id) {
                  <article class="ed-card">
                    <h3>
                      {{ endereco.apelido }} · {{ endereco.municipio.nome }} /
                      {{ endereco.municipio.uf }}
                    </h3>
                    <p>
                      {{ endereco.logradouro }}, {{ endereco.numero }} ·
                      {{ endereco.bairro }} · {{ formatarCep(endereco.cep) }}
                    </p>
                    @if (endereco.principal) { <span class="ed-badge">Principal</span> }
                    @if (endereco.possuiCofreHomologado) {
                      <span class="ed-badge ed-badge-forest"
                        >Cofre declarado</span
                      >
                    }
                    <div class="acoes">
                      <a [routerLink]="['/minha-conta/enderecos', endereco.id]"
                        class="ed-btn ed-btn-outline ed-btn-sm">Editar</a>
                      @if (!endereco.principal) {
                        <button
                          type="button"
                          class="ed-btn ed-btn-outline ed-btn-sm"
                          [disabled]="salvando()"
                          (click)="tornarEnderecoPrincipal(endereco)"
                        >
                          Tornar principal
                        </button>
                      }
                      @if (enderecos().length > 1) {
                        @if (excluirEnderecoId() === endereco.id) {
                          <button type="button" class="ed-btn ed-btn-danger ed-btn-sm" [disabled]="salvando()" (click)="excluirEndereco(endereco.id)">Confirmar remoção</button>
                          <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" [disabled]="salvando()" (click)="excluirEnderecoId.set(null)">Cancelar</button>
                        } @else {
                          <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" [disabled]="salvando()" (click)="excluirEnderecoId.set(endereco.id)">Remover endereço</button>
                        }
                      }
                    </div>
                  </article>
                } @empty {
                  @if (semResultado("enderecos")) {
                    <p>Nenhum endereço de guarda registrado.</p>
                  }
                }
                @if (!carregando().has("enderecos")) {
                  <app-admin-pagination label="Páginas de endereços" [page]="paginasEnderecos.pagina()"
                    [size]="paginasEnderecos.tamanho()" [totalPages]="paginasEnderecos.total()"
                    [totalElements]="enderecos().length" [disabled]="salvando()"
                    (pageChange)="paginasEnderecos.mudarPagina($event)"
                    (sizeChange)="paginasEnderecos.mudarTamanho($event)" />
                }
                } @else {
                  <div class="acoes"><a [routerLink]="listaEnderecos" class="ed-btn ed-btn-outline">Voltar</a></div>
                  @if (codigoEndereco() === "novo" || editandoEnderecoId()) {
                <form
                  class="ed-card-stone grade"
                  [formGroup]="formEndereco"
                  (ngSubmit)="salvarEndereco()"
                >
                  <h3 class="wide">
                    {{
                      editandoEnderecoId()
                        ? "Editar endereço de guarda"
                        : "Cadastrar endereço de guarda"
                    }}
                  </h3>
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
                      appMask="cep"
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
                      formControlName="codigoIbge" appMask="ibge"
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
                  <div class="acoes wide">
                    <button
                      type="submit"
                      class="ed-btn ed-btn-primary"
                      [disabled]="
                        salvando() ||
                        consultandoCep() ||
                        !estados().length ||
                        !tiposEndereco().length
                      "
                    >
                      {{
                        editandoEnderecoId()
                          ? "Salvar alterações"
                          : "Salvar endereço"
                      }}
                    </button>
                  </div>
                </form>
                  }
                }
              }
              @case ("favoritos") {
                <label class="ed-field">Ordenar favoritos
                  <select #ordemFav class="ed-input" [value]="ordemFavoritos()" [disabled]="carregando().has('favoritos')"
                    (change)="ordemFavoritos.set(ordemFav.value); mudarPaginaFavoritos(0)">
                    <option value="recentes">Mais recentes</option>
                    <option value="nome">Nome (A–Z)</option>
                    <option value="menor-preco">Menor preço</option>
                    <option value="maior-preco">Maior preço</option>
                  </select>
                </label>
                <ul class="favoritos">
                  @for (arma of favoritos(); track arma.id) {
                    <li>
                      <a [routerLink]="['/armas', arma.id]">{{ arma.nome }}</a>
                      · {{ arma.calibre.codigoNominal }}
                      <button class="ed-btn ed-btn-outline ed-btn-sm" type="button"
                        [disabled]="salvando() || carregando().has('favoritos')" (click)="removerFavorito(arma.id)">Remover dos favoritos</button>
                    </li>
                  } @empty {
                    @if (semResultado("favoritos")) {
                      <li>Nenhum modelo salvo.</li>
                    }
                  }
                </ul>
                @if (!carregando().has("favoritos")) {
                  <app-admin-pagination
                    label="Páginas dos favoritos"
                    [opcoes]="[6, 12, 24, 48]"
                    [page]="paginaFavoritos()"
                    [size]="tamanhoFavoritos()"
                    [totalPages]="totalPaginasFavoritos()"
                    [totalElements]="totalElementosFavoritos()"
                    [disabled]="carregando().has('favoritos')"
                    (pageChange)="mudarPaginaFavoritos($event)"
                    (sizeChange)="tamanhoFavoritos.set($event); mudarPaginaFavoritos(0)"
                  />
                }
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
export class ContaDoTitularComponent {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cliente = inject(ClienteApiService);
  private readonly catalogo = inject(CatalogoApiService);
  private readonly pedidoApi = inject(PedidoApiService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private consultaCep = 0;
  private cepPreenchido = false;

  readonly secoes = SECOES;
  readonly secao = signal<Secao>(
    this.route.snapshot.data["enderecos"] ? "enderecos"
      : SECOES.find(({ id }) => id === this.route.snapshot.queryParamMap.get("secao"))?.id ?? "pedidos",
  );
  readonly codigoEndereco = signal<string | null>(null);
  readonly paginaEndereco = () => this.codigoEndereco() !== null;
  readonly listaEnderecos = this.route.snapshot.queryParamMap.get("origem") === "checkout"
    ? "/checkout" : "/minha-conta/enderecos";
  readonly tituloSecao = () =>
    SECOES.find(({ id }) => id === this.secao())?.nome;
  readonly perfil = signal<ClienteResponseDTO | null>(null);
  readonly paginaPedidos = signal(0);
  readonly tamanhoPedidos = signal(10);
  readonly totalPaginasPedidos = signal(0);
  readonly totalElementosPedidos = signal(0);
  readonly ordemPedidos = signal("recentes");
  readonly pedidos = signal<PedidoHistoricoDTO[]>([]);
  readonly credenciais = signal<CredencialResponseDTO[]>([]);
  readonly enderecos = signal<EnderecoResponseDTO[]>([]);
  readonly paginasCredenciais = paginarLocalmente(this.credenciais);
  readonly paginasEnderecos = paginarLocalmente(this.enderecos);
  readonly paginaFavoritos = signal(0);
  readonly tamanhoFavoritos = signal(12);
  readonly totalPaginasFavoritos = signal(0);
  readonly totalElementosFavoritos = signal(0);
  readonly ordemFavoritos = signal("recentes");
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
  readonly editandoEnderecoId = signal<number | null>(null);
  readonly excluirEnderecoId = signal<number | null>(null);
  readonly remocao = signal<number | null>(null);
  readonly formatarDataBr = formatarDataBr;
  readonly formatarCpf = formatarCpf;
  readonly formatarCep = formatarCep;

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
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.codigoEndereco.set(this.route.snapshot.data["novo"] ? "novo" : params.get("id"));
      if (this.paginaEndereco() && this.enderecos().length) this.prepararEndereco();
    });
    if (this.auth.isAuthenticated()) void this.carregar(this.secao());
  }

  mudarPaginaFavoritos(page: number): void {
    if (this.carregando().has("favoritos")) return;
    this.paginaFavoritos.set(page);
    this.favoritos.set([]);
    void this.carregar("favoritos");
  }

  mudarPaginaPedidos(page: number): void {
    if (this.carregando().has("pedidos")) return;
    this.paginaPedidos.set(page);
    this.pedidos.set([]);
    void this.carregar("pedidos");
  }

  abrir(secao: Secao): void {
    if (this.secao() === secao || this.salvando()) return;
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
          const pagina = await this.pedidoApi.paginaMeusPedidos(this.paginaPedidos(), this.ordemPedidos(), this.tamanhoPedidos());
          this.pedidos.set(pagina.content);
          this.paginaPedidos.set(pagina.page ?? 0);
          this.totalPaginasPedidos.set(pagina.totalPages);
          this.totalElementosPedidos.set(pagina.totalElements ?? pagina.content.length);
          break;
        case "perfil":
          this.perfil.set(await this.cliente.obterPerfil());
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
          this.prepararEndereco();
          break;
        case "favoritos": {
          if (typeof this.cliente.paginaDesejos === "function") {
            const pg = await this.cliente.paginaDesejos(this.ordemFavoritos(), this.paginaFavoritos(), this.tamanhoFavoritos());
            this.favoritos.set(pg.content);
            this.paginaFavoritos.set(pg.page);
            this.totalPaginasFavoritos.set(pg.totalPages);
            this.totalElementosFavoritos.set(pg.totalElements ?? pg.content.length);
          } else {
            const lista = await this.cliente.listarDesejos();
            this.favoritos.set(lista);
            this.totalPaginasFavoritos.set(1);
            this.totalElementosFavoritos.set(lista.length);
          }
          break;
        }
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

  async salvarPerfil(contatos: ContatosClienteDTO): Promise<void> {
    await this.executar("perfil", "Contatos atualizados.", async () => {
      this.perfil.set(await this.cliente.atualizarContatos(contatos));
    });
  }

  async removerFavorito(id: number): Promise<void> {
    if (this.carregando().has("favoritos")) return;
    await this.executar("favoritos", "Favorito removido.", async () => {
      await this.cliente.desfavoritar(id);
      this.favoritos.update(lista => lista.filter(item => item.id !== id));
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

  private prepararEndereco(): void {
    const codigo = this.codigoEndereco();
    ++this.consultaCep;
    this.consultandoCep.set(false);
    this.cepPreenchido = false;
    this.editandoEnderecoId.set(null);
    if (codigo === null || codigo === "novo") return;
    const endereco = /^\d+$/.test(codigo) ? this.enderecos().find(({ id }) => id === Number(codigo)) : undefined;
    if (endereco) {
      this.informarErro("enderecos", "");
      this.editarEndereco(endereco);
    } else {
      this.informarErro("enderecos", "Endereço não encontrado.");
    }
  }

  editarEndereco(endereco: EnderecoResponseDTO): void {
    if (this.salvando()) return;
    this.editandoEnderecoId.set(endereco.id);
    this.excluirEnderecoId.set(null);
    this.mensagemCep.set("");
    this.formEndereco.patchValue(
      {
        apelido: endereco.apelido,
        destinatario: endereco.destinatario,
        cep: formatarCep(endereco.cep),
        logradouro: endereco.logradouro,
        numero: endereco.numero,
        complemento: endereco.complemento ?? "",
        bairro: endereco.bairro,
        uf: endereco.municipio.uf,
        municipioNome: endereco.municipio.nome,
        codigoIbge: endereco.municipio.codigoIbge ?? "",
        tipoEnderecoId: endereco.tipoEndereco.id,
        possuiCofreHomologado: endereco.possuiCofreHomologado,
        principal: endereco.principal,
      },
      { emitEvent: false },
    );
  }

  cancelarEdicaoEndereco(): void {
    this.editandoEnderecoId.set(null);
    this.mensagemCep.set("");
    this.formEndereco.reset();
  }

  async tornarEnderecoPrincipal(endereco: EnderecoResponseDTO): Promise<void> {
    if (this.salvando() || endereco.principal) return;
    await this.executar("enderecos", "Endereço principal atualizado.", async () => {
      await this.cliente.atualizarEndereco(endereco.id, {
        apelido: endereco.apelido,
        destinatario: endereco.destinatario,
        cep: endereco.cep.replace(/\D/g, ""),
        logradouro: endereco.logradouro,
        numero: endereco.numero,
        complemento: endereco.complemento ?? null,
        bairro: endereco.bairro,
        uf: endereco.municipio.uf,
        municipioNome: endereco.municipio.nome,
        codigoIbge: endereco.municipio.codigoIbge ?? null,
        tipoEnderecoId: endereco.tipoEndereco.id,
        possuiCofreHomologado: endereco.possuiCofreHomologado,
        principal: true,
      });
      this.enderecos.set(await this.cliente.listarEnderecos());
    });
  }

  async excluirEndereco(id: number): Promise<void> {
    if (this.excluirEnderecoId() !== id) return;
    await this.executar("enderecos", "Endereço removido.", async () => {
      await this.cliente.removerEndereco(id);
      if (this.editandoEnderecoId() === id) this.cancelarEdicaoEndereco();
      this.excluirEnderecoId.set(null);
      this.enderecos.update(lista => lista.filter(e => e.id !== id));
      this.enderecos.set(await this.cliente.listarEnderecos());
    });
  }


  limparIbge(): void {
    this.formEndereco.controls.codigoIbge.setValue("");
  }

  async salvarEndereco(): Promise<void> {
    if (this.salvando() || this.consultandoCep() || (this.codigoEndereco() !== "novo" && !this.editandoEnderecoId())) return;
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
    const idEdicao = this.editandoEnderecoId();
    const payload = {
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
    };
    await this.executar(
      "enderecos",
      idEdicao
        ? "Endereço de guarda atualizado."
        : "Endereço de guarda cadastrado.",
      async () => {
        const endereco = idEdicao
          ? await this.cliente.atualizarEndereco(idEdicao, payload)
          : await this.cliente.criarEndereco(payload);
        await this.router.navigate([this.listaEnderecos], {
          state: this.listaEnderecos === "/checkout" ? { novoEnderecoId: endereco.id } : undefined,
        });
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

@Component({
  selector: 'app-minha-conta-page',
  imports: [ContaDoTitularComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (usuario of auth.usuario() ? [auth.usuario()!] : []; track usuario.usuarioId) {
    <app-conta-do-titular />
  }`,
})
export class MinhaContaPageComponent {
  protected readonly auth = inject(AuthService);
}
