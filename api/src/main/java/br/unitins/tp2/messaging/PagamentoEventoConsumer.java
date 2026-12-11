package br.unitins.tp2.messaging;

import java.io.IOException;
import java.time.Instant;
import br.unitins.tp2.dto.PedidoCriadoEvent;
import br.unitins.tp2.model.EventoPedido;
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
public class PagamentoEventoConsumer {
    private static final Logger LOG = Logger.getLogger(PagamentoEventoConsumer.class);
    private static final String FILA = "processar-pagamento";

    private final ObjectMapper mapper;
    private final PedidoRepository pedidos;
    private final EventoMensageriaProcessadoRepository processados;
    private final EventoPedidoRepository historico;

    public PagamentoEventoConsumer(ObjectMapper mapper, PedidoRepository pedidos,
            EventoMensageriaProcessadoRepository processados, EventoPedidoRepository historico) {
        this.mapper = mapper;
        this.pedidos = pedidos;
        this.processados = processados;
        this.historico = historico;
    }

    @Incoming("processar-pagamento-in")
    @Acknowledgment(Acknowledgment.Strategy.POST_PROCESSING)
    @Transactional
    public void consumir(byte[] mensagem) throws IOException {
        PedidoCriadoEvent evento = mapper.readValue(mensagem, PedidoCriadoEvent.class);
        if (!processados.registrarSeInedito(evento.eventoId(), FILA, evento.pedidoId())) {
            return;
        }

        var pedido = pedidos.findById(evento.pedidoId());
        EventoPedido registro = new EventoPedido();
        registro.setPedido(pedido);
        registro.setStatus(pedido.getStatus());
        registro.setOcorridoEm(Instant.now());
        registro.setEtapa("PAGAMENTO_FILA");
        registro.setDescricao("Pedido encaminhado para processamento assíncrono de pagamento (RabbitMQ).");
        historico.persist(registro);

        LOG.infof("Payment queue audited eventoId=%s codigoPedido=%s valorTotalCentavos=%d",
                evento.eventoId(), pedido.getCodigoPedido(), evento.valorTotalCentavos());
    }
}
