import { usarUrlListaAdmin } from "../../../shared/admin/admin-list-url";
import { AdminImageActionsComponent } from "../../../shared/admin/admin-image-actions.component";
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AdminApiService } from '../../../core/api/admin-api.service';
import { extrairMensagemErro, formatarDataBr } from '../../../core/utils/formatters';
import { PaginaMidiaDTO } from '../../../models/api.models';
import { AdminPageHeaderComponent } from '../../../shared/admin/admin-page-header.component';

@Component({
  selector: 'app-admin-midia',
  imports: [AdminImageActionsComponent, AdminPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-admin-page-header
      eyebrow="Armazenamento · Mídia Pública S3/R2"
      title="Imagens públicas sem vínculo"
      subtitle="Liste e remova arquivos órfãos após o período de carência com verificação de referências."
    />
    <section class="ed-card">
      <div class="filtros">
      <label class="ed-field">Pasta
        <select class="ed-select" #pasta [value]="destinoAtual()" (change)="trocar(pasta.value)" [disabled]="ocupado()">
          <option value="armas">Produtos</option><option value="marcas">Marcas</option>
        </select>
      </label>
      <label class="ed-field">Itens por página
        <select class="ed-select" #limite [value]="tamanho()" (change)="mudarTamanho(limite.value)" [disabled]="ocupado()">
          @for (opcao of tamanhos(); track opcao) {
            <option [value]="opcao" [selected]="opcao === tamanho()">{{ opcao }}</option>
          }
        </select>
      </label>
      </div>
      @if (ocupado()) { <p role="status">Aguarde…</p> }
      @if (erro()) { <p role="alert" class="ed-alert ed-alert-danger">{{ erro() }}</p> }
      @if (aviso()) { <p role="status">{{ aviso() }}</p> }
      @if (pagina(); as res) {
        @if (!res.disponivel) {
          <p role="status">Armazenamento local em uso. A limpeza está disponível apenas com S3/R2.</p>
        } @else {
          <ul>
            @for (obj of res.objetos; track obj.nome) {
              <li>
                <div class="midia-item">
                  <img [src]="api.urlArquivoPublico(destinoAtual(), obj.nome)" [alt]="obj.nome" class="thumb" width="56" height="42" loading="lazy" />
                  <div class="midia-info">
                    <span class="ed-mono">{{ obj.nome }}</span>
                    <small>{{ formatarData(obj.alteradoEm) }} · {{ obj.bytes }} bytes</small>
                  </div>
                  <div class="midia-acoes">
                    <app-admin-image-actions [url]="api.urlArquivoPublico(destinoAtual(), obj.nome)" />
                    @if (confirmacao() === obj.nome) {
                      <button class="ed-btn ed-btn-danger ed-btn-sm" [disabled]="ocupado()" (click)="excluir(obj.nome)">Confirmar exclusão</button>
                      <button class="ed-btn ed-btn-outline ed-btn-sm" [disabled]="ocupado()" (click)="confirmacao.set(null)">Cancelar</button>
                    } @else {
                      <button class="ed-btn ed-btn-outline ed-btn-sm" [disabled]="ocupado()" (click)="confirmacao.set(obj.nome)">Excluir imagem</button>
                    }
                  </div>
                </div>
              </li>
            } @empty { <li>Nenhuma imagem órfã nesta página.</li> }
          </ul>
          <nav aria-label="Páginas de mídia">
            <button class="ed-btn ed-btn-outline" [disabled]="ocupado() || indice() === 0" (click)="anterior()">Anterior</button>
            <span>Página {{ indice() + 1 }}</span>
            <button class="ed-btn ed-btn-outline" [disabled]="ocupado() || !res.proximoCursor" (click)="proxima()">Próxima</button>
          </nav>
        }
      }
      <button class="ed-btn ed-btn-outline" [disabled]="ocupado()" (click)="carregar()">Recarregar</button>
    </section>
  `,
  styles: `ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; }
    .midia-item { display: flex; flex-wrap: wrap; align-items: center; gap: 0.85rem; padding: 0.65rem; border: 1px solid var(--border-subtle); border-radius: 8px; }
    .midia-info { flex: 1 1 16rem; display: grid; gap: 0.2rem; overflow-wrap: anywhere; }
    .midia-info small { color: var(--ink-muted); }
    .midia-acoes { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
    .thumb { width: 56px; height: 42px; object-fit: cover; border-radius: 6px; border: 1px solid var(--border-subtle); display: block; }
    nav { display: flex; gap: 1rem; align-items: center; margin-top: 1rem; } `,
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
