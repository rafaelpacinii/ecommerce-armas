package br.unitins.tp2.model;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "pessoa")
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class Pessoa extends DefaultEntity {
    @ManyToOne
    @JoinColumn(name = "rg_uf_id")
    private Estado rgUf;

    @Column(name = "nome_completo", nullable = false, length = 150)
    private String nomeCompleto;

    @Column(nullable = false, unique = true, length = 11)
    private String cpf;

    @Column(name = "rg_numero", length = 20)
    private String rgNumero;

    @Column(name = "rg_orgao_expedidor", length = 20)
    private String rgOrgaoExpedidor;

    @Column(name = "data_nascimento", nullable = false)
    private LocalDate dataNascimento;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    @OneToMany(mappedBy = "pessoa", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("principal DESC, id ASC")
    private List<TelefonePessoa> telefones = new ArrayList<>();

    @OneToOne(mappedBy = "pessoa")
    private Usuario usuario;

    public Estado getRgUf() { return rgUf; }
    public void setRgUf(Estado rgUf) { this.rgUf = rgUf; }
    public String getNomeCompleto() { return nomeCompleto; }
    public void setNomeCompleto(String nomeCompleto) { this.nomeCompleto = nomeCompleto; }
    public String getCpf() { return cpf; }
    public void setCpf(String cpf) { this.cpf = cpf; }
    public String getRgNumero() { return rgNumero; }
    public void setRgNumero(String rgNumero) { this.rgNumero = rgNumero; }
    public String getRgOrgaoExpedidor() { return rgOrgaoExpedidor; }
    public void setRgOrgaoExpedidor(String rgOrgaoExpedidor) { this.rgOrgaoExpedidor = rgOrgaoExpedidor; }
    public LocalDate getDataNascimento() { return dataNascimento; }
    public void setDataNascimento(LocalDate dataNascimento) { this.dataNascimento = dataNascimento; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
    public List<TelefonePessoa> getTelefones() { return telefones; }
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
}
