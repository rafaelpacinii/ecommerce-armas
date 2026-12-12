import { afterRenderEffect, ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { FeedbackModalService } from '../../../services/feedback-modal.service';

@Component({
  selector: 'app-feedback-modal',
  host: { '(document:focusin)': 'lembrarFoco($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './feedback-modal.html',
  styleUrl: './feedback-modal.css',
})
export class FeedbackModalComponent {
  protected readonly feedback = inject(FeedbackModalService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private anterior?: HTMLElement;

  protected lembrarFoco(event: Event): void {
    const alvo = event.target;
    if (alvo instanceof HTMLElement && !this.dialog().nativeElement.contains(alvo)) this.anterior = alvo;
  }

  constructor() {
    afterRenderEffect(() => {
      if (!this.feedback.atual()) return;
      const dialog = this.dialog().nativeElement;
      if (dialog.open) return;
      const foco = dialog.ownerDocument.activeElement;
      if (foco instanceof HTMLElement && foco !== dialog.ownerDocument.body) this.anterior = foco;
      dialog.showModal();
      dialog.querySelector('button')?.focus();
    });
  }

  protected fechar(): void {
    if (this.anterior?.isConnected) this.anterior.focus({ preventScroll: true });
    this.feedback.confirmar();
  }
}
