package br.unitins.tp2.model;

import java.time.Instant;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "alocacao_exemplar_pedido")
public class AlocacaoExemplarPedido extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "item_pedido_id", nullable = false)
    private ItemPedido itemPedido;

    @ManyToOne(optional = false)
    @JoinColumn(name = "exemplar_arma_id", nullable = false)
    private ExemplarArma exemplarArma;

    @ManyToOne(optional = false)
    @JoinColumn(name = "alocado_por_admin_id", nullable = false)
    private Administrador alocadoPorAdmin;

    @Column(name = "numero_serie_snapshot", nullable = false, length = 60)
    private String numeroSerieSnapshot;

    @Column(name = "alocado_em", nullable = false)
    private Instant alocadoEm;

    @Column(name = "arma_id", nullable = false)
    private Long armaId;

    @Column(name = "encerrado_em")
    private Instant encerradoEm;

    public Instant getEncerradoEm() { return encerradoEm; }
    public void encerrar(Instant data) { encerradoEm = data; }

    public ItemPedido getItemPedido() { return itemPedido; }
    public void setItemPedido(ItemPedido itemPedido) { this.itemPedido = itemPedido; armaId = itemPedido.getArma().getId(); }
    public ExemplarArma getExemplarArma() { return exemplarArma; }
    public void setExemplarArma(ExemplarArma exemplarArma) { this.exemplarArma = exemplarArma; }
    public Administrador getAlocadoPorAdmin() { return alocadoPorAdmin; }
    public void setAlocadoPorAdmin(Administrador alocadoPorAdmin) { this.alocadoPorAdmin = alocadoPorAdmin; }
    public String getNumeroSerieSnapshot() { return numeroSerieSnapshot; }
    public void setNumeroSerieSnapshot(String numeroSerieSnapshot) { this.numeroSerieSnapshot = numeroSerieSnapshot; }
    public Instant getAlocadoEm() { return alocadoEm; }
    public void setAlocadoEm(Instant alocadoEm) { this.alocadoEm = alocadoEm; }
}
