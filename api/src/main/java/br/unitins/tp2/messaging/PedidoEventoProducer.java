package br.unitins.tp2.messaging;

import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import br.unitins.tp2.dto.PedidoCriadoEvent;
import br.unitins.tp2.dto.PedidoCriadoEvent.ItemPedidoEventoDTO;
import br.unitins.tp2.model.Pedido;
import io.smallrye.reactive.messaging.rabbitmq.OutgoingRabbitMQMetadata;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.enterprise.event.TransactionPhase;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.eclipse.microprofile.reactive.messaging.Channel;
import org.eclipse.microprofile.reactive.messaging.Emitter;
import org.eclipse.microprofile.reactive.messaging.Message;
import org.jboss.logging.Logger;

@ApplicationScoped
public class PedidoEventoProducer {
    private static final Logger LOG = Logger.getLogger(PedidoEventoProducer.class);

    private final Emitter<PedidoCriadoEvent> emitter;
    private final boolean habilitado;

    public PedidoEventoProducer(@Channel("pedidos-out") Emitter<PedidoCriadoEvent> emitter,
            @ConfigProperty(name = "rabbitmq.messaging.enabled") boolean habilitado) {
        this.emitter = emitter;
        this.habilitado = habilitado;
    }

    public static PedidoCriadoEvent criarEvento(Pedido pedido, Instant ocorridoEm) {
        var itens = pedido.getItens().stream()
                .map(item -> new ItemPedidoEventoDTO(item.getArma().getId(), item.getSkuSnapshot(),
                        item.getNomeArmaSnapshot(), item.getQuantidade()))
                .toList();
        return new PedidoCriadoEvent(UUID.randomUUID(), pedido.getId(), pedido.getCodigoPedido(),
                pedido.getChaveCheckout(), pedido.getCliente().getId(),
                pedido.getTotal().movePointRight(2).longValueExact(), "BRL", itens, ocorridoEm);
    }

    void publicar(@Observes(during = TransactionPhase.AFTER_SUCCESS) PedidoCriadoEvent evento) {
        if (!habilitado) {
            LOG.debugf("RabbitMQ publication disabled eventoId=%s pedidoId=%d", evento.eventoId(), evento.pedidoId());
            return;
        }

        var metadata = new OutgoingRabbitMQMetadata.Builder()
                .withMessageId(evento.eventoId().toString())
                .withDeliveryMode(2)
                .build();

        // Bound the diagnostic wait without blocking checkout or cancelling the send.
        CompletableFuture<Void> confirmacao = new CompletableFuture<>();
        confirmacao.orTimeout(5, TimeUnit.SECONDS).exceptionally(falha -> {
            if (falha instanceof TimeoutException) {
                LOG.warnf("RabbitMQ publication unconfirmed eventoId=%s pedidoId=%d", evento.eventoId(), evento.pedidoId());
            } else {
                LOG.warnf("RabbitMQ publication failed eventoId=%s pedidoId=%d failure=%s",
                        evento.eventoId(), evento.pedidoId(), falha.getClass().getSimpleName());
            }
            return null;
        });
        try {
            emitter.send(Message.of(evento).addMetadata(metadata)
                    .withAck(() -> {
                        confirmacao.complete(null);
                        return CompletableFuture.completedFuture(null);
                    })
                    .withNack(falha -> {
                        confirmacao.completeExceptionally(falha);
                        return CompletableFuture.completedFuture(null);
                    }));
        } catch (RuntimeException falha) {
            confirmacao.completeExceptionally(falha);
        }
    }
}
