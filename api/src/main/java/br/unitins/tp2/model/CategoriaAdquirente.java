package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum CategoriaAdquirente {
    CIDADAO_POSSE_SINARM(1, "Cidadão civil - Posse SINARM"),
    CAC_ATIRADOR_NIVEL_1(2, "Atirador Desportivo - Nível 1"),
    CAC_ATIRADOR_NIVEL_2(3, "Atirador Desportivo - Nível 2"),
    CAC_ATIRADOR_NIVEL_3(4, "Atirador Desportivo - Nível 3 / Alto Rendimento"),
    CAC_CACADOR(5, "Caçador excepcional"),
    CAC_COLECIONADOR(6, "Colecionador"),
    AGENTE_SEGURANCA_PUBLICA(7, "Agente de Segurança Pública / Magistratura"),
    MILITAR_FORCAS_ARMADAS(8, "Militar das Forças Armadas");

    private final Integer id;
    private final String label;

    CategoriaAdquirente(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static CategoriaAdquirente valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (CategoriaAdquirente item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid CategoriaAdquirente ID: " + id);
    }
}
