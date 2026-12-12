import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminApiService } from '../../../services/admin-api.service';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { AdminArmaFormPageComponent } from './arma-form';

it('keeps stock out of the model editor', async () => {
  TestBed.configureTestingModule({providers: [provideRouter([]),
    { provide: AdminApiService, useValue: { opcoesCatalogo: async () => ({}) } },
    { provide: CatalogoApiService, useValue: { obterDominios: async () => null } }] });
  const fixture = TestBed.createComponent(AdminArmaFormPageComponent);
  await fixture.whenStable();
  fixture.detectChanges();
  expect(fixture.componentInstance.form.get('quantidadeEstoque')).toBeNull();
  expect(fixture.nativeElement.querySelector('[formControlName="quantidadeEstoque"]')).toBeNull();
  expect(fixture.nativeElement.querySelector('[formControlName="sku"]')).toBeTruthy();
});
