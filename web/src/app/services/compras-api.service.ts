import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { RuntimeConfigService } from '../config/runtime-config.service';
import type { ProdutoCatalogo } from '../models/catalogo.model';
import type { ElegibilidadePedido } from '../models/cliente.model';
import type { Acao, AmostraDocumento, Detalhe, Modalidade, Resumo } from '../models/pedido-catalogo.model';

interface Pagina { pedidos: Resumo[]; total: number; pagina: number; tamanho: number; }
interface Comando {
  acao: Acao;
  amostra?: AmostraDocumento;
  horario?: 'MANHA' | 'TARDE';
  motivo?: string;
  versao?: number;
}

@Injectable({ providedIn: 'root' })
export class ComprasApiService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(RuntimeConfigService).buildApiUrl('/compras');

  elegibilidade() {
    return firstValueFrom(this.http.get<ElegibilidadePedido>(this.base + '/elegibilidade'));
  }

  catalogo() {
    return firstValueFrom(this.http.get<ProdutoCatalogo[]>(this.base + '/catalogo'));
  }

  urlAmostra(amostra: AmostraDocumento): string {
    return this.base + '/amostras/' + amostra.toLowerCase();
  }

  amostra(amostra: AmostraDocumento) {
    return firstValueFrom(this.http.get(this.urlAmostra(amostra), { responseType: 'text' }));
  }

  criar(dados: {modalidade: Modalidade; itens: {codigo: string; quantidade: number}[]}) {
    return firstValueFrom(this.http.post<Detalhe>(this.base + '/pedidos', dados));
  }

  listar(equipe: boolean, pagina: number, tamanho: number, etapa: string) {
    let params = new HttpParams().set('page', pagina).set('size', tamanho);
    if (etapa) params = params.set('etapa', etapa);
    return firstValueFrom(this.http.get<Pagina>(this.recurso(equipe), { params }));
  }

  pedido(id: string, equipe: boolean) {
    return firstValueFrom(this.http.get<Detalhe>(this.recurso(equipe) + '/' + id));
  }

  iniciarCheckout(id: string) {
    return firstValueFrom(this.http.post<{url: string}>(this.recurso(false) + '/' + id + '/checkout', null));
  }

  executar(id: string, equipe: boolean, dados: Comando) {
    return firstValueFrom(this.http.post<Detalhe>(this.recurso(equipe) + '/' + id + '/acoes', dados));
  }

  private recurso(equipe: boolean) {
    return this.base + (equipe ? '/equipe/pedidos' : '/pedidos');
  }
}
