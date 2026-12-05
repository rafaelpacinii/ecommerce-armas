package br.unitins.tp2.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "acabamento_superficial")
public class AcabamentoSuperficial extends DefaultEntity {
    @Column(nullable = false, unique = true, length = 100)
    private String nome;

    @Column(name = "cor_predominante", nullable = false, length = 50)
    private String corPredominante;

    @Column(name = "tipo_tratamento", nullable = false, length = 80)
    private String tipoTratamento;

    @Column(name = "resistente_abrasao", nullable = false)
    private Boolean resistenteAbrasao = true;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getCorPredominante() { return corPredominante; }
    public void setCorPredominante(String corPredominante) { this.corPredominante = corPredominante; }
    public String getTipoTratamento() { return tipoTratamento; }
    public void setTipoTratamento(String tipoTratamento) { this.tipoTratamento = tipoTratamento; }
    public Boolean getResistenteAbrasao() { return resistenteAbrasao; }
    public void setResistenteAbrasao(Boolean resistenteAbrasao) { this.resistenteAbrasao = resistenteAbrasao; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
