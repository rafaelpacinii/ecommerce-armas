import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  AlterarSenhaDTO,
  CadastroClienteDTO,
  LoginDTO,
  Integrante, Permissao,
  SessaoResponseDTO,
  UsuarioLogadoResponseDTO,
} from '../models/auth.model';
import { RuntimeConfigService } from '../config/runtime-config.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  // Access token stays strictly in runtime memory; refresh token lives in HttpOnly cookie managed by Quarkus/Keycloak
  private readonly accessTokenState = signal<string | null>(null);
  private readonly usuarioState = signal<UsuarioLogadoResponseDTO | null>(null);
  private readonly hidratadoState = signal(false);

  readonly usuario = this.usuarioState.asReadonly();
  readonly hidratado = this.hidratadoState.asReadonly();
  readonly isAuthenticated = computed(
    () => this.accessTokenState() !== null && this.usuarioState() !== null,
  );
  readonly isAdmin = computed(() => {
    const perfis = this.usuarioState()?.perfis ?? [];
    return perfis.includes('ADMINISTRADOR') || perfis.includes('ARMEIRO_COMPLIANCE');
  });
  readonly trocaSenhaObrigatoria = computed(() => Boolean(this.usuarioState()?.trocaSenhaObrigatoria));

  obterAccessToken(): string | null {
    return this.accessTokenState();
  }

  async hidratarSessaoInicial(): Promise<void> {
    try {
      await this.renovarSessao();
    } catch {
      this.limparEstadoLocal();
    } finally {
      this.hidratadoState.set(true);
    }
  }

  etapa(email: string) {
    return firstValueFrom(this.http.post<{convite: boolean}>(this.config.buildApiUrl('/auth/etapa'), {email}));
  }

  listarEquipe() {
    return firstValueFrom(this.http.get<Integrante[]>(this.config.buildApiUrl('/admin/equipe')));
  }

  async atualizarPermissoes(id: number, permissoes: Permissao[]) {
    const salvo = await firstValueFrom(this.http.put<Integrante>(
      this.config.buildApiUrl(`/admin/equipe/${id}/permissoes`), { permissoes }));
    this.usuarioState.update(u => u?.pessoaId === id
      ? { ...u, permissoes: salvo.permissoes, administradorGeral: salvo.administradorGeral } : u);
    return salvo;
  }

  emitirConvite(email: string, permissoes: Permissao[] = []) {
    return firstValueFrom(this.http.post<{codigo: string | null; emailEnviado: boolean}>(this.config.buildApiUrl('/auth/convites'), {email, permissoes}));
  }

  ativarConvite(dados: {email: string; codigo: string; senha: string; nomeCompleto: string; cpf: string; dataNascimento: string}) {
    return firstValueFrom(this.http.post<void>(this.config.buildApiUrl('/auth/convites/ativar'), dados));
  }

  disponibilidadeEmail() {
    return firstValueFrom(this.http.get<{email: boolean; acesso: boolean}>(
      this.config.buildApiUrl('/auth/email/disponibilidade'),
    ));
  }

  solicitarAcessoEmail(email: string) {
    return this.postEmail<void>('acesso/solicitar', { email });
  }

  async entrarComEmail(dados: {email: string; codigo: string} | {token: string}) {
    const caminho = 'token' in dados ? 'acesso/link' : 'acesso/codigo';
    const sessao = await this.postEmail<SessaoResponseDTO>(caminho, dados);
    this.salvarSessaoEmMemoria(sessao);
    return sessao;
  }

  solicitarRecuperacao(email: string) {
    return this.postEmail<void>('recuperacao/solicitar', { email });
  }

  redefinirSenha(token: string, novaSenha: string) {
    return this.postEmail<void>('recuperacao/concluir', { token, novaSenha });
  }

  solicitarConfirmacaoEmail(email: string, senhaAtual: string) {
    return this.postEmail<void>('confirmacao/solicitar', { email, senhaAtual });
  }

  async confirmarEmail(token: string) {
    await this.postEmail<void>('confirmacao/concluir', { token });
    const anterior = this.usuario();
    if (!anterior) return;
    const atual = await firstValueFrom(this.http.get<UsuarioLogadoResponseDTO>(this.config.buildApiUrl('/auth/me')))
      .catch(() => null);
    if (!atual || atual.email !== anterior.email) {
      await this.logout();
      return;
    }
    this.usuarioState.set(atual);
  }

  async atualizarNome(nomeCompleto: string) {
    const usuario = await firstValueFrom(this.http.patch<UsuarioLogadoResponseDTO>(
      this.config.buildApiUrl('/auth/perfil'), { nomeCompleto },
    ));
    this.usuarioState.set(usuario);
  }

  private postEmail<T>(caminho: string, dados: object): Promise<T> {
    return firstValueFrom(this.http.post<T>(this.config.buildApiUrl('/auth/email/' + caminho), dados));
  }

  async login(dto: LoginDTO): Promise<SessaoResponseDTO> {
    const sessao = await firstValueFrom(
      this.http.post<SessaoResponseDTO>(this.config.buildApiUrl('/auth/login'), dto, {
        withCredentials: true,
      }),
    );
    this.salvarSessaoEmMemoria(sessao);
    return sessao;
  }

  async cadastrarCliente(dto: CadastroClienteDTO): Promise<SessaoResponseDTO> {
    const sessao = await firstValueFrom(
      this.http.post<SessaoResponseDTO>(this.config.buildApiUrl('/auth/cadastro'), dto, {
        withCredentials: true,
      }),
    );
    this.salvarSessaoEmMemoria(sessao);
    return sessao;
  }

  async renovarSessao(): Promise<SessaoResponseDTO> {
    const sessao = await firstValueFrom(
      this.http.post<SessaoResponseDTO>(this.config.buildApiUrl('/auth/refresh'), null, {
        withCredentials: true,
      }),
    );
    this.salvarSessaoEmMemoria(sessao);
    return sessao;
  }

  async alterarSenha(dto: AlterarSenhaDTO): Promise<void> {
    await firstValueFrom(
      this.http.put<void>(this.config.buildApiUrl('/auth/alterar-senha'), dto),
    );
    const atual = this.usuarioState();
    if (atual) {
      this.usuarioState.set({ ...atual, trocaSenhaObrigatoria: false });
    }
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post<void>(this.config.buildApiUrl('/auth/logout'), null, {
          withCredentials: true,
        }),
      );
    } catch {
      // Proceed with local session cleanup even if network call fails
    } finally {
      this.limparEstadoLocal();
    }
  }

  limparEstadoLocal(): void {
    this.accessTokenState.set(null);
    this.usuarioState.set(null);
  }

  private salvarSessaoEmMemoria(sessao: SessaoResponseDTO): void {
    this.accessTokenState.set(sessao.accessToken);
    this.usuarioState.set(sessao.usuario);
  }
}
