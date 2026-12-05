package br.unitins.tp2.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class EnderecoGuardaSnapshot {
    @Column(name = "guarda_destinatario_titular", nullable = false, length = 150)
    private String destinatarioTitular;

    @Column(name = "guarda_cpf_titular", nullable = false, length = 11)
    private String cpfTitular;

    @Column(name = "guarda_cep", nullable = false, length = 8)
    private String cep;

    @Column(name = "guarda_logradouro", nullable = false, length = 200)
    private String logradouro;

    @Column(name = "guarda_numero", nullable = false, length = 20)
    private String numero;

    @Column(name = "guarda_complemento", length = 100)
    private String complemento;

    @Column(name = "guarda_bairro", nullable = false, length = 100)
    private String bairro;

    @Column(name = "guarda_municipio", nullable = false, length = 150)
    private String municipio;

    @Column(name = "guarda_uf", nullable = false, length = 2)
    private String uf;

    public String getDestinatarioTitular() { return destinatarioTitular; }
    public void setDestinatarioTitular(String destinatarioTitular) { this.destinatarioTitular = destinatarioTitular; }
    public String getCpfTitular() { return cpfTitular; }
    public void setCpfTitular(String cpfTitular) { this.cpfTitular = cpfTitular; }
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
    public String getMunicipio() { return municipio; }
    public void setMunicipio(String municipio) { this.municipio = municipio; }
    public String getUf() { return uf; }
    public void setUf(String uf) { this.uf = uf; }
}
