import { InputMaskDirective } from '../../../directives/input-mask.directive';
import { idDeSlugAdmin } from "../../../utils/admin-list-url";
import { AdminImageActionsComponent } from "../../shared/admin-image-actions/admin-image-actions";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminApiService } from "../../../services/admin-api.service";
import { CatalogoApiService } from "../../../services/catalogo-api.service";
import { extrairMensagemErro } from "../../../utils/formatters";
import {
  AcabamentoResponseDTO,
  ArmaResponseDTO,
  CalibreResponseDTO,
  CategoriaArmaResponseDTO,
  DominiosCatalogoResponse,
  MarcaResponseDTO,
  MaterialResponseDTO,
  PaisResponseDTO,
  SistemaMiraResponseDTO,
} from '../../../models/catalogo.model';
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";

@Component({
  selector: "app-admin-arma-form-page",
  imports: [InputMaskDirective, AdminImageActionsComponent, ReactiveFormsModule, RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './arma-form.html',
  styleUrl: './arma-form.css',
})
export class AdminArmaFormPageComponent {
  private readonly api = inject(AdminApiService);
  protected readonly catalogo = inject(CatalogoApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly idEdicao = signal<number | null>(null);
  private modeloAtual: ArmaResponseDTO | null = null;
  readonly imagensAtuais = signal<ArmaResponseDTO["imagens"]>([]);
  readonly carregando = signal(true);
  readonly salvando = signal(false);
  readonly erro = signal("");

  readonly marcas = signal<MarcaResponseDTO[]>([]);
  readonly categorias = signal<CategoriaArmaResponseDTO[]>([]);
  readonly calibres = signal<CalibreResponseDTO[]>([]);
  readonly paises = signal<PaisResponseDTO[]>([]);
  readonly materiais = signal<MaterialResponseDTO[]>([]);
  readonly acabamentos = signal<AcabamentoResponseDTO[]>([]);
  readonly miras = signal<SistemaMiraResponseDTO[]>([]);
  readonly dominios = signal<DominiosCatalogoResponse | null>(null);

  readonly form = this.fb.group({
    sku: ["", Validators.required],
    nome: ["", Validators.required],
    modeloComercial: ["", Validators.required],
    descricao: ["", Validators.required],
    marcaId: [0, [Validators.required, Validators.min(1)]],
    categoriaId: [0, [Validators.required, Validators.min(1)]],
    calibreId: [0, [Validators.required, Validators.min(1)]],
    paisFabricacaoId: [0, [Validators.required, Validators.min(1)]],
    materialArmacaoId: [0, [Validators.required, Validators.min(1)]],
    materialCanoFerrolhoId: [0, [Validators.required, Validators.min(1)]],
    acabamentoId: [0, [Validators.required, Validators.min(1)]],
    sistemaMiraId: [null as number | null],
    especieId: [1, Validators.required],
    classificacaoLegalId: [1, Validators.required],
    regimeFuncionamentoId: [1, Validators.required],
    sistemaAcaoId: [1, Validators.required],
    tipoAlimentacaoId: [1, Validators.required],
    tipoAlmaId: [1, Validators.required],
    sentidoRaiasId: [1, Validators.required],
    destrezaId: [1, Validators.required],
    capacidadeTiros: [15, [Validators.required, Validators.min(1)]],
    quantidadeCarregadoresInclusos: [2, [Validators.required, Validators.min(0)]],
    comprimentoCanoMm: [102, [Validators.required, Validators.min(1)]],
    comprimentoCanoPol: ['4"', Validators.required],
    comprimentoTotalMm: [185, [Validators.required, Validators.min(1)]],
    pesoDesmuniciadaGramas: [750, [Validators.required, Validators.min(1)]],
    possuiTrilhoPicatinny: [true],
    codigoNcm: ["9302.00.00", Validators.required],
    preco: [5000, [Validators.required, Validators.min(0.01)]],
    quantidadeEstoque: [1, [Validators.required, Validators.min(0)]],
    garantiaMeses: [12 as number | null],
    destaque: [false],
    ativo: [true],
  });

  constructor() {
    const param = this.route.snapshot.paramMap.get("slug");
    if (param !== null) {
      this.idEdicao.set(idDeSlugAdmin(param) ?? -1);
    }
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando.set(true);
    this.erro.set("");
    try {
      const [marcas, categorias, calibres, paises, materiais, acabamentos, miras, dominios] =
        await Promise.all([
          this.api.listarMarcas(),
          this.api.listarCategorias(),
          this.api.listarCalibres(),
          this.api.listarPaises(),
          this.api.listarMateriais(),
          this.api.listarAcabamentos(),
          this.api.listarMiras(),
          this.catalogo.obterDominios(),
        ]);
      this.marcas.set(marcas);
      this.categorias.set(categorias);
      this.calibres.set(calibres);
      this.paises.set(paises);
      this.materiais.set(materiais);
      this.acabamentos.set(acabamentos);
      this.miras.set(miras);
      this.dominios.set(dominios);

      const id = this.idEdicao();
      if (id) {
        const arma = await this.api.buscarArma(id);
        this.modeloAtual = arma;
        this.imagensAtuais.set(arma.imagens ?? []);
        this.form.patchValue({
          sku: arma.sku,
          nome: arma.nome,
          modeloComercial: arma.modeloComercial,
          descricao: arma.descricao,
          marcaId: arma.marca.id,
          categoriaId: arma.categoria.id,
          calibreId: arma.calibre.id,
          paisFabricacaoId: arma.paisFabricacao.id,
          materialArmacaoId: arma.materialArmacao.id,
          materialCanoFerrolhoId: arma.materialCanoFerrolho.id,
          acabamentoId: arma.acabamento.id,
          sistemaMiraId: arma.sistemaMira?.id ?? null,
          especieId: arma.especie.id,
          classificacaoLegalId: arma.classificacaoLegal.id,
          regimeFuncionamentoId: arma.regimeFuncionamento.id,
          sistemaAcaoId: arma.sistemaAcao.id,
          tipoAlimentacaoId: arma.tipoAlimentacao.id,
          tipoAlmaId: arma.tipoAlma.id,
          sentidoRaiasId: arma.sentidoRaias.id,
          destrezaId: arma.destreza.id,
          capacidadeTiros: arma.capacidadeTiros,
          quantidadeCarregadoresInclusos: arma.quantidadeCarregadoresInclusos,
          comprimentoCanoMm: arma.comprimentoCanoMm,
          comprimentoCanoPol: arma.comprimentoCanoPol,
          comprimentoTotalMm: arma.comprimentoTotalMm,
          pesoDesmuniciadaGramas: arma.pesoDesmuniciadaGramas,
          possuiTrilhoPicatinny: arma.possuiTrilhoPicatinny,
          codigoNcm: arma.codigoNcm,
          preco: arma.preco,
          quantidadeEstoque: arma.quantidadeEstoque,
          garantiaMeses: arma.garantiaMeses,
          destaque: arma.destaque,
          ativo: arma.ativo,
        });
      }
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível carregar os dados do modelo."));
    } finally {
      this.carregando.set(false);
    }
  }

  async salvar(): Promise<void> {
    if (this.salvando()) return;
    if (this.form.invalid) {
      this.erro.set("Preencha todos os campos obrigatórios do modelo.");
      return;
    }
    const raw = this.form.getRawValue();
    this.salvando.set(true);
    this.erro.set("");
    try {
      await this.api.salvarArma(this.idEdicao(), {
        marcaId: Number(raw.marcaId),
        categoriaId: Number(raw.categoriaId),
        calibreId: Number(raw.calibreId),
        paisFabricacaoId: Number(raw.paisFabricacaoId),
        materialArmacaoId: Number(raw.materialArmacaoId),
        materialCanoFerrolhoId: Number(raw.materialCanoFerrolhoId),
        acabamentoId: Number(raw.acabamentoId),
        sistemaMiraId: raw.sistemaMiraId ? Number(raw.sistemaMiraId) : null,
        sku: raw.sku.trim(),
        nome: raw.nome.trim(),
        modeloComercial: raw.modeloComercial.trim(),
        descricao: raw.descricao.trim(),
        especieId: Number(raw.especieId),
        classificacaoLegalId: Number(raw.classificacaoLegalId),
        regimeFuncionamentoId: Number(raw.regimeFuncionamentoId),
        sistemaAcaoId: Number(raw.sistemaAcaoId),
        tipoAlimentacaoId: Number(raw.tipoAlimentacaoId),
        tipoAlmaId: Number(raw.tipoAlmaId),
        quantidadeRaias: this.modeloAtual?.quantidadeRaias ?? 6,
        sentidoRaiasId: Number(raw.sentidoRaiasId),
        capacidadeTiros: Number(raw.capacidadeTiros),
        quantidadeCarregadoresInclusos: Number(raw.quantidadeCarregadoresInclusos),
        comprimentoCanoMm: Number(raw.comprimentoCanoMm),
        comprimentoCanoPol: raw.comprimentoCanoPol.trim(),
        comprimentoTotalMm: Number(raw.comprimentoTotalMm),
        alturaMm: this.modeloAtual?.alturaMm ?? null,
        larguraMm: this.modeloAtual?.larguraMm ?? null,
        pesoDesmuniciadaGramas: Number(raw.pesoDesmuniciadaGramas),
        pesoGatilhoGf: this.modeloAtual?.pesoGatilhoGf ?? null,
        possuiTrilhoPicatinny: Boolean(raw.possuiTrilhoPicatinny),
        destrezaId: Number(raw.destrezaId),
        codigoProdutoPce: this.modeloAtual?.codigoProdutoPce ?? null,
        codigoNcm: raw.codigoNcm.trim(),
        preco: Number(raw.preco),
        quantidadeEstoque: Number(raw.quantidadeEstoque),
        garantiaMeses: raw.garantiaMeses ? Number(raw.garantiaMeses) : null,
        destaque: Boolean(raw.destaque),
        ordemDestaque: this.modeloAtual?.ordemDestaque ?? null,
        ativo: Boolean(raw.ativo),
        mecanismosSegurancaIds: this.modeloAtual?.mecanismosSeguranca.map((m) => m.id) ?? [],
        imagens:
          this.modeloAtual?.imagens.map((img) => ({
            url: img.url,
            textoAlternativo: img.textoAlternativo,
            ordem: img.ordem,
            capa: img.capa,
          })) ?? [],
        versao: this.modeloAtual?.versao ?? null,
      });
      await this.router.navigate(["/admin/armas"], { queryParamsHandling: "preserve" });
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível salvar o modelo."));
    } finally {
      this.salvando.set(false);
    }
  }
}
