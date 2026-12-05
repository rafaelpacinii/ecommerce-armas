package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum CategoriaMaterial {
    ACO_CARBONO(1, "Aço carbono"),
    ACO_INOXIDAVEL(2, "Aço inoxidável"),
    POLIMERO(3, "Polímero de engenharia"),
    LIGA_ALUMINIO(4, "Liga de alumínio"),
    MADEIRA_NOBRE(5, "Madeira de lei"),
    TITANIO(6, "Titânio");

    private final Integer id;
    private final String label;

    CategoriaMaterial(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static CategoriaMaterial valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (CategoriaMaterial item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid CategoriaMaterial ID: " + id);
    }
}
