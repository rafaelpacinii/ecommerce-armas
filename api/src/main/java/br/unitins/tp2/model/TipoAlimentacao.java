package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoAlimentacao {
    CARREGADOR_DESTACAVEL(1, "Carregador destacável"),
    TAMBOR_ROTATIVO(2, "Tambor rotativo"),
    TUBO_MAGAZINE(3, "Tubo armazenador"),
    CAMARA_DIRETA(4, "Câmara direta");

    private final Integer id;
    private final String label;

    TipoAlimentacao(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoAlimentacao valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoAlimentacao item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoAlimentacao ID: " + id);
    }
}
