import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  CriarPedidoDTO,
  PedidoResponseDTO,
  PedidoHistoricoDTO,
  RevisaoCheckoutDTO,
  RevisaoCheckoutResponseDTO,
  SubmeterDocumentoConformidadeDTO,
} from '../models/pedido.model';
import {
  IniciarPagamentoStripeDTO,
  PagamentoConfigResponseDTO,
  PagamentoResponseDTO,
} from '../models/pagamento.model';
import { PageResponse } from '../models/page-response.model';
import { RuntimeConfigService } from '../config/runtime-config.service';

export interface RegistrarGuiaTrafegoPayload {
  numeroGuia: string;
  tipoGuiaId: number;
  orgaoEmissorId: number;
  codigoVerificacao: string;
  origemTrajeto: string;
  destinoAcervo: string;
  validaDe: string;
  validaAte: string;
  armaDesmuniciadaConfirmada: boolean;
  arquivoGuiaUrl?: string | null;
}

export interface UploadArquivoPayloadResponse {
  chave: string;
  url: string;
  nomeOriginal: string;
  mimeType: string;
  tamanhoBytes: number;
}

@Injectable({ providedIn: 'root' })
export class PedidoApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  obterConfigPagamento(): Promise<PagamentoConfigResponseDTO> {
    return firstValueFrom(
      this.http.get<PagamentoConfigResponseDTO>(this.config.buildApiUrl('/pagamentos/config')),
    );
  }

  revisarCheckout(dto: RevisaoCheckoutDTO): Promise<RevisaoCheckoutResponseDTO> {
    return firstValueFrom(
      this.http.post<RevisaoCheckoutResponseDTO>(this.config.buildApiUrl('/pedidos/revisao'), dto),
    );
  }

  criarPedido(dto: CriarPedidoDTO): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(this.config.buildApiUrl('/pedidos'), dto),
    );
  }

  async consultarAptidaoCarrinho(armas: readonly number[]): Promise<number[]> {
    const respostas: Promise<number[]>[] = [];
    for (let inicio = 0; inicio < armas.length; inicio += 50) {
      const params = new HttpParams({ fromObject: { arma: armas.slice(inicio, inicio + 50) } });
      respostas.push(firstValueFrom(
        this.http.get<number[]>(this.config.buildApiUrl('/pedidos/me/aptidao-carrinho'), { params }),
      ));
    }
    return (await Promise.all(respostas)).flat();
  }

  paginaMeusPedidos(page: number, ordenar: string, size = 20): Promise<PageResponse<PedidoHistoricoDTO>> {
    return firstValueFrom(this.http.get<PageResponse<PedidoHistoricoDTO>>(this.config.buildApiUrl('/pedidos/me/pagina'),
      {params: {page, ordenar, size}}));
  }

  listarMeusPedidos(): Promise<PedidoResponseDTO[]> {
    return firstValueFrom(
      this.http.get<PedidoResponseDTO[]>(this.config.buildApiUrl('/pedidos/me')),
    );
  }

  buscarMeuPedido(referencia: number | string): Promise<PedidoResponseDTO> {
    const caminho = typeof referencia === 'number' ? String(referencia) : 'codigo/' + encodeURIComponent(referencia);
    return firstValueFrom(
      this.http.get<PedidoResponseDTO>(this.config.buildApiUrl(`/pedidos/me/${caminho}`)),
    );
  }

  cancelarPedido(id: number): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(this.config.buildApiUrl(`/pedidos/${id}/cancelamento`), {}),
    );
  }

  iniciarPagamento(id: number, dto: IniciarPagamentoStripeDTO): Promise<PagamentoResponseDTO> {
    return firstValueFrom(
      this.http.post<PagamentoResponseDTO>(
        this.config.buildApiUrl(`/pedidos/${id}/pagamentos/stripe`),
        dto,
      ),
    );
  }

  enviarDocumento(
    pedidoId: number,
    dto: SubmeterDocumentoConformidadeDTO,
  ): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(
        this.config.buildApiUrl(`/pedidos/${pedidoId}/conformidade/documentos`),
        dto,
      ),
    );
  }

  enviarGuiaTrafego(
    pedidoId: number,
    dto: RegistrarGuiaTrafegoPayload,
  ): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(
        this.config.buildApiUrl(`/pedidos/${pedidoId}/conformidade/guia-trafego`),
        dto,
      ),
    );
  }

  uploadArquivo(
    destino: 'armas' | 'marcas' | 'documentos',
    file: File, pedidoId?: number,
  ): Promise<UploadArquivoPayloadResponse> {
    const formData = new FormData();
    formData.append('arquivo', file, file.name);
    return firstValueFrom(
      this.http.post<UploadArquivoPayloadResponse>(
        this.config.buildApiUrl(`/arquivos/upload/${destino}${pedidoId ? "?pedidoId=" + pedidoId : ""}`),
        formData,
      ),
    );
  }

  baixarDocumentoPrivado(pedidoId: number, docId: number): Promise<Blob> {
    return firstValueFrom(
      this.http.get(this.config.buildApiUrl(`/pedidos/${pedidoId}/documentos/${docId}/arquivo`), {
        responseType: 'blob',
      }),
    );
  }
}
