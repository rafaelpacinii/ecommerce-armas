package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum StatusValidacaoDocumento {
    PENDENTE_ENVIO(1, "Pendente de envio"),
    EM_ANALISE(2, "Submetido para análise"),
    APROVADO(3, "Formato e vigência aprovados"),
    RECUSADO(4, "Recusado - pendência documental"),
    EXPIRADO(5, "Documento com validade vencida");

    private final Integer id;
    private final String label;

    StatusValidacaoDocumento(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static StatusValidacaoDocumento valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (StatusValidacaoDocumento item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid StatusValidacaoDocumento ID: " + id);
    }
}
