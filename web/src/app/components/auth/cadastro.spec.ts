import { TestBed } from "@angular/core/testing";
import { provideRouter, Router } from "@angular/router";
import { vi } from "vitest";
import { CatalogoApiService } from "../../services/catalogo-api.service";
import { AuthService } from "../../services/auth.service";
import { CadastroPageComponent } from "./cadastro";

describe("Validação do cadastro", () => {
  async function abrirCadastro() {
    const cadastrarCliente = vi.fn().mockResolvedValue({ trocaSenhaObrigatoria: false });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { cadastrarCliente } },
        {
          provide: CatalogoApiService,
          useValue: {
            obterDominios: async () => ({
              categoriasAdquirente: [{ id: 1, nome: "CIDADAO_CIVIL_SINARM", label: "Civil" }],
            }),
          },
        },
      ],
    });
    vi.spyOn(TestBed.inject(Router), "navigateByUrl").mockResolvedValue(true);
    const fixture = TestBed.createComponent(CadastroPageComponent);
    await fixture.whenStable();
    fixture.componentInstance.form.setValue({
      nomeCompleto: "Pessoa de Exemplo",
      cpf: "123.456.789-09",
      dataNascimento: "1980-09-30",
      categoriaAdquirenteId: 1,
      ocupacaoLicita: "",
      ddd: "11",
      telefone: "91234-5678",
      email: "cadastro@example.invalid",
      senha: "senha-da-fixture",
      confirmacaoSenha: "senha-da-fixture",
    });
    return { fixture, pagina: fixture.componentInstance, cadastrarCliente };
  }

  it("indica a data impossível e envia o cadastro quando ela é corrigida", async () => {
    const { fixture, pagina, cadastrarCliente } = await abrirCadastro();
    pagina.form.controls.dataNascimento.setValue("1980-09-31");

    await pagina.cadastrar();
    fixture.detectChanges();

    const formulario: HTMLElement = fixture.nativeElement;
    const data = formulario.querySelector('[formControlName="dataNascimento"]');
    expect(formulario.querySelectorAll('[aria-invalid="true"]')).toHaveLength(1);
    expect(data?.getAttribute("aria-invalid")).toBe("true");
    expect(formulario.querySelector(`#${data?.getAttribute("aria-describedby")}`)?.textContent)
      .toContain("data de nascimento válida");
    expect(cadastrarCliente).not.toHaveBeenCalled();

    pagina.form.controls.dataNascimento.setValue("1980-09-30");
    fixture.detectChanges();
    expect(data?.hasAttribute("aria-invalid")).toBe(false);
    await pagina.cadastrar();
    expect(cadastrarCliente).toHaveBeenCalledWith(expect.objectContaining({
      dataNascimento: "1980-09-30",
      ddd: "11",
      telefone: "912345678",
    }));
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith("/como-funciona");
  });

  it.each(["ddd", "telefone"] as const)("destaca apenas o campo de contato ausente (%s)", async (campo) => {
    const { fixture, pagina, cadastrarCliente } = await abrirCadastro();
    pagina.form.controls[campo].setValue("");

    await pagina.cadastrar();
    fixture.detectChanges();

    const invalidos = (fixture.nativeElement as HTMLElement).querySelectorAll('[aria-invalid="true"]');
    expect(Array.from(invalidos, (elemento) => elemento.getAttribute("formControlName"))).toEqual([campo]);
    expect(cadastrarCliente).not.toHaveBeenCalled();
  });

  it.each(["", "outra-senha-da-fixture"])("bloqueia o cadastro até que a confirmação coincida (%s)", async (confirmacao) => {
    const { fixture, pagina, cadastrarCliente } = await abrirCadastro();
    pagina.form.controls.confirmacaoSenha.setValue(confirmacao);
    await pagina.cadastrar();
    fixture.detectChanges();

    const campo = fixture.nativeElement.querySelector('#cadastro-confirmar-senha');
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(cadastrarCliente).not.toHaveBeenCalled();

    pagina.form.controls.confirmacaoSenha.setValue("senha-da-fixture");
    await pagina.cadastrar();
    expect(cadastrarCliente).toHaveBeenCalledOnce();
    expect(cadastrarCliente.mock.calls[0][0]).not.toHaveProperty("confirmacaoSenha");
  });

  it("mostra e oculta cada senha de forma independente sem enviar o cadastro", async () => {
    const { fixture, cadastrarCliente } = await abrirCadastro();
    fixture.detectChanges();
    const tela = fixture.nativeElement as HTMLElement;
    const senha = tela.querySelector<HTMLInputElement>('#cadastro-senha')!;
    const confirmacao = tela.querySelector<HTMLInputElement>('#cadastro-confirmar-senha')!;
    const mostrarSenha = tela.querySelector<HTMLButtonElement>('button[aria-controls="cadastro-senha"]')!;
    const mostrarConfirmacao = tela.querySelector<HTMLButtonElement>('button[aria-controls="cadastro-confirmar-senha"]')!;

    expect(senha.type).toBe("password");
    expect(confirmacao.type).toBe("password");
    mostrarSenha.click();
    fixture.detectChanges();
    expect(senha.type).toBe("text");
    expect(confirmacao.type).toBe("password");
    expect(mostrarSenha.getAttribute("aria-label")).toBe("Ocultar senha");

    mostrarConfirmacao.click();
    mostrarSenha.click();
    fixture.detectChanges();
    expect(senha.type).toBe("password");
    expect(confirmacao.type).toBe("text");
    expect(confirmacao.value).toBe("senha-da-fixture");
    expect(cadastrarCliente).not.toHaveBeenCalled();
  });

});
