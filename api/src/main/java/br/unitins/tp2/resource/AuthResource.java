package br.unitins.tp2.resource;

import br.unitins.tp2.dto.AuthDTOs.*;
import br.unitins.tp2.service.AuthService;
import io.quarkus.security.Authenticated;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {
    public static final String COOKIE_REFRESH = "armas_refresh";

    @Inject
    AuthService authService;

    @Inject br.unitins.tp2.service.ConviteAdministradorService convites;

    @POST @Path("/etapa") @PermitAll
    public Response etapa(@Valid @NotNull EmailDTO dto) {
        return Response.ok(java.util.Map.of("convite", convites.pendente(dto.email())))
                .header(HttpHeaders.CACHE_CONTROL, "no-store").build();
    }

    @POST @Path("/convites") @RolesAllowed("ADMINISTRADOR")
    public Response emitir(@Valid @NotNull ConvidarDTO dto) {
        return Response.ok(java.util.Map.of("codigo", convites.emitir(dto.email())))
                .header(HttpHeaders.CACHE_CONTROL, "no-store").build();
    }

    @POST @Path("/convites/ativar") @PermitAll
    public Response ativar(@Valid @NotNull AtivarConviteDTO dto) {
        if (!convites.ativar(dto)) throw new br.unitins.tp2.exception.AutenticacaoException(
                401,"Acesso negado","Dados de acesso inválidos.");
        return Response.noContent().build();
    }

    @ConfigProperty(name = "auth.cookie.secure", defaultValue = "false")
    boolean cookieSecure;

    @POST
    @Path("/login")
    @PermitAll
    public Response login(@NotNull @Valid LoginDTO dto) {
        return responderComSessao(Response.Status.OK, authService.login(dto));
    }

    @POST
    @Path("/cadastro")
    @PermitAll
    public Response cadastrar(@NotNull @Valid CadastroClienteDTO dto) {
        return responderComSessao(Response.Status.CREATED, authService.cadastrarCliente(dto));
    }

    @POST
    @Path("/refresh")
    @PermitAll
    @Consumes(MediaType.WILDCARD)
    public Response refresh(@CookieParam(COOKIE_REFRESH) String refreshToken) {
        return responderComSessao(Response.Status.OK, authService.renovarSessao(refreshToken));
    }

    @GET
    @Path("/me")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
    public Response me() {
        return Response.ok(authService.dadosUsuarioAtual())
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .build();
    }

    @PUT
    @Path("/alterar-senha")
    @Authenticated
    public Response alterarSenha(@NotNull @Valid AlterarSenhaDTO dto) {
        authService.alterarSenha(dto);
        return Response.noContent().build();
    }

    @POST
    @Path("/logout")
    @PermitAll
    @Consumes(MediaType.WILDCARD)
    public Response logout(@CookieParam(COOKIE_REFRESH) String refreshToken) {
        authService.logout(refreshToken);
        return Response.noContent()
                .header(HttpHeaders.SET_COOKIE, montarCookie("", 0))
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .build();
    }

    private Response responderComSessao(Response.Status status, AuthService.ResultadoSessao resultado) {
        Response.ResponseBuilder builder = Response.status(status)
                .entity(resultado.resposta())
                .header(HttpHeaders.CACHE_CONTROL, "no-store");
        if (resultado.refreshToken() != null && !resultado.refreshToken().isBlank()) {
            long maxAge = Math.max(60L, resultado.refreshExpiresIn());
            builder.header(HttpHeaders.SET_COOKIE, montarCookie(resultado.refreshToken(), maxAge));
        }
        return builder.build();
    }

    private String montarCookie(String valor, long maxAge) {
        return COOKIE_REFRESH + "=" + valor
                + "; Path=/; Max-Age=" + maxAge
                + "; HttpOnly; SameSite=Lax"
                + (cookieSecure ? "; Secure" : "");
    }
}
