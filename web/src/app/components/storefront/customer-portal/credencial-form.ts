import { FeedbackModalService } from "../../../services/feedback-modal.service";
import { InputMaskDirective } from "../../../directives/input-mask.directive";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { idDaReferenciaRota } from '../../../utils/referencia-rota';
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { CatalogoApiService } from "../../../services/catalogo-api.service";
import { ClienteApiService } from "../../../services/cliente-api.service";
import { hojeLocal, FORMATO_CREDENCIAL } from "../../../utils/field-formats";
import { extrairMensagemErro } from "../../../utils/formatters";
import { EnumItemDTO } from "../../../models/api.model";

@Component({
  selector: "app-credencial-form",
  imports: [InputMaskDirective, ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: "./credencial-form.html",
  styleUrl: "./formulario-conta.css",
})
export class CredencialFormPageComponent {
  private readonly feedback = inject(FeedbackModalService);
  private readonly catalogo = inject(CatalogoApiService);
  private readonly cliente = inject(ClienteApiService);
  private readonly router = inject(Router);
  private readonly referencia = inject(ActivatedRoute).snapshot.paramMap.get('referencia');
  readonly id = idDaReferenciaRota(this.referencia);
  readonly tipos = signal<EnumItemDTO[]>([]);
  readonly orgaos = signal<EnumItemDTO[]>([]);
  readonly erro = signal("");
  readonly salvando = signal(false);
  readonly carregando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    tipoCredencialId: [0, Validators.min(1)],
    orgaoEmissorId: [0, Validators.min(1)],
    numeroCredencial: [
      "",
      [Validators.required, Validators.pattern(FORMATO_CREDENCIAL)],
    ],
    ufOuRegiaoMilitar: ["", Validators.required],
    dataEmissao: ["", Validators.required],
    dataValidade: "",
    possuiDeclaracaoSegurancaAcervo: false,
    principal: false,
  });

  constructor() {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.carregando.set(true);
    this.erro.set("");
    try {
      const dados = await this.catalogo.obterDominios();
      if (this.referencia) {
        const atual = (await this.cliente.listarCredenciais()).find(c => c.id === this.id);
        if (!atual) {
          this.erro.set('Credencial não encontrada.');
          return;
        }
        this.form.patchValue({
          ...atual, tipoCredencialId: atual.tipoCredencial.id, orgaoEmissorId: atual.orgaoEmissor.id,
          dataValidade: atual.dataValidade ?? '',
        });
        this.form.controls.tipoCredencialId.disable();
        this.form.controls.numeroCredencial.disable();
      }
      this.tipos.set(dados["tiposCredencial"] ?? []);
      this.orgaos.set(dados["orgaosReguladores"] ?? []);
      if (!this.tipos().length || !this.orgaos().length)
        this.erro.set("Opções de cadastro indisponíveis.");
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível carregar as opções."),
      );
    } finally {
      this.carregando.set(false);
    }
  }

  get hoje() { return hojeLocal(); }

  exigeValidade(): boolean {
    return this.form.controls.tipoCredencialId.value !== 1;
  }

  datasInvalidas(): boolean {
    const { dataEmissao, dataValidade } = this.form.controls;
    return dataEmissao.value > this.hoje ||
      (dataValidade.value ? dataValidade.value < this.hoje : this.exigeValidade());
  }

  async salvar(): Promise<void> {
    if (this.salvando() || this.carregando() || this.erro()) return;
    this.form.markAllAsTouched();
    const dados = this.form.getRawValue();
    const numero = dados.numeroCredencial.trim();
    if (
      this.form.invalid ||
      !dados.ufOuRegiaoMilitar.trim() ||
      this.datasInvalidas()
    ) {
      this.feedback.erro(
        "Confira o número, o órgão emissor e as datas da credencial.",
      );
      return;
    }
    this.salvando.set(true);
    this.erro.set("");
    try {
      const dto = {
        ...dados,
        ufOuRegiaoMilitar: dados.ufOuRegiaoMilitar.trim(),
        numeroCredencial: numero,
        dataValidade: dados.dataValidade || null,
      };
      if (this.id) await this.cliente.atualizarCredencial(this.id, dto);
      else await this.cliente.adicionarCredencial(dto);
      this.feedback.sucesso("Credencial enviada para análise.");
      await this.router.navigateByUrl("/minha-conta/credenciais");
    } catch (erro) {
      this.feedback.erro(
        extrairMensagemErro(erro, "Não foi possível cadastrar a credencial."),
      );
    } finally {
      this.salvando.set(false);
    }
  }
}
