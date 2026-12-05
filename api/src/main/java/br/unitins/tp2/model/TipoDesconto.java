package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoDesconto {
    PERCENTUAL(1, "Percentual"),
    VALOR_FIXO(2, "Valor fixo em BRL");

    private final Integer id;
    private final String label;

    TipoDesconto(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoDesconto valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoDesconto item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoDesconto ID: " + id);
    }
}
