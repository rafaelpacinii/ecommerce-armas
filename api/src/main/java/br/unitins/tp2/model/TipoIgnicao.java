package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoIgnicao {
    FOGO_CENTRAL(1, "Fogo central"),
    FOGO_CIRCULAR(2, "Fogo circular - Rimfire");

    private final Integer id;
    private final String label;

    TipoIgnicao(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoIgnicao valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoIgnicao item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoIgnicao ID: " + id);
    }
}
