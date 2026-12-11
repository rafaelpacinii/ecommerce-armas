import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ClienteApiService } from '../../../services/cliente-api.service';
import { usarElegibilidadePedido } from '../../../services/elegibilidade-pedido';
import type { ClienteResponseDTO, PendenciaConta } from '../../../models/cliente.model';

type IdEtapa = PendenciaConta | 'DSA' | 'CREDENCIAL' | 'EMAIL';

const ETAPAS_CADASTRO: Record<PendenciaConta, { titulo: string; orientacao: string; icone: string }> = {
  SENHA: {
    titulo: 'Senha inicial',
    orientacao: 'Altere a senha inicial para liberar o acesso à sua conta.',
    icone: 'lock_outline',
  },
  PERFIL: {
    titulo: 'Perfil do cadastro',
    orientacao: 'Peça à equipe de atendimento que revise o perfil da sua conta.',
    icone: 'person_outline',
  },
  DATA_NASCIMENTO: {
    titulo: 'Data de nascimento',
    orientacao: 'Peça à equipe de atendimento que corrija a data de nascimento do cadastro.',
    icone: 'event_note',
  },
  CONFIRMACAO_CADASTRO: {
    titulo: 'Confirmação do cadastro',
    orientacao: 'Peça à equipe de atendimento que verifique a confirmação do cadastro.',
    icone: 'fact_check',
  },
};

const ETAPA_DSA = {
  id: 'DSA' as const,
  titulo: 'Endereço de guarda segura (DSA)',
  orientacao: 'Cadastre ou atualize um endereço declarando cofre ou local seguro com tranca (Decreto 11.615/2023).',
  icone: 'home_work',
};

const ETAPA_CREDENCIAL = {
  id: 'CREDENCIAL' as const,
  titulo: 'Credencial de habilitação (CR / Funcional)',
  orientacao: 'Cadastre seu CR (SINARM-CAC / SIGMA) ou credencial funcional vigente para compras do seu perfil.',
  icone: 'badge',
};

const ETAPA_EMAIL = {
  id: 'EMAIL' as const,
  titulo: 'Confirmação de e-mail (opcional)',
  orientacao: 'Em Dados pessoais, solicite o link de confirmação e abra a mensagem enviada para o seu e-mail.',
  icone: 'mail_outline',
};

const PASSOS = Object.entries(ETAPAS_CADASTRO).map(([id, passo]) => ({
  id: id as PendenciaConta,
  ...passo,
}));

type SituacaoEtapa = 'concluida' | 'pendente' | 'aguardando';
type EtapaCadastro = {
  id: IdEtapa;
  titulo: string;
  orientacao: string;
  icone: string;
  situacao: SituacaoEtapa | null;
};

@Component({
  selector: 'app-orientacao-conta',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './orientacao-conta.html',
  styleUrl: './orientacao-conta.css',
})
export class OrientacaoContaComponent {
  readonly auth = inject(AuthService);
  private readonly clienteApi = inject(ClienteApiService, { optional: true });
  readonly elegibilidade = usarElegibilidadePedido();
  private readonly perfil = signal<ClienteResponseDTO | null>(null);
  private readonly recarregamentoPerfil = signal(0);

  readonly rotulos: Record<SituacaoEtapa, string> = {
    concluida: 'Concluída',
    pendente: 'Pendente',
    aguardando: 'Aguardando verificação',
  };

  constructor() {
    effect((onCleanup) => {
      this.recarregamentoPerfil();
      this.perfil.set(null);
      const usuario = this.auth.usuario();
      if (!usuario || this.auth.isAdmin() || typeof this.clienteApi?.obterPerfil !== 'function') {
        return;
      }
      let cancelado = false;
      onCleanup(() => { cancelado = true; });
      void this.clienteApi.obterPerfil()
        .then((dados) => { if (!cancelado) this.perfil.set(dados); })
        .catch(() => { if (!cancelado) this.perfil.set(null); });
    });
  }

