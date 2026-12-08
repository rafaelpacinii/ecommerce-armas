package br.unitins.tp2.model;

import java.time.LocalDate;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "credencial_habilitacao")
public class CredencialHabilitacao extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @Column(name = "tipo_credencial", nullable = false)
    private TipoCredencialHabilitacao tipoCredencial;

    @Column(name = "numero_credencial", nullable = false, length = 40)
    private String numeroCredencial;

    @Column(name = "orgao_emissor", nullable = false)
    private OrgaoRegulador orgaoEmissor;

    @Column(name = "uf_ou_regiao_militar", nullable = false, length = 20)
    private String ufOuRegiaoMilitar;

    @Column(name = "data_emissao", nullable = false)
    private LocalDate dataEmissao;

    @Column(name = "data_validade")
    private LocalDate dataValidade;

    @Column(name = "possui_dsa_acervo", nullable = false)
    private Boolean possuiDeclaracaoSegurancaAcervo = true;

    @Column(nullable = false)
    private Boolean principal = false;

    @Column(name = "status_validacao", nullable = false)
    private StatusValidacaoDocumento statusValidacao = StatusValidacaoDocumento.EM_ANALISE;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }
    public TipoCredencialHabilitacao getTipoCredencial() { return tipoCredencial; }
    public void setTipoCredencial(TipoCredencialHabilitacao tipoCredencial) { this.tipoCredencial = tipoCredencial; }
    public String getNumeroCredencial() { return numeroCredencial; }
    public void setNumeroCredencial(String numeroCredencial) { this.numeroCredencial = numeroCredencial; }
    public OrgaoRegulador getOrgaoEmissor() { return orgaoEmissor; }
    public void setOrgaoEmissor(OrgaoRegulador orgaoEmissor) { this.orgaoEmissor = orgaoEmissor; }
    public String getUfOuRegiaoMilitar() { return ufOuRegiaoMilitar; }
    public void setUfOuRegiaoMilitar(String ufOuRegiaoMilitar) { this.ufOuRegiaoMilitar = ufOuRegiaoMilitar; }
    public LocalDate getDataEmissao() { return dataEmissao; }
    public void setDataEmissao(LocalDate dataEmissao) { this.dataEmissao = dataEmissao; }
    public LocalDate getDataValidade() { return dataValidade; }
    public void setDataValidade(LocalDate dataValidade) { this.dataValidade = dataValidade; }
    public Boolean getPossuiDeclaracaoSegurancaAcervo() { return possuiDeclaracaoSegurancaAcervo; }
    public void setPossuiDeclaracaoSegurancaAcervo(Boolean v) { this.possuiDeclaracaoSegurancaAcervo = v; }
    public Boolean getPrincipal() { return principal; }
    public void setPrincipal(Boolean principal) { this.principal = principal; }
    public StatusValidacaoDocumento getStatusValidacao() { return statusValidacao; }
    public void setStatusValidacao(StatusValidacaoDocumento statusValidacao) { this.statusValidacao = statusValidacao; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
