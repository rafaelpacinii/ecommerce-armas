package br.unitins.tp2.service;

import static org.junit.jupiter.api.Assertions.*;

import java.sql.SQLException;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.Test;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.repository.PedidoRepository;

class FaturamentoTest {
    private PedidoComplianceService falhaNaGravacao(String constraint) {
        var service = new PedidoComplianceService();
        service.pedidoRepository = new PedidoRepository() {
            @Override
            public void flush() {
                throw new ConstraintViolationException("duplicate", new SQLException("duplicate", "23505"), constraint);
            }
        };
        return service;
    }

    @Test
    void chaveDuplicadaDuranteGravacaoRetornaConflito() {
        var service = falhaNaGravacao("uk_nf_chave");
        var erro = assertThrows(ConflitoNegocioException.class, service::gravarFaturamento);
        assertTrue(erro.getMessage().contains("NF-e já foi registrada"));
    }

    @Test
    void preservaOutrasRestricoes() {
        var service = falhaNaGravacao("uk_nf_pedido");
        assertThrows(ConstraintViolationException.class, service::gravarFaturamento);
    }
}
