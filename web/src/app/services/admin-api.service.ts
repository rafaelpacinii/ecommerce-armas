import { MovimentoExemplar } from '../models/catalogo.model';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  AcabamentoDTO,
  AcabamentoResponseDTO,
  ArmaDTO,
  ArmaResponseDTO,
  CalibreDTO,
  CalibreResponseDTO,
  CategoriaArmaDTO,
  CategoriaArmaResponseDTO,
  ExemplarArmaDTO,
  ExemplarArmaResponseDTO,
  MarcaDTO,
  MarcaResponseDTO,
  MaterialDTO,
  MaterialResponseDTO,
  PaisDTO,
  PaisResponseDTO,
  SistemaMiraDTO,
  SistemaMiraResponseDTO,
} from '../models/catalogo.model';
import { AdminDashboardResumoResponseDTO } from '../models/admin.model';
import {
  ClienteResponseDTO,
  ClienteResumoDTO,
  ContatosClienteDTO,
  CredencialResponseDTO,
  ValidarCredencialAdminDTO,
} from '../models/cliente.model';
import { PageResponse } from '../models/page-response.model';
import { CupomDTO, CupomResponseDTO } from '../models/cupom.model';
import { PedidoResponseDTO } from '../models/pedido.model';
import {
  TransportadoraPceResponseDTO,
  UnidadeRetiradaResponseDTO,
} from '../models/logistica.model';
import { RuntimeConfigService } from '../config/runtime-config.service';
import { RegistrarGuiaTrafegoPayload } from './pedido-api.service';

export interface AnalisarDocumentoAdminPayload {
  aprovado: boolean;
  motivoRejeicao?: string | null;
  parecerGeral?: string | null;
}

export interface FaturarAlocarSerieAdminPayload {
  numeroNota: string;
  serieNota: string;
  chaveAcessoNfe: string;
  codigoAutenticidade?: string | null;
  cfop: string;
  danfeUrl?: string | null;
  protocoloComunicacaoVenda48h: string;
  numerosSerie: string[];
}

export interface LiberarLogisticaAdminPayload {
  guiaId: number;
  seriesConferidas: string[];
  codigoRastreio?: string | null;
  observacao?: string | null;
}

export interface ConfirmarEntregaTitularAdminPayload {
  recebedorNomeTitular: string;
  recebedorCpfVerificado: string;
  observacao?: string | null;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  atualizarAtivo(colecao: string, id: number, ativo: boolean, versao: number): Promise<void> {
    return firstValueFrom(this.http.patch<void>(
      this.config.buildApiUrl(`/admin/${colecao}/${id}/ativo`),
      { ativo, versao },
    ));
  }

  originalImagem(produto: number, imagem: number): Promise<Blob> {
    return firstValueFrom(this.http.get(
      this.config.buildApiUrl(`/admin/armas/${produto}/imagens/${imagem}/original`),
      { responseType: 'blob' },
    ));
  }

  urlArquivoPublico(destino: string, nome: string): string {
    return this.config.buildApiUrl(`/arquivos/${destino}/${encodeURIComponent(nome)}`);
  }

  obterDashboardResumo(): Promise<AdminDashboardResumoResponseDTO> {
    return firstValueFrom(
      this.http.get<AdminDashboardResumoResponseDTO>(
        this.config.buildApiUrl('/admin/dashboard/resumo'),
      ),
    );
  }

  // --- Orders & Armorer Compliance Desk ---
  listarPedidos(statusId?: number | null): Promise<PedidoResponseDTO[]> {
    let params = new HttpParams();
    if (statusId != null) params = params.set('statusId', String(statusId));
    return firstValueFrom(
      this.http.get<PedidoResponseDTO[]>(this.config.buildApiUrl('/admin/pedidos'), { params }),
    );
  }

