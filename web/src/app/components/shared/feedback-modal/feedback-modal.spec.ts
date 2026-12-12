import { TestBed } from '@angular/core/testing';
import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { FeedbackModalComponent } from './feedback-modal';

describe('Feedback dialog', () => {
  it('announces one message at a time and resolves only after closing', async () => {
    const fixture = TestBed.createComponent(FeedbackModalComponent);
    const service = TestBed.inject(FeedbackModalService);
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    dialog.showModal = () => dialog.open = true;
    const origin = document.body.appendChild(document.createElement('button'));
    origin.focus();
    const resolved = vi.fn();
    const first = service.erro('Falha ao salvar.').then(resolved);
    const second = service.sucesso('Registro salvo.');
    fixture.detectChanges();
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('role')).toBe('alertdialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.querySelector('#' + dialog.getAttribute('aria-describedby'))?.textContent).toBe('Falha ao salvar.');
    expect(dialog.querySelector('#' + dialog.getAttribute('aria-labelledby'))?.textContent).toBeTruthy();
    expect(document.activeElement).toBe(dialog.querySelector('button'));
    expect(resolved).not.toHaveBeenCalled();
    const close = () => {
      dialog.open = false;
      dialog.dispatchEvent(new Event('close'));
    };
    close();
    await first;
    fixture.detectChanges();
    expect(resolved).toHaveBeenCalledOnce();
    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.textContent).toContain('Registro salvo.');
    close();
    await second;
    expect(document.activeElement).toBe(origin);
    origin.remove();
  });
});
