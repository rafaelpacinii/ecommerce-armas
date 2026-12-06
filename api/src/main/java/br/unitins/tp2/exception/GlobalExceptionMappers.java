package br.unitins.tp2.exception;

import java.util.List;
import io.quarkus.security.ForbiddenException;
import io.quarkus.security.UnauthorizedException;
import jakarta.persistence.OptimisticLockException;
import jakarta.validation.ConstraintViolationException;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;
import org.jboss.resteasy.reactive.server.ServerExceptionMapper;

public class GlobalExceptionMappers {

    @ServerExceptionMapper
    public Response handleValidation(ValidationException ex, @Context UriInfo uri) {
        return Problem.response(400, "Erro de validação", ex.getMessage(), path(uri), ex.getErrors());
    }

    @ServerExceptionMapper
    public Response handleBeanValidation(ConstraintViolationException ex, @Context UriInfo uri) {
        List<Problem.FieldError> fields = ex.getConstraintViolations().stream()
                .map(v -> new Problem.FieldError(v.getPropertyPath().toString(), v.getMessage()))
                .toList();
        return Problem.response(400, "Dados de entrada inválidos",
                "Verifique os campos obrigatórios e formatos exigidos.", path(uri), fields);
    }

    @ServerExceptionMapper
    public Response handleUnauthorized(UnauthorizedException ex, @Context UriInfo uri) {
        return Problem.response(401, "Não autenticado",
                "Autenticação OAuth2/OIDC obrigatória ou token expirado.", path(uri), List.of());
    }

    @ServerExceptionMapper
    public Response handleQuarkusForbidden(ForbiddenException ex, @Context UriInfo uri) {
        return Problem.response(403, "Acesso negado",
                "Seu perfil de acesso não possui permissão para este recurso.", path(uri), List.of());
    }

    @ServerExceptionMapper
    public Response handleNotFound(ResourceNotFoundException ex, @Context UriInfo uri) {
        return Problem.response(404, "Recurso não encontrado", ex.getMessage(), path(uri), List.of());
    }

    @ServerExceptionMapper
    public Response handleConflict(ConflitoNegocioException ex, @Context UriInfo uri) {
        return Problem.response(409, "Conflito de regra de negócio", ex.getMessage(), path(uri), List.of());
    }

    @ServerExceptionMapper
    public Response handleOptimisticLock(OptimisticLockException ex, @Context UriInfo uri) {
        return Problem.response(409, "Conflito de concorrência",
                "O registro foi alterado por outra operação. Recarregue e tente novamente.", path(uri), List.of());
    }

    @ServerExceptionMapper
    public Response handleAuth(AutenticacaoException ex, @Context UriInfo uri) {
        return Problem.response(ex.getStatus(), ex.getTitle(), ex.getMessage(), path(uri), List.of());
    }

    @ServerExceptionMapper
    public Response handleWebApp(WebApplicationException ex, @Context UriInfo uri) {
        int st = ex.getResponse() != null ? ex.getResponse().getStatus() : 500;
        String msg = st >= 500 ? "Erro interno ao processar requisição." : ex.getMessage();
        return Problem.response(st, "Erro HTTP " + st, msg, path(uri), List.of());
    }

    private String path(UriInfo uri) {
        return uri != null && uri.getRequestUri() != null ? uri.getRequestUri().getPath() : "/";
    }
}
