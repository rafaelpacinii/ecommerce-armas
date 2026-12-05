package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum OrgaoRegulador {
    POLICIA_FEDERAL_SINARM(1, "Polícia Federal - SINARM"),
    POLICIA_FEDERAL_SINARM_CAC(2, "Polícia Federal - Sinarm-CAC"),
    EXERCITO_SIGMA_DFPC(3, "Exército Brasileiro - SIGMA / DFPC"),
    SECRETARIA_SEGURANCA_PUBLICA(4, "Secretaria de Segurança Pública / Órgão Emissor");

    private final Integer id;
    private final String label;

    OrgaoRegulador(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static OrgaoRegulador valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (OrgaoRegulador item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid OrgaoRegulador ID: " + id);
    }
}
