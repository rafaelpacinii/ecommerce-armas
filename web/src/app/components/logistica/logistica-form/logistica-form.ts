import { FORMATO_CREDENCIAL } from '../../../utils/field-formats';
import { hojeLocal } from '../../../utils/field-formats';
import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { idDeSlugAdmin } from "../../../utils/admin-list-url";
import { cnpjValido } from "../../../utils/field-formats";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminApiService } from "../../../services/admin-api.service";
import { extrairMensagemErro } from "../../../utils/formatters";
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";
import { InputMaskDirective } from "../../../directives/input-mask.directive";

@Component({
  selector: "app-admin-logistica-form-page",
  imports: [ReactiveFormsModule, RouterLink, AdminPageHeaderComponent, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './logistica-form.html',
  styleUrl: './logistica-form.css',
})
export class AdminLogisticaFormPageComponent {
  get hoje() { return hojeLocal(); }
  private readonly feedback = inject(FeedbackModalService);
  private readonly api = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly tipo = signal<"transportadoras" | "unidades">("transportadoras");
  readonly idEdicao = signal<number | null>(null);
  private versaoEdicao: number | null = null;
  readonly carregando = signal(true);
  readonly salvando = signal(false);
  readonly erro = signal("");

  readonly formTransp = this.fb.group({
    razaoSocial: ["", Validators.required],
    nomeFantasia: ["", Validators.required],
    cnpj: ["", [Validators.required, (controle) => cnpjValido(controle.value) ? null : { cnpj: true }]],
    numeroCrExercito: ["", [Validators.required, Validators.pattern(FORMATO_CREDENCIAL)]],
    validadeCrExercito: ["", Validators.required],
    regiaoMilitarVinculacao: ["", Validators.required],
    modalTransporteId: [1, Validators.required],
    valorBaseFrete: [150, Validators.required],
    aliquotaSeguroPercentual: [1.5, Validators.required],
    prazoMedioDiasUteis: [7, [Validators.required, Validators.min(1)]],
    ufsCsv: [""],
    codigoHomologacaoAnac: "",
    urlRastreioPadrao: "",
    planoSegurancaAprovado: false,
    rastreamentoSatelitalAtivo: false,
    ativo: [true],
  });

  readonly formUnidade = this.fb.group({
    codigoIbgeMunicipio: ["", [Validators.required, Validators.pattern(/^[0-9]{7}$/)]],
    codigoUnidade: ["", Validators.required],
    nome: ["", Validators.required],
    tipoUnidadeId: [1, Validators.required],
    cnpj: ["", [Validators.required, (controle) => cnpjValido(controle.value) ? null : { cnpj: true }]],
    numeroCrExercito: ["", [Validators.required, Validators.pattern(FORMATO_CREDENCIAL)]],
    telefoneContato: ["", [Validators.required, Validators.pattern(/^(?:\d{10,11}|\(\d{2}\) \d{4,5}-\d{4})$/)]],
    emailContato: ["", [Validators.required, Validators.email]],
    horarioAtendimento: ["Seg-Sex 09h-18h", Validators.required],
    cep: ["", [Validators.required, Validators.pattern(/^\d{5}-?\d{3}$/)]],
    logradouro: ["", Validators.required],
    numero: ["", Validators.required],
    bairro: ["", Validators.required],
    siglaIataAeroporto: ["", Validators.pattern(/^[A-Za-z]{3}$/)],
    complemento: "",
    taxaOperacionalRetirada: [0, Validators.required],
    prazoDisponibilizacaoDias: [2, [Validators.required, Validators.min(1)]],
    ativo: [true],
  });

  constructor() {
    const tipoParam = this.route.snapshot.data["tipo"];
    if (tipoParam === "unidades") this.tipo.set("unidades");
    const param = this.route.snapshot.paramMap.get("slug");
    if (param !== null) {
      this.idEdicao.set(idDeSlugAdmin(param) ?? -1);
    }
    void this.carregar();
  }

  titulo(): string {
    if (this.tipo() === "transportadoras") {
      return this.idEdicao() ? "Editar transportadora PCE" : "Nova transportadora PCE";
    }
    return this.idEdicao() ? "Editar unidade de retirada" : "Nova unidade de retirada";
  }

  async carregar(): Promise<void> {
    this.carregando.set(true);
    this.erro.set("");
    try {
      const id = this.idEdicao();
      if (id && this.tipo() === "transportadoras") {
        const t = (await this.api.listarTransportadoras()).find((item) => item.id === id);
        if (!t) this.erro.set("Transportadora não encontrada.");
        else {
          this.versaoEdicao = t.versao;
          this.formTransp.patchValue({
            razaoSocial: t.razaoSocial, nomeFantasia: t.nomeFantasia, cnpj: t.cnpj,
            numeroCrExercito: t.numeroCrExercito, validadeCrExercito: t.validadeCrExercito,
            regiaoMilitarVinculacao: t.regiaoMilitarVinculacao, modalTransporteId: t.modalTransporte.id,
            valorBaseFrete: t.valorBaseFrete, aliquotaSeguroPercentual: t.aliquotaSeguroPercentual,
            prazoMedioDiasUteis: t.prazoMedioDiasUteis, ufsCsv: t.ufsAtendidas.join(","), ativo: t.ativo,
            codigoHomologacaoAnac: t.codigoHomologacaoAnac ?? "", urlRastreioPadrao: t.urlRastreioPadrao ?? "",
            planoSegurancaAprovado: t.planoSegurancaAprovado, rastreamentoSatelitalAtivo: t.rastreamentoSatelitalAtivo,
          });
        }
      } else if (id && this.tipo() === "unidades") {
        const u = (await this.api.listarUnidades()).find((item) => item.id === id);
        if (!u) this.erro.set("Unidade não encontrada.");
        else {
          this.versaoEdicao = u.versao;
          this.formUnidade.patchValue({
            codigoIbgeMunicipio: u.municipio.codigoIbge ?? "", codigoUnidade: u.codigoUnidade,
            nome: u.nome, tipoUnidadeId: u.tipoUnidade.id, cnpj: u.cnpj, numeroCrExercito: u.numeroCrExercito,
            telefoneContato: u.telefoneContato, emailContato: u.emailContato, horarioAtendimento: u.horarioAtendimento,
            cep: u.cep, logradouro: u.logradouro, numero: u.numero, bairro: u.bairro,
            siglaIataAeroporto: u.siglaIataAeroporto ?? "", complemento: u.complemento ?? "",
            taxaOperacionalRetirada: u.taxaOperacionalRetirada, prazoDisponibilizacaoDias: u.prazoDisponibilizacaoDias,
            ativo: u.ativo,
          });
        }
      }
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível carregar o registro."));
    } finally {
      this.carregando.set(false);
    }
  }

  async salvarTransportadora(): Promise<void> {
    if (this.salvando()) return;
    if (this.formTransp.controls.validadeCrExercito.value < this.hoje) {
      this.feedback.erro('Informe uma validade vigente para o CR.');
      return;
    }
    if (this.formTransp.invalid) {
      this.feedback.erro("Revise os campos da transportadora, incluindo o CNPJ.");
      return;
    }
    const raw = this.formTransp.getRawValue();
    this.salvando.set(true);
    this.erro.set("");
    try {
      await this.api.salvarTransportadora(this.idEdicao(), {
        razaoSocial: raw.razaoSocial.trim(), nomeFantasia: raw.nomeFantasia.trim(), cnpj: raw.cnpj.replace(/\D/g, ""),
        numeroCrExercito: raw.numeroCrExercito.trim(), validadeCrExercito: raw.validadeCrExercito,
        regiaoMilitarVinculacao: raw.regiaoMilitarVinculacao.trim(), modalTransporteId: Number(raw.modalTransporteId),
        codigoHomologacaoAnac: raw.codigoHomologacaoAnac.trim() || null,
        planoSegurancaAprovado: raw.planoSegurancaAprovado,
        rastreamentoSatelitalAtivo: raw.rastreamentoSatelitalAtivo,
        urlRastreioPadrao: raw.urlRastreioPadrao.trim() || null, valorBaseFrete: Number(raw.valorBaseFrete),
        aliquotaSeguroPercentual: Number(raw.aliquotaSeguroPercentual),
        prazoMedioDiasUteis: Number(raw.prazoMedioDiasUteis),
        ufsAtendidas: raw.ufsCsv.split(",").map((u) => u.trim().toUpperCase()).filter(Boolean),
        ativo: Boolean(raw.ativo), versao: this.versaoEdicao,
      });
      this.feedback.sucesso('Registro salvo.');
      await this.router.navigate(["/admin/logistica"], { queryParamsHandling: "preserve" });
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, "Não foi possível salvar a transportadora."));
    } finally {
      this.salvando.set(false);
    }
  }

  async salvarUnidade(): Promise<void> {
    if (this.salvando()) return;
    if (this.formUnidade.invalid) {
      this.feedback.erro("Revise os campos da unidade, incluindo CNPJ, telefone e CEP.");
      return;
    }
    const raw = this.formUnidade.getRawValue();
    this.salvando.set(true);
    this.erro.set("");
    try {
      await this.api.salvarUnidade(this.idEdicao(), {
        ...raw,
        cnpj: raw.cnpj.replace(/\D/g, ""),
        cep: raw.cep.replace(/\D/g, ""),
        telefoneContato: raw.telefoneContato.replace(/\D/g, ""),
        codigoIbgeMunicipio: raw.codigoIbgeMunicipio.replace(/\D/g, ""),
        tipoUnidadeId: Number(raw.tipoUnidadeId),
        taxaOperacionalRetirada: Number(raw.taxaOperacionalRetirada),
        prazoDisponibilizacaoDias: Number(raw.prazoDisponibilizacaoDias),
        siglaIataAeroporto: raw.siglaIataAeroporto.trim().toUpperCase() || null,
        complemento: raw.complemento.trim() || null, versao: this.versaoEdicao,
      });
      this.feedback.sucesso('Registro salvo.');
      await this.router.navigate(["/admin/logistica"], { queryParamsHandling: "preserve" });
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, "Não foi possível salvar a unidade."));
    } finally {
      this.salvando.set(false);
    }
  }
}
