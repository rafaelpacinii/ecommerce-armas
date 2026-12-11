import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Renderer2,
  ViewEncapsulation,
  contentChild,
  inject,
  input,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-campo-senha',
  host: { class: 'ed-field' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './campo-senha.html',
  styleUrl: './campo-senha.css',
})
export class CampoSenhaComponent {
  readonly rotulo = input.required<string>();
  protected readonly campo = contentChild('senha', { read: ElementRef<HTMLInputElement> });
  protected readonly visivel = signal(false);
  private readonly renderer = inject(Renderer2);

  protected alternar(): void {
    const campo = this.campo()?.nativeElement;
    if (!campo || campo.disabled) return;
    const visivel = !this.visivel();
    this.renderer.setProperty(campo, 'type', visivel ? 'text' : 'password');
    this.visivel.set(visivel);
  }
}
