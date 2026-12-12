package br.unitins.tp2.resource;

import br.unitins.tp2.dto.CatalogoDTOs.*;
import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.service.AdminDominioService;
import br.unitins.tp2.service.PedidoComplianceService;
import br.unitins.tp2.service.PedidoConsultaService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/admin")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})
public class AdminResource {

    @Inject br.unitins.tp2.service.ImagemPublicaService imagens;
    @Inject br.unitins.tp2.service.EquipeService equipe;

    @GET @Path("/equipe")
    public Response listarEquipe() {
        return Response.ok(equipe.listar()).header("Cache-Control", "no-store").build();
    }

    @PUT @Path("/equipe/{id}/permissoes")
    public Response atualizarPermissoes(@PathParam("id") Long id,
            @NotNull @Valid br.unitins.tp2.dto.AuthDTOs.AtualizarPermissoesDTO dto) {
        return Response.ok(equipe.atualizar(id, dto.permissoes())).build();
    }


    @GET @Path("/armas/{produto}/imagens/{imagem}/original")
    @Produces({"image/jpeg", "image/png", "image/webp"})
    public Response baixarOriginal(@PathParam("produto") long produto, @PathParam("imagem") long imagem) {
        var arquivo = imagens.original(produto, imagem);
        return Response.ok(arquivo.bytes(), arquivo.mimeType())
                .header("Content-Disposition", "attachment; filename=\"" + arquivo.nome() + "\"")
                .header("Cache-Control", "private, no-store")
                .header("X-Content-Type-Options", "nosniff").build();
    }

    @Inject AdminDominioService adminService;
    @Inject br.unitins.tp2.service.ClientePortalService clientePortalService;
    @Inject PedidoComplianceService pedidoService;
    @Inject PedidoConsultaService pedidosConsulta;

    @PATCH @Path("/{colecao}/{id}/ativo")
    public Response atualizarAtivo(@PathParam("colecao") String colecao, @PathParam("id") Long id,
            @NotNull @Valid AtualizarAtivoDTO dto) {
        adminService.atualizarAtivo(colecao, id, dto);
        return Response.noContent().build();
    }

    @PATCH @Path("/clientes/{id}/ativo") @RolesAllowed("ADMINISTRADOR")
    public Response atualizarClienteAtivo(@PathParam("id") Long id, @NotNull @Valid AtualizarAtivoDTO dto) {
        adminService.atualizarClienteAtivo(id, dto);
        return Response.noContent().build();
    }

    @GET @Path("/dashboard/resumo")
    public Response resumoDashboard() {
        return Response.ok(pedidosConsulta.obterResumoDashboardAdmin()).build();
    }

