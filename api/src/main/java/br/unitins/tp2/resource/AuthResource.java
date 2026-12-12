package br.unitins.tp2.resource;

import br.unitins.tp2.dto.AuthDTOs.*;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.DesafioEmail.Finalidade;
import br.unitins.tp2.service.AssercaoAcessoEmail;
import br.unitins.tp2.service.AuthService;
import br.unitins.tp2.service.DesafioEmailService;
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
    @Inject DesafioEmailService desafiosEmail;
    @Inject AssercaoAcessoEmail assercaoEmail;

    @POST @Path("/etapa") @PermitAll
    public Response etapa(@Valid @NotNull EmailDTO dto) {
        return Response.ok(java.util.Map.of("convite", convites.pendente(dto.email())))
                .header(HttpHeaders.CACHE_CONTROL, "no-store").build();
    }

    @POST @Path("/convites") @RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
    public Response emitir(@Valid @NotNull ConvidarDTO dto) {
        return Response.ok(convites.emitir(dto.email(), dto.permissoes()))
                .header(HttpHeaders.CACHE_CONTROL, "no-store").build();
    }

    @POST @Path("/convites/ativar") @PermitAll
    public Response ativar(@Valid @NotNull AtivarConviteDTO dto) {
        if (!convites.ativar(dto)) throw new br.unitins.tp2.exception.AutenticacaoException(
                401,"Acesso negado","Dados de acesso inválidos.");
        return Response.noContent().build();
    }

    @GET @Path("/email/disponibilidade") @PermitAll
    public Response disponibilidadeEmail() {
        return Response.ok(desafiosEmail.disponibilidade()).header(HttpHeaders.CACHE_CONTROL, "no-store").build();
    }

    @GET @Path("/email/jwks") @PermitAll
    public Response jwksEmail() {
        return Response.ok(assercaoEmail.jwks()).header(HttpHeaders.CACHE_CONTROL, "no-store").build();
    }

    @POST @Path("/email/acesso/solicitar") @PermitAll
    public Response solicitarAcesso(@Valid @NotNull EmailAutenticacaoDTO dto) {
        desafiosEmail.solicitar(dto.email(), Finalidade.ACESSO);
        return Response.accepted().build();
    }

    @POST @Path("/email/acesso/codigo") @PermitAll
    public Response acessoComCodigo(@Valid @NotNull CodigoAcessoDTO dto) {
        var sessao = desafiosEmail.entrarComCodigo(dto.email(), dto.codigo());
        if (sessao == null) throw new ValidationException("codigo", "Código inválido, expirado ou já utilizado.");
        return responderComSessao(Response.Status.OK, sessao);
    }

    @POST @Path("/email/acesso/link") @PermitAll
    public Response acessoComLink(@Valid @NotNull TokenEmailDTO dto) {
        var sessao = desafiosEmail.entrarComLink(dto.token());
        if (sessao == null) throw linkInvalido();
        return responderComSessao(Response.Status.OK, sessao);
    }

    @POST @Path("/email/recuperacao/solicitar") @PermitAll
    public Response solicitarRecuperacao(@Valid @NotNull EmailAutenticacaoDTO dto) {
        desafiosEmail.solicitar(dto.email(), Finalidade.RECUPERACAO);
        return Response.accepted().build();
    }

    @POST @Path("/email/recuperacao/concluir") @PermitAll
    public Response concluirRecuperacao(@Valid @NotNull RecuperarSenhaDTO dto) {
        if (!desafiosEmail.recuperarSenha(dto.token(), dto.novaSenha())) throw linkInvalido();
        return Response.noContent().build();
    }

    @POST @Path("/email/confirmacao/solicitar")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
    public Response solicitarConfirmacao(@Valid @NotNull ConfirmarEnderecoDTO dto) {
        desafiosEmail.solicitarConfirmacao(dto);
        return Response.accepted().build();
    }

    @POST @Path("/email/confirmacao/concluir") @PermitAll
    public Response confirmarEmail(@Valid @NotNull TokenEmailDTO dto) {
        if (!desafiosEmail.confirmarEmail(dto.token())) throw linkInvalido();
        return Response.noContent().build();
    }

    @PATCH @Path("/perfil") @RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
    public Response atualizarPerfil(@Valid @NotNull AtualizarNomeDTO dto) {
        return Response.ok(authService.atualizarNomeAdministrador(dto))
                .header(HttpHeaders.CACHE_CONTROL, "no-store").build();
    }

    private ValidationException linkInvalido() {
        return new ValidationException("token", "Link inválido, expirado ou já utilizado.");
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
        } else {
            builder.header(HttpHeaders.SET_COOKIE, montarCookie("", 0));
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
