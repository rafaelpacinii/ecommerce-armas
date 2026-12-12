package br.unitins.tp2.messaging;

import static org.junit.jupiter.api.Assertions.*;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.logging.Handler;
import java.util.logging.Level;
import java.util.logging.LogRecord;
import java.util.logging.Logger;
import br.unitins.tp2.model.Arma;
import br.unitins.tp2.model.EventoPedido;
import br.unitins.tp2.model.ItemPedido;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.model.StatusPedido;
import br.unitins.tp2.repository.EventoMensageriaProcessadoRepository;
import br.unitins.tp2.repository.EventoPedidoRepository;
import br.unitins.tp2.repository.PedidoRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.jboss.logmanager.formatters.PatternFormatter;
import org.junit.jupiter.api.Test;

class PedidoEventoConsumersTest {
    private static final UUID EVENTO_ID = UUID.fromString("30d887c8-6d4d-41d4-9ac5-f793bd68da73");
    private static final byte[] MENSAGEM = """
            {"eventoId":"30d887c8-6d4d-41d4-9ac5-f793bd68da73", "pedidoId":11,
             "codigoPedido":"PED-2026-000011", "chaveCheckout":"d7a24de4-e4dc-4d35-a237-42aa7d6b00c2",
             "clienteId":21, "valorTotalCentavos":2105, "moeda":"BRL", "itens":[],
             "ocorridoEm":"2026-01-02T03:04:05Z"}
            """.getBytes(StandardCharsets.UTF_8);

    private final Pedido pedido = new Pedido();
    private final Set<ChaveProcessada> chaves = new HashSet<>();
    private final List<EventoPedido> registros = new ArrayList<>();
    private final ObjectMapper mapper = new ObjectMapper().findAndRegisterModules();
    private final PedidoRepository pedidos = new PedidoRepository() {
        @Override
        public Pedido findById(Long id) {
            assertEquals(pedido.getId(), id);
            return pedido;
        }
    };
    private final EventoMensageriaProcessadoRepository processados = new EventoMensageriaProcessadoRepository() {
        @Override
        public boolean registrarSeInedito(UUID eventoId, String fila, Long pedidoId) {
            assertEquals(pedido.getId(), pedidoId);
            return chaves.add(new ChaveProcessada(eventoId, fila));
        }
    };
    private final EventoPedidoRepository historico = new EventoPedidoRepository() {
        @Override
        public void persist(EventoPedido evento) {
            registros.add(evento);
        }
    };

    PedidoEventoConsumersTest() {
        pedido.setId(11L);
        pedido.setCodigoPedido("PED-2026-000011");
        pedido.setStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
    }

    @Test
    void pagamentoRegistraUmaEtapaSemAlterarPagamentoOuStatus() throws Exception {
        var consumer = new PagamentoEventoConsumer(mapper, pedidos, processados, historico);
        consumer.consumir(MENSAGEM);
        consumer.consumir(MENSAGEM);

        assertEquals(Set.of(new ChaveProcessada(EVENTO_ID, "processar-pagamento")), chaves);
        assertRegistro("PAGAMENTO_FILA", "Pedido encaminhado para processamento assíncrono de pagamento (RabbitMQ).");
        assertEquals(StatusPedido.AGUARDANDO_PAGAMENTO, pedido.getStatus());
        assertTrue(pedido.getPagamentos().isEmpty());
    }

    @Test
    void estoqueRegistraUmaEtapaEAvisaApenasNoLimiteOuAbaixo() throws Exception {
        Arma zerado = adicionarItem(30L, 0);
        Arma baixo = adicionarItem(31L, 2);
        Arma normal = adicionarItem(32L, 3);
        var consumer = new EstoqueEventoConsumer(mapper, pedidos, processados, historico);
        Logger logger = Logger.getLogger(EstoqueEventoConsumer.class.getName());
        List<String> avisos = new ArrayList<>();
        var formatter = new PatternFormatter("%s");
        Handler captura = new Handler() {
            @Override
            public void publish(LogRecord record) {
                assertEquals(Level.WARNING, record.getLevel());
                avisos.add(formatter.format(record));
            }

            @Override
            public void flush() {}

            @Override
            public void close() {}
        };

        logger.addHandler(captura);
        try {
            consumer.consumir(MENSAGEM);
            consumer.consumir(MENSAGEM);
        } finally {
            logger.removeHandler(captura);
        }

        assertEquals(Set.of(new ChaveProcessada(EVENTO_ID, "atualizar-estoque")), chaves);
        assertRegistro("ESTOQUE_FILA", "Conferência e sincronização assíncrona de estoque concluídas (RabbitMQ).");
        assertEquals(2, avisos.size());
        assertTrue(avisos.get(0).contains("armaId=30 quantidadeEstoque=0"));
        assertTrue(avisos.get(1).contains("armaId=31 quantidadeEstoque=2"));
        assertEquals(0, zerado.getQuantidadeEstoque());
        assertEquals(2, baixo.getQuantidadeEstoque());
        assertEquals(3, normal.getQuantidadeEstoque());
    }

    @Test
    void ambasAsFilasProcessamOMesmoEvento() throws Exception {
        new PagamentoEventoConsumer(mapper, pedidos, processados, historico).consumir(MENSAGEM);
        new EstoqueEventoConsumer(mapper, pedidos, processados, historico).consumir(MENSAGEM);
        assertEquals(2, chaves.size());
        assertEquals(List.of("PAGAMENTO_FILA", "ESTOQUE_FILA"), registros.stream().map(EventoPedido::getEtapa).toList());
    }

    private void assertRegistro(String etapa, String descricao) {
        assertEquals(1, registros.size());
        EventoPedido registro = registros.get(0);
        assertSame(pedido, registro.getPedido());
        assertEquals(pedido.getStatus(), registro.getStatus());
        assertNotNull(registro.getOcorridoEm());
        assertEquals(etapa, registro.getEtapa());
        assertEquals(descricao, registro.getDescricao());
    }

    private Arma adicionarItem(long id, int saldo) {
        Arma arma = new Arma() {
            @Override public Integer getQuantidadeEstoque() { return saldo; }
        };
        arma.setId(id);
        ItemPedido item = new ItemPedido();
        item.setArma(arma);
        pedido.getItens().add(item);
        return arma;
    }

    private record ChaveProcessada(UUID eventoId, String fila) {}
}
