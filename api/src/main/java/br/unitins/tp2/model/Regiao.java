package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum Regiao {
    CENTRO_OESTE(1, "Centro-Oeste"),
    NORTE(2, "Norte"),
    NORDESTE(3, "Nordeste"),
    SUDESTE(4, "Sudeste"),
    SUL(5, "Sul");

    private final Integer id;
    private final String label;

    Regiao(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static Regiao valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (Regiao item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid Regiao ID: " + id);
    }
}
