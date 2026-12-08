import { AuthService } from "../../../core/auth/auth.service";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../core/api/admin-api.service";
import {
  badgeClasseStatusPedido,
  extrairMensagemErro,
  formatarBrl,
  formatarDataHoraBr,
} from "../../../core/utils/formatters";
import { AdminDashboardResumoResponseDTO } from "../../../models/api.models";

@Component({
  selector: "app-admin-dashboard-page",
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="painel">
      <h1>Visão geral do dia</h1>
      @if (auth.usuario()?.perfis?.includes('ADMINISTRADOR')) {
        <form (submit)="$event.preventDefault(); convidar(email.value)">
          <label>E-mail do novo administrador <input #email type="email" required maxlength="254"></label>
          <button type="submit" [disabled]="emitindo()">Gerar convite</button>
          <p role="status">{{ convite() }}</p>
        </form>
      }
      @if (carregando()) {
        <p role="status">Carregando indicadores…</p>
      }
      @if (erro()) {
        <p class="ed-alert ed-alert-danger" role="alert">{{ erro() }}</p>
        <button
          type="button"
          class="ed-btn ed-btn-outline"
          (click)="carregar()"
        >
          Tentar novamente
        </button>
      }
      @if (resumo(); as dados) {
        <dl class="indicadores">
          @for (indicador of indicadores(); track indicador.nome) {
            <div class="ed-card indicador" [class.urgente]="indicador.urgente">
              <dt>{{ indicador.nome }}</dt>
              <dd>{{ indicador.valor }}</dd>
            </div>
          }
        </dl>
        <div class="divisao">
          <section class="ed-card" aria-labelledby="fila-prioritaria">
            <h2 id="fila-prioritaria">Fila prioritária</h2>
            @if (dados.filaPrioritaria.length) {
              <div class="ed-table-wrap">
                <table class="ed-table" aria-labelledby="fila-prioritaria">
                  <thead>
                    <tr>
                      <th scope="col">Pedido</th>
                      <th scope="col">Cliente</th>
                      <th scope="col">Situação</th>
                      <th scope="col">Prazo</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (pedido of dados.filaPrioritaria; track pedido.id) {
                      <tr>
                        <th scope="row">
                          <span class="ed-mono">{{ pedido.codigoPedido }}</span>
                        </th>
                        <td>{{ pedido.clienteNome }}</td>
                        <td>
                          <span
                            class="ed-badge"
                            [class]="badgeStatus(pedido.status.id)"
                            >{{ pedido.status.label }}</span
                          >
                        </td>
                        <td>
                          {{ formatarDataHoraBr(pedido.prazoLimite48h) }}
                          @if (pedido.sla48hCritico) {
                            <span class="ed-badge ed-badge-danger"
                              >SLA 48 h crítico</span
                            >
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <p>Nenhum pedido na fila prioritária.</p>
            }
          </section>
          <nav class="ed-card" aria-label="Atalhos da administração">
            <h2>Consultas rápidas</h2>
            <a routerLink="/admin/armas">Modelos do acervo</a>
            <a routerLink="/admin/exemplares">Registros do cofre</a>
            <a routerLink="/admin/clientes">Clientes e credenciais</a>
            <a routerLink="/admin/logistica">Registros de logística</a>
          </nav>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      background: var(--bg-stone);
    }
    h1 {
      font-size: clamp(2rem, 4vw, 3.1rem);
      margin: 0 0 1.4rem;
    }
    h2 {
      margin: 0 0 1rem;
    }
    .indicadores {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.9rem;
      margin: 0 0 1.5rem;
    }
    .indicador {
      padding: 1.05rem;
      min-width: 0;
    }
    .indicador dt {
      color: var(--ink-secondary);
      font-weight: 600;
    }
    .indicador dd {
      margin: 0.3rem 0 0;
      font: 600 clamp(1.5rem, 3vw, 2.45rem)/1.1 var(--font-display);
      overflow-wrap: anywhere;
    }
    .urgente {
      border-top: 3px solid var(--brand-terracotta);
    }
    .divisao {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
      gap: 1rem;
      align-items: start;
    }
    .divisao > * {
      min-width: 0;
    }
    nav a {
      display: block;
      padding: 0.65rem 0;
      border-top: 1px solid var(--border-subtle);
      color: var(--brand-forest);
      text-decoration: underline;
    }
    @media (max-width: 960px) {
      .indicadores {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 680px) {
      .divisao {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    @media (max-width: 350px) {
      .indicadores {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class AdminDashboardPageComponent {
  readonly auth = inject(AuthService);
  readonly convite = signal("");
  readonly emitindo = signal(false);
  async convidar(email: string) {
    if (this.emitindo()) return;
    this.emitindo.set(true);
    this.convite.set("");
    try {
      const {codigo} = await this.auth.emitirConvite(email.trim());
      this.convite.set("Código para " + email + " (válido por 15 minutos): " + codigo);
    } catch (e) {
      this.convite.set(extrairMensagemErro(e, "Falha ao gerar convite."));
    } finally { this.emitindo.set(false); }
  }
  private readonly api = inject(AdminApiService);
  readonly resumo = signal<AdminDashboardResumoResponseDTO | null>(null);
  readonly carregando = signal(false);
  readonly erro = signal("");
  readonly formatarDataHoraBr = formatarDataHoraBr;
  readonly badgeStatus = badgeClasseStatusPedido;
  readonly indicadores = computed(() => {
    const dados = this.resumo();
    return dados
      ? [
          { nome: "Pedidos em conformidade", valor: dados.pedidosEmCompliance },
          {
            nome: "Aguardando CRAF / GT",
            valor: dados.pedidosAguardandoCrafGt,
          },
          {
            nome: "Alertas de SLA 48 h",
            valor: dados.pedidosSla48hCritico,
            urgente: dados.pedidosSla48hCritico > 0,
          },
          {
            nome: "Receita confirmada",
            valor: formatarBrl(dados.receitaConfirmada),
          },
          { nome: "Modelos ativos", valor: dados.armasAtivas },
          {
            nome: "Exemplares disponíveis no cofre",
            valor: dados.exemplaresDisponiveisCofre,
          },
          { nome: "Clientes cadastrados", valor: dados.clientesCadastrados },
        ]
      : [];
  });

  constructor() {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    if (this.carregando()) return;
    this.carregando.set(true);
    this.erro.set("");
    try {
      this.resumo.set(await this.api.obterDashboardResumo());
    } catch (erro) {
      this.erro.set(
        extrairMensagemErro(erro, "Não foi possível carregar o painel."),
      );
    } finally {
      this.carregando.set(false);
    }
  }
}
