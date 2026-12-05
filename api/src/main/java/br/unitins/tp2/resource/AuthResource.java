package br.unitins.tp2.resource;

import br.unitins.tp2.dto.AuthDTOs.*;
import br.unitins.tp2.service.AuthService;
import io.quarkus.security.Authenticated;
import jakarta.annotation.security.PermitAll;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {

    @Inject AuthService authService;

    @POST
    @Path("/login")
    @PermitAll
    public Response login(@NotNull @Valid LoginDTO dto) {
        return Response.ok(authService.login(dto))
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .build();
    }

    @POST
    @Path("/cadastro")
    @PermitAll
    public Response cadastrar(@NotNull @Valid CadastroClienteDTO dto) {
        return Response.status(Response.Status.CREATED)
                .entity(authService.cadastrarCliente(dto))
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .build();
    }

    @GET
    @Path("/me")
    @Authenticated
    public Response me() {
        return Response.ok(authService.dadosUsuarioAtual()).build();
    }

    @PUT
    @Path("/alterar-senha")
    @Authenticated
    public Response alterarSenha(@NotNull @Valid AlterarSenhaDTO dto) {
        authService.alterarSenha(dto);
        return Response.noContent().build();
    }
}
