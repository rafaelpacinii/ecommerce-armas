import { idDeSlugAdmin } from "../../../shared/admin/admin-list-url";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { extrairMensagemErro } from "../../../core/utils/formatters";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";

@Component({
  selector: "app-admin-cupom-form-page",
  imports: [ReactiveFormsModule, RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Comercial · Cupons Institucionais"
      [title]="idEdicao() ? 'Editar cupom' : 'Novo cupom'"
      subtitle="Configure código, tipo de desconto, valor mínimo, limite de usos e vigência."
    >
      <a routerLink="/admin/cupons" queryParamsHandling="preserve" class="ed-btn ed-btn-outline ed-btn-sm">Voltar para cupons</a>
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
        <label class="ed-field">Código <input class="ed-input" formControlName="codigo" maxlength="40" required /></label>
        <label class="ed-field">Descrição <input class="ed-input" formControlName="descricao" maxlength="200" /></label>
        <label class="ed-field">Tipo de desconto
          <select class="ed-select" formControlName="tipoDescontoId">
            <option [ngValue]="1">Percentual (%)</option>
            <option [ngValue]="2">Valor fixo (R$)</option>
          </select>
        </label>
        <label class="ed-field">Valor do desconto <input class="ed-input" type="number" step="0.01" min="0.01" formControlName="valorDesconto" required /></label>
        <label class="ed-field">Pedido mínimo (R$) <input class="ed-input" type="number" step="0.01" min="0" formControlName="valorMinimoPedido" required /></label>
        <label class="ed-field">Limite de usos (opcional) <input class="ed-input" type="number" min="1" formControlName="limiteUsos" /></label>
        <label class="ed-field">Válido de <input class="ed-input" type="datetime-local" formControlName="validoDe" required /></label>
        <label class="ed-field">Válido até <input class="ed-input" type="datetime-local" formControlName="validoAte" required /></label>
        <label class="wide"><input type="checkbox" formControlName="ativo" /> Cupom ativo</label>
        <div class="acoes wide">
          <button type="submit" class="ed-btn ed-btn-primary" [disabled]="salvando()">
            {{ salvando() ? "Salvando…" : idEdicao() ? "Salvar alterações" : "Criar cupom" }}
          </button>
          <a routerLink="/admin/cupons" queryParamsHandling="preserve" class="ed-btn ed-btn-outline">Cancelar</a>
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
export class AdminCupomFormPageComponent {
  private readonly api = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly idEdicao = signal<number | null>(null);
  private versaoEdicao: number | null = null;
  readonly carregando = signal(true);
  readonly salvando = signal(false);
  readonly erro = signal("");

  readonly form = this.fb.group({
    codigo: ["", [Validators.required, Validators.maxLength(40)]],
    descricao: ["", Validators.maxLength(200)],
    tipoDescontoId: [1, Validators.required],
    valorDesconto: [10, [Validators.required, Validators.min(0.01)]],
    valorMinimoPedido: [0, [Validators.required, Validators.min(0)]],
    limiteUsos: [null as number | null],
    validoDe: ["", Validators.required],
    validoAte: ["", Validators.required],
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
      const id = this.idEdicao();
      if (id) {
        const cupons = await this.api.listarCupons();
        const cupom = cupons.find((c) => c.id === id);
        if (!cupom) {
          this.erro.set("Cupom não encontrado.");
        } else {
          this.versaoEdicao = cupom.versao;
          this.form.patchValue({
            codigo: cupom.codigo,
            descricao: cupom.descricao ?? "",
            tipoDescontoId: cupom.tipoDesconto.id,
            valorDesconto: cupom.valorDesconto,
            valorMinimoPedido: cupom.valorMinimoPedido,
            limiteUsos: cupom.limiteUsos ?? null,
            validoDe: cupom.validoDe.slice(0, 16),
            validoAte: cupom.validoAte.slice(0, 16),
            ativo: cupom.ativo,
          });
        }
      }
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível carregar o cupom."));
    } finally {
      this.carregando.set(false);
    }
  }

  async salvar(): Promise<void> {
    if (this.salvando()) return;
    if (this.form.invalid) {
      this.erro.set("Preencha os campos obrigatórios do cupom.");
      return;
    }
    const raw = this.form.getRawValue();
    this.salvando.set(true);
    this.erro.set("");
    try {
      const toIso = (val: string) => (val.endsWith("Z") ? val : `${val}:00Z`);
      await this.api.salvarCupom(this.idEdicao(), {
        codigo: raw.codigo.trim().toUpperCase(),
        descricao: raw.descricao.trim() || null,
        tipoDescontoId: Number(raw.tipoDescontoId),
        valorDesconto: Number(raw.valorDesconto),
        valorMinimoPedido: Number(raw.valorMinimoPedido),
        limiteUsos: raw.limiteUsos ? Number(raw.limiteUsos) : null,
        validoDe: toIso(raw.validoDe),
        validoAte: toIso(raw.validoAte),
        ativo: Boolean(raw.ativo),
        versao: this.versaoEdicao,
      });
      await this.router.navigate(["/admin/cupons"], { queryParamsHandling: "preserve" });
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível salvar o cupom."));
    } finally {
      this.salvando.set(false);
    }
  }
}
