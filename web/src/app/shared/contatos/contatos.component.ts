import { ChangeDetectionStrategy, Component, OnChanges, SimpleChanges, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClienteResponseDTO, ContatosClienteDTO, TelefoneDTO } from '../../models/api.models';
import { InputMaskDirective } from '../directives/input-mask.directive';

@Component({
  selector: 'app-contatos',
  imports: [ReactiveFormsModule, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" class="ed-card" (ngSubmit)="enviar()">
      <fieldset [disabled]="ocupado()">
        <legend>Dados de contato</legend>
        <label class="ed-field">Ocupação
          <input class="ed-input" formControlName="ocupacaoLicita" maxlength="120">
        </label>
        <div formArrayName="telefones">
          @for (grupo of telefones.controls; track grupo; let i = $index) {
            <fieldset [formGroupName]="i">
              <legend>Telefone {{ i + 1 }}</legend>
              <label class="ed-field">DDD <input class="ed-input" appMask="ddd" formControlName="ddd" inputmode="numeric" maxlength="2" required></label>
              <label class="ed-field">Número <input class="ed-input" appMask="telefone" formControlName="numero" inputmode="tel" maxlength="10" required></label>
              <label class="ed-field">Tipo
                <select class="ed-input" formControlName="tipoTelefoneId">
                  <option [ngValue]="1">Celular</option><option [ngValue]="2">Residencial</option><option [ngValue]="3">Comercial</option>
                </select>
              </label>
              <label><input type="radio" name="principal" [checked]="grupo.controls.principal.value" (change)="preferir(i)"> Principal</label>
              <button type="button" class="ed-btn ed-btn-outline ed-btn-sm" (click)="remover(i)">Remover telefone</button>
            </fieldset>
          }
        </div>
        <button type="button" class="ed-btn ed-btn-outline" (click)="adicionar()">Adicionar telefone</button>
        <button type="submit" class="ed-btn ed-btn-primary">Salvar contatos</button>
      </fieldset>
      @if (erro()) { <p role="alert" class="ed-alert ed-alert-danger">{{ erro() }}</p> }
    </form>
  `,
  styles: `fieldset { border: 0; margin: 0; padding: .5rem 0; min-width: 0 } legend { font-weight: 600 }
    fieldset fieldset { display: flex; flex-wrap: wrap; gap: .75rem; align-items: end }
    .ed-field { max-width: 23rem } button { margin: .25rem }`,
})
export class ContatosComponent implements OnChanges {
  readonly perfil = input.required<ClienteResponseDTO>();
  readonly ocupado = input(false);
  readonly salvar = output<ContatosClienteDTO>();
  readonly erro = signal('');
  private readonly fb = inject(FormBuilder).nonNullable;
  readonly telefones = this.fb.array<ReturnType<typeof this.grupo>>([]);
  readonly form = this.fb.group({ ocupacaoLicita: ['', Validators.maxLength(120)], telefones: this.telefones });

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['perfil']) return;
    const perfil = this.perfil();
    this.erro.set('');
    this.form.controls.ocupacaoLicita.setValue(perfil.ocupacaoLicita ?? '');
    this.telefones.clear();
    for (const t of perfil.telefones) this.telefones.push(this.grupo({ ...t, tipoTelefoneId: t.tipoTelefone.id }));
  }

  private grupo(t: TelefoneDTO) {
    return this.fb.group({
      ddd: [t.ddd, [Validators.required, Validators.pattern(/^\d{2}$/)]],
      numero: [t.numero, [Validators.required, Validators.pattern(/^\d{4,5}-?\d{4}$/)]],
      tipoTelefoneId: [t.tipoTelefoneId], principal: [t.principal],
    });
  }

  adicionar(): void {
    this.telefones.push(this.grupo({ ddd: '', numero: '', tipoTelefoneId: 1, principal: !this.telefones.length }));
  }

  remover(i: number): void {
    this.telefones.removeAt(i);
    if (!this.telefones.getRawValue().some(t => t.principal)) this.preferir(0);
  }

  preferir(i: number): void {
    this.telefones.controls.forEach((t, index) => t.controls.principal.setValue(index === i));
  }

  enviar(): void {
    if (this.ocupado()) return;
    const { telefones, ocupacaoLicita } = this.form.getRawValue();
    const normalizados = telefones.map(t => ({
      ...t,
      ddd: t.ddd.replace(/\D/g, ''),
      numero: t.numero.replace(/\D/g, ''),
    }));
    if (this.form.invalid || new Set(normalizados.map(t => t.ddd + t.numero)).size !== normalizados.length) {
      this.erro.set('Informe DDD de dois dígitos e números de oito ou nove dígitos, sem repetir telefones.');
      return;
    }
    this.erro.set('');
    this.salvar.emit({ ocupacaoLicita: ocupacaoLicita.trim() || null, telefones: normalizados, versao: this.perfil().versao });
  }
}
