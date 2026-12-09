import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CatalogoApiService } from '../../core/api/catalogo-api.service';
import { ClienteApiService } from '../../core/api/cliente-api.service';
import { FORMATO_CREDENCIAL } from '../../core/utils/field-formats';
import { extrairMensagemErro } from '../../core/utils/formatters';
import { EnumItemDTO } from '../../models/api.models';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-container pagina">
      <h1>Nova credencial</h1>
      <a routerLink="/minha-conta" [queryParams]="{ secao: 'credenciais' }">Voltar às credenciais</a>
      @if (carregando()) { <p role="status">Carregando opções…</p> }
      @if (erro()) { <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p> }
      @if (!carregando() && !tipos().length) {
        <button type="button" class="ed-btn ed-btn-outline" (click)="carregar()">Tentar novamente</button>
      }
      @if (tipos().length) {
        <form class="ed-card formulario" [formGroup]="form" (ngSubmit)="salvar()">
          <label class="ed-field">Tipo de credencial
            <select class="ed-select" formControlName="tipoCredencialId">
              <option [ngValue]="0">Selecione</option>
              @for (tipo of tipos(); track tipo.id) {
                <option [ngValue]="tipo.id">{{ tipo.label }}</option>
              }
            </select>
          </label>
          <label class="ed-field">Órgão emissor
            <select class="ed-select" formControlName="orgaoEmissorId">
              <option [ngValue]="0">Selecione</option>
              @for (orgao of orgaos(); track orgao.id) {
                <option [ngValue]="orgao.id">{{ orgao.label }}</option>
              }
            </select>
          </label>
          <label class="ed-field">Número fictício da credencial
            <input class="ed-input" formControlName="numeroCredencial" maxlength="30" required />
          </label>
          <label class="ed-field">UF ou região militar
            <input class="ed-input" formControlName="ufOuRegiaoMilitar" maxlength="20" required />
          </label>
          <label class="ed-field">Emissão
            <input class="ed-input" type="date" formControlName="dataEmissao" required />
          </label>
          <label class="ed-field">Validade
            <input class="ed-input" type="date" formControlName="dataValidade" />
          </label>
          <label><input type="checkbox" formControlName="possuiDeclaracaoSegurancaAcervo" /> Possui declaração de segurança do acervo</label>
          <label><input type="checkbox" formControlName="principal" /> Usar como principal</label>
          <div>
            <button class="ed-btn ed-btn-primary" type="submit" [disabled]="salvando()">
              {{ salvando() ? 'Salvando…' : 'Cadastrar credencial' }}
            </button>
          </div>
        </form>
      }
    </div>
  `,
  styles: `
    .pagina { padding-block: 2rem 4rem; }
    .formulario {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
      max-width: 46rem;
      gap: 1rem;
      margin-top: 1rem;
    }
    .formulario > div { grid-column: 1 / -1; }
  `,
})
export class CredencialFormPageComponent {
  private readonly catalogo = inject(CatalogoApiService);
  private readonly cliente = inject(ClienteApiService);
  private readonly router = inject(Router);
  readonly tipos = signal<EnumItemDTO[]>([]);
  readonly orgaos = signal<EnumItemDTO[]>([]);
  readonly erro = signal('');
  readonly salvando = signal(false);
  readonly carregando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    tipoCredencialId: [0, Validators.min(1)],
    orgaoEmissorId: [0, Validators.min(1)],
    numeroCredencial: ['', Validators.required],
    ufOuRegiaoMilitar: ['', Validators.required],
    dataEmissao: ['', Validators.required],
    dataValidade: '',
    possuiDeclaracaoSegurancaAcervo: false,
    principal: false,
  });

  constructor() { void this.carregar(); }

  async carregar(): Promise<void> {
    this.carregando.set(true);
    this.erro.set('');
    try {
      const dados = await this.catalogo.obterDominios();
      this.tipos.set(dados['tiposCredencial'] ?? []);
      this.orgaos.set(dados['orgaosReguladores'] ?? []);
    } catch (erro) {
      this.erro.set(extrairMensagemErro(erro, 'Não foi possível carregar as opções.'));
    } finally {
      this.carregando.set(false);
    }
  }

  async salvar(): Promise<void> {
    if (this.salvando()) return;
    const dados = this.form.getRawValue();
    const numero = dados.numeroCredencial.trim();
    if (this.form.invalid || !FORMATO_CREDENCIAL.test(numero) || !dados.ufOuRegiaoMilitar.trim()
      || (dados.dataValidade && dados.dataValidade < dados.dataEmissao)) {
      this.erro.set('Confira o número, o órgão emissor e as datas da credencial.');
      return;
    }
    this.salvando.set(true);
    this.erro.set('');
    try {
      await this.cliente.adicionarCredencial({ ...dados, numeroCredencial: numero, dataValidade: dados.dataValidade || null });
      await this.router.navigate(['/minha-conta'], { queryParams: { secao: 'credenciais' } });
    } catch (erro) {
      this.erro.set(extrairMensagemErro(erro, 'Não foi possível cadastrar a credencial.'));
    } finally {
      this.salvando.set(false);
    }
  }
}
