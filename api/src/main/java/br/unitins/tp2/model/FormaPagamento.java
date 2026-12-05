package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum FormaPagamento {
    CARTAO_CREDITO(1, "Cartão de crédito via Stripe"),
    PIX(2, "PIX"),
    BOLETO(3, "Boleto bancário");

    private final Integer id;
    private final String label;

    FormaPagamento(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static FormaPagamento valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (FormaPagamento item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid FormaPagamento ID: " + id);
    }
}
