package br.unitins.tp2.service;

import br.unitins.tp2.dto.OperacoesDTOs.AdminDashboardResumoResponseDTO;
import br.unitins.tp2.dto.OperacoesDTOs.ItemHistoricoDTO;
import br.unitins.tp2.dto.OperacoesDTOs.PedidoHistoricoDTO;
import br.unitins.tp2.dto.OperacoesDTOs.PedidoResponseDTO;
import br.unitins.tp2.dto.OperacoesDTOs.PedidoUrgenteResumoDTO;
import br.unitins.tp2.dto.PageResponse;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.mapper.ResponseMappers;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.model.ProcessoConformidade;
import br.unitins.tp2.model.StatusExemplarArma;
import br.unitins.tp2.model.StatusPedido;
import br.unitins.tp2.repository.ArmaRepository;
import br.unitins.tp2.repository.ClienteRepository;
import br.unitins.tp2.repository.ExemplarArmaRepository;
import br.unitins.tp2.repository.PedidoRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@ApplicationScoped
public class PedidoConsultaServiceImpl implements PedidoConsultaService {
    @Inject br.unitins.tp2.repository.CredencialHabilitacaoRepository credenciais;
    @Inject AuthService authService;
    @Inject PedidoRepository pedidoRepository;
    @Inject ArmaRepository armaRepository;
    @Inject ExemplarArmaRepository exemplarRepository;
    @Inject ClienteRepository clienteRepository;

    @Override
    public List<PedidoResponseDTO> listarMeusPedidos() {
        Long clienteId = authService.obterClienteAutenticado().getId();
        return pedidoRepository.listarRecentesDoCliente(clienteId).stream().map(ResponseMappers::toPedido).toList();
    }

