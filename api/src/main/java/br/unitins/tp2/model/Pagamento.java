package br.unitins.tp2.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "pagamento")
public class Pagamento extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    private Pedido pedido;

    @Column(name = "chave_idempotencia", nullable = false, unique = true)
    private UUID chaveIdempotencia;

    @Column(nullable = false)
    private ProvedorPagamento provedor;

    @Column(nullable = false)
    private FormaPagamento forma;

    @Column(nullable = false)
    private StatusPagamento status = StatusPagamento.PENDENTE;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal valor;

    @Column(name = "valor_centavos", nullable = false)
    private Long valorCentavos;

    @Column(nullable = false, length = 3)
    private String moeda = "BRL";

    @Column(name = "stripe_payment_intent_id", unique = true, length = 120)
    private String stripePaymentIntentId;

    @Column(name = "stripe_checkout_session_id", unique = true, length = 120)
    private String stripeCheckoutSessionId;

    @Column(name = "stripe_checkout_url", length = 2048)
    private String stripeCheckoutUrl;

    @Column(name = "stripe_charge_id", length = 120)
    private String stripeChargeId;

    @Column(name = "stripe_refund_id", length = 120)
    private String stripeRefundId;

    @Column(name = "stripe_client_secret", length = 255)
    private String stripeClientSecret;

    @Column(name = "bandeira_cartao", length = 30)
    private String bandeiraCartao;

    @Column(name = "ultimos_quatro_digitos", length = 4)
    private String ultimosQuatroDigitos;

    @Column(name = "comprovante_url", length = 2048)
    private String comprovanteUrl;

    @Column(name = "codigo_erro_gateway", length = 80)
    private String codigoErroGateway;

    @Column(name = "processado_em")
    private Instant processadoEm;

    @Column(name = "estornado_em")
    private Instant estornadoEm;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public Pedido getPedido() {
        return pedido;
    }

    public void setPedido(Pedido pedido) {
        this.pedido = pedido;
    }

    public UUID getChaveIdempotencia() {
        return chaveIdempotencia;
    }

    public void setChaveIdempotencia(UUID chaveIdempotencia) {
        this.chaveIdempotencia = chaveIdempotencia;
    }

    public String getStripeCheckoutUrl() {
        return stripeCheckoutUrl;
    }

    public void setStripeCheckoutUrl(String stripeCheckoutUrl) {
        this.stripeCheckoutUrl = stripeCheckoutUrl;
    }

    public ProvedorPagamento getProvedor() {
        return provedor;
    }

    public void setProvedor(ProvedorPagamento provedor) {
        this.provedor = provedor;
    }

    public FormaPagamento getForma() {
        return forma;
    }

    public void setForma(FormaPagamento forma) {
        this.forma = forma;
    }

    public StatusPagamento getStatus() {
        return status;
    }

    public void setStatus(StatusPagamento status) {
        this.status = status;
    }

    public BigDecimal getValor() {
        return valor;
    }

    public void setValor(BigDecimal valor) {
        this.valor = valor;
    }

    public Long getValorCentavos() {
        return valorCentavos;
    }

    public void setValorCentavos(Long valorCentavos) {
        this.valorCentavos = valorCentavos;
    }

    public String getMoeda() {
        return moeda;
    }

    public void setMoeda(String moeda) {
        this.moeda = moeda;
    }

    public String getStripePaymentIntentId() {
        return stripePaymentIntentId;
    }

    public void setStripePaymentIntentId(String stripePaymentIntentId) {
        this.stripePaymentIntentId = stripePaymentIntentId;
    }

    public String getStripeCheckoutSessionId() {
        return stripeCheckoutSessionId;
    }

    public void setStripeCheckoutSessionId(String stripeCheckoutSessionId) {
        this.stripeCheckoutSessionId = stripeCheckoutSessionId;
    }

    public String getStripeChargeId() {
        return stripeChargeId;
    }

    public void setStripeChargeId(String stripeChargeId) {
        this.stripeChargeId = stripeChargeId;
    }

    public String getStripeRefundId() {
        return stripeRefundId;
    }

    public void setStripeRefundId(String stripeRefundId) {
        this.stripeRefundId = stripeRefundId;
    }

    public String getStripeClientSecret() {
        return stripeClientSecret;
    }

    public void setStripeClientSecret(String stripeClientSecret) {
        this.stripeClientSecret = stripeClientSecret;
    }

    public String getBandeiraCartao() {
        return bandeiraCartao;
    }

    public void setBandeiraCartao(String bandeiraCartao) {
        this.bandeiraCartao = bandeiraCartao;
    }

    public String getUltimosQuatroDigitos() {
        return ultimosQuatroDigitos;
    }

    public void setUltimosQuatroDigitos(String ultimosQuatroDigitos) {
        this.ultimosQuatroDigitos = ultimosQuatroDigitos;
    }

    public String getComprovanteUrl() {
        return comprovanteUrl;
    }

    public void setComprovanteUrl(String comprovanteUrl) {
        this.comprovanteUrl = comprovanteUrl;
    }

    public String getCodigoErroGateway() {
        return codigoErroGateway;
    }

    public void setCodigoErroGateway(String codigoErroGateway) {
        this.codigoErroGateway = codigoErroGateway;
    }

    public Instant getProcessadoEm() {
        return processadoEm;
    }

    public void setProcessadoEm(Instant processadoEm) {
        this.processadoEm = processadoEm;
    }

    public Instant getEstornadoEm() {
        return estornadoEm;
    }

    public void setEstornadoEm(Instant estornadoEm) {
        this.estornadoEm = estornadoEm;
    }

    public Long getVersao() {
        return versao;
    }

    public void setVersao(Long versao) {
        this.versao = versao;
    }
}
