package br.unitins.tp2.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.FormaPagamento;
import br.unitins.tp2.model.Pagamento;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.model.ProvedorPagamento;
import br.unitins.tp2.model.StatusPagamento;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Refund;
import com.stripe.net.RequestOptions;
import com.stripe.net.Webhook;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.param.RefundCreateParams;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import java.net.URI;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;

@ApplicationScoped
public class StripePagamentoGateway implements PagamentoGateway {
    public static final class EstornoSemConfirmacaoException extends ConflitoNegocioException {
        EstornoSemConfirmacaoException() {
            super("A Stripe ainda não confirmou este estorno.");
        }
    }

    @ConfigProperty(name = "compras.public-origin", defaultValue = "${loja.public-origin:http://localhost}")
    String origemPublica;

    @ConfigProperty(name = "stripe.secret-key")
    Optional<String> stripeSecretKey;

    @ConfigProperty(name = "stripe.webhook-secret")
    Optional<String> stripeWebhookSecret;

    public boolean estaConfigurado() {
        return stripeSecretKey.filter(k -> k.strip().startsWith("sk_test_")).isPresent()
                && stripeWebhookSecret.filter(k -> !k.isBlank()).isPresent();
    }

    @Override
    public Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia,
            boolean aprovarSimulado) {
        if (!estaConfigurado()) {
            throw new ConflitoNegocioException("Pagamento indisponível no momento.");
        }
        BigDecimal total = pedido.getTotal();
        long centavos = total.movePointRight(2).longValueExact();
        String base = "/minha-conta/meus-pedidos/" + pedido.getCodigoPedido();
        String urlDossie = resolverUrl(base + "/detalhes");
        String urlPagamento = resolverUrl(base + "/pagamento");

        // Stripe exige expires_at entre 30 min e 24h a partir de agora
        long minExpira = Instant.now().plusSeconds(1860).getEpochSecond();
        long maxExpira = Instant.now().plusSeconds(86400).getEpochSecond();
        long expiraEpoch = Math.min(maxExpira, Math.max(minExpira, pedido.getExpiraPagamentoEm().getEpochSecond()));

        try {
            SessionCreateParams params = SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.PAYMENT)
                    .setBrandingSettings(marca())
                    .setCustomerEmail(pedido.getCliente().getUsuario().getEmailLogin())
                    .setAdaptivePricing(SessionCreateParams.AdaptivePricing.builder().setEnabled(false).build())
                    .addAllowedPaymentMethodType(forma == FormaPagamento.PIX
                            ? SessionCreateParams.AllowedPaymentMethodType.PIX
                            : SessionCreateParams.AllowedPaymentMethodType.CARD)
                    .setClientReferenceId(String.valueOf(pedido.getId()))
                    .setExpiresAt(expiraEpoch)
                    .setLocale(SessionCreateParams.Locale.PT_BR)
                    .setSuccessUrl(urlDossie + "?pagamento=retorno")
                    .setCancelUrl(urlPagamento + "?pagamento=cancelado")
                    .putMetadata("pedidoId", String.valueOf(pedido.getId()))
                    .putMetadata("codigoPedido", pedido.getCodigoPedido())
                    .addLineItem(SessionCreateParams.LineItem.builder()
                            .setQuantity(1L)
                            .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                                    .setCurrency("brl")
                                    .setUnitAmount(centavos)
                                    .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                            .setName("Pedido " + pedido.getCodigoPedido())
                                            .setDescription(
                                                    "Aquisição controlada (inclui itens, frete, seguro PCE e descontos)")
                                            .build())
                                    .build())
                            .build())
                    .build();

            RequestOptions opts = RequestOptions.builder()
                    .setApiKey(stripeSecretKey.get().strip())
                    .setIdempotencyKey("checkout-" + pedido.getChaveCheckout() + "-" + pedido.getPagamentos().size())
                    .build();

            Session sessao = Session.create(params, opts);
            if (!Boolean.FALSE.equals(sessao.getLivemode()) || sessao.getUrl() == null) {
                throw new ConflitoNegocioException("Sessão de pagamento da Stripe indisponível.");
            }

            Pagamento pg = new Pagamento();
            pg.setPedido(pedido);
            pg.setChaveIdempotencia(chaveIdempotencia);
            pg.setProvedor(ProvedorPagamento.STRIPE);
            pg.setForma(forma);
            pg.setStatus(StatusPagamento.PENDENTE);
            pg.setValor(total);
            pg.setValorCentavos(centavos);
            pg.setMoeda("BRL");
            pg.setStripeCheckoutSessionId(sessao.getId());
            pg.setStripeCheckoutUrl(sessao.getUrl());
            return pg;
        } catch (StripeException e) {
            throw new ConflitoNegocioException("Falha ao criar sessão de checkout na Stripe: " + e.getCode());
        }
    }

    static SessionCreateParams.BrandingSettings marca() {
        return SessionCreateParams.BrandingSettings.builder()
                .setDisplayName("Arsenal Legal")
                .setButtonColor("#1F3A2E")
                .setBackgroundColor("#FFFFFF")
                .build();
    }

    private String resolverUrl(String caminho) {
        URI origem = URI.create(origemPublica.strip());
        return origem.resolve(caminho).toASCIIString();
    }

    @Override
    public void estornarPagamento(Pagamento pagamento, String motivo) {
        if (!estaConfigurado() || pagamento.getStripePaymentIntentId() == null) {
            throw new ConflitoNegocioException("Estorno ainda não confirmado pela Stripe.");
        }
        try {
            RefundCreateParams params = RefundCreateParams.builder()
                    .setPaymentIntent(pagamento.getStripePaymentIntentId())
                    .setReason(RefundCreateParams.Reason.REQUESTED_BY_CUSTOMER)
                    .build();
            RequestOptions opts = RequestOptions.builder()
                    .setApiKey(stripeSecretKey.get().strip())
                    .setIdempotencyKey("refund-" + pagamento.getChaveIdempotencia())
                    .build();
            Refund refund = pagamento.getStripeRefundId() == null
                    ? Refund.create(params, opts)
                    : Refund.retrieve(pagamento.getStripeRefundId(), RequestOptions.builder()
                            .setApiKey(stripeSecretKey.get().strip()).build());
            pagamento.setStripeRefundId(refund.getId());
            if (!"succeeded".equals(refund.getStatus())) {
                throw new EstornoSemConfirmacaoException();
            }
            pagamento.setStatus(StatusPagamento.ESTORNADO);
            pagamento.setEstornadoEm(Instant.now());
        } catch (StripeException e) {
            throw new ConflitoNegocioException("Falha ao solicitar estorno na Stripe: " + e.getCode());
        }
    }

    public Event validarConstruirEventoWebhook(String rawPayload, String signatureHeader) {
        if (stripeWebhookSecret.isEmpty() || stripeWebhookSecret.get().isBlank()) {
            throw new ValidationException("Stripe-Signature", "Segredo de webhook Stripe não configurado.");
        }
        if (signatureHeader == null || signatureHeader.isBlank()) {
            throw new ValidationException("Stripe-Signature", "Cabeçalho Stripe-Signature ausente.");
        }
        try {
            return Webhook.constructEvent(rawPayload, signatureHeader, stripeWebhookSecret.get().strip());
        } catch (SignatureVerificationException e) {
            throw new ValidationException("Stripe-Signature",
                    "Assinatura criptográfica HMAC do webhook Stripe inválida.");
        }
    }
}
