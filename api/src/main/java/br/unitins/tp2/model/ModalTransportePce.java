package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum ModalTransportePce {
    RODOVIARIO_ESPECIALIZADO_PCE(1, "Rodoviário especializado com CR de PCE"),
    AEREO_CARGA_CONTROLADA(2, "Aéreo de carga controlada - ANAC RBAC 175");

    private final Integer id;
    private final String label;

    ModalTransportePce(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static ModalTransportePce valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (ModalTransportePce item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid ModalTransportePce ID: " + id);
    }
}
