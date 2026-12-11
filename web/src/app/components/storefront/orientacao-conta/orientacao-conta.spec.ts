import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../../services/auth.service';
import { ClienteApiService } from '../../../services/cliente-api.service';
import { OrientacaoContaComponent } from './orientacao-conta';
import { ComprasApiService } from '../../../services/compras-api.service';

describe('Orientação da conta', () => {
  it('mostra o acesso para visitantes e os próximos passos para uma conta com pendências', async () => {
    const usuario = signal<{ usuarioId: number; emailVerificado: boolean } | null>(null);
    const elegibilidade = vi.fn()
      .mockResolvedValueOnce({
        apto: false, motivo: 'Cadastro incompleto',
        pendencias: ['PERFIL', 'DATA_NASCIMENTO', 'CONFIRMACAO_CADASTRO'],
      })
      .mockResolvedValue({ apto: true, motivo: null, pendencias: [] });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { usuario, isAuthenticated: () => usuario() !== null, isAdmin: () => false } },
        { provide: ComprasApiService, useValue: { elegibilidade } },
      ],
    });
    const fixture = TestBed.createComponent(OrientacaoContaComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[href="/cadastro"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ol[aria-label="Etapas do cadastro"]').textContent)
      .toContain('Confirmação do cadastro');
    expect(fixture.nativeElement.querySelector('li[aria-current="step"]')).toBeNull();
    expect(elegibilidade).not.toHaveBeenCalled();

    usuario.set({ usuarioId: 1, emailVerificado: false });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const guia: HTMLElement = fixture.nativeElement;
    expect(Array.from(guia.querySelectorAll('li h3'), (titulo) => titulo.textContent)).toEqual([
      'Senha inicial',
      'Perfil do cadastro',
      'Data de nascimento',
      'Confirmação do cadastro',
      'Confirmação de e-mail (opcional)',
    ]);
    expect(guia.querySelector('li[aria-current="step"] h3')?.textContent).toBe('Perfil do cadastro');
    expect(guia.querySelector('li[aria-current="step"] a')).toBeNull();
    expect(guia.querySelector('a[href="/catalogo"]')?.textContent).toBe('Concluir depois');
    expect(guia.querySelector('.progresso')?.textContent).toContain('1/4');

    guia.querySelector('button')?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(guia.querySelector('li[aria-current="step"]')).toBeNull();
    expect(guia.querySelector('li a[href="/minha-conta/dados-pessoais"]')).toBeTruthy();
    expect(guia.querySelector('[role="status"]')?.textContent).toBe('Cadastro pronto para aquisição.');
    expect(guia.textContent).not.toContain('para consulta');
    expect(guia.textContent).not.toContain('de teste');
    expect(guia.querySelector('a[href="/catalogo"]')?.textContent).toBe('Explorar catálogo');
    expect(guia.querySelectorAll('li .ed-badge-forest')).toHaveLength(4);
    expect(guia.querySelector('.progresso')?.textContent).toContain('4/4');

    usuario.set({ usuarioId: 1, emailVerificado: true });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(guia.querySelector('li[aria-current="step"]')).toBeNull();
    expect(guia.querySelectorAll('li .ed-badge-forest')).toHaveLength(5);
    expect(guia.querySelector('a[href="/catalogo"]')?.textContent).toBe('Explorar catálogo');
  });

  it('inclui verificação de endereço DSA e credencial quando o perfil completo está carregado', async () => {
    const obterPerfil = vi.fn()
      .mockResolvedValueOnce({
        categoriaAdquirente: { id: 2, nome: 'CAC_ATIRADOR_NIVEL_1', label: 'CAC' },
        enderecos: [{ possuiCofreHomologado: false }],
        credenciais: [],
      })
      .mockResolvedValueOnce({
        categoriaAdquirente: { id: 2, nome: 'CAC_ATIRADOR_NIVEL_1', label: 'CAC' },
        enderecos: [{ possuiCofreHomologado: true }],
        credenciais: [{
          tipoCredencial: { id: 2, nome: 'CR_SINARM_CAC', label: 'CR' },
          dataEmissao: '2025-01-01',
          dataValidade: '2029-12-31',
          statusValidacao: { id: 3, nome: 'APROVADO', label: 'Aprovado' },
        }],
      });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { usuario: () => ({ usuarioId: 1, emailVerificado: true }), isAuthenticated: () => true, isAdmin: () => false } },
        { provide: ComprasApiService, useValue: { elegibilidade: vi.fn().mockResolvedValue({ apto: true, motivo: null, pendencias: [] }) } },
        { provide: ClienteApiService, useValue: { obterPerfil } },
      ],
    });
    const fixture = TestBed.createComponent(OrientacaoContaComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const guia: HTMLElement = fixture.nativeElement;
    expect(guia.querySelector('a[href="/minha-conta/enderecos/novo"]')).toBeTruthy();
    expect(guia.querySelector('a[href="/minha-conta/credenciais/novo"]')).toBeTruthy();
    expect(guia.querySelector('.progresso')?.textContent).toContain('4/6');

    guia.querySelector('button')?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(guia.querySelector('[role="status"]')?.textContent).toBe('Cadastro pronto para aquisição.');
    expect(guia.querySelector('.progresso')?.textContent).toContain('6/6');
  });

  it('oferece a troca de senha após uma falha recuperável de consulta', async () => {
    const elegibilidade = vi.fn()
      .mockRejectedValueOnce(new Error('Falha da consulta'))
      .mockResolvedValueOnce({ apto: false, motivo: null, pendencias: ['SENHA'] });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { usuario: () => ({ usuarioId: 1 }), isAuthenticated: () => true, isAdmin: () => false } },
        { provide: ComprasApiService, useValue: { elegibilidade } },
      ],
    });
    const fixture = TestBed.createComponent(OrientacaoContaComponent);
    fixture.detectChanges();
    const guia: HTMLElement = fixture.nativeElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(guia.querySelector('[role="alert"]')).toBeTruthy();
    });

    guia.querySelector('button')?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(guia.querySelector('[role="alert"]')).toBeNull();
    expect(guia.querySelector('li[aria-current="step"] a[href="/minha-conta/dados-pessoais?origem=cadastro"]')).toBeTruthy();
    expect(guia.querySelectorAll('li .ed-badge-forest')).toHaveLength(0);
    expect(guia.querySelectorAll('li')).toHaveLength(5);
  });
});
