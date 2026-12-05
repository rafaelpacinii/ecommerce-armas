package br.unitins.tp2.model;

import java.math.BigDecimal;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "calibre")
public class Calibre extends DefaultEntity {
    @Column(name = "codigo_nominal", nullable = false, unique = true, length = 40)
    private String codigoNominal;

    @Column(name = "nome_comercial", nullable = false, length = 100)
    private String nomeComercial;

    @Column(name = "equivalencia_metrica", length = 60)
    private String equivalenciaMetrica;

    @Column(name = "diametro_nominal_mm", nullable = false, precision = 6, scale = 2)
    private BigDecimal diametroNominalMm;

    @Column(name = "comprimento_estojo_mm", precision = 6, scale = 2)
    private BigDecimal comprimentoEstojoMm;

    @Column(name = "energia_referencia_joules", nullable = false)
    private Integer energiaReferenciaJoules;

    @Column(name = "velocidade_referencia_ms")
    private Integer velocidadeReferenciaMs;

    @Column(name = "tipo_ignicao", nullable = false)
    private TipoIgnicao tipoIgnicao;

    @Column(name = "tipo_alma_compativel", nullable = false)
    private TipoAlmaCano tipoAlmaCompativel;

    @Column(name = "classificacao_padrao", nullable = false)
    private ClassificacaoLegalPce classificacaoPadrao;

    @Column(length = 500)
    private String descricao;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public String getCodigoNominal() { return codigoNominal; }
    public void setCodigoNominal(String codigoNominal) { this.codigoNominal = codigoNominal; }
    public String getNomeComercial() { return nomeComercial; }
    public void setNomeComercial(String nomeComercial) { this.nomeComercial = nomeComercial; }
    public String getEquivalenciaMetrica() { return equivalenciaMetrica; }
    public void setEquivalenciaMetrica(String equivalenciaMetrica) { this.equivalenciaMetrica = equivalenciaMetrica; }
    public BigDecimal getDiametroNominalMm() { return diametroNominalMm; }
    public void setDiametroNominalMm(BigDecimal diametroNominalMm) { this.diametroNominalMm = diametroNominalMm; }
    public BigDecimal getComprimentoEstojoMm() { return comprimentoEstojoMm; }
    public void setComprimentoEstojoMm(BigDecimal comprimentoEstojoMm) { this.comprimentoEstojoMm = comprimentoEstojoMm; }
    public Integer getEnergiaReferenciaJoules() { return energiaReferenciaJoules; }
    public void setEnergiaReferenciaJoules(Integer energiaReferenciaJoules) { this.energiaReferenciaJoules = energiaReferenciaJoules; }
    public Integer getVelocidadeReferenciaMs() { return velocidadeReferenciaMs; }
    public void setVelocidadeReferenciaMs(Integer velocidadeReferenciaMs) { this.velocidadeReferenciaMs = velocidadeReferenciaMs; }
    public TipoIgnicao getTipoIgnicao() { return tipoIgnicao; }
    public void setTipoIgnicao(TipoIgnicao tipoIgnicao) { this.tipoIgnicao = tipoIgnicao; }
    public TipoAlmaCano getTipoAlmaCompativel() { return tipoAlmaCompativel; }
    public void setTipoAlmaCompativel(TipoAlmaCano tipoAlmaCompativel) { this.tipoAlmaCompativel = tipoAlmaCompativel; }
    public ClassificacaoLegalPce getClassificacaoPadrao() { return classificacaoPadrao; }
    public void setClassificacaoPadrao(ClassificacaoLegalPce classificacaoPadrao) { this.classificacaoPadrao = classificacaoPadrao; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
