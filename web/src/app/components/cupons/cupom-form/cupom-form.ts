import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { idDeSlugAdmin } from "../../../utils/admin-list-url";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminApiService } from "../../../services/admin-api.service";
import { extrairMensagemErro } from "../../../utils/formatters";
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";

@Component({
  selector: "app-admin-cupom-form-page",
  imports: [ReactiveFormsModule, RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cupom-form.html',
  styleUrl: './cupom-form.css',
})
export class AdminCupomFormPageComponent {
  private readonly feedback = inject(FeedbackModalService);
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
    descricao: ["", Validators.maxLength(300)],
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
      this.feedback.erro("Preencha os campos obrigatórios do cupom.");
      return;
    }
    const raw = this.form.getRawValue();
    if (raw.validoAte < raw.validoDe || !raw.codigo.trim()) {
      this.feedback.erro('Confira o código e o período de validade do cupom.');
      return;
    }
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
      this.feedback.sucesso('Registro salvo.');
      await this.router.navigate(["/admin/cupons"], { queryParamsHandling: "preserve" });
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, "Não foi possível salvar o cupom."));
    } finally {
      this.salvando.set(false);
    }
  }
}
