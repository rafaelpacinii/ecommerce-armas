package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoAlmaCano {
    RAIADA(1, "Alma raiada"),
    LISA(2, "Alma lisa");

    private final Integer id;
    private final String label;

    TipoAlmaCano(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoAlmaCano valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoAlmaCano item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoAlmaCano ID: " + id);
    }
}
