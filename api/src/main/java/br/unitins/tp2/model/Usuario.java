package br.unitins.tp2.model;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import br.unitins.tp2.model.converterjpa.PerfilUsuarioConverter;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "usuario")
public class Usuario extends DefaultEntity {
    @OneToOne(optional = false)
    @JoinColumn(name = "pessoa_id", nullable = false, unique = true)
    private Pessoa pessoa;

    @Column(name = "email_login", nullable = false, unique = true, length = 254)
    private String emailLogin;

    @Column(name = "identidade_subject", unique = true, length = 255)
    private String identidadeSubject;

    @Column(name = "senha_hash", nullable = false, length = 255)
    private String senhaHash;

    @Column(name = "email_verificado", nullable = false)
    private Boolean emailVerificado = true;

    @Column(name = "troca_senha_obrigatoria", nullable = false)
    private Boolean trocaSenhaObrigatoria = false;

    @Column(name = "status_conta", nullable = false)
    private StatusContaUsuario statusConta = StatusContaUsuario.ATIVA;

    @Column(name = "ultimo_login_em")
    private Instant ultimoLoginEm;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "usuario_perfil", joinColumns = @JoinColumn(name = "usuario_id"))
    @Column(name = "perfil_usuario", nullable = false)
    @Convert(converter = PerfilUsuarioConverter.class)
    private Set<PerfilUsuario> perfis = new HashSet<>();

    public boolean possuiPerfil(PerfilUsuario perfil) {
        return perfis != null && perfis.contains(perfil);
    }

    public Pessoa getPessoa() { return pessoa; }
    public void setPessoa(Pessoa pessoa) { this.pessoa = pessoa; }
    public String getEmailLogin() { return emailLogin; }
    public void setEmailLogin(String emailLogin) { this.emailLogin = emailLogin; }
    public String getIdentidadeSubject() { return identidadeSubject; }
    public void setIdentidadeSubject(String identidadeSubject) { this.identidadeSubject = identidadeSubject; }
    public String getSenhaHash() { return senhaHash; }
    public void setSenhaHash(String senhaHash) { this.senhaHash = senhaHash; }
    public Boolean getEmailVerificado() { return emailVerificado; }
    public void setEmailVerificado(Boolean emailVerificado) { this.emailVerificado = emailVerificado; }
    public Boolean getTrocaSenhaObrigatoria() { return trocaSenhaObrigatoria; }
    public void setTrocaSenhaObrigatoria(Boolean trocaSenhaObrigatoria) { this.trocaSenhaObrigatoria = trocaSenhaObrigatoria; }
    public StatusContaUsuario getStatusConta() { return statusConta; }
    public void setStatusConta(StatusContaUsuario statusConta) { this.statusConta = statusConta; }
    public Instant getUltimoLoginEm() { return ultimoLoginEm; }
    public void setUltimoLoginEm(Instant ultimoLoginEm) { this.ultimoLoginEm = ultimoLoginEm; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
    public Set<PerfilUsuario> getPerfis() { return perfis; }
    public void setPerfis(Set<PerfilUsuario> perfis) { this.perfis = perfis; }
}
