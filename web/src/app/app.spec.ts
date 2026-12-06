import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { PublicShellComponent } from './shared/layout/public-shell.component';
import { RuntimeConfigService } from './core/config/runtime-config.service';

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

  it('renderiza o shell publico editorial com faixa de conformidade legal', async () => {
    await TestBed.configureTestingModule({
      imports: [PublicShellComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    const fixture = TestBed.createComponent(PublicShellComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('SINARM/PF');
    expect(compiled.querySelector('img[alt="Arsenal Legal"]')).toBeTruthy();
  });
});
