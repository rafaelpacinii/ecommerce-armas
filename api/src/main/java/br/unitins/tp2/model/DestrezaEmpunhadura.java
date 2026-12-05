package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum DestrezaEmpunhadura {
    DESTRO(1, "Destro"),
    CANHOTO(2, "Canhoto"),
    AMBIDESTRO(3, "Ambidestro");

    private final Integer id;
    private final String label;

    DestrezaEmpunhadura(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static DestrezaEmpunhadura valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (DestrezaEmpunhadura item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid DestrezaEmpunhadura ID: " + id);
    }
}
