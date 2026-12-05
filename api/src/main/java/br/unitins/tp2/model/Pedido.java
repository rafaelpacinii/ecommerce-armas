package br.unitins.tp2.model;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "pedido")
public class Pedido extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @ManyToOne
    @JoinColumn(name = "transportadora_pce_id")
    private TransportadoraPce transportadoraPce;

    @ManyToOne
    @JoinColumn(name = "unidade_retirada_id")
    private UnidadeRetirada unidadeRetirada;

    @ManyToOne
    @JoinColumn(name = "cupom_id")
    private Cupom cupom;

    @Column(name = "codigo_pedido", nullable = false, unique = true, length = 30)
    private String codigoPedido;

    @Column(name = "chave_checkout", nullable = false, unique = true)
    private UUID chaveCheckout;

    @Column(name = "requisicao_hash", nullable = false, length = 64)
    private String requisicaoHash;

    @Column(nullable = false)
    private StatusPedido status = StatusPedido.AGUARDANDO_PAGAMENTO;

    @Column(name = "modalidade_entrega", nullable = false)
    private ModalidadeEntregaPce modalidadeEntrega;

    @Column(name = "valor_desconto", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorDesconto = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

    @Column(name = "codigo_cupom_snapshot", length = 40)
    private String codigoCupomSnapshot;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal frete = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

    @Column(name = "valor_seguro_pce", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorSeguroPce = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

    @Column(name = "prazo_estimado_dias_uteis", nullable = false)
    private Integer prazoEstimadoDiasUteis = 2;

    @Column(name = "transportadora_snapshot", length = 150)
    private String transportadoraSnapshot;

    @Column(name = "unidade_retirada_snapshot", length = 150)
    private String unidadeRetiradaSnapshot;

    @Column(name = "codigo_rastreio", length = 80)
    private String codigoRastreio;

    @Column(name = "declaracao_termos_aceita", nullable = false)
    private Boolean declaracaoTermosLegaisAceita = true;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "expira_pagamento_em", nullable = false)
    private Instant expiraPagamentoEm;

    @Column(name = "pago_em")
    private Instant pagoEm;

    @Column(name = "liberado_logistica_em")
    private Instant liberadoLogisticaEm;

    @Column(name = "entregue_em")
    private Instant entregueEm;

    @Column(name = "recebedor_nome_titular", length = 150)
    private String recebedorNomeTitular;

    @Column(name = "recebedor_cpf_verificado", length = 11)
    private String recebedorCpfVerificado;

    @Column(name = "estornado_em")
    private Instant estornadoEm;

    @Column(name = "motivo_cancelamento_estorno", length = 300)
    private String motivoCancelamentoEstorno;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    @Embedded
    private EnderecoGuardaSnapshot enderecoGuarda;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<ItemPedido> itens = new ArrayList<>();

    @OneToOne(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    private ProcessoConformidade conformidade;

    @OneToOne(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    private NotaFiscalPedido notaFiscal;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<GuiaTrafegoLogistica> guiasTrafego = new ArrayList<>();

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<Pagamento> pagamentos = new ArrayList<>();

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ocorridoEm ASC, id ASC")
    private List<EventoPedido> eventos = new ArrayList<>();

    public BigDecimal getSubtotal() {
        return itens.stream()
                .map(ItemPedido::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal getTotal() {
        return getSubtotal()
                .subtract(valorDesconto != null ? valorDesconto : BigDecimal.ZERO)
                .max(BigDecimal.ZERO)
                .add(frete != null ? frete : BigDecimal.ZERO)
                .add(valorSeguroPce != null ? valorSeguroPce : BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
    }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }
    public TransportadoraPce getTransportadoraPce() { return transportadoraPce; }
    public void setTransportadoraPce(TransportadoraPce transportadoraPce) { this.transportadoraPce = transportadoraPce; }
    public UnidadeRetirada getUnidadeRetirada() { return unidadeRetirada; }
    public void setUnidadeRetirada(UnidadeRetirada unidadeRetirada) { this.unidadeRetirada = unidadeRetirada; }
    public Cupom getCupom() { return cupom; }
    public void setCupom(Cupom cupom) { this.cupom = cupom; }
    public String getCodigoPedido() { return codigoPedido; }
    public void setCodigoPedido(String codigoPedido) { this.codigoPedido = codigoPedido; }
    public UUID getChaveCheckout() { return chaveCheckout; }
    public void setChaveCheckout(UUID chaveCheckout) { this.chaveCheckout = chaveCheckout; }
    public String getRequisicaoHash() { return requisicaoHash; }
    public void setRequisicaoHash(String requisicaoHash) { this.requisicaoHash = requisicaoHash; }
    public StatusPedido getStatus() { return status; }
    public void setStatus(StatusPedido status) { this.status = status; }
    public ModalidadeEntregaPce getModalidadeEntrega() { return modalidadeEntrega; }
    public void setModalidadeEntrega(ModalidadeEntregaPce modalidadeEntrega) { this.modalidadeEntrega = modalidadeEntrega; }
    public BigDecimal getValorDesconto() { return valorDesconto; }
    public void setValorDesconto(BigDecimal valorDesconto) { this.valorDesconto = valorDesconto; }
    public String getCodigoCupomSnapshot() { return codigoCupomSnapshot; }
    public void setCodigoCupomSnapshot(String codigoCupomSnapshot) { this.codigoCupomSnapshot = codigoCupomSnapshot; }
    public BigDecimal getFrete() { return frete; }
    public void setFrete(BigDecimal frete) { this.frete = frete; }
    public BigDecimal getValorSeguroPce() { return valorSeguroPce; }
    public void setValorSeguroPce(BigDecimal valorSeguroPce) { this.valorSeguroPce = valorSeguroPce; }
    public Integer getPrazoEstimadoDiasUteis() { return prazoEstimadoDiasUteis; }
    public void setPrazoEstimadoDiasUteis(Integer prazoEstimadoDiasUteis) { this.prazoEstimadoDiasUteis = prazoEstimadoDiasUteis; }
    public String getTransportadoraSnapshot() { return transportadoraSnapshot; }
    public void setTransportadoraSnapshot(String transportadoraSnapshot) { this.transportadoraSnapshot = transportadoraSnapshot; }
    public String getUnidadeRetiradaSnapshot() { return unidadeRetiradaSnapshot; }
    public void setUnidadeRetiradaSnapshot(String unidadeRetiradaSnapshot) { this.unidadeRetiradaSnapshot = unidadeRetiradaSnapshot; }
    public String getCodigoRastreio() { return codigoRastreio; }
    public void setCodigoRastreio(String codigoRastreio) { this.codigoRastreio = codigoRastreio; }
    public Boolean getDeclaracaoTermosLegaisAceita() { return declaracaoTermosLegaisAceita; }
    public void setDeclaracaoTermosLegaisAceita(Boolean v) { this.declaracaoTermosLegaisAceita = v; }
    public Instant getCriadoEm() { return criadoEm; }
    public void setCriadoEm(Instant criadoEm) { this.criadoEm = criadoEm; }
    public Instant getExpiraPagamentoEm() { return expiraPagamentoEm; }
    public void setExpiraPagamentoEm(Instant expiraPagamentoEm) { this.expiraPagamentoEm = expiraPagamentoEm; }
    public Instant getPagoEm() { return pagoEm; }
    public void setPagoEm(Instant pagoEm) { this.pagoEm = pagoEm; }
    public Instant getLiberadoLogisticaEm() { return liberadoLogisticaEm; }
    public void setLiberadoLogisticaEm(Instant liberadoLogisticaEm) { this.liberadoLogisticaEm = liberadoLogisticaEm; }
    public Instant getEntregueEm() { return entregueEm; }
    public void setEntregueEm(Instant entregueEm) { this.entregueEm = entregueEm; }
    public String getRecebedorNomeTitular() { return recebedorNomeTitular; }
    public void setRecebedorNomeTitular(String recebedorNomeTitular) { this.recebedorNomeTitular = recebedorNomeTitular; }
    public String getRecebedorCpfVerificado() { return recebedorCpfVerificado; }
    public void setRecebedorCpfVerificado(String recebedorCpfVerificado) { this.recebedorCpfVerificado = recebedorCpfVerificado; }
    public Instant getEstornadoEm() { return estornadoEm; }
    public void setEstornadoEm(Instant estornadoEm) { this.estornadoEm = estornadoEm; }
    public String getMotivoCancelamentoEstorno() { return motivoCancelamentoEstorno; }
    public void setMotivoCancelamentoEstorno(String motivoCancelamentoEstorno) { this.motivoCancelamentoEstorno = motivoCancelamentoEstorno; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
    public EnderecoGuardaSnapshot getEnderecoGuarda() { return enderecoGuarda; }
    public void setEnderecoGuarda(EnderecoGuardaSnapshot enderecoGuarda) { this.enderecoGuarda = enderecoGuarda; }
    public List<ItemPedido> getItens() { return itens; }
    public ProcessoConformidade getConformidade() { return conformidade; }
    public void setConformidade(ProcessoConformidade conformidade) { this.conformidade = conformidade; }
    public NotaFiscalPedido getNotaFiscal() { return notaFiscal; }
    public void setNotaFiscal(NotaFiscalPedido notaFiscal) { this.notaFiscal = notaFiscal; }
    public List<GuiaTrafegoLogistica> getGuiasTrafego() { return guiasTrafego; }
    public List<Pagamento> getPagamentos() { return pagamentos; }
    public List<EventoPedido> getEventos() { return eventos; }
}
