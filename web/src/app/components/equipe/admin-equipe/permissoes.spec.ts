import { TestBed } from '@angular/core/testing';
import { modulos } from '../../../models/auth.model';
import { PermissoesComponent } from './permissoes';

it('sincroniza o acesso total em ambas as direções e impede alterações bloqueadas', () => {
  const fixture = TestBed.createComponent(PermissoesComponent);
  fixture.componentRef.setInput(
    'disponiveis',
    modulos.map((m) => m.id),
  );
  fixture.componentRef.setInput('selecionadas', []);
  fixture.detectChanges();
  const [mestre, ...itens] = Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('[role=switch]'),
  );
  expect(itens).toHaveLength(8);
  mestre.click();
  fixture.detectChanges();
  expect(itens.every((i) => i.getAttribute('aria-checked') === 'true')).toBe(true);
  mestre.click();
  fixture.detectChanges();
  expect(itens.every((i) => i.getAttribute('aria-checked') === 'false')).toBe(true);
  itens.forEach((i) => i.click());
  fixture.detectChanges();
  expect(mestre.getAttribute('aria-checked')).toBe('true');
  itens[0].click();
  fixture.detectChanges();
  expect(mestre.getAttribute('aria-checked')).toBe('false');
  fixture.componentRef.setInput('bloqueado', true);
  fixture.detectChanges();
  expect([mestre, ...itens].every((i) => i.disabled)).toBe(true);
});
