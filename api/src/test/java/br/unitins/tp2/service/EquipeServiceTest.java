package br.unitins.tp2.service;

import static org.junit.jupiter.api.Assertions.*;
import java.util.EnumSet;
import java.util.Set;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.model.Administrador;
import br.unitins.tp2.model.PermissaoAdministrativa;
import org.junit.jupiter.api.Test;

class EquipeServiceTest {
    @Test
    void acessoTotalDependeDeTodosOsModulos() {
        var admin = new Administrador();
        assertFalse(admin.isAdministradorGeral());
        admin.getPermissoes().addAll(EnumSet.allOf(PermissaoAdministrativa.class));
        assertTrue(admin.isAdministradorGeral());
        for (var modulo : PermissaoAdministrativa.values()) {
            admin.getPermissoes().remove(modulo);
            assertFalse(admin.isAdministradorGeral());
            admin.getPermissoes().add(modulo);
        }
    }

    @Test
    void gestorParcialSoDelegaOsPropriosModulos() {
        var gestor = new Administrador();
        gestor.getPermissoes().add(PermissaoAdministrativa.EQUIPE_ACESSOS);
        EquipeService.validarDelegacao(gestor, Set.of(PermissaoAdministrativa.EQUIPE_ACESSOS));
        var erro = assertThrows(AutenticacaoException.class, () ->
                EquipeService.validarDelegacao(gestor, Set.of(PermissaoAdministrativa.COMERCIAL_CUPONS)));
        assertEquals(403, erro.getStatus());
    }
}
