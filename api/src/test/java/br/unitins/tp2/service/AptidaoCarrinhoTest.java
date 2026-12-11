package br.unitins.tp2.service;

import br.unitins.tp2.model.Arma;
import br.unitins.tp2.model.ClassificacaoLegalPce;
import br.unitins.tp2.model.Cliente;
import br.unitins.tp2.model.Endereco;
import br.unitins.tp2.model.Usuario;
import br.unitins.tp2.repository.ArmaRepository;
import br.unitins.tp2.validation.ValidadorFormatoSinarmSigma;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class AptidaoCarrinhoTest {
    @Test
    void blocksIncompleteAccountsAndRejectsIncompatibleModels() {
        var cliente = new Cliente();
        cliente.setDataNascimento(LocalDate.of(1980, 1, 1));
        var usuario = new Usuario();
        var permitido = new Arma();
        permitido.setId(1L);
        permitido.setClassificacaoLegal(ClassificacaoLegalPce.USO_PERMITIDO);
        var restrito = new Arma();
        restrito.setId(2L);
        restrito.setClassificacaoLegal(ClassificacaoLegalPce.USO_RESTRITO);

        var service = new PedidoComplianceService();
        service.authService = new AuthService() {
            @Override public Usuario obterUsuarioAutenticado() { return usuario; }
            @Override public Cliente obterClienteAutenticado() { return cliente; }
        };
        service.armaRepository = new ArmaRepository() {
            @Override public List<Arma> list(String query, Object... params) {
                return List.of(permitido, restrito);
            }
        };
        service.validador = new ValidadorFormatoSinarmSigma();
        var modelos = List.of(1L, 2L);

        usuario.setTrocaSenhaObrigatoria(false);
        assertEquals(List.of(), service.consultarAptidaoCarrinho(modelos));

        cliente.setMaioridadeConfirmadaEm(Instant.EPOCH);
        assertEquals(List.of(), service.consultarAptidaoCarrinho(modelos));

        var endereco = new Endereco();
        endereco.setPossuiCofreHomologado(true);
        cliente.getEnderecos().add(endereco);
        assertEquals(List.of(1L), service.consultarAptidaoCarrinho(modelos));

        usuario.setTrocaSenhaObrigatoria(true);
        assertEquals(List.of(), service.consultarAptidaoCarrinho(modelos));
    }
}
