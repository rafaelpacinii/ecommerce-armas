package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum PorteArma {
    ARMA_CURTA_PORTE(1, "Arma curta de porte"),
    ARMA_LONGA_PORTATIL(2, "Arma longa portátil");

    private final Integer id;
    private final String label;

    PorteArma(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static PorteArma valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (PorteArma item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid PorteArma ID: " + id);
    }
}
