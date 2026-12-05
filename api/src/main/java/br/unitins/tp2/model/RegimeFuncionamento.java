package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum RegimeFuncionamento {
    REPETICAO(1, "Repetição"),
    SEMIAUTOMATICA(2, "Semiautomática"),
    TIRO_SIMPLES(3, "Tiro simples / monotiro");

    private final Integer id;
    private final String label;

    RegimeFuncionamento(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static RegimeFuncionamento valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (RegimeFuncionamento item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid RegimeFuncionamento ID: " + id);
    }
}
