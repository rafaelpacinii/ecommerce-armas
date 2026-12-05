package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum StatusPagamento {
    PENDENTE(1, "Pendente"),
    PROCESSANDO(2, "Em processamento no gateway"),
    APROVADO(3, "Aprovado"),
    RECUSADO(4, "Recusado"),
    CANCELADO(5, "Cancelado"),
    ESTORNADO(6, "Estornado");

    private final Integer id;
    private final String label;

    StatusPagamento(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static StatusPagamento valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (StatusPagamento item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid StatusPagamento ID: " + id);
    }
}
