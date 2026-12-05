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

@ApplicationScoped
public class StripePagamentoGateway implements PagamentoGateway {

    @ConfigProperty(name = "stripe.secret-key")
    Optional<String> stripeSecretKey;

    @ConfigProperty(name = "stripe.webhook-secret")
    Optional<String> stripeWebhookSecret;

    public boolean estaConfigurado() {
        return stripeSecretKey.isPresent() && !stripeSecretKey.get().isBlank();
    }

    @Override
    public Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado) {
        if (!estaConfigurado()) {
            throw new ConflitoNegocioException("Chave STRIPE_SECRET_KEY não configurada para transação real Stripe.");
        }
        BigDecimal total = pedido.getTotal();
        long centavos = total.movePointRight(2).longValueExact();

        try {
            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount(centavos)
                    .setCurrency("brl")
                    .setAutomaticPaymentMethods(
                            PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                    .setEnabled(true)
                                    .build()
                    )
                    .setDescription("Pedido regulamentado " + pedido.getCodigoPedido())
                    .putMetadata("pedidoId", String.valueOf(pedido.getId()))
                    .putMetadata("codigoPedido", pedido.getCodigoPedido())
                    .putMetadata("formaPreferida", forma.name())
                    .build();

            RequestOptions opts = RequestOptions.builder()
                    .setApiKey(stripeSecretKey.get().strip())
                    .setIdempotencyKey(chaveIdempotencia.toString())
                    .build();

            PaymentIntent intent = PaymentIntent.create(params, opts);

            Pagamento pg = new Pagamento();
            pg.setPedido(pedido);
            pg.setChaveIdempotencia(chaveIdempotencia);
            pg.setProvedor(ProvedorPagamento.STRIPE);
            pg.setForma(forma);
            pg.setStatus(StatusPagamento.PENDENTE);
            pg.setValor(total);
            pg.setValorCentavos(centavos);
            pg.setMoeda("BRL");
            pg.setStripePaymentIntentId(intent.getId());
            pg.setStripeClientSecret(intent.getClientSecret());
            return pg;
        } catch (StripeException e) {
            throw new ConflitoNegocioException("Falha ao inicializar intenção de pagamento na Stripe: " + e.getCode());
        }
    }

    @Override
    public void estornarPagamento(Pagamento pagamento, String motivo) {
        if (!estaConfigurado() || pagamento.getStripePaymentIntentId() == null) {
            pagamento.setStatus(StatusPagamento.ESTORNADO);
            pagamento.setEstornadoEm(Instant.now());
            return;
        }
        try {
            RefundCreateParams params = RefundCreateParams.builder()
                    .setPaymentIntent(pagamento.getStripePaymentIntentId())
                    .setReason(RefundCreateParams.Reason.REQUESTED_BY_CUSTOMER)
                    .putMetadata("motivoInterno", motivo == null ? "compliance" : motivo)
                    .build();
            RequestOptions opts = RequestOptions.builder()
                    .setApiKey(stripeSecretKey.get().strip())
                    .setIdempotencyKey("refund-" + pagamento.getChaveIdempotencia())
                    .build();
            Refund refund = Refund.create(params, opts);
            pagamento.setStripeRefundId(refund.getId());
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
            throw new ValidationException("Stripe-Signature", "Assinatura criptográfica HMAC do webhook Stripe inválida.");
        }
    }
}
