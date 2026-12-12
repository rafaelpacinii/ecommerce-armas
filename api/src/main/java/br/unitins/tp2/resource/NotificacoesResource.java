package br.unitins.tp2.resource;

import br.unitins.tp2.service.NotificacoesService;
import io.smallrye.common.annotation.Blocking;
import io.smallrye.mutiny.Multi;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;

@Path("/admin")
@RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
@Produces(MediaType.APPLICATION_JSON)
public class NotificacoesResource {
    @Inject NotificacoesService service;

    @GET @Path("/notificacoes/stream")
    @Blocking
    @Produces(MediaType.SERVER_SENT_EVENTS)
    public Multi<String> stream() { return service.stream(); }

    @GET @Path("/notificacoes")
    public NotificacoesService.Caixa listar() { return service.listar(); }

    @GET @Path("/pendencias-abertas")
    public List<NotificacoesService.Pendencia> pendencias() { return service.pendencias(); }

    @PATCH @Path("/notificacoes/{id}/lida")
    public void ler(@PathParam("id") Long id) { service.ler(id); }

    @PATCH @Path("/notificacoes/ler-todas")
    public void todas() { service.ler(null); }
}
