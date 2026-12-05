package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum StatusContaUsuario {
    ATIVA(1, "Ativa"),
    PENDENTE_VERIFICACAO(2, "Pendente de verificação"),
    BLOQUEADA(3, "Bloqueada"),
    INATIVA(4, "Inativa");

    private final Integer id;
    private final String label;

    StatusContaUsuario(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static StatusContaUsuario valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (StatusContaUsuario item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid StatusContaUsuario ID: " + id);
    }
}
