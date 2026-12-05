package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum StatusExemplarArma {
    DISPONIVEL(1, "Disponível no cofre"),
    RESERVADO_CHECKOUT(2, "Reservado em pedido"),
    ALOCADO_NF_EMITIDA(3, "Alocado com NF emitida"),
    ENTREGUE_TITULAR(4, "Entregue ao titular"),
    BLOQUEADO_AUDITORIA(5, "Bloqueado para inspeção");

    private final Integer id;
    private final String label;

    StatusExemplarArma(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static StatusExemplarArma valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (StatusExemplarArma item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid StatusExemplarArma ID: " + id);
    }
}
