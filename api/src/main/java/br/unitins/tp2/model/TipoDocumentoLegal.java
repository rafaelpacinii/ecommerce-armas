package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum TipoDocumentoLegal {
    DOCUMENTO_IDENTIDADE_OFICIAL(1, "Documento oficial com foto - RG/CIN/CNH"),
    COMPROVANTE_RESIDENCIA_ACERVO(2, "Comprovante de residência / local de guarda"),
    CREDENCIAL_CR_OU_FUNCIONAL(3, "Certificado de Registro CR ou Funcional"),
    AUTORIZACAO_AQUISICAO(4, "Autorização prévia de aquisição PF/Exército"),
    CERTIFICADO_REGISTRO_CRAF(5, "Certificado de Registro de Arma de Fogo - CRAF"),
    GUIA_TRAFEGO_TRANSITO(6, "Guia de Tráfego / Guia de Trânsito - GT"),
    TERMO_RETIRADA_ASSINADO(7, "Termo de recebimento presencial assinado");

    private final Integer id;
    private final String label;

    TipoDocumentoLegal(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static TipoDocumentoLegal valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (TipoDocumentoLegal item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid TipoDocumentoLegal ID: " + id);
    }
}
