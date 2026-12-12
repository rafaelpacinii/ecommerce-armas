import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AdminApiService } from '../../../services/admin-api.service';
import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { AdminCupomFormPageComponent } from './cupom-form';

it('rejects reversed validity before submitting a coupon', async () => {
  const salvarCupom = vi.fn();
  const erro = vi.fn();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: AdminApiService, useValue: { salvarCupom } },
      { provide: FeedbackModalService, useValue: { erro } },
    ],
  });
  const fixture = TestBed.createComponent(AdminCupomFormPageComponent);
  const page = fixture.componentInstance;
  page.form.patchValue({
    codigo: 'TESTE',
    validoDe: '2026-12-10T10:00',
    validoAte: '2026-12-10T09:00',
  });
  fixture.detectChanges();
  await page.salvar();
  expect(fixture.nativeElement.querySelector('[role=alert]')).toBeTruthy();
  expect(salvarCupom).not.toHaveBeenCalled();
  expect(erro).toHaveBeenCalled();
});
