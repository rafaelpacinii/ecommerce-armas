package br.unitins.tp2.model;

import java.time.LocalDate;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "administrador")
@PrimaryKeyJoinColumn(name = "id")
public class Administrador extends Pessoa {
    @ManyToOne
    @JoinColumn(name = "unidade_retirada_id")
    private UnidadeRetirada unidadeRetirada;

    @Column(name = "matricula_interna", nullable = false, unique = true, length = 30)
    private String matriculaInterna;

    @Column(nullable = false)
    private CargoAdministrativo cargo = CargoAdministrativo.ADMINISTRADOR_GERAL;

    @Column(name = "credencial_armeiro_pf", unique = true, length = 40)
    private String credencialArmeiroPf;

    @Column(name = "data_admissao", nullable = false)
    private LocalDate dataAdmissao;

    @Column(name = "alcada_estorno_financeiro", nullable = false)
    private Boolean alcadaEstornoFinanceiro = true;

    public UnidadeRetirada getUnidadeRetirada() { return unidadeRetirada; }
    public void setUnidadeRetirada(UnidadeRetirada unidadeRetirada) { this.unidadeRetirada = unidadeRetirada; }
    public String getMatriculaInterna() { return matriculaInterna; }
    public void setMatriculaInterna(String matriculaInterna) { this.matriculaInterna = matriculaInterna; }
    public CargoAdministrativo getCargo() { return cargo; }
    public void setCargo(CargoAdministrativo cargo) { this.cargo = cargo; }
    public String getCredencialArmeiroPf() { return credencialArmeiroPf; }
    public void setCredencialArmeiroPf(String credencialArmeiroPf) { this.credencialArmeiroPf = credencialArmeiroPf; }
    public LocalDate getDataAdmissao() { return dataAdmissao; }
    public void setDataAdmissao(LocalDate dataAdmissao) { this.dataAdmissao = dataAdmissao; }
    public Boolean getAlcadaEstornoFinanceiro() { return alcadaEstornoFinanceiro; }
    public void setAlcadaEstornoFinanceiro(Boolean alcadaEstornoFinanceiro) { this.alcadaEstornoFinanceiro = alcadaEstornoFinanceiro; }
}
