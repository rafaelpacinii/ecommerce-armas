package br.unitins.tp2.service;

import java.net.URI;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.service.StripePagamentoGateway;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.stripe.exception.StripeException;
import com.stripe.model.Refund;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.param.RefundCreateParams;
import com.stripe.param.checkout.SessionCreateParams;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import static br.unitins.tp2.dto.PedidoCatalogoDTO.Item;

@ApplicationScoped
class StripeCheckoutTesteGateway {
    // Existing Checkout sessions and idempotency keys depend on this provider identifier.
    private static final String ORIGEM = "loja-teste";
    private static final String MOEDA = "brl";
    private static final String EVENTO_PAGO = "checkout.session.completed";

    record Sessao(String id, String url) {}
    record PagamentoConfirmado(UUID pedido, String sessao, String intencao, long centavos, Instant confirmadoEm) {}

    @Inject StripePagamentoGateway stripe;
    @Inject ObjectMapper mapper;
    @ConfigProperty(name = "stripe.secret-key") Optional<String> segredo;
    @ConfigProperty(name = "compras.public-origin", defaultValue = "${loja.public-origin:http://localhost}") String origemPublica;

    boolean disponivel() {
        return stripe.estaConfigurado();
    }

    Sessao criar(UUID pedido, Instant expira, String email, List<Item> itens) {
        if (!disponivel()) throw indisponivel();
        String retorno = urlPedido(pedido);
        var params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .addAllowedPaymentMethodType(SessionCreateParams.AllowedPaymentMethodType.CARD)
                .addAllowedPaymentMethodType(SessionCreateParams.AllowedPaymentMethodType.PIX)
                .setBrandingSettings(StripePagamentoGateway.marca())
                .setCustomerEmail(email)
                .setAdaptivePricing(SessionCreateParams.AdaptivePricing.builder().setEnabled(false).build())
                .setClientReferenceId(pedido.toString())
                .setExpiresAt(expira.plusSeconds(1800).getEpochSecond())
                .putMetadata("origem", ORIGEM)
                .setSuccessUrl(retorno + "?pagamento=retorno")
                .setCancelUrl(retorno)
                .setLocale(SessionCreateParams.Locale.PT_BR);
        for (Item item : itens) {
            params.addLineItem(SessionCreateParams.LineItem.builder()
                    .setQuantity((long) item.quantidade())
                    .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                            .setCurrency(MOEDA)
                            .setUnitAmount((long) item.precoCentavos())
                            .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                    .setName(item.nome()).build())
                            .build())
                    .build());
        }
        try {
            Session sessao = Session.create(params.build(), opcoes(ORIGEM + "-checkout-" + pedido));
            return validarSessao(sessao.getId(), sessao.getUrl(), sessao.getLivemode());
        } catch (StripeException e) {
            throw indisponivel();
        }
    }

    void cancelar(String sessaoId, UUID pedido) {
        try {
            Session sessao = Session.retrieve(sessaoId, opcoes(null));
            if ("expired".equals(sessao.getStatus())) return;
            if (!"open".equals(sessao.getStatus())) {
                throw new br.unitins.tp2.exception.ConflitoNegocioException(
                        "O pagamento já foi enviado para confirmação. Atualize o pedido.");
            }
            sessao.expire(opcoes(ORIGEM + "-expirar-" + pedido));
        } catch (StripeException e) {
            throw indisponivel();
        }
    }

    PagamentoConfirmado confirmar(String corpo, String assinatura) {
        var evento = stripe.validarConstruirEventoWebhook(corpo, assinatura);
        if (!Boolean.FALSE.equals(evento.getLivemode())) {
            throw new ValidationException("livemode", "Evento de pagamento incompatível com esta operação.");
        }
        if (!EVENTO_PAGO.equals(evento.getType()) && !"checkout.session.async_payment_succeeded".equals(evento.getType())) return null;
        try {
            JsonNode sessao = mapper.readTree(corpo).path("data").path("object");
            if (!ORIGEM.equals(sessao.path("metadata").path("origem").asText())) return null;
            if (!"paid".equals(sessao.path("payment_status").asText())) return null;
            String id = sessao.path("id").asText();
            String intencao = sessao.path("payment_intent").asText();
            long valor = sessao.path("amount_total").asLong(-1);
            if (!sessao.path("livemode").isBoolean() || sessao.path("livemode").asBoolean()
                    || !id.startsWith("cs_test_") || !intencao.startsWith("pi_")
                    || !MOEDA.equals(sessao.path("currency").asText()) || valor <= 0 || evento.getCreated() == null) {
                throw eventoInvalido();
            }
            UUID pedido = UUID.fromString(sessao.path("client_reference_id").asText());
            return new PagamentoConfirmado(pedido, id, intencao, valor, Instant.ofEpochSecond(evento.getCreated()));
        } catch (IllegalArgumentException | JsonProcessingException e) {
            throw eventoInvalido();
        }
    }

    record Estorno(String id, boolean confirmado) {}

    Estorno estornar(UUID pedido, String intencao, String estornoId) {
        try {
            Refund estorno = estornoId == null
                    ? Refund.create(RefundCreateParams.builder().setPaymentIntent(intencao).build(),
                            opcoes(ORIGEM + "-estorno-" + pedido))
                    : Refund.retrieve(estornoId, opcoes(null));
            return new Estorno(estorno.getId(), "succeeded".equals(estorno.getStatus()));
        } catch (StripeException e) {
            throw new EstornoPendente();
        }
    }

    static Sessao validarSessao(String id, String link, Boolean modoReal) {
        if (!Boolean.FALSE.equals(modoReal) || id == null || !id.startsWith("cs_test_") || link == null) {
            throw indisponivel();
        }
        URI url = URI.create(link);
        if (!"https".equals(url.getScheme()) || !"checkout.stripe.com".equals(url.getHost())
                || url.getUserInfo() != null || url.getPort() != -1) {
            throw indisponivel();
        }
        return new Sessao(id, url.toASCIIString());
    }

    private RequestOptions opcoes(String idempotencia) {
        String chave = segredo.map(String::strip).filter(k -> k.startsWith("sk_test_")).orElseThrow(StripeCheckoutTesteGateway::indisponivel);
        return RequestOptions.builder().setApiKey(chave).setIdempotencyKey(idempotencia).build();
    }

    private String urlPedido(UUID pedido) {
        URI origem = URI.create(origemPublica.strip());
        String host = origem.getHost();
        boolean loopback = "localhost".equals(host) || "127.0.0.1".equals(host);
        if (host == null || origem.getUserInfo() != null || origem.getFragment() != null || origem.getQuery() != null
                || (!"https".equals(origem.getScheme()) && !(loopback && "http".equals(origem.getScheme())))) {
            throw indisponivel();
        }
        return origem.resolve("/minha-conta/meus-pedidos/" + pedido + "/detalhes").toASCIIString();
    }

    private static ValidationException eventoInvalido() {
        return new ValidationException("evento", "Dados inválidos na confirmação do pagamento.");
    }

    private static AutenticacaoException indisponivel() {
        return new AutenticacaoException(503, "Pagamento indisponível", "Não foi possível acessar a página de pagamento da Stripe.");
    }

    static class EstornoPendente extends AutenticacaoException {
        EstornoPendente() { super(503, "Estorno pendente", "O estorno ainda aguarda confirmação."); }
    }
}
