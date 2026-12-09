import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { AdminApiService } from '../../core/api/admin-api.service';

@Component({
  selector: 'app-admin-image-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="ed-btn ed-btn-outline ed-btn-sm" [href]="url()" target="_blank" rel="noopener">
      Ver imagem
    </a>
    <button type="button" class="ed-btn ed-btn-outline ed-btn-sm"
      [disabled]="baixando()" (click)="baixar()">
      {{ baixando() ? 'Baixando…' : 'Baixar imagem' }}
    </button>
    @if (erro()) { <small role="alert">{{ erro() }}</small> }
  `,
  styles: `:host { display: inline-flex; align-items: center; flex-wrap: wrap; gap: .5rem; }`,
})
export class AdminImageActionsComponent {
  private readonly api = inject(AdminApiService);
  readonly url = input.required<string>();
  readonly produto = input<number>();
  readonly imagem = input<number>();
  readonly baixando = signal(false);
  readonly erro = signal('');

  async baixar(): Promise<void> {
    if (this.baixando()) return;
    this.baixando.set(true);
    this.erro.set('');
    try {
      const url = new URL(this.url(), document.baseURI);
      if (!['https:', 'http:'].includes(url.protocol)) throw new Error();
      const produto = this.produto();
      const imagem = this.imagem();
      let blob: Blob;
      if (produto !== undefined && imagem !== undefined) {
        blob = await this.api.originalImagem(produto, imagem);
      } else {
        const resposta = await fetch(url, { credentials: 'same-origin' });
        if (!resposta.ok) throw new Error();
        blob = await resposta.blob();
      }
      if (!blob.type.startsWith('image/')) throw new Error();
      const extensao = blob.type.split('/')[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg');
      const link = document.createElement('a');
      const objeto = URL.createObjectURL(blob);
      link.href = objeto;
      link.download = produto === undefined ? url.pathname.split('/').pop() || `imagem.${extensao}`
        : `imagem-${imagem}.${extensao}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(objeto), 1000);
    } catch {
      this.erro.set('Não foi possível baixar a imagem. Abra a prévia para tentar salvá-la.');
    } finally {
      this.baixando.set(false);
    }
  }
}