    @GET @Path("/paises") public Response paises() { return Response.ok(adminService.listarPaises()).build(); }
    @POST @Path("/paises") public Response criarPais(@NotNull @Valid PaisDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarPais(null, dto)).build();
    }
    @PUT @Path("/paises/{id}") public Response editarPais(@PathParam("id") Long id, @NotNull @Valid PaisDTO dto) {
        return Response.ok(adminService.salvarPais(id, dto)).build();
    }

    @GET @Path("/marcas") public Response marcas() { return Response.ok(adminService.listarMarcas()).build(); }
    @POST @Path("/marcas") public Response criarMarca(@NotNull @Valid MarcaDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarMarca(null, dto)).build();
    }
    @PUT @Path("/marcas/{id}") public Response editarMarca(@PathParam("id") Long id, @NotNull @Valid MarcaDTO dto) {
        return Response.ok(adminService.salvarMarca(id, dto)).build();
    }
    @DELETE @Path("/marcas/{id}") public Response inativarMarca(@PathParam("id") Long id) {
        adminService.inativarMarca(id);
        return Response.noContent().build();
    }

    @GET @Path("/categorias") public Response categorias() { return Response.ok(adminService.listarCategorias()).build(); }
    @POST @Path("/categorias") public Response criarCategoria(@NotNull @Valid CategoriaArmaDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarCategoria(null, dto)).build();
    }
    @PUT @Path("/categorias/{id}") public Response editarCategoria(@PathParam("id") Long id, @NotNull @Valid CategoriaArmaDTO dto) {
        return Response.ok(adminService.salvarCategoria(id, dto)).build();
    }
    @DELETE @Path("/categorias/{id}") public Response inativarCategoria(@PathParam("id") Long id) {
        adminService.inativarCategoria(id);
        return Response.noContent().build();
    }

    @GET @Path("/calibres") public Response calibres() { return Response.ok(adminService.listarCalibres()).build(); }
    @POST @Path("/calibres") public Response criarCalibre(@NotNull @Valid CalibreDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarCalibre(null, dto)).build();
    }
    @PUT @Path("/calibres/{id}") public Response editarCalibre(@PathParam("id") Long id, @NotNull @Valid CalibreDTO dto) {
        return Response.ok(adminService.salvarCalibre(id, dto)).build();
    }
    @DELETE @Path("/calibres/{id}") public Response inativarCalibre(@PathParam("id") Long id) {
        adminService.inativarCalibre(id);
        return Response.noContent().build();
    }

    @GET @Path("/materiais") public Response materiais() { return Response.ok(adminService.listarMateriais()).build(); }
    @POST @Path("/materiais") public Response criarMaterial(@NotNull @Valid MaterialDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarMaterial(null, dto)).build();
    }
    @PUT @Path("/materiais/{id}") public Response editarMaterial(@PathParam("id") Long id, @NotNull @Valid MaterialDTO dto) {
        return Response.ok(adminService.salvarMaterial(id, dto)).build();
    }
    @DELETE @Path("/materiais/{id}") public Response inativarMaterial(@PathParam("id") Long id) {
        adminService.inativarMaterial(id);
        return Response.noContent().build();
    }

    @GET @Path("/acabamentos") public Response acabamentos() { return Response.ok(adminService.listarAcabamentos()).build(); }
    @POST @Path("/acabamentos") public Response criarAcabamento(@NotNull @Valid AcabamentoDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarAcabamento(null, dto)).build();
    }
    @PUT @Path("/acabamentos/{id}") public Response editarAcabamento(@PathParam("id") Long id, @NotNull @Valid AcabamentoDTO dto) {
        return Response.ok(adminService.salvarAcabamento(id, dto)).build();
    }
    @DELETE @Path("/acabamentos/{id}") public Response inativarAcabamento(@PathParam("id") Long id) {
        adminService.inativarAcabamento(id);
        return Response.noContent().build();
    }

    @GET @Path("/sistemas-mira") public Response miras() { return Response.ok(adminService.listarMiras()).build(); }
    @POST @Path("/sistemas-mira") public Response criarMira(@NotNull @Valid SistemaMiraDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarMira(null, dto)).build();
    }
    @PUT @Path("/sistemas-mira/{id}") public Response editarMira(@PathParam("id") Long id, @NotNull @Valid SistemaMiraDTO dto) {
        return Response.ok(adminService.salvarMira(id, dto)).build();
    }
    @DELETE @Path("/sistemas-mira/{id}") public Response inativarMira(@PathParam("id") Long id) {
        adminService.inativarMira(id);
        return Response.noContent().build();
    }

    @GET @Path("/exemplares/opcoes")
    public Response opcoesEstoque() { return Response.ok(adminService.opcoesEstoque()).build(); }

    @GET @Path("/armas/opcoes")
    public Response opcoesCatalogo() { return Response.ok(adminService.opcoesCatalogo()).build(); }

    @GET @Path("/armas") public Response armas() { return Response.ok(adminService.listarTodasArmasAdmin()).build(); }
    @GET @Path("/armas/pagina") public Response armasPagina(
            @QueryParam("busca") @DefaultValue("") String busca,
            @QueryParam("ativo") Boolean ativo,
            @QueryParam("ordenar") @DefaultValue("nome") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("20") int size) {
        return Response.ok(adminService.paginaArmasAdmin(busca, ativo, ordenar, page, size)).build();
    }
    @GET @Path("/armas/{id}") public Response detalheArma(@PathParam("id") Long id) {
        return Response.ok(adminService.buscarArmaAdmin(id)).build();
    }
    @POST @Path("/armas") public Response criarArma(@NotNull @Valid ArmaDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarArma(null, dto)).build();
    }
    @PUT @Path("/armas/{id}") public Response editarArma(@PathParam("id") Long id, @NotNull @Valid @jakarta.validation.groups.ConvertGroup(to = Edicao.class) ArmaDTO dto) {
        return Response.ok(adminService.salvarArma(id, dto)).build();
    }
    @DELETE @Path("/armas/{id}") public Response inativarArma(@PathParam("id") Long id) {
        adminService.inativarArma(id);
        return Response.noContent().build();
    }

    @GET @Path("/exemplares") public Response exemplares(@QueryParam("armaId") Long armaId) {
        return Response.ok(adminService.listarExemplares(armaId)).build();
    }
    @GET @Path("/exemplares/pagina") public Response exemplaresPagina(
            @QueryParam("armaId") Long armaId,
            @QueryParam("busca") @DefaultValue("") String busca,
            @QueryParam("statusId") Integer statusId,
            @QueryParam("ordenar") @DefaultValue("recentes") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("20") int size) {
        return Response.ok(adminService.paginaExemplares(armaId, busca, statusId, ordenar, page, size)).build();
    }
    @GET @Path("/exemplares/{id}/movimentacoes")
    public Response movimentacoes(@PathParam("id") Long id) {
        return Response.ok(adminService.historico(id)).build();
    }

    @POST @Path("/exemplares") public Response criarExemplar(@NotNull @Valid ExemplarArmaDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarExemplar(null, dto)).build();
    }
    @PUT @Path("/exemplares/{id}") public Response editarExemplar(@PathParam("id") Long id, @NotNull @Valid @jakarta.validation.groups.ConvertGroup(to = Edicao.class) ExemplarArmaDTO dto) {
        return Response.ok(adminService.salvarExemplar(id, dto)).build();
    }

    @GET @Path("/transportadoras-pce") public Response transportadoras() {
        return Response.ok(adminService.listarTransportadoras()).build();
    }
    @GET @Path("/transportadoras-pce/pagina") public Response transportadorasPagina(
            @QueryParam("busca") @DefaultValue("") String busca,
            @QueryParam("ativo") Boolean ativo,
            @QueryParam("ordenar") @DefaultValue("nome") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("20") int size) {
        return Response.ok(adminService.paginaTransportadoras(busca, ativo, ordenar, page, size)).build();
    }
    @POST @Path("/transportadoras-pce") public Response criarTransportadora(@NotNull @Valid TransportadoraPceDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarTransportadora(null, dto)).build();
    }
    @PUT @Path("/transportadoras-pce/{id}") public Response editarTransportadora(@PathParam("id") Long id, @NotNull @Valid TransportadoraPceDTO dto) {
        return Response.ok(adminService.salvarTransportadora(id, dto)).build();
    }
    @DELETE @Path("/transportadoras-pce/{id}") public Response inativarTransportadora(@PathParam("id") Long id) {
        adminService.inativarTransportadora(id);
        return Response.noContent().build();
    }

    @GET @Path("/unidades-retirada") public Response unidades() {
        return Response.ok(adminService.listarUnidades()).build();
    }
    @GET @Path("/unidades-retirada/pagina") public Response unidadesPagina(
            @QueryParam("busca") @DefaultValue("") String busca,
            @QueryParam("ativo") Boolean ativo,
            @QueryParam("ordenar") @DefaultValue("nome") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("20") int size) {
        return Response.ok(adminService.paginaUnidades(busca, ativo, ordenar, page, size)).build();
    }
    @POST @Path("/unidades-retirada") public Response criarUnidade(@NotNull @Valid UnidadeRetiradaDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarUnidade(null, dto)).build();
    }
    @PUT @Path("/unidades-retirada/{id}") public Response editarUnidade(@PathParam("id") Long id, @NotNull @Valid UnidadeRetiradaDTO dto) {
        return Response.ok(adminService.salvarUnidade(id, dto)).build();
    }
    @DELETE @Path("/unidades-retirada/{id}") public Response inativarUnidade(@PathParam("id") Long id) {
        adminService.inativarUnidade(id);
        return Response.noContent().build();
    }

    @GET @Path("/cupons") public Response cupons() {
        return Response.ok(adminService.listarCupons()).build();
    }
    @GET @Path("/cupons/pagina") public Response cuponsPagina(
            @QueryParam("busca") @DefaultValue("") String busca,
            @QueryParam("ativo") Boolean ativo,
            @QueryParam("ordenar") @DefaultValue("recentes") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("20") int size) {
        return Response.ok(adminService.paginaCupons(busca, ativo, ordenar, page, size)).build();
    }
    @POST @Path("/cupons") public Response criarCupom(@NotNull @Valid CupomDTO dto) {
        return Response.status(Response.Status.CREATED).entity(adminService.salvarCupom(null, dto)).build();
    }
    @PUT @Path("/cupons/{id}") public Response editarCupom(@PathParam("id") Long id, @NotNull @Valid CupomDTO dto) {
        return Response.ok(adminService.salvarCupom(id, dto)).build();
    }
    @DELETE @Path("/cupons/{id}") public Response inativarCupom(@PathParam("id") Long id) {
        adminService.inativarCupom(id);
        return Response.noContent().build();
    }

    @GET @Path("/clientes") public Response clientes() {
        return Response.ok(adminService.listarClientesAdmin()).build();
    }
    @GET @Path("/clientes/pagina")
    public Response clientesPagina(@QueryParam("busca") @DefaultValue("") String busca,
            @QueryParam("ordenar") @DefaultValue("nome") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page, @QueryParam("size") @DefaultValue("20") int size) {
        return Response.ok(adminService.pesquisarClientes(busca, ordenar, page, size)).build();
    }

    @GET @Path("/clientes/{id}")
    public Response detalheCliente(@PathParam("id") Long id) {
        return Response.ok(adminService.detalheCliente(id)).build();
    }

    @PUT @Path("/clientes/{id}/contatos") @RolesAllowed("ADMINISTRADOR")
    public Response contatosCliente(@PathParam("id") Long id, @NotNull @Valid ContatosClienteDTO dto) {
        return Response.ok(clientePortalService.atualizarContatosAdmin(id, dto)).build();
    }

    @PATCH @Path("/clientes/{clienteId}/credenciais/{credId}/validacao")
    public Response validarCredencial(@PathParam("clienteId") Long clienteId, @PathParam("credId") Long credId,
            @NotNull @Valid ValidarCredencialAdminDTO dto) {
        return Response.ok(adminService.validarCredencialAdmin(clienteId, credId, dto)).build();
    }

    @GET @Path("/pedidos") public Response pedidos(@QueryParam("statusId") Integer statusId) {
        return Response.ok(pedidosConsulta.listarPedidosAdmin(statusId)).build();
    }
    @GET @Path("/pedidos/pagina") public Response pedidosPagina(
            @QueryParam("busca") @DefaultValue("") String busca,
            @QueryParam("statusId") Integer statusId,
            @QueryParam("ordenar") @DefaultValue("recentes") String ordenar,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("20") int size) {
        return Response.ok(pedidosConsulta.paginaPedidosAdmin(busca, statusId, ordenar, page, size)).build();
    }

    @GET @Path("/pedidos/{id}") public Response detalhePedido(@PathParam("id") Long id) {
        return Response.ok(pedidosConsulta.buscarPedidoAdmin(id)).build();
    }

    @GET @Path("/pedidos/codigo/{codigo}")
    public Response detalhePedidoPorCodigo(@PathParam("codigo") String codigo) {
        return Response.ok(pedidosConsulta.buscarPedidoAdminPorCodigo(codigo)).build();
    }

    @POST @Path("/pedidos/{id}/documentos/{docId}/analise")
    public Response analisarDocumento(@PathParam("id") Long id, @PathParam("docId") Long docId,
            @NotNull @Valid AnalisarDocumentoAdminDTO dto) {
        return Response.ok(pedidoService.analisarDocumentoAdmin(id, docId, dto)).build();
    }

    @POST @Path("/pedidos/{id}/faturamento-serie")
    public Response faturarEAlocar(@PathParam("id") Long id, @NotNull @Valid FaturarAlocarSerieAdminDTO dto) {
        return Response.ok(pedidoService.faturarEAlocarExemplaresAdmin(id, dto)).build();
    }

    @POST @Path("/pedidos/{id}/cancelar-nf-devolucao")
    public Response devolver(@PathParam("id") Long id, @NotNull @Valid DevolucaoFiscalDTO dto) {
        return Response.ok(pedidoService.devolver(id, dto)).build();
    }

    @POST @Path("/pedidos/{id}/guia-trafego")
    public Response registrarGuiaAdmin(@PathParam("id") Long id, @NotNull @Valid RegistrarGuiaTrafegoDTO dto) {
        return Response.ok(pedidoService.registrarGuiaTrafego(id, dto, true)).build();
    }

    @POST @Path("/pedidos/{id}/liberacao-logistica")
    public Response liberarLogistica(@PathParam("id") Long id, @NotNull @Valid LiberarLogisticaAdminDTO dto) {
        return Response.ok(pedidoService.liberarExpedicaoOuRetiradaAdmin(id, dto)).build();
    }

    @POST @Path("/pedidos/{id}/entrega-titular")
    public Response confirmarEntrega(@PathParam("id") Long id, @NotNull @Valid ConfirmarEntregaTitularAdminDTO dto) {
        return Response.ok(pedidoService.confirmarEntregaAoTitularAdmin(id, dto)).build();
    }

    @POST @Path("/pedidos/{id}/estorno")
    public Response estornar(@PathParam("id") Long id, @NotNull @Valid EstornarPedidoDTO dto) {
        return Response.ok(pedidoService.estornarPedidoAdmin(id, dto)).build();
    }
}
