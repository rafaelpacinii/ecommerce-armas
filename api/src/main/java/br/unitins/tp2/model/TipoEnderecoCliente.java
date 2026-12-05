package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoEnderecoCliente {
    RESIDENCIA_E_GUARDA_ACERVO(1, "Residência e guarda do acervo"),
    SEGUNDO_ENDERECO_ACERVO(2, "Segundo endereço de acervo autorizado"),
    UNIDADE_INSTITUCIONAL(3, "Unidade institucional");

    private final Integer id;
    private final String label;

    TipoEnderecoCliente(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoEnderecoCliente valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoEnderecoCliente item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoEnderecoCliente ID: " + id);
    }
}
