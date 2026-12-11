package br.unitins.tp2.messaging;

import java.io.IOException;
import java.time.Instant;
import br.unitins.tp2.dto.PedidoCriadoEvent;
import br.unitins.tp2.model.Arma;
import br.unitins.tp2.model.EventoPedido;
import br.unitins.tp2.model.ItemPedido;
import br.unitins.tp2.repository.EventoMensageriaProcessadoRepository;
import br.unitins.tp2.repository.EventoPedidoRepository;
import br.unitins.tp2.repository.PedidoRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.reactive.messaging.Acknowledgment;
import org.eclipse.microprofile.reactive.messaging.Incoming;
import org.jboss.logging.Logger;

@ApplicationScoped
public class EstoqueEventoConsumer {
    private static final Logger LOG = Logger.getLogger(EstoqueEventoConsumer.class);
    private static final String FILA = "atualizar-estoque";

    private final ObjectMapper mapper;
    private final PedidoRepository pedidos;
    private final EventoMensageriaProcessadoRepository processados;
    private final EventoPedidoRepository historico;

    public EstoqueEventoConsumer(ObjectMapper mapper, PedidoRepository pedidos,
            EventoMensageriaProcessadoRepository processados, EventoPedidoRepository historico) {
        this.mapper = mapper;
        this.pedidos = pedidos;
        this.processados = processados;
        this.historico = historico;
    }

    @Incoming("atualizar-estoque-in")
    @Acknowledgment(Acknowledgment.Strategy.POST_PROCESSING)
    @Transactional
    public void consumir(byte[] mensagem) throws IOException {
        PedidoCriadoEvent evento = mapper.readValue(mensagem, PedidoCriadoEvent.class);
        if (!processados.registrarSeInedito(evento.eventoId(), FILA, evento.pedidoId())) {
            return;
        }

        var pedido = pedidos.findById(evento.pedidoId());
        for (ItemPedido item : pedido.getItens()) {
            Arma arma = item.getArma();
            int saldo = arma.getQuantidadeEstoque();
            if (saldo <= 2) {
                LOG.warnf("Low stock eventoId=%s codigoPedido=%s armaId=%d quantidadeEstoque=%d",
                        evento.eventoId(), pedido.getCodigoPedido(), arma.getId(), saldo);
            }
        }

        EventoPedido registro = new EventoPedido();
        registro.setPedido(pedido);
        registro.setStatus(pedido.getStatus());
        registro.setOcorridoEm(Instant.now());
        registro.setEtapa("ESTOQUE_FILA");
        registro.setDescricao("Conferência e sincronização assíncrona de estoque concluídas (RabbitMQ).");
        historico.persist(registro);
    }
}
