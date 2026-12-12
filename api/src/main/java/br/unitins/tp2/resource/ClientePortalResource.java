package br.unitins.tp2.resource;

import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.service.ClientePortalService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
public class ClientePortalResource {

    @Inject ClientePortalService service;

    @GET @Path("/clientes/me")
    public Response meuPerfil() { return Response.ok(service.obterMeuPerfil()).build(); }

    @PUT @Path("/clientes/me")
    public Response atualizarPerfil(@NotNull @Valid ClientePerfilDTO dto) {
        return Response.ok(service.atualizarMeuPerfil(dto)).build();
    }

    @PUT @Path("/clientes/me/contatos")
    public Response atualizarContatos(@NotNull @Valid ContatosClienteDTO dto) {
        return Response.ok(service.atualizarMeusContatos(dto)).build();
    }

    @GET @Path("/clientes/me/credenciais")
    public Response listarCredenciais() {
        return Response.ok(service.listarMinhasCredenciais()).build();
    }

    @POST @Path("/clientes/me/credenciais")
    public Response adicionarCredencial(@NotNull @Valid CredencialDTO dto) {
        return Response.status(Response.Status.CREATED).entity(service.adicionarCredencial(dto)).build();
    }

    @PUT @Path("/clientes/me/credenciais/{id}")
    public Response atualizarCredencial(@PathParam("id") Long id, @NotNull @Valid CredencialDTO dto) {
        return Response.ok(service.salvarCredencial(id, dto)).build();
    }

    @DELETE @Path("/clientes/me/credenciais/{id}")
    public Response removerCredencial(@PathParam("id") Long id) {
        service.removerCredencial(id);
        return Response.noContent().build();
    }

    @GET @Path("/clientes/me/enderecos")
    public Response listarEnderecos() {
        return Response.ok(service.listarMeusEnderecos()).build();
    }

    @POST @Path("/clientes/me/enderecos")
    public Response criarEndereco(@NotNull @Valid EnderecoDTO dto) {
        return Response.status(Response.Status.CREATED).entity(service.criarEndereco(dto)).build();
    }

    @PUT @Path("/clientes/me/enderecos/{id}")
    public Response atualizarEndereco(@PathParam("id") Long id, @NotNull @Valid EnderecoDTO dto) {
        return Response.ok(service.atualizarEndereco(id, dto)).build();
    }

    @DELETE @Path("/clientes/me/enderecos/{id}")
    public Response removerEndereco(@PathParam("id") Long id) {
        service.removerEndereco(id);
        return Response.noContent().build();
    }

    @GET @Path("/desejos")
    public Response listarDesejos() { return Response.ok(service.listarDesejos()).build(); }

    @GET @Path("/desejos/pagina")
    public Response paginaDesejos(
            @QueryParam("ordenar") @DefaultValue("recentes") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("12") int size) {
        return Response.ok(service.paginaDesejos(ordenar, page, size)).build();
    }

    @PUT @Path("/desejos/{armaId}")
    public Response favoritar(@PathParam("armaId") Long armaId) {
        service.adicionarDesejo(armaId);
        return Response.noContent().build();
    }

    @DELETE @Path("/desejos/{armaId}")
    public Response desfavoritar(@PathParam("armaId") Long armaId) {
        service.removerDesejo(armaId);
        return Response.noContent().build();
    }
}
