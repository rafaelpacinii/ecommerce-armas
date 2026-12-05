package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoCredencialHabilitacao {
    CADASTRO_SINARM_PF(1, "Cadastro SINARM - Polícia Federal"),
    CR_SINARM_CAC(2, "Certificado de Registro - Sinarm-CAC"),
    CR_EXERCITO_SIGMA(3, "Certificado de Registro - SIGMA / Exército"),
    FUNCIONAL_POLICIAL(4, "Identidade Funcional Policial"),
    IDENTIDADE_MILITAR(5, "Identidade Militar das Forças Armadas");

    private final Integer id;
    private final String label;

    TipoCredencialHabilitacao(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoCredencialHabilitacao valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoCredencialHabilitacao item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoCredencialHabilitacao ID: " + id);
    }
}
