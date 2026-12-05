package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum ModalidadeEntregaPce {
    RETIRADA_PRESENCIAL_UNIDADE(1, "Retirada presencial em loja/clube credenciado"),
    RETIRADA_TERMINAL_AEREO_TECA(2, "Retirada presencial em terminal aéreo - TECA"),
    ENTREGA_TRANSPORTADORA_CR_PCE(3, "Entrega por transportadora com CR de PCE");

    private final Integer id;
    private final String label;

    ModalidadeEntregaPce(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static ModalidadeEntregaPce valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (ModalidadeEntregaPce item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid ModalidadeEntregaPce ID: " + id);
    }
}
