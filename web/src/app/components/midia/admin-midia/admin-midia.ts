import { usarUrlListaAdmin } from "../../../utils/admin-list-url";
import { AdminImageActionsComponent } from "../../shared/admin-image-actions/admin-image-actions";
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AdminApiService } from '../../../services/admin-api.service';
import { extrairMensagemErro, formatarDataBr } from '../../../utils/formatters';
import { PaginaMidiaDTO } from '../../../models/midia.model';
import { AdminPageHeaderComponent } from '../../shared/admin-page-header/admin-page-header';

@Component({
  selector: 'app-admin-midia',
  imports: [AdminImageActionsComponent, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-midia.html',
  styleUrl: './admin-midia.css',
})
export class AdminMidiaPage {
  protected readonly api = inject(AdminApiService);
  readonly destinoAtual = signal('armas');
  readonly tamanho = signal(20);
  readonly tamanhos = computed(() => [...new Set([5, 10, 20, 50, this.tamanho()])].sort((a, b) => a - b));
  private readonly urlLista = usarUrlListaAdmin();
  private readonly cursores = new Map<number, string | null>([[0, null]]);
  private consulta = 0;
  readonly indice = signal(0);
  readonly pagina = signal<PaginaMidiaDTO | null>(null);
  readonly ocupado = signal(false);
  readonly erro = signal('');
  readonly aviso = signal('');
  readonly confirmacao = signal<string | null>(null);
  readonly formatarData = formatarDataBr;

  constructor() {
    this.urlLista.observar((params, pagina, tamanho) => {
      const pasta = params.get('pasta') === 'marcas' ? 'marcas' : 'armas';
      if (this.destinoAtual() !== pasta || this.tamanho() !== tamanho) {
        this.cursores.clear();
        this.cursores.set(0, null);
      }
      this.destinoAtual.set(pasta);
      this.tamanho.set(tamanho);
      const cursor = params.get('cursor');
      if (pagina > 0 && cursor) this.cursores.set(pagina, cursor);
      this.indice.set(pagina);
      void this.carregar();
    });
  }

  trocar(destino: string): void {
    void this.urlLista.filtrar({ pasta: destino === 'marcas' ? destino : null, cursor: null });
  }

  mudarTamanho(tamanho: string): void {
    void this.urlLista.limitar(Number(tamanho), true);
  }

  anterior(): void {
    if (this.ocupado() || !this.indice()) return;
    const anterior = this.indice() - 1;
    void this.urlLista.paginar(anterior, this.cursores.get(anterior) ?? null);
  }

  proxima(): void {
    const cursor = this.pagina()?.proximoCursor;
    if (this.ocupado() || !cursor) return;
    void this.urlLista.paginar(this.indice() + 1, cursor);
  }

  async carregar(): Promise<void> {
    const consulta = ++this.consulta;
    const destino = this.destinoAtual();
    const tamanho = this.tamanho();
    const pedida = this.indice();
    let atual = Math.max(...Array.from(this.cursores.keys()).filter(pagina => pagina <= pedida));
    this.ocupado.set(true);
    this.confirmacao.set(null);
    this.pagina.set(null);
    this.erro.set('');
    this.aviso.set('');
    try {
      // S3 supplies forward cursors. Rebuild a missing previous cursor for copied links.
      while (true) {
        const res = await this.api.midiaOrfa(destino, this.cursores.get(atual) ?? null, tamanho);
        if (consulta !== this.consulta) return;
        if (res.proximoCursor) this.cursores.set(atual + 1, res.proximoCursor);
        if (atual === pedida || !res.proximoCursor) {
          this.pagina.set(res);
          this.indice.set(atual);
          if (atual !== pedida) void this.urlLista.paginar(atual, this.cursores.get(atual) ?? null);
          return;
        }
        atual++;
      }
    } catch (erro) {
      if (consulta === this.consulta) {
        this.erro.set(extrairMensagemErro(erro, 'Falha ao consultar o armazenamento. Tente novamente.'));
      }
    } finally {
      if (consulta === this.consulta) this.ocupado.set(false);
    }
  }

  async excluir(nome: string): Promise<void> {
    if (this.ocupado() || this.confirmacao() !== nome) return;
    const consulta = this.consulta;
    this.ocupado.set(true);
    this.erro.set('');
    this.aviso.set('');
    try {
      await this.api.excluirMidia(this.destinoAtual(), nome);
      if (consulta !== this.consulta) return;
      this.pagina.update(p => p && ({ ...p, objetos: p.objetos.filter(o => o.nome !== nome) }));
      this.aviso.set('Imagem excluída.');
    } catch (e) {
      if (consulta === this.consulta) this.erro.set(extrairMensagemErro(e, 'Falha ao excluir. Recarregue os dados.'));
    } finally {
      if (consulta === this.consulta) {
        this.confirmacao.set(null);
        this.ocupado.set(false);
      }
    }
  }
}
