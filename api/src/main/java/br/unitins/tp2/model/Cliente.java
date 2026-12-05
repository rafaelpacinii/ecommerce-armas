package br.unitins.tp2.model;

import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "cliente")
@PrimaryKeyJoinColumn(name = "id")
public class Cliente extends Pessoa {
    @Column(name = "nome_mae", length = 150)
    private String nomeMae;

    @Column(name = "ocupacao_licita", length = 120)
    private String ocupacaoLicita;

    @Column(name = "categoria_adquirente", nullable = false)
    private CategoriaAdquirente categoriaAdquirente = CategoriaAdquirente.CIDADAO_POSSE_SINARM;

    @Column(name = "maioridade_confirmada_em")
    private Instant maioridadeConfirmadaEm;

    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("principal DESC, id ASC")
    private List<CredencialHabilitacao> credenciais = new ArrayList<>();

    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("principal DESC, id ASC")
    private List<Endereco> enderecos = new ArrayList<>();

    public boolean possuiIdadeMinimaLegal(LocalDate hoje) {
        if (getDataNascimento() == null || hoje == null) {
            return false;
        }
        int anos = Period.between(getDataNascimento(), hoje).getYears();
        boolean forcaSeguranca = categoriaAdquirente == CategoriaAdquirente.AGENTE_SEGURANCA_PUBLICA
                || categoriaAdquirente == CategoriaAdquirente.MILITAR_FORCAS_ARMADAS;
        return forcaSeguranca ? anos >= 18 : anos >= 25;
    }

    public String getNomeMae() { return nomeMae; }
    public void setNomeMae(String nomeMae) { this.nomeMae = nomeMae; }
    public String getOcupacaoLicita() { return ocupacaoLicita; }
    public void setOcupacaoLicita(String ocupacaoLicita) { this.ocupacaoLicita = ocupacaoLicita; }
    public CategoriaAdquirente getCategoriaAdquirente() { return categoriaAdquirente; }
    public void setCategoriaAdquirente(CategoriaAdquirente categoriaAdquirente) { this.categoriaAdquirente = categoriaAdquirente; }
    public Instant getMaioridadeConfirmadaEm() { return maioridadeConfirmadaEm; }
    public void setMaioridadeConfirmadaEm(Instant maioridadeConfirmadaEm) { this.maioridadeConfirmadaEm = maioridadeConfirmadaEm; }
    public List<CredencialHabilitacao> getCredenciais() { return credenciais; }
    public List<Endereco> getEnderecos() { return enderecos; }
}
