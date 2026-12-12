import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { modulos, Permissao } from '../../../models/auth.model';

@Component({
  selector: 'app-permissoes',
  templateUrl: './permissoes.html',
  styleUrls: ['../../shared/admin-active-toggle/admin-active-toggle.css', './permissoes.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermissoesComponent {
  readonly modulos = modulos;
  readonly selecionadas = model.required<Permissao[]>();
  readonly disponiveis = input.required<Permissao[]>();
  readonly bloqueado = input(false);
  readonly geral = computed(() => modulos.every((m) => this.selecionadas().includes(m.id)));
  readonly podeTudo = computed(() => modulos.every((m) => this.disponiveis().includes(m.id)));

  alternar(id?: Permissao) {
    if (this.bloqueado()) return;
    if (!id) {
      if (this.podeTudo()) this.selecionadas.set(this.geral() ? [] : modulos.map((m) => m.id));
    } else if (this.disponiveis().includes(id)) {
      this.selecionadas.update((lista) =>
        lista.includes(id) ? lista.filter((p) => p !== id) : [...lista, id],
      );
    }
  }
}
