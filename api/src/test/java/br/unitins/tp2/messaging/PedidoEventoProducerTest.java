package br.unitins.tp2.messaging;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletionStage;
import br.unitins.tp2.dto.PedidoCriadoEvent;
import br.unitins.tp2.dto.PedidoCriadoEvent.ItemPedidoEventoDTO;
import br.unitins.tp2.model.Arma;
import br.unitins.tp2.model.Cliente;
import br.unitins.tp2.model.ItemPedido;
import br.unitins.tp2.model.Pedido;
import io.smallrye.reactive.messaging.rabbitmq.OutgoingRabbitMQMetadata;
import org.eclipse.microprofile.reactive.messaging.Emitter;
import org.eclipse.microprofile.reactive.messaging.Message;
import org.junit.jupiter.api.Test;

class PedidoEventoProducerTest {
    private static final Instant OCORRIDO_EM = Instant.parse("2026-01-02T03:04:05Z");

    @Test
    void publicaSnapshotComCentavosExatosEIdProprio() {
        Pedido pedido = pedido();
        PedidoCriadoEvent evento = PedidoEventoProducer.criarEvento(pedido, OCORRIDO_EM);
        EmitterCaptura emitter = new EmitterCaptura();
        new PedidoEventoProducer(emitter, true).publicar(evento);
        emitter.mensagem.ack().toCompletableFuture().join();

        assertEquals(evento, emitter.mensagem.getPayload());
        assertEquals(4, evento.eventoId().version());
        assertNotEquals(evento.eventoId(), PedidoEventoProducer.criarEvento(pedido, OCORRIDO_EM).eventoId());
        assertEquals(2, emitter.mensagem.getMetadata(OutgoingRabbitMQMetadata.class).orElseThrow().getDeliveryMode());
        assertEquals(pedido.getId(), evento.pedidoId());
        assertEquals(pedido.getCodigoPedido(), evento.codigoPedido());
        assertEquals(pedido.getChaveCheckout(), evento.chaveCheckout());
        assertEquals(pedido.getCliente().getId(), evento.clienteId());
        assertEquals(2105L, evento.valorTotalCentavos());
        assertEquals("BRL", evento.moeda());
        assertEquals(OCORRIDO_EM, evento.ocorridoEm());
        assertEquals(List.of(new ItemPedidoEventoDTO(31L, "ITEM-001", "Item de teste", 2)), evento.itens());
    }

    @Test
    void canalDesabilitadoNaoUsaEmitter() {
        EmitterCaptura emitter = new EmitterCaptura();
        new PedidoEventoProducer(emitter, false).publicar(PedidoEventoProducer.criarEvento(pedido(), OCORRIDO_EM));
        assertNull(emitter.mensagem);
    }

    @Test
    void falhasSincronaEAssincronaNaoEscapamDoObservador() {
        EmitterCaptura emitter = new EmitterCaptura();
        PedidoCriadoEvent evento = PedidoEventoProducer.criarEvento(pedido(), OCORRIDO_EM);
        PedidoEventoProducer producer = new PedidoEventoProducer(emitter, true);

        emitter.falhaNoEnvio = true;
        assertDoesNotThrow(() -> producer.publicar(evento));

        emitter.falhaNoEnvio = false;
        producer.publicar(evento);
        assertDoesNotThrow(() -> emitter.mensagem.nack(new IllegalStateException("Broker unavailable"))
                .toCompletableFuture().join());
    }

    private static Pedido pedido() {
        Cliente cliente = new Cliente();
        cliente.setId(21L);
        Arma arma = new Arma();
        arma.setId(31L);
        ItemPedido item = new ItemPedido();
        item.setArma(arma);
        item.setSkuSnapshot("ITEM-001");
        item.setNomeArmaSnapshot("Item de teste");
        item.setQuantidade(2);
        item.setPrecoUnitario(new BigDecimal("10.30"));

        Pedido pedido = new Pedido();
        pedido.setId(11L);
        pedido.setCodigoPedido("PED-2026-000011");
        pedido.setChaveCheckout(UUID.fromString("d7a24de4-e4dc-4d35-a237-42aa7d6b00c2"));
        pedido.setCliente(cliente);
        pedido.setFrete(new BigDecimal("1.00"));
        pedido.setValorDesconto(new BigDecimal("0.55"));
        pedido.getItens().add(item);
        return pedido;
    }

    private static class EmitterCaptura implements Emitter<PedidoCriadoEvent> {
        Message<? extends PedidoCriadoEvent> mensagem;
        boolean falhaNoEnvio;

        @Override
        public <M extends Message<? extends PedidoCriadoEvent>> void send(M message) {
            if (falhaNoEnvio) {
                throw new IllegalStateException("Disconnected channel");
            }
            mensagem = message;
        }

        @Override
        public CompletionStage<Void> send(PedidoCriadoEvent payload) { throw new UnsupportedOperationException(); }

        @Override
        public void complete() { throw new UnsupportedOperationException(); }

        @Override
        public void error(Exception e) { throw new UnsupportedOperationException(); }

        @Override
        public boolean isCancelled() { return false; }

        @Override
        public boolean hasRequests() { return true; }
    }
}
