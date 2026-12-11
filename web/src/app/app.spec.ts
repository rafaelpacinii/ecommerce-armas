import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { PublicShellComponent } from './layouts/storefront-layout/storefront-layout';
import { RuntimeConfigService } from './config/runtime-config.service';

describe('Arsenal Legal SPA Shell', () => {
  it('usa http://localhost:8080 por padrao em desenvolvimento e permite /api na VPS', () => {
    const service = new RuntimeConfigService();
    expect(service.apiUrl()).toBe('http://localhost:8080');
    expect(service.buildApiUrl('/catalogo/armas')).toBe('http://localhost:8080/catalogo/armas');

    service.setForTesting({ apiUrl: '/api/', stripePublishableKey: 'pk_test_demo' });
    expect(service.apiUrl()).toBe('/api');
    expect(service.buildApiUrl('auth/login')).toBe('/api/auth/login');
    expect(service.stripePublishableKey()).toBe('pk_test_demo');
  });

  it('renderiza a busca e o guia no cabeçalho e mantém o aviso de conformidade no rodapé', async () => {
    await TestBed.configureTestingModule({
      imports: [PublicShellComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    const fixture = TestBed.createComponent(PublicShellComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const header = compiled.querySelector('header');
    expect(header?.querySelector('a[href="/"] img')).toBeTruthy();
    expect(header?.querySelector('form[role="search"] input[type="search"]')).toBeTruthy();
    expect(header?.querySelector('a[href="/como-funciona"]')?.textContent).toContain('Como funciona');
    expect(header?.textContent).not.toContain('Localização');
    const footer = compiled.querySelector('footer')?.textContent;
    expect(footer).toContain('SINARM/PF');
    expect(footer).not.toMatch(/acadêmic|Unitins/i);
  });
});
