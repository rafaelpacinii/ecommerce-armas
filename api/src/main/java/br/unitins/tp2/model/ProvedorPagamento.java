package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum ProvedorPagamento {
    STRIPE(1, "Stripe Payments"),
    SIMULADOR_DEV_TEST(2, "Simulador local de desenvolvimento/teste");

    private final Integer id;
    private final String label;

    ProvedorPagamento(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static ProvedorPagamento valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (ProvedorPagamento item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid ProvedorPagamento ID: " + id);
    }
}
