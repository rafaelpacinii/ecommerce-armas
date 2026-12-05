package br.unitins.tp2.model;

import java.math.BigDecimal;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "unidade_retirada")
public class UnidadeRetirada extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "municipio_id", nullable = false)
    private Municipio municipio;

    @Column(name = "codigo_unidade", nullable = false, unique = true, length = 30)
    private String codigoUnidade;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(name = "tipo_unidade", nullable = false)
    private TipoUnidadeRetirada tipoUnidade;

    @Column(nullable = false, length = 14)
    private String cnpj;

    @Column(name = "numero_cr_exercito", nullable = false, length = 30)
    private String numeroCrExercito;

    @Column(name = "sigla_iata_aeroporto", length = 3)
    private String siglaIataAeroporto;

    @Column(name = "telefone_contato", nullable = false, length = 20)
    private String telefoneContato;

    @Column(name = "email_contato", nullable = false, length = 254)
    private String emailContato;

    @Column(name = "horario_atendimento", nullable = false, length = 150)
    private String horarioAtendimento;

    @Column(nullable = false, length = 8)
    private String cep;

    @Column(nullable = false, length = 200)
    private String logradouro;

    @Column(nullable = false, length = 20)
    private String numero;

    @Column(length = 100)
    private String complemento;

    @Column(nullable = false, length = 100)
    private String bairro;

    @Column(name = "taxa_operacional_retirada", nullable = false, precision = 12, scale = 2)
    private BigDecimal taxaOperacionalRetirada = BigDecimal.ZERO;

    @Column(name = "prazo_disponibilizacao_dias", nullable = false)
    private Integer prazoDisponibilizacaoDias = 2;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public Municipio getMunicipio() { return municipio; }
    public void setMunicipio(Municipio municipio) { this.municipio = municipio; }
    public String getCodigoUnidade() { return codigoUnidade; }
    public void setCodigoUnidade(String codigoUnidade) { this.codigoUnidade = codigoUnidade; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public TipoUnidadeRetirada getTipoUnidade() { return tipoUnidade; }
    public void setTipoUnidade(TipoUnidadeRetirada tipoUnidade) { this.tipoUnidade = tipoUnidade; }
    public String getCnpj() { return cnpj; }
    public void setCnpj(String cnpj) { this.cnpj = cnpj; }
    public String getNumeroCrExercito() { return numeroCrExercito; }
    public void setNumeroCrExercito(String numeroCrExercito) { this.numeroCrExercito = numeroCrExercito; }
    public String getSiglaIataAeroporto() { return siglaIataAeroporto; }
    public void setSiglaIataAeroporto(String siglaIataAeroporto) { this.siglaIataAeroporto = siglaIataAeroporto; }
    public String getTelefoneContato() { return telefoneContato; }
    public void setTelefoneContato(String telefoneContato) { this.telefoneContato = telefoneContato; }
    public String getEmailContato() { return emailContato; }
    public void setEmailContato(String emailContato) { this.emailContato = emailContato; }
    public String getHorarioAtendimento() { return horarioAtendimento; }
    public void setHorarioAtendimento(String horarioAtendimento) { this.horarioAtendimento = horarioAtendimento; }
    public String getCep() { return cep; }
    public void setCep(String cep) { this.cep = cep; }
    public String getLogradouro() { return logradouro; }
    public void setLogradouro(String logradouro) { this.logradouro = logradouro; }
    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }
    public String getComplemento() { return complemento; }
    public void setComplemento(String complemento) { this.complemento = complemento; }
    public String getBairro() { return bairro; }
    public void setBairro(String bairro) { this.bairro = bairro; }
    public BigDecimal getTaxaOperacionalRetirada() { return taxaOperacionalRetirada; }
    public void setTaxaOperacionalRetirada(BigDecimal taxaOperacionalRetirada) { this.taxaOperacionalRetirada = taxaOperacionalRetirada; }
    public Integer getPrazoDisponibilizacaoDias() { return prazoDisponibilizacaoDias; }
    public void setPrazoDisponibilizacaoDias(Integer prazoDisponibilizacaoDias) { this.prazoDisponibilizacaoDias = prazoDisponibilizacaoDias; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
