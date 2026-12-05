package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum PerfilUsuario {
    ADMINISTRADOR(1, "Administrador"),
    ARMEIRO_COMPLIANCE(2, "Armeiro / Analista de Compliance"),
    CLIENTE(3, "Cliente Comprador");

    private final Integer id;
    private final String label;

    PerfilUsuario(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static PerfilUsuario valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (PerfilUsuario item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid PerfilUsuario ID: " + id);
    }
}
