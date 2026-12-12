import { idDeSlugAdmin } from "../../../utils/admin-list-url";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminApiService } from "../../../services/admin-api.service";
import { extrairMensagemErro } from "../../../utils/formatters";
import { ArmaResponseDTO } from '../../../models/catalogo.model';
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";

@Component({
  selector: "app-admin-exemplar-form-page",
  imports: [ReactiveFormsModule, RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './exemplar-form.html',
  styleUrl: './exemplar-form.css',
})
export class AdminExemplarFormPageComponent {
  private readonly api = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly idEdicao = signal<number | null>(null);
  private versaoEdicao: number | null = null;
  readonly armas = signal<Pick<ArmaResponseDTO, 'id' | 'nome' | 'sku'>[]>([]);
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
        this.api.opcoesEstoque(),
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
