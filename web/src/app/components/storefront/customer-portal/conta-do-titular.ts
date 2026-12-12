import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { BreadcrumbsComponent } from '../../shared/breadcrumbs/breadcrumbs';
import { idDaReferenciaRota, referenciaRota } from '../../../utils/referencia-rota';
import { rotaPagamento, urlPedidoCliente } from '../../../utils/rotas-cliente';
import { ListaPedidosComponent } from '../../pedidos/lista-pedidos';
import { ConfirmarEnderecoComponent } from '../../auth/confirmar-endereco';
import { InputMaskDirective } from "../../../directives/input-mask.directive";
import { AlterarSenhaPageComponent } from '../../auth/alterar-senha';
import { ContatosComponent } from '../../shared/contatos/contatos';
import { AdminPaginationComponent } from '../../shared/admin-pagination/admin-pagination';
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
import { CatalogoApiService } from "../../../services/catalogo-api.service";
import { ClienteApiService } from "../../../services/cliente-api.service";
import { PedidoApiService } from "../../../services/pedido-api.service";
import { AuthService } from "../../../services/auth.service";
import {
  badgeClasseStatusPedido,
  badgeClasseValidacao,
  extrairMensagemErro,
  formatarCep,
  formatarCpf,
  formatarDataBr,
} from "../../../utils/formatters";
import { ArmaResponseDTO } from '../../../models/catalogo.model';
import {
  ClienteResponseDTO,
  ContatosClienteDTO,
  CredencialResponseDTO,
  EnderecoResponseDTO,
} from '../../../models/cliente.model';
import { EnumItemDTO } from '../../../models/api.model';
import { EstadoResponseDTO } from '../../../models/localidade.model';
import { PedidoHistoricoDTO } from '../../../models/pedido.model';
import { CredencialFormPageComponent } from './credencial-form';
import { secoesDaConta, type SecaoDaConta as Secao } from '../../../resolvers/minha-conta.routes';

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
  imports: [CredencialFormPageComponent, BreadcrumbsComponent, AlterarSenhaPageComponent, ListaPedidosComponent, InputMaskDirective, ReactiveFormsModule, RouterLink, ContatosComponent, AdminPaginationComponent, ConfirmarEnderecoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './conta-do-titular.html',
  styleUrls: ['./conta-do-titular.css', './formulario-conta.css'],
})
export class ContaDoTitularComponent {
  private readonly feedback = inject(FeedbackModalService);
  protected readonly referenciaRota = referenciaRota;
  protected readonly urlPedidoCliente = urlPedidoCliente;
  protected readonly rotaPagamento = rotaPagamento;
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cliente = inject(ClienteApiService);
  private readonly catalogo = inject(CatalogoApiService);
  private readonly pedidoApi = inject(PedidoApiService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private consultaCep = 0;
  private cepPreenchido = false;

  readonly secoes = secoesDaConta;
  private readonly secaoAtual = secoesDaConta.find(({ id }) => id === this.route.snapshot.data['secao'])
    ?? secoesDaConta[0];
  readonly secao = () => this.secaoAtual.id;
  readonly codigoEndereco = signal<string | null>(null);
  readonly paginaEndereco = () => this.codigoEndereco() !== null;
  readonly listaEnderecos = this.route.snapshot.queryParamMap.get("origem") === "checkout"
    ? "/checkout" : "/minha-conta/enderecos";
  readonly novaCredencial = this.route.snapshot.data['novaCredencial'] === true;
  readonly tituloSecao = computed(() => {
    if (this.novaCredencial) return this.route.snapshot.paramMap.has('referencia') ? 'Atualizar credencial' : 'Nova credencial';
    if (!this.paginaEndereco()) return this.secaoAtual.nome;
    return this.codigoEndereco() === 'novo' ? 'Novo endereço de guarda' : 'Editar endereço de guarda';
  });
  readonly descricaoSecao = this.secaoAtual.descricao;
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
  readonly badgeClasseValidacao = badgeClasseValidacao;
  readonly formatarCep = formatarCep;
  readonly badgeClasseStatusPedido = badgeClasseStatusPedido;

  readonly formEndereco = this.fb.group({
    apelido: ["", Validators.required],
    destinatario: ["", Validators.required],
    cep: ["", [Validators.required, Validators.pattern(/^\d{5}-\d{3}$/)]],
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
      this.codigoEndereco.set(this.route.snapshot.data["novo"] ? "novo" : params.get("referencia"));
      if (this.paginaEndereco() && this.enderecos().length) this.prepararEndereco();
    });
    if (!this.novaCredencial && this.auth.isAuthenticated() && !this.auth.trocaSenhaObrigatoria()) {
      void this.carregar(this.secao());
    }
  }

  protected capa(arma: ArmaResponseDTO) {
    return arma.imagens?.find(imagem => imagem.capa && imagem.url) ?? arma.imagens?.find(imagem => imagem.url);
  }

  iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/);
    return (partes[0].charAt(0) + (partes.length > 1 ? partes[partes.length - 1].charAt(0) : '')).toLocaleUpperCase('pt-BR');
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
          if (!this.paginaEndereco()) {
            this.enderecos.set(await this.cliente.listarEnderecos());
            break;
          }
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
      this.totalElementosFavoritos.update(total => Math.max(0, total - 1));
      if (this.totalPaginasFavoritos() > 1) {
        if (!this.favoritos().length) this.paginaFavoritos.update(page => Math.max(0, page - 1));
        await this.carregar("favoritos");
      } else if (!this.favoritos().length) {
        this.totalPaginasFavoritos.set(0);
      }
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
    const idEndereco = idDaReferenciaRota(codigo);
    const endereco = this.enderecos().find(({ id }) => id === idEndereco);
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
    this.formEndereco.markAllAsTouched();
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
      this.feedback.erro("Revise o CEP, a UF, o município e os demais campos obrigatórios.");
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
    this.informarErro(secao, "");
    try {
      await operacao();
      this.feedback.sucesso(mensagem);
    } catch (erro) {
      this.feedback.erro(extrairMensagemErro(erro));
    } finally {
      this.salvando.set(false);
    }
  }
}
