package br.unitins.tp2.service;

import static org.junit.jupiter.api.Assertions.*;

import java.io.IOException;
import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.model.FormaPagamento;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.model.StatusPagamento;
import com.stripe.Stripe;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

class StripeSandboxTest {
    @Test
    void aceitaSomenteChaveDeTesteComWebhookConfigurado() {
        var gateway = new StripePagamentoGateway();
        gateway.stripeSecretKey = Optional.of("sk_live_fixture");
        gateway.stripeWebhookSecret = Optional.of("whsec_fixture");
        assertFalse(gateway.estaConfigurado());
        gateway.stripeSecretKey = Optional.of("sk_test_fixture");
        assertTrue(gateway.estaConfigurado());
        gateway.stripeWebhookSecret = Optional.empty();
        assertFalse(gateway.estaConfigurado());
    }

    @Test
    void aguardaWebhookEExigeConfirmacaoDoEstorno() throws IOException {
        var gateway = new StripePagamentoGateway();
        gateway.stripeSecretKey = Optional.of("sk_test_fixture");
        gateway.stripeWebhookSecret = Optional.of("whsec_fixture");
        var pedido = new Pedido();
        pedido.setId(1L);
        pedido.setCodigoPedido("DEMO");
        pedido.setChaveCheckout(UUID.randomUUID());
        pedido.setFrete(new BigDecimal("1.00"));

        var servidor = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        var request = new AtomicReference<String>();
        var piResponse = new AtomicReference<>("{\"id\":\"pi_demo\",\"object\":\"payment_intent\",\"status\":\"processing\"}");
        servidor.createContext("/v1/payment_intents", exchange -> {
            request.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            responder(exchange, piResponse.get());
        });
        var statusEstorno = new AtomicReference<>("pending");
        servidor.createContext("/v1/refunds", exchange -> {
            String status = exchange.getRequestMethod().equals("GET") ? statusEstorno.get() : "pending";
            responder(exchange, "{\"id\":\"re_demo\",\"object\":\"refund\",\"status\":\"" + status + "\"}");
        });
        String base = Stripe.getApiBase();
        servidor.start();
        try {
            Stripe.overrideApiBase("http://127.0.0.1:" + servidor.getAddress().getPort());
            var pg = gateway.criarIntencaoPagamento(pedido, FormaPagamento.CARTAO_CREDITO, UUID.randomUUID(), false);
            assertTrue(request.get().contains("pm_card_visa"));
            assertEquals(StatusPagamento.PENDENTE, pg.getStatus());
            pg.setStatus(StatusPagamento.APROVADO);
            assertThrows(ConflitoNegocioException.class, () -> gateway.estornarPagamento(pg, "Demo"));
            assertEquals(StatusPagamento.APROVADO, pg.getStatus());
            assertNull(pg.getEstornadoEm());
            assertEquals("re_demo", pg.getStripeRefundId());
            statusEstorno.set("succeeded");
            gateway.estornarPagamento(pg, "Demo");
            assertEquals(StatusPagamento.ESTORNADO, pg.getStatus());
            assertEquals("re_demo", pg.getStripeRefundId());

            piResponse.set("{\"id\":\"pi_ok\",\"object\":\"payment_intent\",\"status\":\"succeeded\",\"currency\":\"brl\",\"amount_received\":100,\"latest_charge\":\"ch_demo\"}");
            var pgOk = gateway.criarIntencaoPagamento(pedido, FormaPagamento.CARTAO_CREDITO, UUID.randomUUID(), false);
            assertEquals(StatusPagamento.APROVADO, pgOk.getStatus());
            assertEquals("ch_demo", pgOk.getStripeChargeId());
            assertNotNull(pgOk.getProcessadoEm());
        } finally {
            Stripe.overrideApiBase(base);
            servidor.stop(0);
        }
    }

    private static void responder(HttpExchange exchange, String json) throws IOException {
        try (exchange) {
            byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            exchange.getResponseBody().write(bytes);
        }
    }
}