    @Override
    public PageResponse<PedidoHistoricoDTO> paginaMeusPedidos(String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        boolean maisRecentesPrimeiro = switch (ordenar) {
            case "recentes" -> true;
            case "antigos" -> false;
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        Long clienteId = authService.obterClienteAutenticado().getId();
        var consulta = pedidoRepository.consultarDoCliente(clienteId, maisRecentesPrimeiro);
        long total = consulta.count();
        page = PageResponse.limitarPagina(page, size, total);
        var pedidos = consulta.page(page, size).list().stream().map(p -> new PedidoHistoricoDTO(
                p.getId(), p.getCodigoPedido(), p.getCriadoEm(),
                ResponseMappers.enumDto(p.getStatus().getId(), p.getStatus().name(), p.getStatus().getLabel()),
                p.getItens().stream()
                        .map(i -> new ItemHistoricoDTO(i.getId(), i.getNomeArmaSnapshot(), i.getQuantidade()))
                        .toList()))
                .toList();
        return PageResponse.of(pedidos, page, size, total);
    }

    @Override
    public PedidoResponseDTO buscarMeuPedido(Long id) {
        Long clienteId = authService.obterClienteAutenticado().getId();
        return pedidoRepository.buscarPorIdDoCliente(id, clienteId)
                .map(ResponseMappers::toPedido)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
    }

    @Override
    public PedidoResponseDTO buscarMeuPedidoPorCodigo(String codigo) {
        Long clienteId = authService.obterClienteAutenticado().getId();
        return pedidoRepository.buscarPorCodigoDoCliente(codigo.toUpperCase(Locale.ROOT), clienteId)
                .map(ResponseMappers::toPedido)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
    }

    @Override
    public List<PedidoResponseDTO> listarPedidosAdmin(Integer statusId) {
        List<Pedido> pedidos = statusId == null ? pedidoRepository.listarRecentes()
                : pedidoRepository.listarRecentesPorStatus(StatusPedido.valueOf(statusId));
        return pedidos.stream().map(ResponseMappers::toPedido).toList();
    }

    @Override
    public PageResponse<PedidoResponseDTO> paginaPedidosAdmin(
            String busca, Integer statusId, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        var consulta = pedidoRepository.consultarAdmin(busca, statusId, ordenar);
        long total = consulta.count();
        page = PageResponse.limitarPagina(page, size, total);
        List<PedidoResponseDTO> itens = consulta
                .page(page, size)
                .list()
                .stream()
                .map(ResponseMappers::toPedido)
                .toList();
        return PageResponse.of(itens, page, size, total);
    }

    @Override
    public PedidoResponseDTO buscarPedidoAdmin(Long id) {
        Pedido p = pedidoRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
        return ResponseMappers.toPedido(p, true);
    }

    @Override
    public PedidoResponseDTO buscarPedidoAdminPorCodigo(String codigo) {
        return pedidoRepository.buscarPorCodigo(codigo.toUpperCase(Locale.ROOT))
                .map(p -> ResponseMappers.toPedido(p, true))
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
    }

    @Override
    public AdminDashboardResumoResponseDTO obterResumoDashboardAdmin() {
        List<Pedido> todos = pedidoRepository.listarRecentes();
        Instant agora = Instant.now();
        Instant limiteAlerta = agora.plus(Duration.ofHours(12));

        long aguardandoPagamento = 0;
        long emCompliance = 0;
        long aguardandoCrafGt = 0;
        long sla48hCritico = 0;
        long entregues = 0;
        BigDecimal receita = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        List<PedidoUrgenteResumoDTO> prioritarios = new ArrayList<>();
        for (Pedido p : todos) {
            StatusPedido st = p.getStatus();
            if (st == StatusPedido.AGUARDANDO_PAGAMENTO) {
                aguardandoPagamento++;
            } else if (st == StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS || st == StatusPedido.EM_ANALISE_COMPLIANCE) {
                emCompliance++;
            } else if (st == StatusPedido.FATURADO_AGUARDANDO_CRAF_GT
                    || st == StatusPedido.PRONTO_PARA_RETIRADA
                    || st == StatusPedido.EM_TRANSITO_PCE) {
                aguardandoCrafGt++;
            } else if (st == StatusPedido.ENTREGUE_AO_TITULAR) {
                entregues++;
            }

            if (p.getPagoEm() != null && st != StatusPedido.REEMBOLSADO
                    && st != StatusPedido.CANCELADO && st != StatusPedido.EXPIRADO) {
                receita = receita.add(p.getTotal());
            }

            ProcessoConformidade proc = p.getConformidade();
            Instant prazo48h = proc != null ? proc.getPrazoLimite48h() : null;
            boolean critico = prazo48h != null && proc.getVendaComunicadaEm() == null
                    && !prazo48h.isAfter(limiteAlerta)
                    && st != StatusPedido.CANCELADO
                    && st != StatusPedido.EXPIRADO
                    && st != StatusPedido.REEMBOLSADO
                    && st != StatusPedido.ENTREGUE_AO_TITULAR;
            if (critico) {
                sla48hCritico++;
            }

            if (st == StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS
                    || st == StatusPedido.EM_ANALISE_COMPLIANCE
                    || st == StatusPedido.FATURADO_AGUARDANDO_CRAF_GT
                    || st == StatusPedido.PRONTO_PARA_RETIRADA) {
                prioritarios.add(new PedidoUrgenteResumoDTO(
                        p.getId(), p.getCodigoPedido(), p.getCliente().getNomeCompleto(),
                        ResponseMappers.enumDto(st.getId(), st.name(), st.getLabel()),
                        p.getTotal(), prazo48h, critico, p.getCriadoEm()));
            }
        }

        prioritarios.sort(Comparator
                .comparing(PedidoUrgenteResumoDTO::sla48hCritico).reversed()
                .thenComparing(PedidoUrgenteResumoDTO::criadoEm));
        if (prioritarios.size() > 8) {
            prioritarios = prioritarios.subList(0, 8);
        }

        long armasAtivas = armaRepository.count("ativo = true");
        long exemplaresDisponiveis = exemplarRepository.count("statusExemplar = ?1", StatusExemplarArma.DISPONIVEL);
        long clientesCadastrados = clienteRepository.count();

        return new AdminDashboardResumoResponseDTO(
                todos.size(), aguardandoPagamento, emCompliance, aguardandoCrafGt,
                sla48hCritico, entregues, receita.setScale(2, RoundingMode.HALF_UP),
                armasAtivas, exemplaresDisponiveis, clientesCadastrados,
                authService.obterAdministradorAutenticado().getPermissoes().contains(
                        br.unitins.tp2.model.PermissaoAdministrativa.CLIENTES_CREDENCIAIS)
                        ? credenciais.count("statusValidacao", br.unitins.tp2.model.StatusValidacaoDocumento.EM_ANALISE) : 0,
                authService.obterAdministradorAutenticado().getPermissoes().contains(
                        br.unitins.tp2.model.PermissaoAdministrativa.PEDIDOS_COMPLIANCE) ? prioritarios : java.util.List.of());
    }
}
