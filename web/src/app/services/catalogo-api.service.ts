import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ArmaResponseDTO,
  AvaliacaoArmaResponseDTO,
  AvaliacoesArmaResumoResponseDTO,
  CatalogoFacetasResponseDTO,
  CriarAvaliacaoArmaDTO,
  DominiosCatalogoResponse,
} from '../models/catalogo.model';
import {
  CepConsultaResponseDTO,
  EstadoResponseDTO,
  MunicipioResponseDTO,
} from '../models/localidade.model';
import { OpcoesLogisticaPceResponseDTO } from '../models/logistica.model';
import { PageResponse } from '../models/page-response.model';
import { RuntimeConfigService } from '../config/runtime-config.service';

export interface FiltroCatalogoParams {
  busca?: string;
  marcaId?: number | null;
  categoriaId?: number | null;
  calibreId?: number | null;
  especieId?: number | null;
  classificacaoLegalId?: number | null;
  funcionamentoId?: number | null;
  precoMin?: number | null;
  precoMax?: number | null;
  emEstoque?: boolean | null;
  destaque?: boolean | null;
  ordenar?: string;
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class CatalogoApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  pesquisarArmas(filtro: FiltroCatalogoParams = {}): Promise<PageResponse<ArmaResponseDTO>> {
    let params = new HttpParams();
    for (const [k, v] of Object.entries(filtro)) {
      if (v !== undefined && v !== null && v !== '') {
        params = params.set(k, String(v));
      }
    }
    return firstValueFrom(
      this.http.get<PageResponse<ArmaResponseDTO>>(this.config.buildApiUrl('/catalogo/armas'), {
        params,
      }),
    );
  }


  listarDestaques(): Promise<ArmaResponseDTO[]> {
    return firstValueFrom(
      this.http.get<ArmaResponseDTO[]>(this.config.buildApiUrl('/catalogo/armas/destaques')),
    );
  }

  buscarDetalhe(id: number): Promise<ArmaResponseDTO> {
    return firstValueFrom(
      this.http.get<ArmaResponseDTO>(this.config.buildApiUrl(`/catalogo/armas/${id}`)),
    );
  }

  obterFacetas(): Promise<CatalogoFacetasResponseDTO> {
    return firstValueFrom(
      this.http.get<CatalogoFacetasResponseDTO>(this.config.buildApiUrl('/catalogo/filtros')),
    );
  }

  obterDominios(): Promise<DominiosCatalogoResponse> {
    return firstValueFrom(
      this.http.get<DominiosCatalogoResponse>(this.config.buildApiUrl('/catalogo/dominios')),
    );
  }

  listarAvaliacoes(armaId: number, somenteResumo = false): Promise<AvaliacoesArmaResumoResponseDTO> {
    return firstValueFrom(
      this.http.get<AvaliacoesArmaResumoResponseDTO>(
        this.config.buildApiUrl(`/catalogo/armas/${armaId}/avaliacoes`),
        { params: { somenteResumo } },
      ),
    );
  }

  paginaAvaliacoes(
    armaId: number,
    ordenar = 'recentes',
    page = 0,
    size = 10,
  ): Promise<PageResponse<AvaliacaoArmaResponseDTO>> {
    const params = new HttpParams().set('ordenar', ordenar).set('page', page).set('size', size);
    return firstValueFrom(
      this.http.get<PageResponse<AvaliacaoArmaResponseDTO>>(
        this.config.buildApiUrl(`/catalogo/armas/${armaId}/avaliacoes/pagina`),
        { params },
      ),
    );
  }

  criarAvaliacao(armaId: number, dto: CriarAvaliacaoArmaDTO): Promise<AvaliacaoArmaResponseDTO> {
    return firstValueFrom(
      this.http.post<AvaliacaoArmaResponseDTO>(
        this.config.buildApiUrl(`/catalogo/armas/${armaId}/avaliacoes`),
        dto,
      ),
    );
  }

  listarEstados(): Promise<EstadoResponseDTO[]> {
    return firstValueFrom(
      this.http.get<EstadoResponseDTO[]>(this.config.buildApiUrl('/localidades/estados')),
    );
  }

  listarMunicipios(uf: string): Promise<MunicipioResponseDTO[]> {
    return firstValueFrom(
      this.http.get<MunicipioResponseDTO[]>(
        this.config.buildApiUrl(`/localidades/estados/${encodeURIComponent(uf)}/municipios`),
      ),
    );
  }

  consultarCep(cep: string): Promise<CepConsultaResponseDTO> {
    const limpo = cep.replace(/\D/g, '');
    return firstValueFrom(
      this.http.get<CepConsultaResponseDTO>(this.config.buildApiUrl(`/localidades/cep/${limpo}`)),
    );
  }

  consultarOpcoesLogistica(uf?: string | null): Promise<OpcoesLogisticaPceResponseDTO> {
    let params = new HttpParams();
    if (uf) params = params.set('uf', uf);
    return firstValueFrom(
      this.http.get<OpcoesLogisticaPceResponseDTO>(
        this.config.buildApiUrl('/logistica-pce/opcoes'),
        { params },
      ),
    );
  }
}
