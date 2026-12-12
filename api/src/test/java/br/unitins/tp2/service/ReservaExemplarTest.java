package br.unitins.tp2.service;

import static org.junit.jupiter.api.Assertions.*;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.model.*;
import java.util.List;
import org.junit.jupiter.api.Test;

class ReservaExemplarTest {
    private ItemPedido item(long id, long modelo) {
        var arma = new Arma();
        arma.setId(modelo);
        var item = new ItemPedido();
        item.setId(id);
        item.setArma(arma);
        item.setQuantidade(1);
        return item;
    }

    @Test
    void exigeMesmoModeloParaTroca() {
        var item = item(1, 10);
        var ex = new ExemplarArma();
        ex.setArma(item(2, 11).getArma());
        assertThrows(ConflitoNegocioException.class, () -> PedidoComplianceService.conferirSeries(item, List.of(ex)));
        ex.setArma(item.getArma());
        assertDoesNotThrow(() -> PedidoComplianceService.conferirSeries(item, List.of(ex)));
    }

    @Test
    void reservaExclusivaDoItem() {
        var item = item(1, 10);
        var ex = new ExemplarArma();
        ex.setArma(item.getArma());
        ex.setReserva(item(2, 10));
        for (var status : StatusExemplarArma.values()) {
            if (status == StatusExemplarArma.DISPONIVEL) continue;
            ex.setStatusExemplar(status);
            assertThrows(ConflitoNegocioException.class, () -> PedidoComplianceService.conferirSeries(item, List.of(ex)));
        }
        ex.setStatusExemplar(StatusExemplarArma.RESERVADO_CHECKOUT);
        ex.setReserva(item);
        assertDoesNotThrow(() -> PedidoComplianceService.conferirSeries(item, List.of(ex)));
    }
}
