package br.unitins.tp2.resource;

import java.math.BigDecimal;
import br.unitins.tp2.dto.CatalogoDTOs.ArmaResponseDTO;
import br.unitins.tp2.dto.CatalogoDTOs.CriarAvaliacaoArmaDTO;
import br.unitins.tp2.dto.OperacoesDTOs.PagamentoConfigResponseDTO;
import br.unitins.tp2.dto.PageResponse;
import br.unitins.tp2.service.CatalogoService;
import br.unitins.tp2.service.ClientePortalService;
import br.unitins.tp2.service.StripePagamentoGateway;
import br.unitins.tp2.service.ViaCepService;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@Path("/")
@Produces(MediaType.APPLICATION_JSON)
@PermitAll
public class CatalogoResource {

    @Inject CatalogoService catalogoService;
    @Inject ClientePortalService localidadeService;
    @Inject ViaCepService viaCepService;
    @Inject StripePagamentoGateway stripeGateway;

    @ConfigProperty(name = "pagamentos.simulacao.habilitada", defaultValue = "false")
    boolean simulacaoHabilitada;

    @GET
    @Path("/catalogo/armas")
    public Response listarArmas(
            @QueryParam("busca") String busca,
            @QueryParam("marcaId") Long marcaId,
            @QueryParam("categoriaId") Long categoriaId,
            @QueryParam("calibreId") Long calibreId,
            @QueryParam("especieId") Integer especieId,
            @QueryParam("classificacaoLegalId") Integer classificacaoLegalId,
            @QueryParam("funcionamentoId") Integer funcionamentoId,
            @QueryParam("precoMin") BigDecimal precoMin,
            @QueryParam("precoMax") BigDecimal precoMax,
            @QueryParam("emEstoque") Boolean emEstoque,
            @QueryParam("destaque") Boolean destaque,
            @QueryParam("ordenar") @DefaultValue("recentes") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("12") int size) {
        PageResponse<ArmaResponseDTO> res = catalogoService.pesquisarCatalogo(
                busca, marcaId, categoriaId, calibreId, especieId, classificacaoLegalId,
                funcionamentoId, precoMin, precoMax, emEstoque, destaque, ordenar, page, size);
        return Response.ok(res)
                .header("X-Page", res.page())
                .header("X-Page-Size", res.size())
                .header("X-Total-Count", res.totalElements())
                .build();
    }

    @GET
    @Path("/catalogo/armas/destaques")
    public Response destaques() {
        return Response.ok(catalogoService.listarDestaques()).build();
    }

    @GET
    @Path("/catalogo/armas/{id}")
    public Response detalhe(@PathParam("id") Long id) {
        return Response.ok(catalogoService.buscarDetalhePublico(id)).build();
    }

    @GET
    @Path("/catalogo/filtros")
    public Response facetas() {
        return Response.ok(catalogoService.obterFacetas()).build();
    }

    @GET
    @Path("/catalogo/dominios")
    public Response dominios() {
        return Response.ok(catalogoService.obterDominios()).build();
    }

    @GET
    @Path("/catalogo/armas/{id}/avaliacoes")
    public Response listarAvaliacoes(@PathParam("id") Long id,
            @QueryParam("somenteResumo") @DefaultValue("false") boolean somenteResumo) {
        return Response.ok(somenteResumo ? catalogoService.resumirAvaliacoesArma(id)
                : catalogoService.listarAvaliacoesArma(id)).build();
    }

    @GET
    @Path("/catalogo/armas/{id}/avaliacoes/pagina")
    public Response paginaAvaliacoes(
            @PathParam("id") Long id,
            @QueryParam("ordenar") @DefaultValue("recentes") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("10") int size) {
        return Response.ok(catalogoService.paginaAvaliacoesArma(id, ordenar, page, size)).build();
    }

    @POST
    @Path("/catalogo/armas/{id}/avaliacoes")
    @Consumes(MediaType.APPLICATION_JSON)
    @RolesAllowed({"CLIENTE", "ADMINISTRADOR"})
    public Response criarAvaliacao(@PathParam("id") Long id, @NotNull @Valid CriarAvaliacaoArmaDTO dto) {
        return Response.status(Response.Status.CREATED)
                .entity(catalogoService.criarAvaliacaoArma(id, dto))
                .build();
    }

    @GET
    @Path("/pagamentos/config")
    public Response configuracaoPagamento() {
        boolean stripePronto = stripeGateway.estaConfigurado();
        return Response.ok(new PagamentoConfigResponseDTO(
                stripePronto, !stripePronto && simulacaoHabilitada, "")).build();
    }

    @GET
    @Path("/localidades/cep/{cep}")
    public Response consultarCep(@PathParam("cep") String cep) {
        return Response.ok(viaCepService.consultarCep(cep)).build();
    }

    @GET
    @Path("/localidades/estados")
    public Response estados() {
        return Response.ok(localidadeService.listarEstados()).build();
    }

    @GET
    @Path("/localidades/estados/{uf}/municipios")
    public Response municipios(@PathParam("uf") String uf) {
        return Response.ok(localidadeService.listarMunicipiosPorUf(uf)).build();
    }

    @GET
    @Path("/logistica-pce/opcoes")
    public Response opcoesLogistica(@QueryParam("uf") String uf) {
        return Response.ok(catalogoService.consultarOpcoesLogistica(uf)).build();
    }
}
