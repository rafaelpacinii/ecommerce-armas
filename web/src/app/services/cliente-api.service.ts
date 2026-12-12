import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ArmaResponseDTO } from '../models/catalogo.model';
import {
  ClientePerfilDTO,
  ContatosClienteDTO,
  ClienteResponseDTO,
  CredencialDTO,
  CredencialResponseDTO,
  EnderecoDTO,
  EnderecoResponseDTO,
} from '../models/cliente.model';
import { PageResponse } from '../models/page-response.model';
import { RuntimeConfigService } from '../config/runtime-config.service';

@Injectable({ providedIn: 'root' })
export class ClienteApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  obterPerfil(): Promise<ClienteResponseDTO> {
    return firstValueFrom(
      this.http.get<ClienteResponseDTO>(this.config.buildApiUrl('/clientes/me')),
    );
  }

  atualizarContatos(dto: ContatosClienteDTO): Promise<ClienteResponseDTO> {
    return firstValueFrom(this.http.put<ClienteResponseDTO>(this.config.buildApiUrl('/clientes/me/contatos'), dto));
  }

  atualizarPerfil(dto: ClientePerfilDTO): Promise<ClienteResponseDTO> {
    return firstValueFrom(
      this.http.put<ClienteResponseDTO>(this.config.buildApiUrl('/clientes/me'), dto),
    );
  }

  listarCredenciais(): Promise<CredencialResponseDTO[]> {
    return firstValueFrom(
      this.http.get<CredencialResponseDTO[]>(this.config.buildApiUrl('/clientes/me/credenciais')),
    );
  }

  adicionarCredencial(dto: CredencialDTO): Promise<CredencialResponseDTO> {
    return firstValueFrom(
      this.http.post<CredencialResponseDTO>(
        this.config.buildApiUrl('/clientes/me/credenciais'),
        dto,
      ),
    );
  }

  atualizarCredencial(id: number, dto: CredencialDTO): Promise<CredencialResponseDTO> {
    return firstValueFrom(this.http.put<CredencialResponseDTO>(
      this.config.buildApiUrl(`/clientes/me/credenciais/${id}`), dto,
    ));
  }

  removerCredencial(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.config.buildApiUrl(`/clientes/me/credenciais/${id}`)),
    );
  }

  listarEnderecos(): Promise<EnderecoResponseDTO[]> {
    return firstValueFrom(
      this.http.get<EnderecoResponseDTO[]>(this.config.buildApiUrl('/clientes/me/enderecos')),
    );
  }

  criarEndereco(dto: EnderecoDTO): Promise<EnderecoResponseDTO> {
    return firstValueFrom(
      this.http.post<EnderecoResponseDTO>(this.config.buildApiUrl('/clientes/me/enderecos'), dto),
    );
  }

  atualizarEndereco(id: number, dto: EnderecoDTO): Promise<EnderecoResponseDTO> {
    return firstValueFrom(
      this.http.put<EnderecoResponseDTO>(
        this.config.buildApiUrl(`/clientes/me/enderecos/${id}`),
        dto,
      ),
    );
  }

  removerEndereco(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.config.buildApiUrl(`/clientes/me/enderecos/${id}`)),
    );
  }

  listarDesejos(): Promise<ArmaResponseDTO[]> {
    return firstValueFrom(this.http.get<ArmaResponseDTO[]>(this.config.buildApiUrl('/desejos')));
  }

  paginaDesejos(ordenar = 'recentes', page = 0, size = 12): Promise<PageResponse<ArmaResponseDTO>> {
    const params = new HttpParams().set('ordenar', ordenar).set('page', page).set('size', size);
    return firstValueFrom(
      this.http.get<PageResponse<ArmaResponseDTO>>(this.config.buildApiUrl('/desejos/pagina'), { params }),
    );
  }

  favoritar(armaId: number): Promise<void> {
    return firstValueFrom(
      this.http.put<void>(this.config.buildApiUrl(`/desejos/${armaId}`), null),
    );
  }

  desfavoritar(armaId: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(this.config.buildApiUrl(`/desejos/${armaId}`)));
  }
}
