package br.unitins.tp2.model;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum StatusPedido {
    AGUARDANDO_PAGAMENTO(1, "Aguardando pagamento"),
    PAGO_AGUARDANDO_DOCUMENTOS(2, "Pago - aguardando Autorização de Aquisição"),
    EM_ANALISE_COMPLIANCE(3, "Em análise documental de compliance"),
    FATURADO_AGUARDANDO_CRAF_GT(4, "NF emitida - aguardando CRAF e Guia de Tráfego"),
    PRONTO_PARA_RETIRADA(5, "Pronto para retirada presencial pelo titular"),
    EM_TRANSITO_PCE(6, "Em trânsito por transportadora credenciada PCE"),
    ENTREGUE_AO_TITULAR(7, "Entregue e assinado pelo titular"),
    CANCELADO(8, "Cancelado"),
    EXPIRADO(9, "Expirado por falta de pagamento"),
    REEMBOLSADO(10, "Reembolsado / Estornado");

    private final Integer id;
    private final String label;

    StatusPedido(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static StatusPedido valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (StatusPedido item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid StatusPedido ID: " + id);
    }
}
