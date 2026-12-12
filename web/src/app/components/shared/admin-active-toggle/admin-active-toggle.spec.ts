import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AdminApiService } from '../../../services/admin-api.service';
import { AdminActiveToggleComponent } from './admin-active-toggle';

describe('Administrative active switch', () => {
  it('sends the current version and leaves the recorded state visible if the request fails', async () => {
    const api = { atualizarAtivo: vi.fn().mockRejectedValue(new Error('Atualize a lista.')) };
    TestBed.configureTestingModule({ providers: [{ provide: AdminApiService, useValue: api }] });

    const fixture = TestBed.createComponent(AdminActiveToggleComponent);
    fixture.componentRef.setInput('colecao', 'cupons');
    fixture.componentRef.setInput('id', 17);
    fixture.componentRef.setInput('nome', 'Exemplo');
    fixture.componentRef.setInput('ativo', true);
    fixture.componentRef.setInput('versao', 2);
    fixture.detectChanges();

    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector('[role="switch"]');
    toggle.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(api.atualizarAtivo).toHaveBeenCalledWith('cupons', 17, false, 2);
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    expect(TestBed.inject(FeedbackModalService).atual()?.mensagem).toContain('Atualize a lista.');
  });
});
