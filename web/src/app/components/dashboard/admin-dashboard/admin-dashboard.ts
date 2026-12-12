import type { Permissao } from '../../../models/auth.model';
import { AuthService } from "../../../services/auth.service";
import { AdminPageHeaderComponent } from "../../shared/admin-page-header/admin-page-header";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdminApiService } from "../../../services/admin-api.service";
import {
  badgeClasseStatusPedido,
  extrairMensagemErro,
  formatarBrl,
  formatarDataHoraBr,
} from "../../../utils/formatters";
import { AdminDashboardResumoResponseDTO } from '../../../models/admin.model';

@Component({
  selector: "app-admin-dashboard-page",
  imports: [RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboardPageComponent {
  readonly auth = inject(AuthService);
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

  protected pode(modulo: Permissao) {
    return this.auth.usuario()?.permissoes?.includes(modulo) ?? false;
  }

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
