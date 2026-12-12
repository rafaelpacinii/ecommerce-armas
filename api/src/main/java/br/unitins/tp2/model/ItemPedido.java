package br.unitins.tp2.model;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "item_pedido")
public class ItemPedido extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    private Pedido pedido;

    @ManyToOne(optional = false)
    @JoinColumn(name = "arma_id", nullable = false)
    private Arma arma;

    @Column(name = "sku_snapshot", nullable = false, length = 50)
    private String skuSnapshot;

    @Column(name = "nome_arma_snapshot", nullable = false, length = 160)
    private String nomeArmaSnapshot;

    @Column(name = "modelo_snapshot", nullable = false, length = 100)
    private String modeloSnapshot;

    @Column(name = "marca_snapshot", nullable = false, length = 100)
    private String marcaSnapshot;

    @Column(name = "calibre_snapshot", nullable = false, length = 40)
    private String calibreSnapshot;

    @Column(name = "classificacao_legal_snapshot", nullable = false)
    private ClassificacaoLegalPce classificacaoLegalSnapshot;

    @Column(name = "acabamento_snapshot", nullable = false, length = 100)
    private String acabamentoSnapshot;

    @Column(nullable = false)
    private Integer quantidade;

    @Column(name = "preco_unitario", nullable = false, precision = 12, scale = 2)
    private BigDecimal precoUnitario;

    @OneToMany(mappedBy = "itemPedido", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<AlocacaoExemplarPedido> exemplaresAlocados = new ArrayList<>();

    @OneToMany(mappedBy = "reserva")
    @OrderBy("id ASC")
    private List<ExemplarArma> reservas = new ArrayList<>();

    public List<ExemplarArma> getReservas() { return reservas; }

    public BigDecimal getSubtotal() {
        return precoUnitario.multiply(BigDecimal.valueOf(quantidade)).setScale(2, RoundingMode.HALF_UP);
    }

    public Pedido getPedido() { return pedido; }
    public void setPedido(Pedido pedido) { this.pedido = pedido; }
    public Arma getArma() { return arma; }
    public void setArma(Arma arma) { this.arma = arma; }
    public String getSkuSnapshot() { return skuSnapshot; }
    public void setSkuSnapshot(String skuSnapshot) { this.skuSnapshot = skuSnapshot; }
    public String getNomeArmaSnapshot() { return nomeArmaSnapshot; }
    public void setNomeArmaSnapshot(String nomeArmaSnapshot) { this.nomeArmaSnapshot = nomeArmaSnapshot; }
    public String getModeloSnapshot() { return modeloSnapshot; }
    public void setModeloSnapshot(String modeloSnapshot) { this.modeloSnapshot = modeloSnapshot; }
    public String getMarcaSnapshot() { return marcaSnapshot; }
    public void setMarcaSnapshot(String marcaSnapshot) { this.marcaSnapshot = marcaSnapshot; }
    public String getCalibreSnapshot() { return calibreSnapshot; }
    public void setCalibreSnapshot(String calibreSnapshot) { this.calibreSnapshot = calibreSnapshot; }
    public ClassificacaoLegalPce getClassificacaoLegalSnapshot() { return classificacaoLegalSnapshot; }
    public void setClassificacaoLegalSnapshot(ClassificacaoLegalPce v) { this.classificacaoLegalSnapshot = v; }
    public String getAcabamentoSnapshot() { return acabamentoSnapshot; }
    public void setAcabamentoSnapshot(String acabamentoSnapshot) { this.acabamentoSnapshot = acabamentoSnapshot; }
    public Integer getQuantidade() { return quantidade; }
    public void setQuantidade(Integer quantidade) { this.quantidade = quantidade; }
    public BigDecimal getPrecoUnitario() { return precoUnitario; }
    public void setPrecoUnitario(BigDecimal precoUnitario) { this.precoUnitario = precoUnitario; }
    public List<AlocacaoExemplarPedido> getExemplaresAlocados() { return exemplaresAlocados; }
}
