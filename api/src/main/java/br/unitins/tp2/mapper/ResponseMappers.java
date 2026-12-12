package br.unitins.tp2.mapper;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import br.unitins.tp2.dto.CatalogoDTOs.*;
import br.unitins.tp2.dto.EnumItemDTO;
import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.model.*;

public final class ResponseMappers {
    private ResponseMappers() {}

    public static EnumItemDTO enumDto(Integer id, String name, String label) {
        return id == null ? null : new EnumItemDTO(id, name, label);
    }

    public static PaisResponseDTO toPais(Pais p) {
        return p == null ? null : new PaisResponseDTO(p.getId(), p.getNome(), p.getSiglaIso(), p.getCodigoBacen());
    }

    public static MarcaResponseDTO toMarca(Marca m) {
        return m == null ? null : new MarcaResponseDTO(
                m.getId(), toPais(m.getPaisOrigem()), m.getNome(), m.getRazaoSocial(),
                m.getCnpj(), m.getNumeroCrExercito(), m.getLogomarcaUrl(), m.getDescricao(),
                m.getSiteOficial(), m.getEmailSuporte(), m.getTelefoneSuporte(),
                m.getAnoFundacao(), m.getGarantiaPadraoMeses(), m.getFabricanteNacional(),
                m.getAtivo(), m.getVersao());
    }

    public static CategoriaArmaResponseDTO toCategoria(CategoriaArma c) {
        return c == null ? null : new CategoriaArmaResponseDTO(
                c.getId(), c.getNome(), c.getSlug(), c.getDescricao(),
                c.getPorteArma() == null ? null : enumDto(c.getPorteArma().getId(), c.getPorteArma().name(), c.getPorteArma().getLabel()),
                c.getOrdemExibicao(), c.getAtivo(), c.getVersao());
    }

    public static CalibreResponseDTO toCalibre(Calibre c) {
        return c == null ? null : new CalibreResponseDTO(
                c.getId(), c.getCodigoNominal(), c.getNomeComercial(), c.getEquivalenciaMetrica(),
                c.getDiametroNominalMm(), c.getComprimentoEstojoMm(), c.getEnergiaReferenciaJoules(),
                c.getVelocidadeReferenciaMs(),
                enumDto(c.getTipoIgnicao().getId(), c.getTipoIgnicao().name(), c.getTipoIgnicao().getLabel()),
                enumDto(c.getTipoAlmaCompativel().getId(), c.getTipoAlmaCompativel().name(), c.getTipoAlmaCompativel().getLabel()),
                enumDto(c.getClassificacaoPadrao().getId(), c.getClassificacaoPadrao().name(), c.getClassificacaoPadrao().getLabel()),
                c.getDescricao(), c.getAtivo(), c.getVersao());
    }

    public static MaterialResponseDTO toMaterial(MaterialConstrucao m) {
        return m == null ? null : new MaterialResponseDTO(
                m.getId(), m.getNome(),
                enumDto(m.getCategoriaMaterial().getId(), m.getCategoriaMaterial().name(), m.getCategoriaMaterial().getLabel()),
                m.getResistenciaCorrosaoAlta(), m.getDescricao(), m.getAtivo(), m.getVersao());
    }

    public static AcabamentoResponseDTO toAcabamento(AcabamentoSuperficial a) {
        return a == null ? null : new AcabamentoResponseDTO(
                a.getId(), a.getNome(), a.getCorPredominante(), a.getTipoTratamento(),
                a.getResistenteAbrasao(), a.getAtivo(), a.getVersao());
    }

    public static SistemaMiraResponseDTO toMira(SistemaMira s) {
        return s == null ? null : new SistemaMiraResponseDTO(
                s.getId(), s.getModelo(), s.getFabricante(),
                enumDto(s.getTipoMira().getId(), s.getTipoMira().name(), s.getTipoMira().getLabel()),
                s.getCompativelRedDot(), s.getPadraoFootprintOptico(), s.getAtivo(), s.getVersao());
    }

