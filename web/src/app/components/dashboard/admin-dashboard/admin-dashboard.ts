import { PendenciasComponent } from '../pendencias/pendencias';
import { aoAtualizarCentral } from '../../../services/admin-notificacoes.service';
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
  imports: [PendenciasComponent, RouterLink, AdminPageHeaderComponent],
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
          ...(this.pode('CLIENTES_CREDENCIAIS') ? [{ nome: 'Credenciais aguardando análise', valor: dados.credenciaisAguardandoAnalise }] : []),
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
    aoAtualizarCentral(() => void this.carregar());

    void this.carregar();
  }

  private consulta = 0;
  async carregar(): Promise<void> {
    const consulta = ++this.consulta;
    this.carregando.set(true);
    this.erro.set("");
    try {
      const resumo = await this.api.obterDashboardResumo();
      if (consulta === this.consulta) this.resumo.set(resumo);
    } catch (erro) {
      if (consulta === this.consulta) this.erro.set(
        extrairMensagemErro(erro, "Não foi possível carregar o painel."),
      );
    } finally {
      if (consulta === this.consulta) this.carregando.set(false);
    }
  }
}
