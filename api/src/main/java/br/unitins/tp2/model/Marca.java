package br.unitins.tp2.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "marca")
public class Marca extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "pais_origem_id", nullable = false)
    private Pais paisOrigem;

    @Column(nullable = false, unique = true, length = 100)
    private String nome;

    @Column(name = "razao_social", nullable = false, length = 150)
    private String razaoSocial;

    @Column(unique = true, length = 14)
    private String cnpj;

    @Column(name = "numero_cr_exercito", length = 30)
    private String numeroCrExercito;

    @Column(name = "logomarca_url", length = 2048)
    private String logomarcaUrl;

    @Column(length = 1000)
    private String descricao;

    @Column(name = "site_oficial", length = 500)
    private String siteOficial;

    @Column(name = "email_suporte", length = 254)
    private String emailSuporte;

    @Column(name = "telefone_suporte", length = 20)
    private String telefoneSuporte;

    @Column(name = "ano_fundacao")
    private Integer anoFundacao;

    @Column(name = "garantia_padrao_meses", nullable = false)
    private Integer garantiaPadraoMeses = 12;

    @Column(name = "fabricante_nacional", nullable = false)
    private Boolean fabricanteNacional = false;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public Pais getPaisOrigem() { return paisOrigem; }
    public void setPaisOrigem(Pais paisOrigem) { this.paisOrigem = paisOrigem; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getRazaoSocial() { return razaoSocial; }
    public void setRazaoSocial(String razaoSocial) { this.razaoSocial = razaoSocial; }
    public String getCnpj() { return cnpj; }
    public void setCnpj(String cnpj) { this.cnpj = cnpj; }
    public String getNumeroCrExercito() { return numeroCrExercito; }
    public void setNumeroCrExercito(String numeroCrExercito) { this.numeroCrExercito = numeroCrExercito; }
    public String getLogomarcaUrl() { return logomarcaUrl; }
    public void setLogomarcaUrl(String logomarcaUrl) { this.logomarcaUrl = logomarcaUrl; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public String getSiteOficial() { return siteOficial; }
    public void setSiteOficial(String siteOficial) { this.siteOficial = siteOficial; }
    public String getEmailSuporte() { return emailSuporte; }
    public void setEmailSuporte(String emailSuporte) { this.emailSuporte = emailSuporte; }
    public String getTelefoneSuporte() { return telefoneSuporte; }
    public void setTelefoneSuporte(String telefoneSuporte) { this.telefoneSuporte = telefoneSuporte; }
    public Integer getAnoFundacao() { return anoFundacao; }
    public void setAnoFundacao(Integer anoFundacao) { this.anoFundacao = anoFundacao; }
    public Integer getGarantiaPadraoMeses() { return garantiaPadraoMeses; }
    public void setGarantiaPadraoMeses(Integer garantiaPadraoMeses) { this.garantiaPadraoMeses = garantiaPadraoMeses; }
    public Boolean getFabricanteNacional() { return fabricanteNacional; }
    public void setFabricanteNacional(Boolean fabricanteNacional) { this.fabricanteNacional = fabricanteNacional; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
