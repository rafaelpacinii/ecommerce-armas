package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum FaseConformidadeLegal {
    AGUARDANDO_AUTORIZACAO_COMPRA(1, "Aguardando Autorização de Aquisição"),
    EM_ANALISE_AUTORIZACAO(2, "Em análise da Autorização de Aquisição"),
    AGUARDANDO_FATURAMENTO_E_SERIE(3, "Autorizado - aguardando NF e nº de série"),
    AGUARDANDO_CRAF_E_GUIA_CLIENTE(4, "NF emitida - aguardando CRAF e Guia de Tráfego"),
    EM_ANALISE_CRAF_E_GUIA(5, "Em análise final de CRAF e Guia de Tráfego"),
    LIBERADO_PARA_EXPEDICAO_RETIRADA(6, "Conformidade aprovada para retirada/envio"),
    REPROVADO_DOCUMENTACAO(7, "Documentação reprovada");

    private final Integer id;
    private final String label;

    FaseConformidadeLegal(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static FaseConformidadeLegal valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (FaseConformidadeLegal item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid FaseConformidadeLegal ID: " + id);
    }
}
