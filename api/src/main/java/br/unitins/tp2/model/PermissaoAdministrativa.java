package br.unitins.tp2.model;

public enum PermissaoAdministrativa {
    PEDIDOS_COMPLIANCE(1, "Pedidos e dossiês"),
    CLIENTES_CREDENCIAIS(2, "Clientes e credenciais"),
    CATALOGO_ARMAS(3, "Armas do catálogo"),
    COFRE_EXEMPLARES(4, "Cofre de exemplares"),
    TABELAS_REFERENCIA(5, "Tabelas de referência"),
    LOGISTICA(6, "Logística"),
    COMERCIAL_CUPONS(7, "Cupons"),
    EQUIPE_ACESSOS(8, "Equipe e acessos");

    private final Integer id;
    private final String label;

    PermissaoAdministrativa(Integer id, String label) {
        this.id = id;
        this.label = label;
    }

    public Integer getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public static PermissaoAdministrativa valueOf(Integer id) {
        if (id == null) {
            return null;
        }
        for (PermissaoAdministrativa item : values()) {
            if (item.id.equals(id)) {
                return item;
            }
        }
        throw new IllegalArgumentException("Invalid PermissaoAdministrativa ID: " + id);
    }
}
