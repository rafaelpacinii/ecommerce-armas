import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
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

  it('renderiza o shell inicial com identificacao de conformidade legal', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Arsenal Legal');
  });
});
