package br.unitins.tp2.model;

import java.time.Instant;
import java.util.UUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "evento_mensageria_processado", uniqueConstraints =
        @UniqueConstraint(name = "uk_evento_mensageria_fila", columnNames = {"evento_id", "fila"}))
public class EventoMensageriaProcessado extends DefaultEntity {
    @Column(name = "evento_id", nullable = false)
    private UUID eventoId;

    @Column(nullable = false, length = 80)
    private String fila;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    private Pedido pedido;

    @Column(name = "processado_em", nullable = false)
    private Instant processadoEm;

    public UUID getEventoId() { return eventoId; }
    public String getFila() { return fila; }
    public Pedido getPedido() { return pedido; }
    public Instant getProcessadoEm() { return processadoEm; }
}
