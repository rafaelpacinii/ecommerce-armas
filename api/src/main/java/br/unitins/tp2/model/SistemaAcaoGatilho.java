package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum SistemaAcaoGatilho {
    ACAO_SIMPLES(1, "Ação simples - SA"),
    ACAO_DUPLA(2, "Ação dupla - DAO"),
    ACAO_SIMPLES_DUPLA(3, "Ação simples e dupla - SA/DA"),
    STRIKER_FIRED(4, "Striker Fired - percussor lançado");

    private final Integer id;
    private final String label;

    SistemaAcaoGatilho(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static SistemaAcaoGatilho valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (SistemaAcaoGatilho item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid SistemaAcaoGatilho ID: " + id);
    }
}