    public static ArmaResponseDTO toArma(Arma a) {
        List<EnumItemDTO> segs = a.getMecanismosSeguranca().stream()
                .sorted(Comparator.comparing(MecanismoSeguranca::getId))
                .map(s -> enumDto(s.getId(), s.name(), s.getLabel()))
                .toList();
        List<EnumItemDTO> perfis = a.getPerfisHabilitados().stream()
                .sorted(Comparator.comparing(CategoriaAdquirente::getId))
                .map(p -> enumDto(p.getId(), p.name(), p.getLabel()))
                .toList();
        List<ImagemArmaResponseDTO> imgs = a.getImagens().stream()
                .map(i -> new ImagemArmaResponseDTO(i.getId(), i.getUrl(), i.getTextoAlternativo(), i.getOrdem(), i.getCapa()))
                .toList();
        return new ArmaResponseDTO(
                a.getId(), a.getSku(), a.getNome(), a.getModeloComercial(), a.getDescricao(),
                toMarca(a.getMarca()), toCategoria(a.getCategoria()), toCalibre(a.getCalibre()),
                toPais(a.getPaisFabricacao()), toMaterial(a.getMaterialArmacao()),
                toMaterial(a.getMaterialCanoFerrolho()), toAcabamento(a.getAcabamento()),
                toMira(a.getSistemaMira()),
                enumDto(a.getEspecie().getId(), a.getEspecie().name(), a.getEspecie().getLabel()),
                enumDto(a.getClassificacaoLegal().getId(), a.getClassificacaoLegal().name(), a.getClassificacaoLegal().getLabel()),
                enumDto(a.getRegimeFuncionamento().getId(), a.getRegimeFuncionamento().name(), a.getRegimeFuncionamento().getLabel()),
                enumDto(a.getSistemaAcao().getId(), a.getSistemaAcao().name(), a.getSistemaAcao().getLabel()),
                enumDto(a.getTipoAlimentacao().getId(), a.getTipoAlimentacao().name(), a.getTipoAlimentacao().getLabel()),
                enumDto(a.getTipoAlma().getId(), a.getTipoAlma().name(), a.getTipoAlma().getLabel()),
                a.getQuantidadeRaias(),
                enumDto(a.getSentidoRaias().getId(), a.getSentidoRaias().name(), a.getSentidoRaias().getLabel()),
                a.getCapacidadeTiros(), a.getQuantidadeCarregadoresInclusos(),
                a.getComprimentoCanoMm(), a.getComprimentoCanoPol(), a.getComprimentoTotalMm(),
                a.getAlturaMm(), a.getLarguraMm(), a.getPesoDesmuniciadaGramas(), a.getPesoGatilhoGf(),
                a.getPossuiTrilhoPicatinny(),
                enumDto(a.getDestreza().getId(), a.getDestreza().name(), a.getDestreza().getLabel()),
                a.getCodigoProdutoPce(), a.getCodigoNcm(), a.getPreco(), a.getQuantidadeEstoque(),
                a.getQuantidadeEstoque() != null && a.getQuantidadeEstoque() > 0,
                a.getGarantiaMeses(), a.getDestaque(), a.getOrdemDestaque(), a.getAtivo(),
                segs, perfis, imgs, a.getVersao());
    }

    public static ExemplarArmaResponseDTO toExemplar(ExemplarArma e) {
        return new ExemplarArmaResponseDTO(
                e.getId(), e.getArma().getId(), e.getArma().getSku(), e.getArma().getNome(),
                e.getNumeroSerie(), e.getCodigoRastreioSinar(), e.getLoteFabricacao(),
                e.getAnoFabricacao(), e.getNotaFiscalEntrada(), e.getLocalizacaoCofreLoja(),
                enumDto(e.getStatusExemplar().getId(), e.getStatusExemplar().name(), e.getStatusExemplar().getLabel()),
                e.getDataEntradaEstoque(), e.getVersao());
    }

    public static EstadoResponseDTO toEstado(Estado e) {
        return new EstadoResponseDTO(e.getId(), e.getNome(), e.getSigla(),
                enumDto(e.getRegiao().getId(), e.getRegiao().name(), e.getRegiao().getLabel()));
    }