  readonly etapas = computed<EtapaCadastro[]>(() => {
    const conta = this.elegibilidade.resultado();
    if (!conta) return [];

    const senhaPendente = conta.pendencias.includes('SENHA');
    const etapas: EtapaCadastro[] = PASSOS.map((passo) => {
      if (conta.pendencias.includes(passo.id)) return { ...passo, situacao: 'pendente' };
      if (!conta.apto && (senhaPendente || !conta.pendencias.length)) {
        return { ...passo, situacao: 'aguardando' };
      }
      return { ...passo, situacao: 'concluida' };
    });

    const dadosPerfil = this.perfil();
    if (dadosPerfil) {
      const possuiCofre = dadosPerfil.enderecos.some((e) => e.possuiCofreHomologado);
      etapas.push({
        ...ETAPA_DSA,
        situacao: senhaPendente ? 'aguardando' : possuiCofre ? 'concluida' : 'pendente',
      });
      etapas.push(this.avaliarCredencial(dadosPerfil, senhaPendente));
    }

    etapas.push({
      ...ETAPA_EMAIL,
      situacao: this.auth.usuario()?.emailVerificado ? 'concluida' : senhaPendente ? 'aguardando' : 'pendente',
    });
    return etapas;
  });

  protected readonly etapasVisiveis = computed(() => this.auth.isAuthenticated()
    ? this.etapas()
    : [...PASSOS, ETAPA_DSA, ETAPA_CREDENCIAL, ETAPA_EMAIL].map((etapa) => ({ ...etapa, situacao: null })));
  protected readonly etapasObrigatorias = computed(() => this.etapas().filter((etapa) => etapa.id !== 'EMAIL'));
  readonly etapaAtual = computed(() => this.etapasObrigatorias().find((etapa) => etapa.situacao === 'pendente'));
  protected readonly obrigatoriasConcluidas = computed(() =>
    this.etapasObrigatorias().filter((etapa) => etapa.situacao === 'concluida').length);
  protected readonly tudoPronto = computed(() => {
    const conta = this.elegibilidade.resultado();
    if (!conta?.apto) return false;
    return this.etapasObrigatorias().every((etapa) => etapa.situacao === 'concluida');
  });
  protected readonly aguardandoAnalise = computed(() =>
    this.etapasObrigatorias().some((etapa) => etapa.situacao === 'aguardando') && !this.etapaAtual(),
  );

  recarregarTudo(): void {
    this.elegibilidade.recarregar();
    this.recarregamentoPerfil.update((n) => n + 1);
  }

  private avaliarCredencial(dados: ClienteResponseDTO, senhaPendente: boolean): EtapaCadastro {
    if (senhaPendente) {
      return { ...ETAPA_CREDENCIAL, situacao: 'aguardando' };
    }
    const perfilId = dados.categoriaAdquirente?.id;
    if (perfilId === 1) {
      return {
        ...ETAPA_CREDENCIAL,
        orientacao: 'Para posse em Uso Permitido (SINARM/PF), o CR não é exigido na abertura do pedido.',
        situacao: 'concluida',
      };
    }
    const hojeIso = new Date().toISOString().slice(0, 10);
    const compativeis = dados.credenciais.filter((c) => {
      const vigente = (!c.dataEmissao || c.dataEmissao <= hojeIso) && (!c.dataValidade || c.dataValidade >= hojeIso);
      if (!vigente) return false;
      if (perfilId === 7) return c.tipoCredencial.id === 4;
      if (perfilId === 8) return c.tipoCredencial.id === 5;
      return c.tipoCredencial.id === 2 || c.tipoCredencial.id === 3;
    });
    if (compativeis.some((c) => c.statusValidacao.id === 3)) {
      return { ...ETAPA_CREDENCIAL, situacao: 'concluida' };
    }
    if (compativeis.some((c) => c.statusValidacao.id === 2)) {
      return {
        ...ETAPA_CREDENCIAL,
        orientacao: 'Sua credencial foi cadastrada e aguarda conferência pelo armeiro.',
        situacao: 'aguardando',
      };
    }
    return { ...ETAPA_CREDENCIAL, situacao: 'pendente' };
  }
}
