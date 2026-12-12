package br.unitins.tp2.resource;

import br.unitins.tp2.service.AuthService;
import jakarta.inject.Inject;
import br.unitins.tp2.model.PermissaoAdministrativa;
import static br.unitins.tp2.model.PermissaoAdministrativa.*;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.container.ResourceInfo;
import jakarta.ws.rs.container.ContainerRequestContext;
import org.jboss.resteasy.reactive.server.ServerRequestFilter;

/** A realm role must still belong to an active local staff account. */
public class StaffAccountFilter {
    @Inject AuthService auth;

    @ServerRequestFilter
    public void verificar(ContainerRequestContext request, ResourceInfo info) {
        var method = info.getResourceMethod();
        var path = method.getAnnotation(Path.class);
        if (method.getDeclaringClass() == PedidoCatalogoResource.class && path.value().startsWith("/equipe/")) {
            auth.exigir(PEDIDOS_COMPLIANCE);
        }
        if (info.getResourceClass() != AdminResource.class) return;
        // Resolve the matched template, including the generic activation endpoint.
        String grupo = path.value().split("/")[1];
        if (grupo.equals("{colecao}")) grupo = request.getUriInfo().getPathParameters().getFirst("colecao");
        if (grupo.equals("dashboard")) {
            auth.obterAdministradorAutenticado();
            return;
        }
        if (grupo.equals("equipe")) return; // Checked inside the team transaction.
        PermissaoAdministrativa permissao = switch (grupo) {
            case "pedidos" -> PEDIDOS_COMPLIANCE;
            case "clientes" -> CLIENTES_CREDENCIAIS;
            case "armas" -> CATALOGO_ARMAS;
            case "exemplares" -> COFRE_EXEMPLARES;
            case "marcas", "categorias", "paises", "calibres", "materiais", "acabamentos", "sistemas-mira" -> TABELAS_REFERENCIA;
            case "transportadoras-pce", "unidades-retirada" -> LOGISTICA;
            case "cupons" -> COMERCIAL_CUPONS;
            default -> throw new jakarta.ws.rs.ForbiddenException();
        };
        auth.exigir(permissao);
    }
}
