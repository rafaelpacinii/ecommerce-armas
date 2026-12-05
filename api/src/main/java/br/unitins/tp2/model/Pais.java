package br.unitins.tp2.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "pais")
public class Pais extends DefaultEntity {
    @Column(nullable = false, unique = true, length = 100)
    private String nome;

    @Column(name = "sigla_iso", nullable = false, unique = true, length = 2)
    private String siglaIso;

    @Column(name = "codigo_bacen", length = 10)
    private String codigoBacen;

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getSiglaIso() { return siglaIso; }
    public void setSiglaIso(String siglaIso) { this.siglaIso = siglaIso; }
    public String getCodigoBacen() { return codigoBacen; }
    public void setCodigoBacen(String codigoBacen) { this.codigoBacen = codigoBacen; }
}
