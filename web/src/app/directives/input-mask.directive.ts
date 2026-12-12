import { Directive, ElementRef, forwardRef, HostListener, inject, input } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";

export type TipoMascara =
  | "cpf"
  | "cnpj"
  | "cep"
  | "ddd"
  | "telefone"
  | "telefone-completo"
  | "ibge"
  | "nfe"
  | "cfop"
  | "digitos" | "iso" | "iata" | "ufs" | "ncm" | "nota" | "serie"
  | "guia" | "autorizacao" | "craf" | "credencial" | "livre"
  | "convite";

export function aplicarMascara(tipo: TipoMascara, valor: string): string {
  const digitos = valor.replace(/\D/g, "");
  switch (tipo) {
    case "livre": return valor;
    case "digitos": return digitos;
    case "nota": return digitos.slice(0, 9);
    case "serie": return digitos.slice(0, 3);
    case "iso":
    case "iata":
      return valor.toUpperCase().replace(/[^A-Z]/g, "").slice(0, tipo === "iso" ? 2 : 3);
    case "ufs":
      return valor.toUpperCase().replace(/[^A-Z]/g, "").match(/.{1,2}/g)?.join(", ") ?? "";
    case "ncm":
      return [digitos.slice(0, 4), digitos.slice(4, 6), digitos.slice(6, 8)].filter(Boolean).join(".");
    case "credencial":
      return valor.toUpperCase().replace(/[^A-Z0-9-]/g, "");
    case "craf":
    case "guia":
    case "autorizacao": {
      const texto = valor.toUpperCase().replace(/[^A-Z0-9]/g, "");
      const letras = texto.match(/^[A-Z]*/)?.[0] ?? "";
      if (tipo === "craf") return [letras.slice(0, 4), digitos.slice(0, 14)].filter(Boolean).join("-");
      const prefixo = tipo === "guia"
        ? [letras.slice(0, 2), letras.slice(2, 5)] : [letras.slice(0, 6)];
      return [...prefixo, digitos.slice(0, 4), digitos.slice(4, 14)].filter(Boolean).join("-");
    }
    case "cpf": {
      const d = digitos.slice(0, 11);
      if (d.length <= 3) return d;
      if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
      if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
      return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
    }
    case "cnpj": {
      const d = digitos.slice(0, 14);
      if (d.length <= 2) return d;
      if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
      if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
      if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
      return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
    }
    case "cep": {
      const d = digitos.slice(0, 8);
      return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
    }
    case "ddd":
      return digitos.slice(0, 2);
    case "telefone": {
      const d = digitos.slice(0, 9);
      if (d.length <= 4) return d;
      if (d.length <= 8) return `${d.slice(0, 4)}-${d.slice(4)}`;
      return `${d.slice(0, 5)}-${d.slice(5)}`;
    }
    case "telefone-completo": {
      const d = digitos.slice(0, 11);
      if (d.length === 0) return "";
      if (d.length <= 2) return `(${d}`;
      if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    }
    case "ibge":
      return digitos.slice(0, 7);
    case "nfe":
      return digitos.slice(0, 44);
    case "cfop":
      return digitos.slice(0, 4);
    case "convite":
      return digitos.slice(0, 6);
  }
}

@Directive({
  selector: "input[appMask]",
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputMaskDirective),
    multi: true,
  }],
})
export class InputMaskDirective implements ControlValueAccessor {
  readonly appMask = input.required<TipoMascara>();
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private alterar: (valor: string) => void = () => {};
  private tocar: () => void = () => {};

  writeValue(valor: string | null): void {
    this.el.nativeElement.value = aplicarMascara(this.appMask(), valor ?? "");
  }

  registerOnChange(alterar: (valor: string) => void): void {
    this.alterar = alterar;
  }

  registerOnTouched(tocar: () => void): void {
    this.tocar = tocar;
  }

  setDisabledState(desabilitado: boolean): void {
    this.el.nativeElement.disabled = desabilitado;
  }

  @HostListener("blur")
  onBlur(): void {
    this.tocar();
  }

  @HostListener("input")
  onInput(): void {
    const campo = this.el.nativeElement;
    const valor = campo.value;
    const formatado = aplicarMascara(this.appMask(), valor);
    if (valor !== formatado) {
      const selecao = campo.selectionStart;
      campo.value = formatado;
      if (selecao !== null && selecao < valor.length) {
        let restantes = valor.slice(0, selecao).replace(/[^a-z0-9]/gi, "").length;
        let posicao = 0;
        while (posicao < formatado.length && restantes > 0) {
          if (/[a-z0-9]/i.test(formatado[posicao])) restantes--;
          posicao++;
        }
        campo.setSelectionRange(posicao, posicao);
      }
    }
    this.alterar(formatado);
  }
}
