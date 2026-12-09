import { idDeSlugAdmin } from "../../../shared/admin/admin-list-url";
import { cnpjValido } from "../../../core/utils/field-formats";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import { extrairMensagemErro } from "../../../core/utils/formatters";
import { AdminPageHeaderComponent } from "../../../shared/admin/admin-page-header.component";
import { InputMaskDirective } from "../../../shared/directives/input-mask.directive";

@Component({
  selector: "app-admin-logistica-form-page",
  imports: [ReactiveFormsModule, RouterLink, AdminPageHeaderComponent, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Logística PCE · Cadastros"
      [title]="titulo()"
      subtitle="Mantenha os dados homologados de transportadoras PCE e unidades de retirada."
    >
      <a routerLink="/admin/logistica" queryParamsHandling="preserve" class="ed-btn ed-btn-outline ed-btn-sm">Voltar para logística</a>
    </app-admin-page-header>

    @if (carregando()) {
      <section class="ed-card"><p role="status">Carregando formulário…</p></section>
    } @else if (tipo() === 'transportadoras') {
      <form class="ed-card grade" [formGroup]="formTransp" (ngSubmit)="salvarTransportadora()">
        @if (erro()) {
          <div class="wide">
            <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
            @if (idEdicao()) {
              <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" (click)="carregar()">Recarregar dados atuais</button>
            }
          </div>
        }
        <label class="ed-field">Razão social <input class="ed-input" formControlName="razaoSocial" required /></label>
        <label class="ed-field">Nome fantasia <input class="ed-input" formControlName="nomeFantasia" required /></label>
        <label class="ed-field">CNPJ <input class="ed-input" appMask="cnpj" inputmode="numeric" maxlength="18" formControlName="cnpj" required /></label>
        <label class="ed-field">Nº CR Exército <input class="ed-input" formControlName="numeroCrExercito" required /></label>
        <label class="ed-field">Validade CR <input class="ed-input" type="date" formControlName="validadeCrExercito" required /></label>
        <label class="ed-field">Região Militar <input class="ed-input" formControlName="regiaoMilitarVinculacao" required /></label>
        <label class="ed-field">Modal
          <select class="ed-select" formControlName="modalTransporteId">
            <option [ngValue]="1">Rodoviário blindado</option>
            <option [ngValue]="2">Aéreo TECA</option>
            <option [ngValue]="3">Multimodal PCE</option>
          </select>
        </label>
        <label class="ed-field">Frete base (R$) <input class="ed-input" type="number" step="0.01" formControlName="valorBaseFrete" required /></label>
        <label class="ed-field">Seguro (%) <input class="ed-input" type="number" step="0.01" formControlName="aliquotaSeguroPercentual" required /></label>
        <label class="ed-field">Prazo médio (dias úteis) <input class="ed-input" type="number" min="1" formControlName="prazoMedioDiasUteis" required /></label>
        <label class="ed-field">Código de homologação ANAC <input class="ed-input" formControlName="codigoHomologacaoAnac" /></label>
        <label class="ed-field">URL de rastreio <input class="ed-input" type="url" formControlName="urlRastreioPadrao" /></label>
        <label class="ed-field wide">UFs atendidas (separadas por vírgula) <input class="ed-input" formControlName="ufsCsv" /></label>
        <div class="acoes wide">
          <label><input type="checkbox" formControlName="planoSegurancaAprovado" /> Plano de segurança aprovado</label>
          <label><input type="checkbox" formControlName="rastreamentoSatelitalAtivo" /> Rastreamento ativo</label>
          <label><input type="checkbox" formControlName="ativo" /> Transportadora ativa</label>
        </div>
        <div class="acoes wide">
          <button type="submit" class="ed-btn ed-btn-primary" [disabled]="salvando()">
            {{ salvando() ? "Salvando…" : idEdicao() ? "Salvar alterações" : "Cadastrar transportadora" }}
          </button>
          <a routerLink="/admin/logistica" queryParamsHandling="preserve" class="ed-btn ed-btn-outline">Cancelar</a>
        </div>
      </form>
    } @else {
      <form class="ed-card grade" [formGroup]="formUnidade" (ngSubmit)="salvarUnidade()">
        @if (erro()) {
          <div class="wide">
            <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
            @if (idEdicao()) {
              <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" (click)="carregar()">Recarregar dados atuais</button>
            }
          </div>
        }
        <label class="ed-field">Código IBGE do município <input class="ed-input" appMask="ibge" inputmode="numeric" maxlength="7" formControlName="codigoIbgeMunicipio" required /></label>
        <label class="ed-field">Código da unidade <input class="ed-input" formControlName="codigoUnidade" required /></label>
        <label class="ed-field">Nome <input class="ed-input" formControlName="nome" required /></label>
        <label class="ed-field">Tipo
          <select class="ed-select" formControlName="tipoUnidadeId">
            <option [ngValue]="1">Loja própria</option>
            <option [ngValue]="2">Clube conveniado</option>
            <option [ngValue]="3">Terminal TECA</option>
          </select>
        </label>
        <label class="ed-field">CNPJ <input class="ed-input" appMask="cnpj" inputmode="numeric" maxlength="18" formControlName="cnpj" required /></label>
        <label class="ed-field">Nº CR Exército <input class="ed-input" formControlName="numeroCrExercito" required /></label>
        <label class="ed-field">Sigla IATA (quando aplicável) <input class="ed-input" formControlName="siglaIataAeroporto" maxlength="3" /></label>
        <label class="ed-field">Telefone <input class="ed-input" appMask="telefone-completo" inputmode="tel" maxlength="15" formControlName="telefoneContato" required /></label>
        <label class="ed-field">E-mail <input class="ed-input" type="email" formControlName="emailContato" required /></label>
        <label class="ed-field">Horário <input class="ed-input" formControlName="horarioAtendimento" required /></label>
        <label class="ed-field">CEP <input class="ed-input" appMask="cep" inputmode="numeric" maxlength="9" formControlName="cep" required /></label>
        <label class="ed-field">Logradouro <input class="ed-input" formControlName="logradouro" required /></label>
        <label class="ed-field">Número <input class="ed-input" formControlName="numero" required /></label>
        <label class="ed-field">Complemento <input class="ed-input" formControlName="complemento" /></label>
        <label class="ed-field">Bairro <input class="ed-input" formControlName="bairro" required /></label>
        <label class="ed-field">Taxa operacional (R$) <input class="ed-input" type="number" step="0.01" formControlName="taxaOperacionalRetirada" required /></label>
        <label class="ed-field">Prazo disponibilização (dias) <input class="ed-input" type="number" min="1" formControlName="prazoDisponibilizacaoDias" required /></label>
        <label class="wide"><input type="checkbox" formControlName="ativo" /> Unidade ativa</label>
        <div class="acoes wide">
          <button type="submit" class="ed-btn ed-btn-primary" [disabled]="salvando()">
            {{ salvando() ? "Salvando…" : idEdicao() ? "Salvar alterações" : "Cadastrar unidade" }}
          </button>
          <a routerLink="/admin/logistica" queryParamsHandling="preserve" class="ed-btn ed-btn-outline">Cancelar</a>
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
export class AdminLogisticaFormPageComponent {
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
    numeroCrExercito: ["", Validators.required],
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
    numeroCrExercito: ["", Validators.required],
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
    if (this.formTransp.invalid) {
      this.erro.set("Revise os campos da transportadora, incluindo o CNPJ.");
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
      await this.router.navigate(["/admin/logistica"], { queryParamsHandling: "preserve" });
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível salvar a transportadora."));
    } finally {
      this.salvando.set(false);
    }
  }

  async salvarUnidade(): Promise<void> {
    if (this.salvando()) return;
    if (this.formUnidade.invalid) {
      this.erro.set("Revise os campos da unidade, incluindo CNPJ, telefone e CEP.");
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
      await this.router.navigate(["/admin/logistica"], { queryParamsHandling: "preserve" });
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, "Não foi possível salvar a unidade."));
    } finally {
      this.salvando.set(false);
    }
  }
}
