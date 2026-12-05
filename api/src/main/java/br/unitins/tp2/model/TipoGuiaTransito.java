package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoGuiaTransito {
    GUIA_TRANSITO_PF_SINARM(1, "Guia de Trânsito - Polícia Federal SINARM"),
    GUIA_TRAFEGO_SINARM_CAC(2, "Guia de Tráfego - Sinarm-CAC"),
    GUIA_TRAFEGO_REMESSA_COLOG(3, "Guia de Tráfego de Remessa Comercial PCE");

    private final Integer id;
    private final String label;

    TipoGuiaTransito(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoGuiaTransito valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoGuiaTransito item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoGuiaTransito ID: " + id);
    }
}
