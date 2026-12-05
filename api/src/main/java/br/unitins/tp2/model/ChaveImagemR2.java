package br.unitins.tp2.model;

import java.time.Instant;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "imagem_r2_exclusao")
public class ChaveImagemR2 {
    @Id
    @Column(length = 120)
    private String chave;

    @Column(name = "reservado_em", nullable = false)
    private Instant reservadoEm = Instant.now();

    public String getChave() { return chave; }
    public void setChave(String chave) { this.chave = chave; }
    public Instant getReservadoEm() { return reservadoEm; }
    public void setReservadoEm(Instant reservadoEm) { this.reservadoEm = reservadoEm; }
}
