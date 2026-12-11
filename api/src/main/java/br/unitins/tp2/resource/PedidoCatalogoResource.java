package br.unitins.tp2.resource;

import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.service.PedidoCatalogoService;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import static br.unitins.tp2.dto.PedidoCatalogoDTO.*;

@Path("/compras")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PedidoCatalogoResource {
    @Inject PedidoCatalogoService service;

    @GET @Path("/catalogo") @PermitAll
    public List<Produto> catalogo() {
        return service.catalogo();
    }

    @GET @Path("/elegibilidade") @RolesAllowed("CLIENTE")
    public Elegibilidade elegibilidade() {
        return service.elegibilidade();
    }

    @GET @Path("/amostras/{nome}") @PermitAll @Produces(MediaType.TEXT_PLAIN)
    public Response amostra(@PathParam("nome") String nome) {
        Amostra amostra;
        try {
            amostra = Amostra.valueOf(nome.toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new NotFoundException();
        }
        return Response.ok(amostra.previa())
                .header("Content-Disposition", "attachment; filename=amostra-" + amostra.name().toLowerCase(Locale.ROOT) + ".txt").build();
    }

    @POST @Path("/pedidos") @RolesAllowed("CLIENTE")
    public Response criar(@NotNull @Valid Criar dados) {
        return Response.status(Response.Status.CREATED).entity(service.criar(dados)).build();
    }

    @GET @Path("/pedidos") @RolesAllowed("CLIENTE")
    public Pagina listar(@QueryParam("page") @DefaultValue("1") @Min(1) @Max(100000) int pagina,
                         @QueryParam("size") @DefaultValue("10") @Min(1) @Max(50) int tamanho) {
        return service.listar(false, null, pagina - 1, tamanho);
    }

    @GET @Path("/pedidos/{id}") @RolesAllowed("CLIENTE")
    public Detalhe pedido(@PathParam("id") UUID id) {
        return service.consultar(id, false);
    }

    @POST @Path("/pedidos/{id}/acoes") @RolesAllowed("CLIENTE")
    public Detalhe acao(@PathParam("id") UUID id, @NotNull @Valid Comando dados) {
        return service.executar(id, dados, false);
    }

    @POST @Path("/pedidos/{id}/checkout") @RolesAllowed("CLIENTE")
    public Checkout checkout(@PathParam("id") UUID id) {
        return service.iniciarCheckout(id);
    }

    @POST @Path("/stripe/webhook") @PermitAll
    public Response stripe(String corpo, @HeaderParam("Stripe-Signature") String assinatura) {
        service.confirmarCheckout(corpo, assinatura);
        return Response.noContent().build();
    }

    @GET @Path("/equipe/pedidos") @RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
    public Pagina fila(@QueryParam("page") @DefaultValue("1") @Min(1) @Max(100000) int pagina,
                       @QueryParam("size") @DefaultValue("10") @Min(1) @Max(50) int tamanho,
                       @QueryParam("etapa") @Pattern(regexp = "[a-z-]{1,48}") String etapa) {
        return service.listar(true, etapa(etapa), pagina - 1, tamanho);
    }

    @GET @Path("/equipe/pedidos/{id}") @RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
    public Detalhe pedidoEquipe(@PathParam("id") UUID id) {
        return service.consultar(id, true);
    }

    @POST @Path("/equipe/pedidos/{id}/acoes") @RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
    public Detalhe acaoEquipe(@PathParam("id") UUID id, @NotNull @Valid Comando dados) {
        return service.executar(id, dados, true);
    }

    private static Etapa etapa(String valor) {
        if (valor == null) return null;
        try {
            return Etapa.valueOf(valor.replace('-', '_').toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ValidationException("etapa", "Selecione uma etapa válida do pedido.");
        }
    }
}
