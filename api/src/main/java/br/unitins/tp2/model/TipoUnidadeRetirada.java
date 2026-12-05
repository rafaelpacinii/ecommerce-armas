package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoUnidadeRetirada {
    LOJA_FISICA_MATRIZ_FILIAL(1, "Loja física própria"),
    ARMARIA_PARCEIRA_CREDENCIADA(2, "Armaria parceira credenciada"),
    CLUBE_TIRO_CONVENIADO(3, "Clube de tiro conveniado"),
    TERMINAL_CARGAS_AEROPORTO_TECA(4, "Terminal de cargas aéreas - TECA");

    private final Integer id;
    private final String label;

    TipoUnidadeRetirada(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoUnidadeRetirada valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoUnidadeRetirada item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoUnidadeRetirada ID: " + id);
    }
}
