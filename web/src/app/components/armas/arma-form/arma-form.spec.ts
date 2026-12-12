import { PedidoApiService } from "../../../services/pedido-api.service";
import { vi } from "vitest";
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminApiService } from '../../../services/admin-api.service';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { AdminArmaFormPageComponent } from './arma-form';

it('keeps stock out of the model editor', async () => {
  TestBed.configureTestingModule({providers: [provideRouter([]), { provide: PedidoApiService, useValue: {} },
    { provide: AdminApiService, useValue: { opcoesCatalogo: async () => ({}) } },
    { provide: CatalogoApiService, useValue: { obterDominios: async () => null } }] });
  const fixture = TestBed.createComponent(AdminArmaFormPageComponent);
  await fixture.whenStable();
  fixture.detectChanges();
  expect(fixture.componentInstance.form.get('quantidadeEstoque')).toBeNull();
  expect(fixture.nativeElement.querySelector('[formControlName="quantidadeEstoque"]')).toBeNull();
  expect(fixture.nativeElement.querySelector('[formControlName="sku"]')).toBeTruthy();
});

it('uploads only valid images and saves the visible order with one cover', async () => {
  const salvarArma = vi.fn();
  const uploadArquivo = vi.fn(async (_, file: File) => ({ url: '/arquivos/armas/' + file.name }));
  TestBed.configureTestingModule({ providers: [provideRouter([]),
    { provide: PedidoApiService, useValue: { uploadArquivo } },
    { provide: AdminApiService, useValue: { salvarArma, opcoesCatalogo: async () => ({}) } },
    { provide: CatalogoApiService, useValue: { obterDominios: async () => null } }] });
  const fixture = TestBed.createComponent(AdminArmaFormPageComponent);
  await fixture.whenStable();
  const editor = fixture.componentInstance;
  editor.form.patchValue({ sku: 'A', nome: 'Foto', descricao: 'Teste', modeloComercial: 'Teste',
    marcaId: 1, categoriaId: 1, calibreId: 1, paisFabricacaoId: 1, materialArmacaoId: 1,
    materialCanoFerrolhoId: 1, acabamentoId: 1 });
  const input = fixture.nativeElement.querySelector('input[type=file]');
  const files = ['a.png', 'b.png', 'c.png'].map(name => new File(['x'], name, { type: 'image/png' }));
  Object.defineProperty(input, 'files', { value: [new File([], 'empty.png')], configurable: true });
  await editor.adicionar(input);
  expect(uploadArquivo).not.toHaveBeenCalled();
  Object.defineProperty(input, 'files', { value: files });
  const envio = editor.adicionar(input);
  await editor.salvar();
  expect(salvarArma).not.toHaveBeenCalled();
  await envio;
  fixture.detectChanges();
  fixture.nativeElement.querySelector('[aria-label="Remover imagem 1"]').click();
  fixture.detectChanges();
  fixture.nativeElement.querySelector('[aria-label="Mover imagem 2 para antes"]').click();
  await editor.salvar();
  expect(uploadArquivo).toHaveBeenCalledWith('armas', files[0]);
  expect(salvarArma.mock.calls[0][1].imagens).toEqual([
    { url: '/arquivos/armas/c.png', textoAlternativo: 'Foto', ordem: 0, capa: true },
    { url: '/arquivos/armas/b.png', textoAlternativo: 'Foto', ordem: 1, capa: false },
  ]);
});
