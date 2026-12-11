package br.unitins.tp2.service;

import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.model.Cliente;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.repository.PedidoRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PedidoCodigoTest {

    @Test
    void customerLookupUsesTheAuthenticatedOwnerAndNormalizedCode() {
        var cliente = new Cliente();
        cliente.setId(27L);
        var service = new PedidoConsultaServiceImpl();
        service.authService = new AuthService() {
            @Override
            public Cliente obterClienteAutenticado() {
                return cliente;
            }
        };
        service.pedidoRepository = new PedidoRepository() {
            @Override
            public Optional<Pedido> buscarPorCodigoDoCliente(String codigo, Long clienteId) {
                assertEquals(27L, clienteId);
                assertEquals("PED-2026-441015", codigo);
                return Optional.empty();
            }
        };

        assertThrows(ResourceNotFoundException.class,
                () -> service.buscarMeuPedidoPorCodigo("ped-2026-441015"));
    }

    @Test
    void staffLookupUsesTheExactNormalizedCode() {
        var service = new PedidoConsultaServiceImpl();
        service.pedidoRepository = new PedidoRepository() {
            @Override
            public Optional<Pedido> buscarPorCodigo(String codigo) {
                assertEquals("PED-2026-441015", codigo);
                return Optional.empty();
            }
        };

        assertThrows(ResourceNotFoundException.class,
                () -> service.buscarPedidoAdminPorCodigo("ped-2026-441015"));
    }
}
