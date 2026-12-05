package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum SentidoRaias {
    DIREITA_DESTROGIRA(1, "Direita - destrógira"),
    ESQUERDA_SINISTROGIRA(2, "Esquerda - sinistrógira"),
    NAO_APLICAVEL(3, "Não aplicável");

    private final Integer id;
    private final String label;

    SentidoRaias(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static SentidoRaias valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (SentidoRaias item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid SentidoRaias ID: " + id);
    }
}
