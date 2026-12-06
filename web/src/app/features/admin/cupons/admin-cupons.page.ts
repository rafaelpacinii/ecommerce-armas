import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { AdminApiService } from "../../../core/api/admin-api.service";
import {
  extrairMensagemErro,
  formatarBrl,
  formatarDataHoraBr,
} from "../../../core/utils/formatters";
import { CupomResponseDTO } from "../../../models/api.models";

@Component({
  selector: "app-admin-cupons-page",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Cupons institucionais</h1>
    <section class="ed-card" aria-label="Cupons cadastrados">
      @if (carregando()) {
        <p role="status">Carregando cupons…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button
          class="ed-btn ed-btn-sm ed-btn-outline"
          type="button"
          (click)="carregar()"
        >
          Recarregar cupons
        </button>
      }
      @if (mensagem()) {
        <p class="ed-alert ed-alert-success" role="status">{{ mensagem() }}</p>
      }
      @if (cupons().length) {
        <div class="ed-table-wrap">
          <table class="ed-table" aria-label="Cupons institucionais">
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Tipo / valor</th>
                <th scope="col">Pedido mínimo</th>
                <th scope="col">Usos</th>
                <th scope="col">Vigência</th>
                <th scope="col">Situação</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (cupom of cupons(); track cupom.id) {
                <tr>
                  <th scope="row">
                    <span class="ed-mono">{{ cupom.codigo }}</span>
                  </th>
                  <td>
                    {{ cupom.tipoDesconto.label
                    }}<small>{{ valorCupom(cupom) }}</small>
                  </td>
                  <td>{{ formatarBrl(cupom.valorMinimoPedido) }}</td>
                  <td>
                    {{ cupom.quantidadeUsada }} /
                    {{ cupom.limiteUsos ?? "sem limite" }}
                  </td>
                  <td>
                    {{ formatarDataHoraBr(cupom.validoDe)
                    }}<small
                      >até {{ formatarDataHoraBr(cupom.validoAte) }}</small
                    >
                  </td>
                  <td>
                    <span
                      class="ed-badge"
                      [class.ed-badge-success]="
                        cupom.ativo && cupom.vigenteAgora
                      "
                      [class.ed-badge-warning]="
                        !cupom.ativo || !cupom.vigenteAgora
                      "
                      >{{
                        !cupom.ativo
                          ? "Inativo"
                          : cupom.vigenteAgora
                            ? "Vigente"
                            : "Fora da vigência"
                      }}</span
                    >
                  </td>
                  <td>
                    @if (cupom.ativo) {
                      <div class="acoes">
                        @if (confirmacao() === cupom.id) {
                          <button
                            type="button"
                            class="ed-btn ed-btn-sm ed-btn-danger"
                            [disabled]="salvando()"
                            (click)="inativar(cupom.id)"
                          >
                            Confirmar inativação
                          </button>
                          <button
                            type="button"
                            class="ed-btn ed-btn-sm ed-btn-outline"
                            [disabled]="salvando()"
                            (click)="confirmacao.set(null)"
                          >
                            Cancelar
                          </button>
                        } @else {
                          <button
                            type="button"
                            class="ed-btn ed-btn-sm ed-btn-outline"
                            [disabled]="salvando()"
                            (click)="confirmacao.set(cupom.id)"
                          >
                            Inativar
                          </button>
                        }
                      </div>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!carregando() && !erro()) {
        <p>Nenhum cupom cadastrado.</p>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      background: var(--bg-stone);
    }
    h1 {
      font-size: clamp(2rem, 4vw, 3rem);
      margin-top: 0;
    }
    small {
      display: block;
      color: var(--ink-muted);
    }
    .acoes {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
  `,
})
export class AdminCuponsPageComponent {
  private readonly api = inject(AdminApiService);
  readonly cupons = signal<CupomResponseDTO[]>([]);
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly confirmacao = signal<number | null>(null);
  readonly erro = signal("");
  readonly mensagem = signal("");
  readonly formatarBrl = formatarBrl;
  readonly formatarDataHoraBr = formatarDataHoraBr;

  constructor() {
    void this.carregar();
  }

  valorCupom(cupom: CupomResponseDTO): string {
    return cupom.tipoDesconto.nome === "PERCENTUAL"
      ? `${cupom.valorDesconto.toLocaleString("pt-BR")}%`
      : formatarBrl(cupom.valorDesconto);
  }

  async carregar(): Promise<void> {
    if (this.carregando() || this.salvando()) return;
    this.carregando.set(true);
    this.erro.set("");
    try {
      this.cupons.set(await this.api.listarCupons());
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível consultar os cupons."),
      );
    } finally {
      this.carregando.set(false);
    }
  }

  async inativar(id: number): Promise<void> {
    if (this.confirmacao() !== id || this.salvando() || this.carregando())
      return;
    this.salvando.set(true);
    this.erro.set("");
    this.mensagem.set("");
    try {
      await this.api.inativarCupom(id);
      this.cupons.update((itens) =>
        itens.map((item) =>
          item.id === id
            ? { ...item, ativo: false, vigenteAgora: false }
            : item,
        ),
      );
      this.confirmacao.set(null);
      this.mensagem.set("Cupom inativado.");
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível inativar o cupom."),
      );
    } finally {
      this.salvando.set(false);
    }
  }
}
