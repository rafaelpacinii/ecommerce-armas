package br.unitins.tp2.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "imagem_arma")
public class ImagemArma extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "arma_id", nullable = false)
    private Arma arma;

    @Column(nullable = false, length = 2048)
    private String url;

    @Column(name = "texto_alternativo", nullable = false, length = 200)
    private String textoAlternativo;

    @Column(nullable = false)
    private Integer ordem = 0;

    @Column(nullable = false)
    private Boolean capa = false;

    public Arma getArma() { return arma; }
    public void setArma(Arma arma) { this.arma = arma; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getTextoAlternativo() { return textoAlternativo; }
    public void setTextoAlternativo(String textoAlternativo) { this.textoAlternativo = textoAlternativo; }
    public Integer getOrdem() { return ordem; }
    public void setOrdem(Integer ordem) { this.ordem = ordem; }
    public Boolean getCapa() { return capa; }
    public void setCapa(Boolean capa) { this.capa = capa; }
}
