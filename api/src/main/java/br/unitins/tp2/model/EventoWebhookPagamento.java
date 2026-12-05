package br.unitins.tp2.model;

import java.time.Instant;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "evento_webhook_pagamento")
public class EventoWebhookPagamento extends DefaultEntity {
    @ManyToOne
    @JoinColumn(name = "pagamento_id")
    private Pagamento pagamento;

    @Column(nullable = false)
    private ProvedorPagamento provedor;

    @Column(name = "evento_externo_id", nullable = false, length = 120)
    private String eventoExternoId;

    @Column(name = "tipo_evento", nullable = false, length = 80)
    private String tipoEvento;

    @Column(name = "assinatura_valida", nullable = false)
    private Boolean assinaturaValida;

    @Column(name = "payload_hash", nullable = false, length = 64)
    private String payloadHash;

    @Column(name = "status_processamento", nullable = false)
    private StatusProcessamentoWebhook statusProcessamento;

    @Column(name = "recebido_em", nullable = false)
    private Instant recebidoEm;

    @Column(name = "processado_em")
    private Instant processadoEm;

    public Pagamento getPagamento() { return pagamento; }
    public void setPagamento(Pagamento pagamento) { this.pagamento = pagamento; }
    public ProvedorPagamento getProvedor() { return provedor; }
    public void setProvedor(ProvedorPagamento provedor) { this.provedor = provedor; }
    public String getEventoExternoId() { return eventoExternoId; }
    public void setEventoExternoId(String eventoExternoId) { this.eventoExternoId = eventoExternoId; }
    public String getTipoEvento() { return tipoEvento; }
    public void setTipoEvento(String tipoEvento) { this.tipoEvento = tipoEvento; }
    public Boolean getAssinaturaValida() { return assinaturaValida; }
    public void setAssinaturaValida(Boolean assinaturaValida) { this.assinaturaValida = assinaturaValida; }
    public String getPayloadHash() { return payloadHash; }
    public void setPayloadHash(String payloadHash) { this.payloadHash = payloadHash; }
    public StatusProcessamentoWebhook getStatusProcessamento() { return statusProcessamento; }
    public void setStatusProcessamento(StatusProcessamentoWebhook statusProcessamento) { this.statusProcessamento = statusProcessamento; }
    public Instant getRecebidoEm() { return recebidoEm; }
    public void setRecebidoEm(Instant recebidoEm) { this.recebidoEm = recebidoEm; }
    public Instant getProcessadoEm() { return processadoEm; }
    public void setProcessadoEm(Instant processadoEm) { this.processadoEm = processadoEm; }
}
