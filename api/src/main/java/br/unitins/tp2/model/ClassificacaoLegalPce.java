package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum ClassificacaoLegalPce {
    USO_PERMITIDO(1, "Uso permitido"),
    USO_RESTRITO(2, "Uso restrito");

    private final Integer id;
    private final String label;

    ClassificacaoLegalPce(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static ClassificacaoLegalPce valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (ClassificacaoLegalPce item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid ClassificacaoLegalPce ID: " + id);
    }
}
