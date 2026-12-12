import { FeedbackModalService } from '../../../services/feedback-modal.service';
import { Integrante, Permissao, modulos } from '../../../models/auth.model';
import { PermissoesComponent } from './permissoes';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { extrairMensagemErro } from '../../../utils/formatters';
import { AdminPageHeaderComponent } from '../../shared/admin-page-header/admin-page-header';

@Component({
  selector: 'app-admin-equipe-page',
  imports: [PermissoesComponent, RouterLink, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-equipe.html',
  styleUrl: './admin-equipe.css',
})
export class AdminEquipePageComponent {
  private readonly feedback = inject(FeedbackModalService);
  readonly novo = Boolean(inject(ActivatedRoute).snapshot.data['novo']);
  readonly auth = inject(AuthService);
  readonly erro = signal('');
  readonly emitindo = signal(false);

  private readonly router = inject(Router);
  readonly equipe = signal<Integrante[]>([]);
  readonly editando = signal<number | null>(null);
  readonly selecao = signal<Permissao[]>([]);
  readonly disponiveis = computed(() => this.auth.usuario()?.permissoes ?? []);
  readonly gerais = computed(() => this.equipe().filter((a) => a.ativo && a.administradorGeral));
  readonly carregando = signal(false);

  constructor() {
    if (!this.novo) void this.carregar();
  }

  async carregar() {
    this.erro.set('');
    this.carregando.set(true);
    try {
      this.equipe.set(await this.auth.listarEquipe());
    } catch (e) {
      this.erro.set(extrairMensagemErro(e, 'Falha ao listar a equipe.'));
    } finally {
      this.carregando.set(false);
    }
  }

  resumo(a: Integrante) {
    return (
      modulos
        .filter((m) => a.permissoes.includes(m.id))
        .map((m) => m.titulo)
        .join(', ') || 'Visão geral e perfil'
    );
  }

  aviso(a: Integrante) {
    if (a.ativo && a.administradorGeral && this.gerais().length === 1)
      return 'Promova outro integrante ativo antes de alterar o último Administrador Geral.';
    return a.permissoes.some((p) => !this.disponiveis().includes(p))
      ? 'Este integrante tem módulos que você não pode gerenciar.'
      : '';
  }

  editar(a: Integrante) {
    this.erro.set('');
    this.editando.set(this.editando() === a.id ? null : a.id);
    this.selecao.set([...a.permissoes]);
  }

  async salvar(a: Integrante) {
    if (this.emitindo() || this.aviso(a)) return;
    this.erro.set('');
    this.emitindo.set(true);
    try {
      const salvo = await this.auth.atualizarPermissoes(a.id, this.selecao());
      this.equipe.update((lista) => lista.map((item) => (item.id === a.id ? salvo : item)));
      this.editando.set(null);
      this.feedback.sucesso('Permissões atualizadas para ' + salvo.nomeCompleto + '.');
      if (!this.disponiveis().includes('EQUIPE_ACESSOS')) await this.router.navigateByUrl('/admin');
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Falha ao atualizar permissões.'));
    } finally {
      this.emitindo.set(false);
    }
  }

  async convidar(email: string): Promise<void> {
    if (this.emitindo()) return;
    const limpo = email.trim();
    if (!limpo) return;
    this.emitindo.set(true);
    this.erro.set('');
    try {
      const { codigo, emailEnviado } = await this.auth.emitirConvite(limpo, this.selecao());
      this.feedback.sucesso(
        emailEnviado
          ? `Código de acesso enviado para ${limpo}.`
          : `Código para ${limpo} (válido por 15 minutos): ${codigo}`,
      );
    } catch (e) {
      this.feedback.erro(extrairMensagemErro(e, 'Falha ao gerar convite.'));
    } finally {
      this.emitindo.set(false);
    }
  }
}
