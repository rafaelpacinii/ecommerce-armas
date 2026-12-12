package br.unitins.tp2.service;

import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.Cliente;
import br.unitins.tp2.model.Administrador;
import br.unitins.tp2.model.PermissaoAdministrativa;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.model.ProcessoConformidade;
import br.unitins.tp2.model.StatusPedido;
import br.unitins.tp2.repository.ArmaRepository;
import br.unitins.tp2.repository.ClienteRepository;
import br.unitins.tp2.repository.ExemplarArmaRepository;
import br.unitins.tp2.repository.PedidoRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PedidoConsultaServiceTest {
    @Test
    void customerOrderLookupIsScopedToTheAuthenticatedOwner() {
        var service = new PedidoConsultaServiceImpl();
        var cliente = new Cliente();
        cliente.setId(27L);
        service.authService = new AuthService() {
            @Override
            public Cliente obterClienteAutenticado() {
                return cliente;
            }
        };
        service.pedidoRepository = new PedidoRepository() {
            @Override
            public Optional<Pedido> buscarPorIdDoCliente(Long id, Long clienteId) {
                assertEquals(42L, id);
                assertEquals(27L, clienteId);
                return Optional.empty();
            }
        };

        assertThrows(ResourceNotFoundException.class, () -> service.buscarMeuPedido(42L));
    }

    @Test
    void invalidPaginationIsRejectedBeforeLookup() {
        var service = new PedidoConsultaServiceImpl();

        assertThrows(ValidationException.class, () -> service.paginaMeusPedidos("recentes", -1, 20));
        assertThrows(ValidationException.class, () -> service.paginaPedidosAdmin(null, null, null, 0, 51));
        assertThrows(ValidationException.class, () -> service.paginaMeusPedidos("desconhecida", 0, 20));
    }

    @Test
    void dashboardKeepsCriticalOrdersFirstAndExcludesCanceledRevenue() {
        Instant inicio = Instant.parse("2025-01-01T00:00:00Z");
        var anterior = pedido(1L, StatusPedido.EM_ANALISE_COMPLIANCE, inicio);
        var critico = pedido(2L, StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS, inicio.plusSeconds(1));
        var cancelado = pedido(3L, StatusPedido.CANCELADO, inicio.plusSeconds(2));
        var conformidade = new ProcessoConformidade();
        conformidade.setPrazoLimite48h(inicio.plusSeconds(3600));
        critico.setConformidade(conformidade);

        var service = new PedidoConsultaServiceImpl();
        service.pedidoRepository = new PedidoRepository() {
            @Override
            public List<Pedido> listarRecentes() {
                return List.of(cancelado, critico, anterior);
            }
        };
        service.armaRepository = new ArmaRepository() {
            @Override
            public long count(String query, Object... params) {
                return 4;
            }
        };
        service.exemplarRepository = new ExemplarArmaRepository() {
            @Override
            public long count(String query, Object... params) {
                return 5;
            }
        };
        service.clienteRepository = new ClienteRepository() {
            @Override
            public long count() {
                return 6;
            }
        };

        var admin = new Administrador();
        service.authService = new AuthService() {
            @Override
            public Administrador obterAdministradorAutenticado() { return admin; }
        };
        assertEquals(List.of(), service.obterResumoDashboardAdmin().filaPrioritaria());
        admin.getPermissoes().add(PermissaoAdministrativa.PEDIDOS_COMPLIANCE);
        var resumo = service.obterResumoDashboardAdmin();

        assertEquals(3, resumo.totalPedidos());
        assertEquals(2, resumo.pedidosEmCompliance());
        assertEquals(1, resumo.pedidosSla48hCritico());
        assertEquals(new BigDecimal("50.00"), resumo.receitaConfirmada());
        assertEquals(4, resumo.armasAtivas());
        assertEquals(5, resumo.exemplaresDisponiveisCofre());
        assertEquals(6, resumo.clientesCadastrados());
        assertEquals(List.of(2L, 1L), resumo.filaPrioritaria().stream().map(pedido -> pedido.id()).toList());
    }

    private static Pedido pedido(long id, StatusPedido status, Instant criadoEm) {
        var cliente = new Cliente();
        cliente.setNomeCompleto("Cliente de referência");
        var pedido = new Pedido();
        pedido.setId(id);
        pedido.setCliente(cliente);
        pedido.setStatus(status);
        pedido.setCriadoEm(criadoEm);
        pedido.setPagoEm(criadoEm);
        pedido.setFrete(new BigDecimal("25.00"));
        return pedido;
    }
}
