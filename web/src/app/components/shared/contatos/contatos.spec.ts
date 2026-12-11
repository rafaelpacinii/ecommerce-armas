import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ContatosComponent } from './contatos';

describe('Contact editor', () => {
  it('keeps identity out of the payload and uses the displayed version', () => {
    const fixture = TestBed.createComponent(ContatosComponent);
    fixture.componentRef.setInput('perfil', {
      versao: 5, email: 'pessoa@example.invalid', cpf: '00000000000', ocupacaoLicita: 'Estudante',
      telefones: [{ ddd: '63', numero: '999999999', tipoTelefone: {id: 1}, principal: true }],
    });
    fixture.detectChanges();
    const heading = fixture.nativeElement.querySelector('h3');
    expect(heading.textContent).toBe('Dados de contato');
    expect(fixture.nativeElement.querySelector('form').getAttribute('aria-labelledby')).toBe(heading.id);
    const form = fixture.componentInstance;
    const submit = vi.fn();
    form.salvar.subscribe(submit);
    form.adicionar();
    form.telefones.at(1).patchValue({ddd: '63', numero: '999999999'});
    form.enviar();
    expect(submit).not.toHaveBeenCalled();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('repetir');
    form.telefones.at(1).patchValue({numero: '88888888'});
    form.preferir(1);
    form.remover(0);
    form.enviar();
    expect(submit).toHaveBeenCalledWith({
      versao: 5, ocupacaoLicita: 'Estudante',
      telefones: [{ddd: '63', numero: '88888888', tipoTelefoneId: 1, principal: true}],
    });
    fixture.componentRef.setInput('ocupado', true);
    fixture.detectChanges();
    form.enviar();
    expect(submit).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('nivelTitulo', 2);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h2')?.id).toBe(heading.id);
  });
});
