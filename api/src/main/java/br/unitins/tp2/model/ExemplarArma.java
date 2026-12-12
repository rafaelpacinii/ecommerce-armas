package br.unitins.tp2.model;

import java.time.LocalDate;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "exemplar_arma")
public class ExemplarArma extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "arma_id", nullable = false)
    private Arma arma;

    @Column(name = "numero_serie", nullable = false, unique = true, length = 60)
    private String numeroSerie;

    @Column(name = "codigo_rastreio_sinar", unique = true, length = 60)
    private String codigoRastreioSinar;

    @Column(name = "lote_fabricacao", nullable = false, length = 50)
    private String loteFabricacao;

    @Column(name = "ano_fabricacao", nullable = false)
    private Integer anoFabricacao;

    @Column(name = "nota_fiscal_entrada", length = 44)
    private String notaFiscalEntrada;

    @Column(name = "localizacao_cofre_loja", length = 60)
    private String localizacaoCofreLoja;

    @Column(name = "status_exemplar", nullable = false)
    private StatusExemplarArma statusExemplar = StatusExemplarArma.DISPONIVEL;

    @Column(name = "data_entrada_estoque", nullable = false)
    private LocalDate dataEntradaEstoque;

    @ManyToOne(fetch = jakarta.persistence.FetchType.LAZY)
    @JoinColumn(name = "reserva_item_id")
    private ItemPedido reserva;

    public ItemPedido getReserva() { return reserva; }
    public void setReserva(ItemPedido reserva) { this.reserva = reserva; }

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public Arma getArma() { return arma; }
    public void setArma(Arma arma) { this.arma = arma; }
    public String getNumeroSerie() { return numeroSerie; }
    public void setNumeroSerie(String numeroSerie) { this.numeroSerie = numeroSerie; }
    public String getCodigoRastreioSinar() { return codigoRastreioSinar; }
    public void setCodigoRastreioSinar(String codigoRastreioSinar) { this.codigoRastreioSinar = codigoRastreioSinar; }
    public String getLoteFabricacao() { return loteFabricacao; }
    public void setLoteFabricacao(String loteFabricacao) { this.loteFabricacao = loteFabricacao; }
    public Integer getAnoFabricacao() { return anoFabricacao; }
    public void setAnoFabricacao(Integer anoFabricacao) { this.anoFabricacao = anoFabricacao; }
    public String getNotaFiscalEntrada() { return notaFiscalEntrada; }
    public void setNotaFiscalEntrada(String notaFiscalEntrada) { this.notaFiscalEntrada = notaFiscalEntrada; }
    public String getLocalizacaoCofreLoja() { return localizacaoCofreLoja; }
    public void setLocalizacaoCofreLoja(String localizacaoCofreLoja) { this.localizacaoCofreLoja = localizacaoCofreLoja; }
    public StatusExemplarArma getStatusExemplar() { return statusExemplar; }
    public void setStatusExemplar(StatusExemplarArma statusExemplar) { this.statusExemplar = statusExemplar; }
    public LocalDate getDataEntradaEstoque() { return dataEntradaEstoque; }
    public void setDataEntradaEstoque(LocalDate dataEntradaEstoque) { this.dataEntradaEstoque = dataEntradaEstoque; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
