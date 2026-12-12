package br.unitins.tp2.service;

import java.util.List;
import java.util.Set;
import br.unitins.tp2.dto.AuthDTOs.IntegranteDTO;
import br.unitins.tp2.exception.*;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.AdministradorRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class EquipeService {
    @Inject AdministradorRepository administradores;
    @Inject AuthService auth;

    static void validarDelegacao(Administrador gestor, Set<PermissaoAdministrativa> permissoes) {
        if (!gestor.getPermissoes().containsAll(permissoes))
            throw new AutenticacaoException(403, "Acesso negado", "Você só pode gerenciar módulos que possui.");
    }

    private IntegranteDTO integrante(Administrador a) {
        var u = a.getUsuario();
        return new IntegranteDTO(a.getId(), a.getNomeCompleto(), u.getEmailLogin(), a.getMatriculaInterna(),
                a.getCargo().getLabel(), Boolean.TRUE.equals(a.getAtivo()) && u.getStatusConta() == StatusContaUsuario.ATIVA,
                a.isAdministradorGeral(), Set.copyOf(a.getPermissoes()));
    }

    @Transactional
    public List<IntegranteDTO> listar() {
        auth.exigir(PermissaoAdministrativa.EQUIPE_ACESSOS);
        return administradores.list("select a from Administrador a join fetch a.usuario left join fetch a.permissoes order by a.nomeCompleto")
                .stream().map(this::integrante).toList();
    }

    @Transactional
    public IntegranteDTO atualizar(Long id, Set<PermissaoAdministrativa> permissoes) {
        // Serialize changes before reading grants, including concurrent self-demotions.
        administradores.bloquearEquipe();
        var gestor = auth.exigir(PermissaoAdministrativa.EQUIPE_ACESSOS);
        var alvo = administradores.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Administrador não encontrado."));
        validarDelegacao(gestor, alvo.getPermissoes());
        validarDelegacao(gestor, permissoes);
        if (alvo.isAdministradorGeral() && integrante(alvo).ativo()
                && !permissoes.containsAll(alvo.getPermissoes())
                && listar().stream().noneMatch(a -> !a.id().equals(id) && a.ativo() && a.administradorGeral()))
            throw new ConflitoNegocioException("Mantenha pelo menos um Administrador Geral ativo.");
        alvo.getPermissoes().clear();
        alvo.getPermissoes().addAll(permissoes);
        return integrante(alvo);
    }
}
