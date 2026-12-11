package br.unitins.tp2.service;

import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.Cliente;
import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import static br.unitins.tp2.dto.PedidoCatalogoDTO.*;
import static org.junit.jupiter.api.Assertions.*;

class PedidoCatalogoServiceTest {
    @Test
    void acceptsOnlyReviewBasedDeliveryOrPickupForNewOrders() {
        assertDoesNotThrow(() -> PedidoCatalogoService.validarModalidade(Modalidade.RETIRADA));
        assertDoesNotThrow(() -> PedidoCatalogoService.validarModalidade(Modalidade.ENTREGA_APOS_ANALISE));
        assertThrows(ValidationException.class,
                () -> PedidoCatalogoService.validarModalidade(Modalidade.ENTREGA_PADRAO));
    }

    @Test
    void requiresAnExistingCompleteProfileForReviewedProducts() {
        var cliente = new Cliente();
        cliente.setDataNascimento(LocalDate.of(1990, 1, 1));
        var resultado = PedidoCatalogoService.verificarPerfil(cliente);
        assertFalse(resultado.apto());
        assertEquals(java.util.List.of(PendenciaConta.CONFIRMACAO_CADASTRO), resultado.pendencias());
        cliente.setMaioridadeConfirmadaEm(Instant.EPOCH);
        assertTrue(PedidoCatalogoService.verificarPerfil(cliente).apto());
    }

    @Test
    void pendingReviewBlocksFulfillmentAndKeepsRolesSeparate() {
        for (Etapa etapa : new Etapa[]{Etapa.RESERVADO, Etapa.ANALISE_INICIAL, Etapa.CORRECAO_INICIAL,
                Etapa.AGUARDANDO_REGISTRO, Etapa.ANALISE_REGISTRO, Etapa.CORRECAO_REGISTRO}) {
            assertFalse(PedidoCatalogoService.acoes(etapa, false).contains(Acao.AGENDAR));
            assertFalse(PedidoCatalogoService.acoes(etapa, true).contains(Acao.CONFIRMAR_RETIRADA));
            assertFalse(PedidoCatalogoService.acoes(etapa, true).contains(Acao.INICIAR_ENTREGA));
        }
        assertTrue(PedidoCatalogoService.acoes(Etapa.ANALISE_REGISTRO, true).contains(Acao.SOLICITAR_CORRECAO));
        assertTrue(PedidoCatalogoService.acoes(Etapa.ANALISE_REGISTRO, false).isEmpty());
        assertTrue(PedidoCatalogoService.acoes(Etapa.ENTREGA_CONCLUIDA, true).isEmpty());
        assertTrue(PedidoCatalogoService.acoes(Etapa.RETIRADA_CONCLUIDA, false).isEmpty());
    }
}
