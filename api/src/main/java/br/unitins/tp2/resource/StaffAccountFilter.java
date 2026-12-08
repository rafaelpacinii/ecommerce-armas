package br.unitins.tp2.resource;

import br.unitins.tp2.service.AuthService;
import jakarta.inject.Inject;
import jakarta.ws.rs.container.ContainerRequestContext;
import org.jboss.resteasy.reactive.server.ServerRequestFilter;

/** A realm role must still belong to an active local staff account. */
public class StaffAccountFilter {
    @Inject AuthService auth;

    @ServerRequestFilter
    public void verificar(ContainerRequestContext request) {
        String path = request.getUriInfo().getPath();
        if (path.startsWith("/")) path = path.substring(1);
        if (path.startsWith("admin/")) auth.obterAdministradorAutenticado();
    }
}
