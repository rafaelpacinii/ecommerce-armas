package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoMira {
    FIXA_TRES_PONTOS(1, "Fixa 3 pontos"),
    FIBRA_OPTICA(2, "Fibra óptica"),
    TRITIO_NOTURNA(3, "Trítio noturna"),
    MICROMETRICA_AJUSTAVEL(4, "Micrométrica ajustável"),
    MASSA_PEROLA(5, "Massa em pérola"),
    OPTICS_READY(6, "Optics Ready para Red Dot");

    private final Integer id;
    private final String label;

    TipoMira(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoMira valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoMira item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoMira ID: " + id);
    }
}
