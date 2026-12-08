package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum StatusProcessamentoWebhook {
    PROCESSADO(1, "Processado com sucesso"),
    IGNORADO_DUPLICADO(2, "Ignorado por idempotência"),
    REJEITADO_ASSINATURA(3, "Assinatura inválida"),
    AGUARDANDO_RECONCILIACAO(4, "Liquidação de teste requer conferência");

    private final Integer id;
    private final String label;

    StatusProcessamentoWebhook(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static StatusProcessamentoWebhook valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (StatusProcessamentoWebhook item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid StatusProcessamentoWebhook ID: " + id);
    }
}
