package br.unitins.tp2.model;

import java.math.BigDecimal;
import java.time.Instant;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "nota_fiscal_pedido")
public class NotaFiscalPedido extends DefaultEntity {
    @OneToOne(optional = false)
    @JoinColumn(name = "pedido_id", nullable = false, unique = true)
    private Pedido pedido;

    @ManyToOne(optional = false)
    @JoinColumn(name = "emitida_por_admin_id", nullable = false)
    private Administrador emitidaPorAdmin;

    @Column(name = "numero_nota", nullable = false, length = 20)
    private String numeroNota;

    @Column(name = "serie_nota", nullable = false, length = 10)
    private String serieNota;

    @Column(name = "chave_acesso_nfe", nullable = false, unique = true, length = 44)
    private String chaveAcessoNfe;

    @Column(name = "codigo_autenticidade", length = 60)
    private String codigoAutenticidade;

    @Column(nullable = false, length = 10)
    private String cfop;

    @Column(name = "valor_produtos", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorProdutos;

    @Column(name = "valor_total_nota", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorTotalNota;

    @Column(name = "emitida_em", nullable = false)
    private Instant emitidaEm;

    @Column(name = "danfe_url", length = 2048)
    private String danfeUrl;

    public Pedido getPedido() { return pedido; }
    public void setPedido(Pedido pedido) { this.pedido = pedido; }
    public Administrador getEmitidaPorAdmin() { return emitidaPorAdmin; }
    public void setEmitidaPorAdmin(Administrador emitidaPorAdmin) { this.emitidaPorAdmin = emitidaPorAdmin; }
    public String getNumeroNota() { return numeroNota; }
    public void setNumeroNota(String numeroNota) { this.numeroNota = numeroNota; }
    public String getSerieNota() { return serieNota; }
    public void setSerieNota(String serieNota) { this.serieNota = serieNota; }
    public String getChaveAcessoNfe() { return chaveAcessoNfe; }
    public void setChaveAcessoNfe(String chaveAcessoNfe) { this.chaveAcessoNfe = chaveAcessoNfe; }
    public String getCodigoAutenticidade() { return codigoAutenticidade; }
    public void setCodigoAutenticidade(String codigoAutenticidade) { this.codigoAutenticidade = codigoAutenticidade; }
    public String getCfop() { return cfop; }
    public void setCfop(String cfop) { this.cfop = cfop; }
    public BigDecimal getValorProdutos() { return valorProdutos; }
    public void setValorProdutos(BigDecimal valorProdutos) { this.valorProdutos = valorProdutos; }
    public BigDecimal getValorTotalNota() { return valorTotalNota; }
    public void setValorTotalNota(BigDecimal valorTotalNota) { this.valorTotalNota = valorTotalNota; }
    public Instant getEmitidaEm() { return emitidaEm; }
    public void setEmitidaEm(Instant emitidaEm) { this.emitidaEm = emitidaEm; }
    public String getDanfeUrl() { return danfeUrl; }
    public void setDanfeUrl(String danfeUrl) { this.danfeUrl = danfeUrl; }
}
