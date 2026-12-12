package br.unitins.tp2.service;

import static org.junit.jupiter.api.Assertions.*;

import java.io.IOException;
import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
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
        gateway.origemPublica = "http://localhost";
        gateway.stripeSecretKey = Optional.of("sk_test_fixture");
        gateway.stripeWebhookSecret = Optional.of("whsec_fixture");
        var pedido = new Pedido();
        pedido.setId(1L);
        var cliente = new br.unitins.tp2.model.Cliente();
        var usuario = new br.unitins.tp2.model.Usuario();
        usuario.setEmailLogin("teste@example.org");
        cliente.setUsuario(usuario);
        pedido.setCliente(cliente);
        pedido.setCodigoPedido("DEMO");
        pedido.setChaveCheckout(UUID.randomUUID());
        pedido.setFrete(new BigDecimal("1.00"));
        pedido.setExpiraPagamentoEm(Instant.now().plusSeconds(900));

        var servidor = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        var request = new AtomicReference<String>();
        servidor.createContext("/v1/checkout/sessions", exchange -> {
            request.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            responder(exchange, """
                    {"id":"cs_test_demo","object":"checkout.session","livemode":false,
                     "url":"https://checkout.stripe.com/c/pay/cs_test_demo"}
                    """);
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
            String form = URLDecoder.decode(request.get(), StandardCharsets.UTF_8);
            assertTrue(form.contains("[unit_amount]=100"), form);
            assertTrue(form.contains("customer_email=teste@example.org"));
            assertTrue(form.contains("branding_settings[display_name]=Arsenal Legal"));
            assertTrue(form.contains("/meus-pedidos/DEMO/detalhes?pagamento=retorno"));
            assertTrue(form.contains("/meus-pedidos/DEMO/pagamento?pagamento=cancelado"));
            assertTrue(form.contains("[0]=card"));
            var pix = gateway.criarIntencaoPagamento(pedido, FormaPagamento.PIX, UUID.randomUUID(), false);
            assertTrue(URLDecoder.decode(request.get(), StandardCharsets.UTF_8).contains("[0]=pix"));
            assertEquals(StatusPagamento.PENDENTE, pix.getStatus());
            assertEquals(StatusPagamento.PENDENTE, pg.getStatus());
            assertEquals("cs_test_demo", pg.getStripeCheckoutSessionId());
            assertEquals("https://checkout.stripe.com/c/pay/cs_test_demo", pg.getStripeCheckoutUrl());
            assertNull(pg.getStripePaymentIntentId());
            pg.setStripePaymentIntentId("pi_demo");
            pg.setStatus(StatusPagamento.APROVADO);
            assertThrows(ConflitoNegocioException.class, () -> gateway.estornarPagamento(pg, "Demo"));
            assertEquals(StatusPagamento.APROVADO, pg.getStatus());
            assertNull(pg.getEstornadoEm());
            assertEquals("re_demo", pg.getStripeRefundId());
            statusEstorno.set("succeeded");
            gateway.estornarPagamento(pg, "Demo");
            assertEquals(StatusPagamento.ESTORNADO, pg.getStatus());
            assertEquals("re_demo", pg.getStripeRefundId());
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