  buscarPedido(referencia: number | string): Promise<PedidoResponseDTO> {
    const caminho = typeof referencia === 'number' ? String(referencia) : 'codigo/' + encodeURIComponent(referencia);
    return firstValueFrom(
      this.http.get<PedidoResponseDTO>(this.config.buildApiUrl(`/admin/pedidos/${caminho}`)),
    );
  }

  analisarDocumento(
    pedidoId: number,
    docId: number,
    dto: AnalisarDocumentoAdminPayload,
  ): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(
        this.config.buildApiUrl(`/admin/pedidos/${pedidoId}/documentos/${docId}/analise`),
        dto,
      ),
    );
  }

  faturarEAlocar(
    pedidoId: number,
    dto: FaturarAlocarSerieAdminPayload,
  ): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(
        this.config.buildApiUrl(`/admin/pedidos/${pedidoId}/faturamento-serie`),
        dto,
      ),
    );
  }

  cancelarNf(pedidoId: number, dto: { motivo: string; chaveDevolucao?: string; protocoloCancelamento?: string }) {
    return firstValueFrom(this.http.post<PedidoResponseDTO>(
      this.config.buildApiUrl(`/admin/pedidos/${pedidoId}/cancelar-nf-devolucao`), dto));
  }

  registrarGuiaAdmin(
    pedidoId: number,
    dto: RegistrarGuiaTrafegoPayload,
  ): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(
        this.config.buildApiUrl(`/admin/pedidos/${pedidoId}/guia-trafego`),
        dto,
      ),
    );
  }

  liberarLogistica(
    pedidoId: number,
    dto: LiberarLogisticaAdminPayload,
  ): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(
        this.config.buildApiUrl(`/admin/pedidos/${pedidoId}/liberacao-logistica`),
        dto,
      ),
    );
  }

  confirmarEntrega(
    pedidoId: number,
    dto: ConfirmarEntregaTitularAdminPayload,
  ): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(
        this.config.buildApiUrl(`/admin/pedidos/${pedidoId}/entrega-titular`),
        dto,
      ),
    );
  }

  estornarPedido(pedidoId: number, motivo: string): Promise<PedidoResponseDTO> {
    return firstValueFrom(
      this.http.post<PedidoResponseDTO>(
        this.config.buildApiUrl(`/admin/pedidos/${pedidoId}/estorno`),
        { motivo },
      ),
    );
  }

  // --- 3NF Catalog & Logistics CRUDs (Used by Track 4C & Armorer Desk) ---
  listarPaises(): Promise<PaisResponseDTO[]> {
    return firstValueFrom(this.http.get<PaisResponseDTO[]>(this.config.buildApiUrl('/admin/paises')));
  }
  salvarPais(id: number | null, dto: PaisDTO): Promise<PaisResponseDTO> {
    const url = id ? `/admin/paises/${id}` : '/admin/paises';
    return firstValueFrom(
      id
        ? this.http.put<PaisResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<PaisResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }

  listarMarcas(): Promise<MarcaResponseDTO[]> {
    return firstValueFrom(this.http.get<MarcaResponseDTO[]>(this.config.buildApiUrl('/admin/marcas')));
  }
  salvarMarca(id: number | null, dto: MarcaDTO): Promise<MarcaResponseDTO> {
    const url = id ? `/admin/marcas/${id}` : '/admin/marcas';
    return firstValueFrom(
      id
        ? this.http.put<MarcaResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<MarcaResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarMarca(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(this.config.buildApiUrl(`/admin/marcas/${id}`)));
  }

  listarCategorias(): Promise<CategoriaArmaResponseDTO[]> {
    return firstValueFrom(
      this.http.get<CategoriaArmaResponseDTO[]>(this.config.buildApiUrl('/admin/categorias')),
    );
  }
  salvarCategoria(id: number | null, dto: CategoriaArmaDTO): Promise<CategoriaArmaResponseDTO> {
    const url = id ? `/admin/categorias/${id}` : '/admin/categorias';
    return firstValueFrom(
      id
        ? this.http.put<CategoriaArmaResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<CategoriaArmaResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarCategoria(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.config.buildApiUrl(`/admin/categorias/${id}`)),
    );
  }

  listarCalibres(): Promise<CalibreResponseDTO[]> {
    return firstValueFrom(
      this.http.get<CalibreResponseDTO[]>(this.config.buildApiUrl('/admin/calibres')),
    );
  }
  salvarCalibre(id: number | null, dto: CalibreDTO): Promise<CalibreResponseDTO> {
    const url = id ? `/admin/calibres/${id}` : '/admin/calibres';
    return firstValueFrom(
      id
        ? this.http.put<CalibreResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<CalibreResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarCalibre(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(this.config.buildApiUrl(`/admin/calibres/${id}`)));
  }

  listarMateriais(): Promise<MaterialResponseDTO[]> {
    return firstValueFrom(
      this.http.get<MaterialResponseDTO[]>(this.config.buildApiUrl('/admin/materiais')),
    );
  }
  salvarMaterial(id: number | null, dto: MaterialDTO): Promise<MaterialResponseDTO> {
    const url = id ? `/admin/materiais/${id}` : '/admin/materiais';
    return firstValueFrom(
      id
        ? this.http.put<MaterialResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<MaterialResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarMaterial(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.config.buildApiUrl(`/admin/materiais/${id}`)),
    );
  }

  listarAcabamentos(): Promise<AcabamentoResponseDTO[]> {
    return firstValueFrom(
      this.http.get<AcabamentoResponseDTO[]>(this.config.buildApiUrl('/admin/acabamentos')),
    );
  }
  salvarAcabamento(id: number | null, dto: AcabamentoDTO): Promise<AcabamentoResponseDTO> {
    const url = id ? `/admin/acabamentos/${id}` : '/admin/acabamentos';
    return firstValueFrom(
      id
        ? this.http.put<AcabamentoResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<AcabamentoResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarAcabamento(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.config.buildApiUrl(`/admin/acabamentos/${id}`)),
    );
  }

  listarMiras(): Promise<SistemaMiraResponseDTO[]> {
    return firstValueFrom(
      this.http.get<SistemaMiraResponseDTO[]>(this.config.buildApiUrl('/admin/sistemas-mira')),
    );
  }
  salvarMira(id: number | null, dto: SistemaMiraDTO): Promise<SistemaMiraResponseDTO> {
    const url = id ? `/admin/sistemas-mira/${id}` : '/admin/sistemas-mira';
    return firstValueFrom(
      id
        ? this.http.put<SistemaMiraResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<SistemaMiraResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarMira(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.config.buildApiUrl(`/admin/sistemas-mira/${id}`)),
    );
  }

  opcoesCatalogo() {
    return firstValueFrom(this.http.get<{
      marcas: MarcaResponseDTO[]; categorias: CategoriaArmaResponseDTO[];
      calibres: CalibreResponseDTO[]; paises: PaisResponseDTO[]; materiais: MaterialResponseDTO[];
      acabamentos: AcabamentoResponseDTO[]; miras: SistemaMiraResponseDTO[];
    }>(this.config.buildApiUrl('/admin/armas/opcoes')));
  }

  opcoesEstoque() {
    return firstValueFrom(this.http.get<Pick<ArmaResponseDTO, 'id' | 'nome' | 'sku'>[]>(
      this.config.buildApiUrl('/admin/exemplares/opcoes')));
  }
  buscarArma(id: number): Promise<ArmaResponseDTO> {
    return firstValueFrom(
      this.http.get<ArmaResponseDTO>(this.config.buildApiUrl(`/admin/armas/${id}`)),
    );
  }
  salvarArma(id: number | null, dto: ArmaDTO): Promise<ArmaResponseDTO> {
    const url = id ? `/admin/armas/${id}` : '/admin/armas';
    return firstValueFrom(
      id
        ? this.http.put<ArmaResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<ArmaResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarArma(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(this.config.buildApiUrl(`/admin/armas/${id}`)));
  }

  listarExemplares(armaId?: number | null): Promise<ExemplarArmaResponseDTO[]> {
    let params = new HttpParams();
    if (armaId != null) params = params.set('armaId', String(armaId));
    return firstValueFrom(
      this.http.get<ExemplarArmaResponseDTO[]>(this.config.buildApiUrl('/admin/exemplares'), {
        params,
      }),
    );
  }
  movimentacoes(id: number) {
    return firstValueFrom(this.http.get<MovimentoExemplar[]>(
      this.config.buildApiUrl(`/admin/exemplares/${id}/movimentacoes`)));
  }

  salvarExemplar(id: number | null, dto: ExemplarArmaDTO): Promise<ExemplarArmaResponseDTO> {
    const url = id ? `/admin/exemplares/${id}` : '/admin/exemplares';
    return firstValueFrom(
      id
        ? this.http.put<ExemplarArmaResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<ExemplarArmaResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }

  listarTransportadoras(): Promise<TransportadoraPceResponseDTO[]> {
    return firstValueFrom(
      this.http.get<TransportadoraPceResponseDTO[]>(
        this.config.buildApiUrl('/admin/transportadoras-pce'),
      ),
    );
  }
  salvarTransportadora(id: number | null, dto: unknown): Promise<TransportadoraPceResponseDTO> {
    const url = id ? `/admin/transportadoras-pce/${id}` : '/admin/transportadoras-pce';
    return firstValueFrom(
      id
        ? this.http.put<TransportadoraPceResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<TransportadoraPceResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarTransportadora(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.config.buildApiUrl(`/admin/transportadoras-pce/${id}`)),
    );
  }

  listarUnidades(): Promise<UnidadeRetiradaResponseDTO[]> {
    return firstValueFrom(
      this.http.get<UnidadeRetiradaResponseDTO[]>(
        this.config.buildApiUrl('/admin/unidades-retirada'),
      ),
    );
  }
  salvarUnidade(id: number | null, dto: unknown): Promise<UnidadeRetiradaResponseDTO> {
    const url = id ? `/admin/unidades-retirada/${id}` : '/admin/unidades-retirada';
    return firstValueFrom(
      id
        ? this.http.put<UnidadeRetiradaResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<UnidadeRetiradaResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarUnidade(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.config.buildApiUrl(`/admin/unidades-retirada/${id}`)),
    );
  }

  listarCupons(): Promise<CupomResponseDTO[]> {
    return firstValueFrom(this.http.get<CupomResponseDTO[]>(this.config.buildApiUrl('/admin/cupons')));
  }
  salvarCupom(id: number | null, dto: CupomDTO): Promise<CupomResponseDTO> {
    const url = id ? `/admin/cupons/${id}` : '/admin/cupons';
    return firstValueFrom(
      id
        ? this.http.put<CupomResponseDTO>(this.config.buildApiUrl(url), dto)
        : this.http.post<CupomResponseDTO>(this.config.buildApiUrl(url), dto),
    );
  }
  inativarCupom(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(this.config.buildApiUrl(`/admin/cupons/${id}`)));
  }

  pesquisarClientes(busca: string, ordenar: string, page: number, size = 20): Promise<PageResponse<ClienteResumoDTO>> {
    return firstValueFrom(this.http.get<PageResponse<ClienteResumoDTO>>(this.config.buildApiUrl('/admin/clientes/pagina'),
      { params: { busca, ordenar, page, size } }));
  }

  paginaPedidos(busca: string, statusId: number | null, ordenar: string, page: number, size = 20): Promise<PageResponse<PedidoResponseDTO>> {
    let params = new HttpParams().set('busca', busca).set('ordenar', ordenar).set('page', page).set('size', size);
    if (statusId !== null) params = params.set('statusId', statusId);
    return firstValueFrom(this.http.get<PageResponse<PedidoResponseDTO>>(this.config.buildApiUrl('/admin/pedidos/pagina'), { params }));
  }

  paginaArmas(busca: string, ativo: boolean | null, ordenar: string, page: number, size = 20): Promise<PageResponse<ArmaResponseDTO>> {
    let params = new HttpParams().set('busca', busca).set('ordenar', ordenar).set('page', page).set('size', size);
    if (ativo !== null) params = params.set('ativo', ativo);
    return firstValueFrom(this.http.get<PageResponse<ArmaResponseDTO>>(this.config.buildApiUrl('/admin/armas/pagina'), { params }));
  }

  paginaExemplares(armaId: number | null, busca: string, statusId: number | null, ordenar: string, page: number, size = 20): Promise<PageResponse<ExemplarArmaResponseDTO>> {
    let params = new HttpParams().set('busca', busca).set('ordenar', ordenar).set('page', page).set('size', size);
    if (armaId !== null) params = params.set('armaId', armaId);
    if (statusId !== null) params = params.set('statusId', statusId);
    return firstValueFrom(this.http.get<PageResponse<ExemplarArmaResponseDTO>>(this.config.buildApiUrl('/admin/exemplares/pagina'), { params }));
  }

  paginaTransportadoras(busca: string, ativo: boolean | null, ordenar: string, page: number, size = 20): Promise<PageResponse<TransportadoraPceResponseDTO>> {
    let params = new HttpParams().set('busca', busca).set('ordenar', ordenar).set('page', page).set('size', size);
    if (ativo !== null) params = params.set('ativo', ativo);
    return firstValueFrom(this.http.get<PageResponse<TransportadoraPceResponseDTO>>(this.config.buildApiUrl('/admin/transportadoras-pce/pagina'), { params }));
  }

  paginaUnidades(busca: string, ativo: boolean | null, ordenar: string, page: number, size = 20): Promise<PageResponse<UnidadeRetiradaResponseDTO>> {
    let params = new HttpParams().set('busca', busca).set('ordenar', ordenar).set('page', page).set('size', size);
    if (ativo !== null) params = params.set('ativo', ativo);
    return firstValueFrom(this.http.get<PageResponse<UnidadeRetiradaResponseDTO>>(this.config.buildApiUrl('/admin/unidades-retirada/pagina'), { params }));
  }

  paginaCupons(busca: string, ativo: boolean | null, ordenar: string, page: number, size = 20): Promise<PageResponse<CupomResponseDTO>> {
    let params = new HttpParams().set('busca', busca).set('ordenar', ordenar).set('page', page).set('size', size);
    if (ativo !== null) params = params.set('ativo', ativo);
    return firstValueFrom(this.http.get<PageResponse<CupomResponseDTO>>(this.config.buildApiUrl('/admin/cupons/pagina'), { params }));
  }

  detalheCliente(id: number): Promise<ClienteResponseDTO> {
    return firstValueFrom(this.http.get<ClienteResponseDTO>(this.config.buildApiUrl(`/admin/clientes/${id}`)));
  }

  atualizarContatos(id: number, dto: ContatosClienteDTO): Promise<ClienteResponseDTO> {
    return firstValueFrom(this.http.put<ClienteResponseDTO>(this.config.buildApiUrl(`/admin/clientes/${id}/contatos`), dto));
  }

  listarClientes(): Promise<ClienteResponseDTO[]> {
    return firstValueFrom(
      this.http.get<ClienteResponseDTO[]>(this.config.buildApiUrl('/admin/clientes')),
    );
  }
  validarCredencial(
    clienteId: number,
    credId: number,
    dto: ValidarCredencialAdminDTO,
  ): Promise<CredencialResponseDTO> {
    return firstValueFrom(
      this.http.patch<CredencialResponseDTO>(
        this.config.buildApiUrl(`/admin/clientes/${clienteId}/credenciais/${credId}/validacao`),
        dto,
      ),
    );
  }
}
