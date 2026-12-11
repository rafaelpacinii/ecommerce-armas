package br.unitins.tp2.service;

import br.unitins.tp2.dto.OperacoesDTOs.AdminDashboardResumoResponseDTO;
import br.unitins.tp2.dto.OperacoesDTOs.PedidoHistoricoDTO;
import br.unitins.tp2.dto.OperacoesDTOs.PedidoResponseDTO;
import br.unitins.tp2.dto.PageResponse;
import java.util.List;

public interface PedidoConsultaService {
    List<PedidoResponseDTO> listarMeusPedidos();

    PageResponse<PedidoHistoricoDTO> paginaMeusPedidos(String ordenar, int page, int size);

    PedidoResponseDTO buscarMeuPedido(Long id);

    PedidoResponseDTO buscarMeuPedidoPorCodigo(String codigo);

    List<PedidoResponseDTO> listarPedidosAdmin(Integer statusId);

    PageResponse<PedidoResponseDTO> paginaPedidosAdmin(String busca, Integer statusId, String ordenar, int page, int size);

    PedidoResponseDTO buscarPedidoAdmin(Long id);

    PedidoResponseDTO buscarPedidoAdminPorCodigo(String codigo);

    AdminDashboardResumoResponseDTO obterResumoDashboardAdmin();
}
