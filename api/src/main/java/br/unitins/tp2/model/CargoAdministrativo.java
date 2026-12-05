package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum CargoAdministrativo {
    ADMINISTRADOR_GERAL(1, "Administrador Geral"),
    ARMEIRO_CREDENCIADO_PF(2, "Armeiro Credenciado PF"),
    ANALISTA_COMPLIANCE_PCE(3, "Analista de Compliance PCE"),
    OPERADOR_COFRE_LOGISTICA(4, "Operador de Cofre e Logística");

    private final Integer id;
    private final String label;

    CargoAdministrativo(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static CargoAdministrativo valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (CargoAdministrativo item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid CargoAdministrativo ID: " + id);
    }
}
