package br.unitins.tp2.service;

import br.unitins.tp2.dto.PedidoCatalogoDTO;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.exception.ValidationException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.stripe.Stripe;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class StripeCheckoutTesteGatewayTest {
    private static final String SEGREDO = "whsec_loja_fixture";

    @Test
    void createsHostedTestCheckoutWithSnapshotAmountAndTrustedReturnUrl() throws Exception {
        var gateway = gateway();
        var pedido = UUID.randomUUID();
        var corpo = new AtomicReference<String>();
        var chave = new AtomicReference<String>();
        var servidor = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        servidor.createContext("/v1/checkout/sessions", exchange -> {
            corpo.set(URLDecoder.decode(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8),
                    StandardCharsets.UTF_8));
            chave.set(exchange.getRequestHeaders().getFirst("Idempotency-Key"));
            byte[] bytes = """
                    {"id":"cs_test_loja","object":"checkout.session","livemode":false,
                     "url":"https://checkout.stripe.com/c/pay/cs_test_loja"}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            try (exchange) { exchange.getResponseBody().write(bytes); }
        });
        String base = Stripe.getApiBase();
        servidor.start();
        try {
            Stripe.overrideApiBase("http://127.0.0.1:" + servidor.getAddress().getPort());
            var sessao = gateway.criar(pedido, Instant.now().plusSeconds(1800), "teste@example.org",
                    List.of(new PedidoCatalogoDTO.Item("produto-teste", "Produto de teste", 2, 4500, true, true)));
            assertEquals("cs_test_loja", sessao.id());
            assertEquals("loja-teste-checkout-" + pedido, chave.get());
            assertTrue(corpo.get().contains("[unit_amount]=4500"));
            assertTrue(corpo.get().contains("[quantity]=2"));
            assertTrue(corpo.get().contains("[currency]=brl"));
            assertTrue(corpo.get().contains("[1]=pix"));
            assertTrue(corpo.get().contains("customer_email=teste@example.org"));
            assertTrue(corpo.get().contains("success_url=http://localhost:4200/minha-conta/meus-pedidos/" + pedido + "/detalhes"));
        } finally {
            Stripe.overrideApiBase(base);
            servidor.stop(0);
        }
    }

    @Test
    void acceptsOnlySignedPaidEventsForTestCheckout() throws Exception {
        var gateway = gateway();
        UUID pedido = UUID.randomUUID();
        String corpo = evento(pedido, false, "paid");
        var confirmado = gateway.confirmar(corpo, assinatura(corpo));
        assertEquals(pedido, confirmado.pedido());
        assertEquals("cs_test_loja", confirmado.sessao());
        assertEquals(9000, confirmado.centavos());
        String async = corpo.replace("checkout.session.completed", "checkout.session.async_payment_succeeded");
        assertEquals(pedido, gateway.confirmar(async, assinatura(async)).pedido());
        String naoPago = evento(pedido, false, "unpaid");
        assertNull(gateway.confirmar(naoPago, assinatura(naoPago)));
        String real = evento(pedido, true, "paid");
        String assinaturaReal = assinatura(real);
        assertThrows(ValidationException.class, () -> gateway.confirmar(real, assinaturaReal));
        assertThrows(ValidationException.class, () -> gateway.confirmar(corpo, "t=1,v1=incorrect"));
        assertThrows(AutenticacaoException.class,
                () -> StripeCheckoutTesteGateway.validarSessao("cs_live_a", "https://checkout.stripe.com/c/pay/cs_live_a", true));
        assertThrows(AutenticacaoException.class,
                () -> StripeCheckoutTesteGateway.validarSessao("cs_test_a", "https://checkout.example.invalid/c/pay/cs_test_a", false));
    }

    private static StripeCheckoutTesteGateway gateway() throws Exception {
        var stripe = new StripePagamentoGateway();
        var secret = StripePagamentoGateway.class.getDeclaredField("stripeSecretKey");
        secret.setAccessible(true);
        secret.set(stripe, Optional.of("sk_test_loja_fixture"));
        var webhook = StripePagamentoGateway.class.getDeclaredField("stripeWebhookSecret");
        webhook.setAccessible(true);
        webhook.set(stripe, Optional.of(SEGREDO));
        var gateway = new StripeCheckoutTesteGateway();
        gateway.stripe = stripe;
        gateway.segredo = Optional.of("sk_test_loja_fixture");
        gateway.origemPublica = "http://localhost:4200";
        gateway.mapper = new ObjectMapper();
        return gateway;
    }

    private static String evento(UUID pedido, boolean real, String status) {
        return """
                {"id":"evt_loja","object":"event","livemode":%b,"created":%d,"type":"checkout.session.completed",
                 "data":{"object":{"id":"cs_test_loja","object":"checkout.session","livemode":%b,
                 "payment_status":"%s","payment_intent":"pi_loja","currency":"brl","amount_total":9000,
                 "client_reference_id":"%s","metadata":{"origem":"loja-teste"}}}}
                """.formatted(real, Instant.now().getEpochSecond(), real, status, pedido);
    }

    private static String assinatura(String corpo) throws Exception {
        long agora = Instant.now().getEpochSecond();
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(SEGREDO.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return "t=" + agora + ",v1=" + HexFormat.of().formatHex(
                mac.doFinal((agora + "." + corpo).getBytes(StandardCharsets.UTF_8)));
    }
}