    public static MunicipioResponseDTO toMunicipio(Municipio m) {
        return new MunicipioResponseDTO(m.getId(), m.getNome(), m.getCodigoIbge(), m.getEstado().getSigla());
    }

    public static EnderecoResponseDTO toEndereco(Endereco e) {
        return new EnderecoResponseDTO(
                e.getId(), e.getApelido(), e.getDestinatario(), e.getCep(), e.getLogradouro(),
                e.getNumero(), e.getComplemento(), e.getBairro(), toMunicipio(e.getMunicipio()),
                enumDto(e.getTipoEndereco().getId(), e.getTipoEndereco().name(), e.getTipoEndereco().getLabel()),
                e.getPossuiCofreHomologado(), e.getPrincipal());
    }

    public static CredencialResponseDTO toCredencial(CredencialHabilitacao c) {
        return new CredencialResponseDTO(
                c.getId(),
                enumDto(c.getTipoCredencial().getId(), c.getTipoCredencial().name(), c.getTipoCredencial().getLabel()),
                c.getNumeroCredencial(),
                enumDto(c.getOrgaoEmissor().getId(), c.getOrgaoEmissor().name(), c.getOrgaoEmissor().getLabel()),
                c.getUfOuRegiaoMilitar(), c.getDataEmissao(), c.getDataValidade(),
                c.getPossuiDeclaracaoSegurancaAcervo(), c.getPrincipal(),
                enumDto(c.getStatusValidacao().getId(), c.getStatusValidacao().name(), c.getStatusValidacao().getLabel()));
    }

    public static ClienteResponseDTO toCliente(Cliente c) {
        LocalDate hoje = LocalDate.now();
        return new ClienteResponseDTO(
                c.getId(), c.getNomeCompleto(),
                c.getUsuario() != null ? c.getUsuario().getEmailLogin() : null,
                c.getCpf(), c.getRgNumero(), c.getRgOrgaoExpedidor(),
                c.getRgUf() != null ? c.getRgUf().getSigla() : null,
                c.getDataNascimento(), c.getNomeMae(), c.getOcupacaoLicita(),
                enumDto(c.getCategoriaAdquirente().getId(), c.getCategoriaAdquirente().name(), c.getCategoriaAdquirente().getLabel()),
                c.possuiIdadeMinimaLegal(hoje),
                c.getTelefones().stream().map(t -> new TelefoneResponseDTO(
                        t.getId(), t.getDdd(), t.getNumero(),
                        enumDto(t.getTipoTelefone().getId(), t.getTipoTelefone().name(), t.getTipoTelefone().getLabel()),
                        t.getPrincipal())).toList(),
                c.getCredenciais().stream().map(ResponseMappers::toCredencial).toList(),
                c.getEnderecos().stream().map(ResponseMappers::toEndereco).toList(),
                c.getAtivo(), c.getVersao());
    }

    public static TransportadoraPceResponseDTO toTransportadora(TransportadoraPce t) {
        LocalDate hoje = LocalDate.now();
        List<String> ufs = t.getEstadosAtendidos().stream()
                .map(Estado::getSigla).sorted().toList();
        return new TransportadoraPceResponseDTO(
                t.getId(), t.getRazaoSocial(), t.getNomeFantasia(), t.getCnpj(),
                t.getNumeroCrExercito(), t.getValidadeCrExercito(),
                t.getValidadeCrExercito() != null && !t.getValidadeCrExercito().isBefore(hoje),
                t.getRegiaoMilitarVinculacao(),
                enumDto(t.getModalTransporte().getId(), t.getModalTransporte().name(), t.getModalTransporte().getLabel()),
                t.getCodigoHomologacaoAnac(), t.getPlanoSegurancaAprovado(),
                t.getRastreamentoSatelitalAtivo(), t.getUrlRastreioPadrao(),
                t.getValorBaseFrete(), t.getAliquotaSeguroPercentual(),
                t.getPrazoMedioDiasUteis(), ufs, t.getAtivo(), t.getVersao());
    }

