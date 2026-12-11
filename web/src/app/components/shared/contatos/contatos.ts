import { ChangeDetectionStrategy, Component, OnChanges, SimpleChanges, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClienteResponseDTO, ContatosClienteDTO, TelefoneDTO } from '../../../models/cliente.model';
import { InputMaskDirective } from '../../../directives/input-mask.directive';

@Component({
  selector: 'app-contatos',
  imports: [ReactiveFormsModule, InputMaskDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contatos.html',
  styleUrl: './contatos.css',
})
export class ContatosComponent implements OnChanges {
  readonly perfil = input.required<ClienteResponseDTO>();
  readonly ocupado = input(false);
  readonly nivelTitulo = input<2 | 3>(3);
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
