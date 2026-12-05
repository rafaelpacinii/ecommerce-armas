package br.unitins.tp2.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "transportadora_pce")
public class TransportadoraPce extends DefaultEntity {
    @Column(name = "razao_social", nullable = false, length = 150)
    private String razaoSocial;

    @Column(name = "nome_fantasia", nullable = false, unique = true, length = 100)
    private String nomeFantasia;

    @Column(nullable = false, unique = true, length = 14)
    private String cnpj;

    @Column(name = "numero_cr_exercito", nullable = false, unique = true, length = 30)
    private String numeroCrExercito;

    @Column(name = "validade_cr_exercito", nullable = false)
    private LocalDate validadeCrExercito;

    @Column(name = "regiao_militar_vinculacao", nullable = false, length = 20)
    private String regiaoMilitarVinculacao;

    @Column(name = "modal_transporte", nullable = false)
    private ModalTransportePce modalTransporte;

    @Column(name = "codigo_homologacao_anac", length = 40)
    private String codigoHomologacaoAnac;

    @Column(name = "plano_seguranca_aprovado", nullable = false)
    private Boolean planoSegurancaAprovado = true;

    @Column(name = "rastreamento_satelital_ativo", nullable = false)
    private Boolean rastreamentoSatelitalAtivo = true;

    @Column(name = "url_rastreio_padrao", length = 500)
    private String urlRastreioPadrao;

    @Column(name = "valor_base_frete", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorBaseFrete;

    @Column(name = "aliquota_seguro_percentual", nullable = false, precision = 5, scale = 2)
    private BigDecimal aliquotaSeguroPercentual = new BigDecimal("1.50");

    @Column(name = "prazo_medio_dias_uteis", nullable = false)
    private Integer prazoMedioDiasUteis;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "transportadora_pce_uf",
            joinColumns = @JoinColumn(name = "transportadora_pce_id"),
            inverseJoinColumns = @JoinColumn(name = "estado_id"))
    private Set<Estado> estadosAtendidos = new HashSet<>();

    public String getRazaoSocial() { return razaoSocial; }
    public void setRazaoSocial(String razaoSocial) { this.razaoSocial = razaoSocial; }
    public String getNomeFantasia() { return nomeFantasia; }
    public void setNomeFantasia(String nomeFantasia) { this.nomeFantasia = nomeFantasia; }
    public String getCnpj() { return cnpj; }
    public void setCnpj(String cnpj) { this.cnpj = cnpj; }
    public String getNumeroCrExercito() { return numeroCrExercito; }
    public void setNumeroCrExercito(String numeroCrExercito) { this.numeroCrExercito = numeroCrExercito; }
    public LocalDate getValidadeCrExercito() { return validadeCrExercito; }
    public void setValidadeCrExercito(LocalDate validadeCrExercito) { this.validadeCrExercito = validadeCrExercito; }
    public String getRegiaoMilitarVinculacao() { return regiaoMilitarVinculacao; }
    public void setRegiaoMilitarVinculacao(String regiaoMilitarVinculacao) { this.regiaoMilitarVinculacao = regiaoMilitarVinculacao; }
    public ModalTransportePce getModalTransporte() { return modalTransporte; }
    public void setModalTransporte(ModalTransportePce modalTransporte) { this.modalTransporte = modalTransporte; }
    public String getCodigoHomologacaoAnac() { return codigoHomologacaoAnac; }
    public void setCodigoHomologacaoAnac(String codigoHomologacaoAnac) { this.codigoHomologacaoAnac = codigoHomologacaoAnac; }
    public Boolean getPlanoSegurancaAprovado() { return planoSegurancaAprovado; }
    public void setPlanoSegurancaAprovado(Boolean planoSegurancaAprovado) { this.planoSegurancaAprovado = planoSegurancaAprovado; }
    public Boolean getRastreamentoSatelitalAtivo() { return rastreamentoSatelitalAtivo; }
    public void setRastreamentoSatelitalAtivo(Boolean rastreamentoSatelitalAtivo) { this.rastreamentoSatelitalAtivo = rastreamentoSatelitalAtivo; }
    public String getUrlRastreioPadrao() { return urlRastreioPadrao; }
    public void setUrlRastreioPadrao(String urlRastreioPadrao) { this.urlRastreioPadrao = urlRastreioPadrao; }
    public BigDecimal getValorBaseFrete() { return valorBaseFrete; }
    public void setValorBaseFrete(BigDecimal valorBaseFrete) { this.valorBaseFrete = valorBaseFrete; }
    public BigDecimal getAliquotaSeguroPercentual() { return aliquotaSeguroPercentual; }
    public void setAliquotaSeguroPercentual(BigDecimal aliquotaSeguroPercentual) { this.aliquotaSeguroPercentual = aliquotaSeguroPercentual; }
    public Integer getPrazoMedioDiasUteis() { return prazoMedioDiasUteis; }
    public void setPrazoMedioDiasUteis(Integer prazoMedioDiasUteis) { this.prazoMedioDiasUteis = prazoMedioDiasUteis; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
    public Set<Estado> getEstadosAtendidos() { return estadosAtendidos; }
    public void setEstadosAtendidos(Set<Estado> estadosAtendidos) { this.estadosAtendidos = estadosAtendidos; }
}