    public static UnidadeRetiradaResponseDTO toUnidade(UnidadeRetirada u) {
        return new UnidadeRetiradaResponseDTO(
                u.getId(), u.getCodigoUnidade(), u.getNome(),
                enumDto(u.getTipoUnidade().getId(), u.getTipoUnidade().name(), u.getTipoUnidade().getLabel()),
                u.getCnpj(), u.getNumeroCrExercito(), u.getSiglaIataAeroporto(),
                u.getTelefoneContato(), u.getEmailContato(), u.getHorarioAtendimento(),
                u.getCep(), u.getLogradouro(), u.getNumero(), u.getComplemento(),
                u.getBairro(), toMunicipio(u.getMunicipio()),
                u.getTaxaOperacionalRetirada(), u.getPrazoDisponibilizacaoDias(),
                u.getAtivo(), u.getVersao());
    }

    public static PedidoResponseDTO toPedido(Pedido p) {
        return toPedido(p, false);
    }

    public static PedidoResponseDTO toPedido(Pedido p, boolean incluirReservas) {
        EnderecoGuardaSnapshot eg = p.getEnderecoGuarda();
        EnderecoGuardaResponseDTO egDto = eg == null ? null : new EnderecoGuardaResponseDTO(
                eg.getDestinatarioTitular(), eg.getCpfTitular(), eg.getCep(),
                eg.getLogradouro(), eg.getNumero(), eg.getComplemento(),
                eg.getBairro(), eg.getMunicipio(), eg.getUf());

        ProcessoConformidade pc = p.getConformidade();
        ProcessoConformidadeResponseDTO pcDto = pc == null ? null : new ProcessoConformidadeResponseDTO(
                pc.getId(), pc.getProtocoloInterno(),
                enumDto(pc.getOrgaoRegulador().getId(), pc.getOrgaoRegulador().name(), pc.getOrgaoRegulador().getLabel()),
                enumDto(pc.getFaseAtual().getId(), pc.getFaseAtual().name(), pc.getFaseAtual().getLabel()),
                pc.getProtocoloVenda48h(), pc.getVendaComunicadaEm(), pc.getPrazoLimite48h(),
                pc.getAprovadoEntregaEm(), pc.getParecerGeral(),
                pc.getDocumentos().stream().map(d -> new DocumentoConformidadeResponseDTO(
                        d.getId(),
                        enumDto(d.getTipoDocumento().getId(), d.getTipoDocumento().name(), d.getTipoDocumento().getLabel()),
                        d.getNumeroDocumento(),
                        enumDto(d.getOrgaoEmissor().getId(), d.getOrgaoEmissor().name(), d.getOrgaoEmissor().getLabel()),
                        d.getUfEmissora(), d.getDataEmissao(), d.getDataValidade(),
                        d.getArquivoUrl(), d.getNomeArquivo(),
                        enumDto(d.getStatusValidacao().getId(), d.getStatusValidacao().name(), d.getStatusValidacao().getLabel()),
                        d.getMotivoRejeicao(), d.getSubmetidoEm(), d.getAvaliadoEm())).toList());

        NotaFiscalPedido nf = p.getNotaFiscal();
        NotaFiscalResponseDTO nfDto = nf == null ? null : new NotaFiscalResponseDTO(
                nf.getId(), nf.getNumeroNota(), nf.getSerieNota(), nf.getChaveAcessoNfe(),
                nf.getCfop(), nf.getValorProdutos(), nf.getValorTotalNota(), nf.getEmitidaEm(), nf.getDanfeUrl(),
                p.getItens().stream().flatMap(i -> i.getExemplaresAlocados().stream())
                        .anyMatch(a -> a.getEncerradoEm() != null));

        return new PedidoResponseDTO(
                p.getId(), p.getCodigoPedido(), p.getChaveCheckout(),
                p.getCliente().getId(), p.getCliente().getNomeCompleto(), p.getCliente().getCpf(),
                enumDto(p.getStatus().getId(), p.getStatus().name(), p.getStatus().getLabel()),
                enumDto(p.getModalidadeEntrega().getId(), p.getModalidadeEntrega().name(), p.getModalidadeEntrega().getLabel()),
                p.getSubtotal(), p.getValorDesconto(), p.getCodigoCupomSnapshot(),
                p.getFrete(), p.getValorSeguroPce(), p.getTotal(), p.getPrazoEstimadoDiasUteis(),
                p.getTransportadoraSnapshot(), p.getUnidadeRetiradaSnapshot(), p.getCodigoRastreio(),
                p.getCriadoEm(), p.getExpiraPagamentoEm(), p.getPagoEm(), p.getLiberadoLogisticaEm(),
                p.getEntregueEm(), p.getRecebedorNomeTitular(), p.getEstornadoEm(),
                p.getMotivoCancelamentoEstorno(), egDto,
                p.getItens().stream().map(i -> new ItemPedidoResponseDTO(
                        i.getId(), i.getArma().getId(), i.getSkuSnapshot(), i.getNomeArmaSnapshot(),
                        i.getModeloSnapshot(), i.getMarcaSnapshot(), i.getCalibreSnapshot(),
                        enumDto(i.getClassificacaoLegalSnapshot().getId(), i.getClassificacaoLegalSnapshot().name(), i.getClassificacaoLegalSnapshot().getLabel()),
                        i.getAcabamentoSnapshot(), i.getQuantidade(), i.getPrecoUnitario(), i.getSubtotal(),
                        i.getExemplaresAlocados().stream().map(AlocacaoExemplarPedido::getNumeroSerieSnapshot).toList(),
                        incluirReservas ? i.getReservas().stream().map(ExemplarArma::getNumeroSerie).toList() : List.of())).toList(),
                pcDto, nfDto,
                p.getGuiasTrafego().stream().map(g -> new GuiaTrafegoResponseDTO(
                        g.getId(), g.getNumeroGuia(),
                        enumDto(g.getTipoGuia().getId(), g.getTipoGuia().name(), g.getTipoGuia().getLabel()),
                        enumDto(g.getOrgaoEmissor().getId(), g.getOrgaoEmissor().name(), g.getOrgaoEmissor().getLabel()),
                        g.getCodigoVerificacao(), g.getOrigemTrajeto(), g.getDestinoAcervo(),
                        g.getNumerosSerieAcobertados(), g.getValidaDe(), g.getValidaAte(),
                        g.getArmaDesmuniciadaConfirmada(), g.getArquivoGuiaUrl(), g.getConferidaEm())).toList(),
                p.getPagamentos().stream().map(pg -> new PagamentoResponseDTO(
                        pg.getId(), pg.getChaveIdempotencia(),
                        enumDto(pg.getProvedor().getId(), pg.getProvedor().name(), pg.getProvedor().getLabel()),
                        enumDto(pg.getForma().getId(), pg.getForma().name(), pg.getForma().getLabel()),
                        enumDto(pg.getStatus().getId(), pg.getStatus().name(), pg.getStatus().getLabel()),
                        pg.getValor(), pg.getValorCentavos(), pg.getMoeda(),
                        pg.getStripePaymentIntentId(), null, pg.getStripeCheckoutUrl(),
                        pg.getBandeiraCartao(), pg.getUltimosQuatroDigitos(),
                        pg.getComprovanteUrl(), pg.getProcessadoEm(), pg.getEstornadoEm())).toList(),
                p.getEventos().stream().map(ev -> new EventoPedidoResponseDTO(
                        ev.getId(),
                        enumDto(ev.getStatus().getId(), ev.getStatus().name(), ev.getStatus().getLabel()),
                        ev.getOcorridoEm(), etapaEvento(ev.getEtapa()), descricaoEvento(ev.getDescricao()))).toList(),
                p.getVersao());
    }

    private static String etapaEvento(String etapa) {
        if ("PAGAMENTO_FILA".equals(etapa)) {
            return "Pagamento encaminhado";
        }
        if ("ESTOQUE_FILA".equals(etapa)) {
            return "Estoque conferido";
        }
        return etapa;
    }

    private static String descricaoEvento(String descricao) {
        if ("Pagamento fictício confirmado pela sandbox Stripe.".equals(descricao)) {
            return "Pagamento confirmado via Stripe.";
        }
        if (descricao != null && descricao.startsWith("Guia acadêmica ")) {
            return "Guia " + descricao.substring("Guia acadêmica ".length());
        }
        return descricao;
    }
}
