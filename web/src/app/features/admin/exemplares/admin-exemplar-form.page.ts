import { idDeSlugAdmin } from "../../../shared/admin/admin-list-url";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { extrairMensagemErro } from "../../../core/utils/formatters";
import { ArmaResponseDTO } from "../../../models/api.models";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";

@Component({
  selector: "app-admin-exemplar-form-page",
  imports: [ReactiveFormsModule, RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Catálogo Bélico 3NF · Cofre"
      [title]="idEdicao() ? 'Editar exemplar' : 'Novo exemplar fictício'"
      subtitle="Registre ou atualize o número de série, lote, localização e situação do exemplar."
    >
      <a routerLink="/admin/exemplares" queryParamsHandling="preserve" class="ed-btn ed-btn-outline ed-btn-sm">Voltar para o cofre</a>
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
        <label class="ed-field">
          Modelo
          <select class="ed-select" formControlName="armaId" required>
            <option [ngValue]="0">Selecione</option>
            @for (arma of armas(); track arma.id) {
              <option [ngValue]="arma.id">{{ arma.nome }} · {{ arma.sku }}</option>
            }
          </select>
        </label>
        <label class="ed-field">Número de série <input class="ed-input" formControlName="numeroSerie" maxlength="60" required /></label>
        <label class="ed-field">Rastreio SINAR (opcional) <input class="ed-input" formControlName="codigoRastreioSinar" maxlength="60" /></label>
        <label class="ed-field">Lote de fabricação <input class="ed-input" formControlName="loteFabricacao" maxlength="50" required /></label>
        <label class="ed-field">Ano de fabricação <input class="ed-input" type="number" min="1900" max="2100" formControlName="anoFabricacao" required /></label>
        <label class="ed-field">Localização no cofre <input class="ed-input" formControlName="localizacaoCofreLoja" maxlength="60" /></label>
        <label class="ed-field">Data de entrada <input class="ed-input" type="date" formControlName="dataEntradaEstoque" required /></label>
        <label class="ed-field">
          Status do exemplar
          <select class="ed-select" formControlName="statusExemplarId">
            <option [ngValue]="1">Disponível</option>
            <option [ngValue]="2">Reservado</option>
            <option [ngValue]="3">Faturado</option>
            <option [ngValue]="4">Entregue</option>
            <option [ngValue]="5">Bloqueado</option>
          </select>
        </label>
        <div class="acoes wide">
          <button type="submit" class="ed-btn ed-btn-primary" [disabled]="salvando()">
            {{ salvando() ? "Salvando…" : idEdicao() ? "Salvar alterações" : "Registrar exemplar" }}
          </button>
          <a routerLink="/admin/exemplares" queryParamsHandling="preserve" class="ed-btn ed-btn-outline">Cancelar</a>
        </div>
      </form>
    }
  `,
  styles: `
    .grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.9rem; }
    .wide { grid-column: 1 / -1; }
    .acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem; }
  `,
})
export class AdminExemplarFormPageComponent {
  private readonly api = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly idEdicao = signal<number | null>(null);
  private versaoEdicao: number | null = null;
  readonly armas = signal<ArmaResponseDTO[]>([]);
  readonly carregando = signal(true);
  readonly salvando = signal(false);
  readonly erro = signal("");

  readonly form = this.fb.group({
    armaId: [0, [Validators.required, Validators.min(1)]],
    numeroSerie: ["", [Validators.required, Validators.maxLength(60)]],
    codigoRastreioSinar: ["", Validators.maxLength(60)],
    loteFabricacao: ["", [Validators.required, Validators.maxLength(50)]],
    anoFabricacao: [2026, [Validators.required, Validators.min(1900)]],
    localizacaoCofreLoja: ["", Validators.maxLength(60)],
    dataEntradaEstoque: [new Date().toISOString().slice(0, 10), Validators.required],
    statusExemplarId: [1, Validators.required],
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
      const [armas, exemplares] = await Promise.all([
        this.api.listarArmas(),
        this.idEdicao() ? this.api.listarExemplares() : Promise.resolve([]),
      ]);
      this.armas.set(armas);
      const id = this.idEdicao();
      if (id) {
        const encontrado = exemplares.find((e) => e.id === id);
        if (!encontrado) {
          this.erro.set("Exemplar não encontrado.");
        } else {
          this.versaoEdicao = encontrado.versao;
          this.form.patchValue({
            armaId: encontrado.armaId,
            numeroSerie: encontrado.numeroSerie,
            codigoRastreioSinar: encontrado.codigoRastreioSinar ?? "",
            loteFabricacao: encontrado.loteFabricacao,
            anoFabricacao: encontrado.anoFabricacao,
            localizacaoCofreLoja: encontrado.localizacaoCofreLoja ?? "",
            dataEntradaEstoque: encontrado.dataEntradaEstoque,
            statusExemplarId: encontrado.statusExemplar.id,
          });
        }
      }
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível carregar o exemplar."));
    } finally {
      this.carregando.set(false);
    }
  }

  async salvar(): Promise<void> {
    if (this.salvando()) return;
    if (this.form.invalid) {
      this.erro.set("Preencha os campos obrigatórios do exemplar.");
      return;
    }
    const raw = this.form.getRawValue();
    this.salvando.set(true);
    this.erro.set("");
    try {
      await this.api.salvarExemplar(this.idEdicao(), {
        armaId: Number(raw.armaId),
        numeroSerie: raw.numeroSerie.trim(),
        codigoRastreioSinar: raw.codigoRastreioSinar.trim() || null,
        loteFabricacao: raw.loteFabricacao.trim(),
        anoFabricacao: Number(raw.anoFabricacao),
        notaFiscalEntrada: null,
        localizacaoCofreLoja: raw.localizacaoCofreLoja.trim() || null,
        statusExemplarId: Number(raw.statusExemplarId),
        dataEntradaEstoque: raw.dataEntradaEstoque,
        versao: this.versaoEdicao,
      });
      await this.router.navigate(["/admin/exemplares"], { queryParamsHandling: "preserve" });
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível salvar o exemplar."));
    } finally {
      this.salvando.set(false);
    }
  }
}
