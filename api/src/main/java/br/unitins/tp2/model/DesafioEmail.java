package br.unitins.tp2.model;

import java.time.Instant;
import java.util.UUID;
import jakarta.persistence.*;

@Entity
@Table(name = "desafio_email")
public class DesafioEmail {
    public enum Finalidade { ACESSO, RECUPERACAO, EMAIL }

    @Id public UUID id;
    @Column(name = "usuario_id", nullable = false) public Long usuarioId;
    @Enumerated(EnumType.STRING) @Column(length = 16, nullable = false) public Finalidade finalidade;
    @Column(name = "email_atual", length = 254, nullable = false) public String emailAtual;
    @Column(length = 254, nullable = false) public String destino;
    @Column(name = "token_hash", length = 64, nullable = false) public String tokenHash;
    @Column(name = "codigo_hash", length = 64) public String codigoHash;
    @Column(name = "criado_em", nullable = false) public Instant criadoEm;
    @Column(name = "expira_em", nullable = false) public Instant expiraEm;
    @Column(name = "usado_em") public Instant usadoEm;
    @Column(nullable = false) public int tentativas;
}
