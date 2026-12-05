package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum MecanismoSeguranca {
    TRAVA_PERCUSSOR(1, "Trava automática do percussor"),
    TRAVA_GATILHO(2, "Trava de gatilho"),
    TRAVA_MANUAL_EXTERNA(3, "Trava manual externa"),
    INDICADOR_CAMARA_CARREGADA(4, "Indicador de munição na câmara"),
    DECOCKER(5, "Desarmador do cão - Decocker"),
    TRAVA_EMPUNHADURA(6, "Trava de empunhadura");

    private final Integer id;
    private final String label;

    MecanismoSeguranca(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static MecanismoSeguranca valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (MecanismoSeguranca item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid MecanismoSeguranca ID: " + id);
    }
}
