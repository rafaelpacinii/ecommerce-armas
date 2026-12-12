package br.unitins.tp2.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "notificacao_admin")
public class NotificacaoAdmin extends DefaultEntity {
    @Column(nullable = false, length = 40)
    public String tipo;
    @Column(nullable = false, length = 160)
    public String titulo;
    @Column(name = "cliente_id")
    public Long clienteId;
    @Column(name = "pedido_id")
    public Long pedidoId;
    @Column(name = "criada_em", nullable = false)
    public Instant criadaEm = Instant.now();
}
