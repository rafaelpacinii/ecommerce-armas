package br.unitins.tp2.resource;

import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.service.ArmazenamentoArquivoService;
import br.unitins.tp2.service.PedidoComplianceService;
import br.unitins.tp2.service.PedidoConsultaService;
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
import java.util.List;

@Path("/")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class PedidoResource {

    @Inject PedidoComplianceService service;
    @Inject PedidoConsultaService consultas;

    @POST
    @Path("/pedidos/revisao")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response revisar(@NotNull @Valid RevisaoCheckoutDTO dto) {
        return Response.ok(service.revisarCheckout(dto)).build();
    }

    @POST
    @Path("/pedidos")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response criarPedido(@NotNull @Valid CriarPedidoDTO dto) {
        return Response.status(Response.Status.CREATED).entity(service.criarPedido(dto)).build();
    }

    @GET
    @Path("/pedidos/me/aptidao-carrinho")
    @RolesAllowed("CLIENTE")
    public List<Long> aptidaoCarrinho(@QueryParam("arma") List<Long> armas) {
        return service.consultarAptidaoCarrinho(armas);
    }

    @GET
    @Path("/pedidos/me")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response meusPedidos() {
        return Response.ok(consultas.listarMeusPedidos()).build();
    }

    @GET
    @Path("/pedidos/me/pagina")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response historico(@QueryParam("ordenar") @DefaultValue("recentes") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page, @QueryParam("size") @DefaultValue("20") int size) {
        return Response.ok(consultas.paginaMeusPedidos(ordenar, page, size)).build();
    }

    @GET
    @Path("/pedidos/me/{id}")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response detalheMeuPedido(@PathParam("id") Long id) {
        return Response.ok(consultas.buscarMeuPedido(id)).build();
    }

    @GET
    @Path("/pedidos/me/codigo/{codigo}")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response detalheMeuPedidoPorCodigo(@PathParam("codigo") String codigo) {
        return Response.ok(consultas.buscarMeuPedidoPorCodigo(codigo)).build();
    }

    @POST
    @Path("/pedidos/{id}/cancelamento")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response cancelar(@PathParam("id") Long id) {
        return Response.ok(service.cancelarPedidoPeloCliente(id)).build();
    }

    @POST
    @Path("/pedidos/{id}/pagamentos/stripe")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response iniciarPagamento(@PathParam("id") Long id, @NotNull @Valid IniciarPagamentoStripeDTO dto) {
        return Response.status(Response.Status.CREATED).entity(service.iniciarPagamento(id, dto)).build();
    }

    @POST
    @Path("/pedidos/{id}/conformidade/documentos")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response enviarDocumento(@PathParam("id") Long id, @NotNull @Valid SubmeterDocumentoConformidadeDTO dto) {
        return Response.status(Response.Status.CREATED).entity(service.submeterDocumentoCliente(id, dto)).build();
    }

    @GET
    @Path("/pedidos/{pedidoId}/documentos/{docId}/arquivo")
    @Authenticated
    public Response baixarDocumentoConformidade(@PathParam("pedidoId") Long pedidoId, @PathParam("docId") Long docId) {
        ArmazenamentoArquivoService.ArquivoCarregado arq = service.baixarArquivoDocumentoConformidade(pedidoId, docId);
        return Response.ok(arq.bytes(), arq.mimeType())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "private, no-store")
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + arq.nome() + "\"")
                .build();
    }

    @POST
    @Path("/pedidos/{id}/conformidade/guia-trafego")
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response enviarGuiaCliente(@PathParam("id") Long id, @NotNull @Valid RegistrarGuiaTrafegoDTO dto) {
        return Response.status(Response.Status.CREATED).entity(service.registrarGuiaTrafego(id, dto, false)).build();
    }

    @POST
    @Path("/webhooks/stripe")
    @PermitAll
    public Response webhookStripe(String rawBody, @HeaderParam("Stripe-Signature") String signature) {
        service.processarWebhookStripe(rawBody, signature);
        return Response.ok().build();
    }
}
