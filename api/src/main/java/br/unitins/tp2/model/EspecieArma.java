package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum EspecieArma {
    PISTOLA(1, "Pistola"),
    REVOLVER(2, "Revólver"),
    CARABINA(3, "Carabina"),
    RIFLE(4, "Rifle"),
    ESPINGARDA(5, "Espingarda");

    private final Integer id;
    private final String label;

    EspecieArma(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static EspecieArma valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (EspecieArma item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid EspecieArma ID: " + id);
    }
}
