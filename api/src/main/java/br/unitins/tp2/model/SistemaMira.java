package br.unitins.tp2.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "sistema_mira")
public class SistemaMira extends DefaultEntity {
    @Column(nullable = false, unique = true, length = 100)
    private String modelo;

    @Column(nullable = false, length = 100)
    private String fabricante;

    @Column(name = "tipo_mira", nullable = false)
    private TipoMira tipoMira;

    @Column(name = "compativel_red_dot", nullable = false)
    private Boolean compativelRedDot = false;

    @Column(name = "padrao_footprint_optico", length = 80)
    private String padraoFootprintOptico;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }
    public String getFabricante() { return fabricante; }
    public void setFabricante(String fabricante) { this.fabricante = fabricante; }
    public TipoMira getTipoMira() { return tipoMira; }
    public void setTipoMira(TipoMira tipoMira) { this.tipoMira = tipoMira; }
    public Boolean getCompativelRedDot() { return compativelRedDot; }
    public void setCompativelRedDot(Boolean compativelRedDot) { this.compativelRedDot = compativelRedDot; }
    public String getPadraoFootprintOptico() { return padraoFootprintOptico; }
    public void setPadraoFootprintOptico(String padraoFootprintOptico) { this.padraoFootprintOptico = padraoFootprintOptico; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
