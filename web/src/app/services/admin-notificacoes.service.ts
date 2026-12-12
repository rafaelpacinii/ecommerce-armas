import { HttpClient } from '@angular/common/http';
import {
  DestroyRef,
  Injectable,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { RuntimeConfigService } from '../config/runtime-config.service';
import { AuthService } from './auth.service';

interface Destino {
  titulo: string;
  entidadeId: number;
  rotaDestino: string;
}
interface Pendencia extends Destino {
  grupo: string;
}
interface Aviso extends Destino {
  tipo: string;
  id: number;
  criadaEm: string;
  lida: boolean;
}
interface Caixa {
  notificacoes: Aviso[];
  naoLidas: number;
}

@Injectable()
export class AdminNotificacoesService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly base = inject(RuntimeConfigService).buildApiUrl('/admin');
  readonly notificacoes = signal<Aviso[]>([]);
  readonly pendenciasAbertas = signal<Pendencia[]>([]);
  readonly naoLidas = signal(0);
  readonly ultimoEvento = signal(0);
  readonly erro = signal('');
  readonly toast = signal('');
  readonly carregando = signal(true);
  readonly grupos = computed(() => {
    const grupos = new Map<string, Pendencia[]>();
    for (const item of this.pendenciasAbertas()) {
      if (!grupos.has(item.grupo)) grupos.set(item.grupo, []);
      grupos.get(item.grupo)!.push(item);
    }
    return [...grupos];
  });

  private readonly fim = new AbortController();
  private tentativa = 1000;
  private reconexao?: ReturnType<typeof setTimeout>;
  private aviso?: ReturnType<typeof setTimeout>;
  private sequencia = 0;
  private assinatura?: string;

  constructor() {
    const intervalo = setInterval(() => void this.atualizar(), 30000);
    inject(DestroyRef).onDestroy(() => {
      this.fim.abort();
      clearInterval(intervalo);
      clearTimeout(this.reconexao);
      clearTimeout(this.aviso);
    });
    void this.atualizar();
    void this.conectar();
  }

  async atualizar(evento = false): Promise<void> {
    const seq = ++this.sequencia;
    try {
      const [caixa, fila] = await Promise.all([
        firstValueFrom(this.http.get<Caixa>(this.base + '/notificacoes')),
        firstValueFrom(
          this.http.get<Pendencia[]>(this.base + '/pendencias-abertas'),
        ),
      ]);
      if (seq !== this.sequencia || this.fim.signal.aborted) return;
      const anterior = this.assinatura;
      const recente = caixa.notificacoes[0];
      const novidade =
        recente && recente.id > (this.notificacoes()[0]?.id ?? 0);
      this.assinatura = JSON.stringify([recente?.id, fila]);
      this.notificacoes.set(caixa.notificacoes);
      this.naoLidas.set(caixa.naoLidas);
      this.pendenciasAbertas.set(fila);
      this.erro.set('');
      if (evento || (anterior !== undefined && anterior !== this.assinatura)) {
        this.ultimoEvento.update((n) => n + 1);
        if (novidade) {
          this.toast.set(recente.titulo);
          clearTimeout(this.aviso);
          this.aviso = setTimeout(() => this.toast.set(''), 4500);
        }
      }
    } catch {
      if (seq === this.sequencia)
        this.erro.set('Não foi possível atualizar a central.');
    } finally {
      if (seq === this.sequencia) this.carregando.set(false);
    }
  }

  async ler(id?: number): Promise<void> {
    try {
      await firstValueFrom(
        this.http.patch(
          this.base + '/notificacoes/' + (id ? id + '/lida' : 'ler-todas'),
          {},
        ),
      );
      await this.atualizar();
    } catch {
      this.erro.set('Não foi possível marcar a leitura.');
    }
  }

  private async conectar(): Promise<void> {
    const signal = this.fim.signal;
    try {
      const token = this.auth.obterAccessToken();
      if (!token) return;
      const res = await fetch(this.base + '/notificacoes/stream', {
        headers: {
          Authorization: 'Bearer ' + token,
          Accept: 'text/event-stream',
        },
        signal,
      });
      if (
        !res.ok ||
        !res.body ||
        !res.headers.get('content-type')?.includes('text/event-stream')
      )
        return;
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      while (!signal.aborted) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const linhas = buffer.split(/\r?\n/);
        buffer = linhas.pop()!;
        for (const linha of linhas) {
          if (!linha.startsWith('data:')) continue;
          this.tentativa = 1000;
          if (linha.slice(5).trim() === 'atualizar') void this.atualizar(true);
        }
      }
    } catch {
      // Periodic reconciliation also covers missed events from other API instances.
    } finally {
      if (!signal.aborted) {
        this.reconexao = setTimeout(() => void this.conectar(), this.tentativa);
        this.tentativa = Math.min(this.tentativa * 2, 60000);
      }
    }
  }
}

export function aoAtualizarCentral(atualizar: () => void) {
  const central = inject(AdminNotificacoesService, { optional: true });
  const inicio = central?.ultimoEvento();
  effect(() => {
    if (central && central.ultimoEvento() !== inicio) untracked(atualizar);
  });
}
