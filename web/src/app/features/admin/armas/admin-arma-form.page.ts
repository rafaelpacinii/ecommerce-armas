import { idDeSlugAdmin } from "../../../shared/admin/admin-list-url";
import { AdminImageActionsComponent } from "../../../shared/admin/admin-image-actions.component";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { CatalogoApiService } from "../../../core/api/catalogo-api.service";
import { extrairMensagemErro } from "../../../core/utils/formatters";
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
} from "../../../models/api.models";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";

@Component({
  selector: "app-admin-arma-form-page",
  imports: [AdminImageActionsComponent, ReactiveFormsModule, RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Catálogo Bélico 3NF · Modelos"
      [title]="idEdicao() ? 'Editar modelo do acervo' : 'Novo modelo do acervo'"
      [subtitle]="idEdicao() ? 'Atualize os dados comerciais e técnicos do modelo selecionado.' : 'Cadastre um novo modelo no catálogo.'"
    >
      <a routerLink="/admin/armas" queryParamsHandling="preserve" class="ed-btn ed-btn-outline ed-btn-sm">Voltar para modelos</a>
    </app-admin-page-header>

    @if (carregando()) {
      <section class="ed-card"><p role="status">Carregando formulário…</p></section>
    } @else {
      <form class="ed-card grade" [formGroup]="form" (ngSubmit)="salvar()">
        @if (erro()) {
          <div class="wide">
            <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
            @if (idEdicao()) {
              <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" (click)="carregar()">Recarregar dados atuais</button>
            }
          </div>
        }

        <label class="ed-field">SKU <input class="ed-input" formControlName="sku" required /></label>
        <label class="ed-field">Nome <input class="ed-input" formControlName="nome" required /></label>
        <label class="ed-field">Modelo comercial <input class="ed-input" formControlName="modeloComercial" required /></label>
        <label class="ed-field">Marca
          <select class="ed-select" formControlName="marcaId" required>
            <option [ngValue]="0">Selecione</option>
            @for (m of marcas(); track m.id) { <option [ngValue]="m.id">{{ m.nome }}</option> }
          </select>
        </label>
        <label class="ed-field">Categoria
          <select class="ed-select" formControlName="categoriaId" required>
            <option [ngValue]="0">Selecione</option>
            @for (c of categorias(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
          </select>
        </label>
        <label class="ed-field">Calibre
          <select class="ed-select" formControlName="calibreId" required>
            <option [ngValue]="0">Selecione</option>
            @for (cal of calibres(); track cal.id) { <option [ngValue]="cal.id">{{ cal.codigoNominal }}</option> }
          </select>
        </label>
        <label class="ed-field">País de fabricação
          <select class="ed-select" formControlName="paisFabricacaoId" required>
            <option [ngValue]="0">Selecione</option>
            @for (p of paises(); track p.id) { <option [ngValue]="p.id">{{ p.nome }}</option> }
          </select>
        </label>
        <label class="ed-field">Material da armação
          <select class="ed-select" formControlName="materialArmacaoId" required>
            <option [ngValue]="0">Selecione</option>
            @for (m of materiais(); track m.id) { <option [ngValue]="m.id">{{ m.nome }}</option> }
          </select>
        </label>
        <label class="ed-field">Material do cano/ferrolho
          <select class="ed-select" formControlName="materialCanoFerrolhoId" required>
            <option [ngValue]="0">Selecione</option>
            @for (m of materiais(); track m.id) { <option [ngValue]="m.id">{{ m.nome }}</option> }
          </select>
        </label>
        <label class="ed-field">Acabamento
          <select class="ed-select" formControlName="acabamentoId" required>
            <option [ngValue]="0">Selecione</option>
            @for (a of acabamentos(); track a.id) { <option [ngValue]="a.id">{{ a.nome }}</option> }
          </select>
        </label>
        <label class="ed-field">Sistema de mira (opcional)
          <select class="ed-select" formControlName="sistemaMiraId">
            <option [ngValue]="null">Nenhum</option>
            @for (s of miras(); track s.id) { <option [ngValue]="s.id">{{ s.modelo }}</option> }
          </select>
        </label>

        <label class="ed-field">Espécie
          <select class="ed-select" formControlName="especieId" required>
            @for (e of dominios()?.['especies'] ?? []; track e.id) { <option [ngValue]="e.id">{{ e.label }}</option> }
          </select>
        </label>
        <label class="ed-field">Classificação legal
          <select class="ed-select" formControlName="classificacaoLegalId" required>
            @for (e of dominios()?.['classificacoesLegais'] ?? []; track e.id) { <option [ngValue]="e.id">{{ e.label }}</option> }
          </select>
        </label>
        <label class="ed-field">Regime de funcionamento
          <select class="ed-select" formControlName="regimeFuncionamentoId" required>
            @for (e of dominios()?.['regimesFuncionamento'] ?? []; track e.id) { <option [ngValue]="e.id">{{ e.label }}</option> }
          </select>
        </label>
        <label class="ed-field">Sistema de ação
          <select class="ed-select" formControlName="sistemaAcaoId" required>
            @for (e of dominios()?.['sistemasAcao'] ?? []; track e.id) { <option [ngValue]="e.id">{{ e.label }}</option> }
          </select>
        </label>
        <label class="ed-field">Alimentação
          <select class="ed-select" formControlName="tipoAlimentacaoId" required>
            @for (e of dominios()?.['tiposAlimentacao'] ?? []; track e.id) { <option [ngValue]="e.id">{{ e.label }}</option> }
          </select>
        </label>
        <label class="ed-field">Alma do cano
          <select class="ed-select" formControlName="tipoAlmaId" required>
            @for (e of dominios()?.['tiposAlma'] ?? []; track e.id) { <option [ngValue]="e.id">{{ e.label }}</option> }
          </select>
        </label>
        <label class="ed-field">Sentido das raias
          <select class="ed-select" formControlName="sentidoRaiasId" required>
            @for (e of dominios()?.['sentidosRaias'] ?? []; track e.id) { <option [ngValue]="e.id">{{ e.label }}</option> }
          </select>
        </label>
        <label class="ed-field">Destreza
          <select class="ed-select" formControlName="destrezaId" required>
            @for (e of dominios()?.['destrezas'] ?? []; track e.id) { <option [ngValue]="e.id">{{ e.label }}</option> }
          </select>
        </label>

        <label class="ed-field">Preço (R$) <input class="ed-input" type="number" step="0.01" min="0.01" formControlName="preco" required /></label>
        <label class="ed-field">Estoque <input class="ed-input" type="number" min="0" formControlName="quantidadeEstoque" required /></label>
        <label class="ed-field">Capacidade de tiros <input class="ed-input" type="number" min="1" formControlName="capacidadeTiros" required /></label>
        <label class="ed-field">Carregadores inclusos <input class="ed-input" type="number" min="0" formControlName="quantidadeCarregadoresInclusos" required /></label>
        <label class="ed-field">Cano (mm) <input class="ed-input" type="number" step="0.1" min="1" formControlName="comprimentoCanoMm" required /></label>
        <label class="ed-field">Cano (pol) <input class="ed-input" formControlName="comprimentoCanoPol" required /></label>
        <label class="ed-field">Comprimento total (mm) <input class="ed-input" type="number" step="0.1" min="1" formControlName="comprimentoTotalMm" required /></label>
        <label class="ed-field">Peso desmuniciada (g) <input class="ed-input" type="number" step="1" min="1" formControlName="pesoDesmuniciadaGramas" required /></label>
        <label class="ed-field">Código NCM <input class="ed-input" formControlName="codigoNcm" required /></label>
        <label class="ed-field">Garantia (meses) <input class="ed-input" type="number" min="1" formControlName="garantiaMeses" /></label>
        <label class="ed-field wide">Descrição <textarea class="ed-input" rows="3" formControlName="descricao" required></textarea></label>

        @if (imagensAtuais().length) {
          <div class="wide galeria-admin">
            <strong>Imagens cadastradas</strong>
            <div class="galeria-grid">
              @for (img of imagensAtuais(); track img.id) {
                <figure class="img-card">
                  <img [src]="img.url" [alt]="img.textoAlternativo || form.controls.nome.value" width="160" height="120" />
                  <figcaption>
                    @if (img.capa) { <span class="ed-badge">Capa</span> }
                    @if (idEdicao(); as prodId) {
                      <app-admin-image-actions [url]="img.url" [produto]="prodId" [imagem]="img.id" />
                    }
                  </figcaption>
                </figure>
              }
            </div>
          </div>
        }

        <label><input type="checkbox" formControlName="possuiTrilhoPicatinny" /> Possui trilho Picatinny</label>
        <label><input type="checkbox" formControlName="destaque" /> Destaque na vitrine</label>
        <label><input type="checkbox" formControlName="ativo" /> Modelo ativo</label>

        <div class="acoes wide">
          <button type="submit" class="ed-btn ed-btn-primary" [disabled]="salvando()">
            {{ salvando() ? "Salvando…" : idEdicao() ? "Salvar alterações" : "Criar modelo" }}
          </button>
          <a routerLink="/admin/armas" queryParamsHandling="preserve" class="ed-btn ed-btn-outline">Cancelar</a>
        </div>
      </form>
    }
  `,
  styles: `
    .grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.9rem; }
    .wide { grid-column: 1 / -1; }
    .acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem; }
    .galeria-admin { display: grid; gap: 0.65rem; padding: 0.85rem; background: var(--bg-stone); border-radius: 8px; }
    .galeria-grid { display: flex; flex-wrap: wrap; gap: 0.85rem; }
    .img-card { margin: 0; display: grid; gap: 0.45rem; background: var(--bg-surface); padding: 0.5rem; border-radius: 6px; border: 1px solid var(--border-subtle); }
    .img-card img { width: 160px; height: 110px; object-fit: cover; border-radius: 4px; display: block; }
    .img-card figcaption { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
  `,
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
