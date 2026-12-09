package br.unitins.tp2.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import br.unitins.tp2.dto.CatalogoDTOs.*;
import br.unitins.tp2.dto.EnumItemDTO;
import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.dto.PageResponse;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.mapper.ResponseMappers;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.*;
import io.quarkus.panache.common.Page;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class CatalogoService {

    @Inject ArmaRepository armaRepository;
    @Inject MarcaRepository marcaRepository;
    @Inject CategoriaArmaRepository categoriaRepository;
    @Inject CalibreRepository calibreRepository;
    @Inject UnidadeRetiradaRepository unidadeRetiradaRepository;
    @Inject TransportadoraPceRepository transportadoraPceRepository;
    @Inject AvaliacaoArmaRepository avaliacaoRepository;
    @Inject PedidoRepository pedidoRepository;
    @Inject AuthService authService;

    public PageResponse<ArmaResponseDTO> pesquisarCatalogo(
            String busca, Long marcaId, Long categoriaId, Long calibreId,
            Integer especieId, Integer classificacaoLegalId, Integer funcionamentoId,
            BigDecimal precoMin, BigDecimal precoMax, Boolean emEstoque,
            Boolean destaque, String ordenar, int page, int size) {

        PageResponse.validarPagina(page, size);
        if ((precoMin != null && precoMin.signum() < 0)
                || (precoMax != null && precoMax.signum() < 0)
                || (precoMin != null && precoMax != null && precoMin.compareTo(precoMax) > 0)) {
            throw new ValidationException("preco", "A faixa de preço é inválida (o mínimo não pode superar o máximo).");
        }

        StringBuilder jpql = new StringBuilder(
                "FROM Arma a WHERE a.ativo = true AND a.marca.ativo = true AND a.categoria.ativo = true AND a.calibre.ativo = true");
        Map<String, Object> params = new HashMap<>();

        if (busca != null && !busca.isBlank()) {
            jpql.append(" AND (LOWER(a.nome) LIKE :q OR LOWER(a.modeloComercial) LIKE :q OR LOWER(a.sku) LIKE :q OR LOWER(a.marca.nome) LIKE :q)");
            params.put("q", "%" + busca.strip().toLowerCase(Locale.ROOT) + "%");
        }
        if (marcaId != null) { jpql.append(" AND a.marca.id = :marcaId"); params.put("marcaId", marcaId); }
        if (categoriaId != null) { jpql.append(" AND a.categoria.id = :categoriaId"); params.put("categoriaId", categoriaId); }
        if (calibreId != null) { jpql.append(" AND a.calibre.id = :calibreId"); params.put("calibreId", calibreId); }
        if (especieId != null) { jpql.append(" AND a.especie = :especie"); params.put("especie", EspecieArma.valueOf(especieId)); }
        if (classificacaoLegalId != null) {
            jpql.append(" AND a.classificacaoLegal = :classLeg");
            params.put("classLeg", ClassificacaoLegalPce.valueOf(classificacaoLegalId));
        }
        if (funcionamentoId != null) {
            jpql.append(" AND a.regimeFuncionamento = :func");
            params.put("func", RegimeFuncionamento.valueOf(funcionamentoId));
        }
        if (precoMin != null) { jpql.append(" AND a.preco >= :precoMin"); params.put("precoMin", precoMin); }
        if (precoMax != null) { jpql.append(" AND a.preco <= :precoMax"); params.put("precoMax", precoMax); }
        if (Boolean.TRUE.equals(emEstoque)) { jpql.append(" AND a.quantidadeEstoque > 0"); }
        if (Boolean.TRUE.equals(destaque)) { jpql.append(" AND a.destaque = true"); }

        String orderClause = switch (ordenar == null || ordenar.isBlank() ? "recentes" : ordenar) {
            case "menor-preco" -> " ORDER BY a.preco ASC, a.id DESC";
            case "maior-preco" -> " ORDER BY a.preco DESC, a.id DESC";
            case "nome" -> " ORDER BY a.nome ASC, a.id ASC";
            case "recentes" -> " ORDER BY a.destaque DESC, a.ordemDestaque ASC NULLS LAST, a.id DESC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };

        long total = armaRepository.count(jpql.toString(), params);
        page = PageResponse.limitarPagina(page, size, total);
        List<ArmaResponseDTO> itens = armaRepository.find("SELECT a " + jpql + orderClause, params)
                .page(Page.of(page, size))
                .list()
                .stream()
                .map(ResponseMappers::toArma)
                .toList();

        return PageResponse.of(itens, page, size, total);
    }

    public List<ArmaResponseDTO> listarDestaques() {
        return armaRepository.find(
                "ativo = true AND marca.ativo = true AND categoria.ativo = true AND destaque = true ORDER BY ordemDestaque ASC NULLS LAST, id DESC")
                .page(Page.ofSize(8))
                .list()
                .stream()
                .map(ResponseMappers::toArma)
                .toList();
    }

    public ArmaResponseDTO buscarDetalhePublico(Long id) {
        Arma a = armaRepository.findByIdOptional(id)
                .filter(arma -> Boolean.TRUE.equals(arma.getAtivo())
                        && Boolean.TRUE.equals(arma.getMarca().getAtivo())
                        && Boolean.TRUE.equals(arma.getCategoria().getAtivo()))
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada no catálogo público."));
        return ResponseMappers.toArma(a);
    }

    public CatalogoFacetasResponseDTO obterFacetas() {
        List<MarcaResponseDTO> marcas = marcaRepository.find("ativo = true ORDER BY nome ASC")
                .list().stream().map(ResponseMappers::toMarca).toList();
        List<CategoriaArmaResponseDTO> categorias = categoriaRepository.find("ativo = true ORDER BY ordemExibicao ASC, nome ASC")
                .list().stream().map(ResponseMappers::toCategoria).toList();
        List<CalibreResponseDTO> calibres = calibreRepository.find("ativo = true ORDER BY codigoNominal ASC")
                .list().stream().map(ResponseMappers::toCalibre).toList();

        BigDecimal min = armaRepository.getEntityManager()
                .createQuery("SELECT COALESCE(MIN(a.preco), 0) FROM Arma a WHERE a.ativo = true", BigDecimal.class)
                .getSingleResult();
        BigDecimal max = armaRepository.getEntityManager()
                .createQuery("SELECT COALESCE(MAX(a.preco), 0) FROM Arma a WHERE a.ativo = true", BigDecimal.class)
                .getSingleResult();

        return new CatalogoFacetasResponseDTO(
                marcas, categorias, calibres,
                Arrays.stream(EspecieArma.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList(),
                Arrays.stream(ClassificacaoLegalPce.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList(),
                Arrays.stream(RegimeFuncionamento.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList(),
                min, max);
    }

    public OpcoesLogisticaPceResponseDTO consultarOpcoesLogistica(String uf) {
        String sigla = uf == null || uf.isBlank() ? null : uf.strip().toUpperCase(Locale.ROOT);
        LocalDate hoje = LocalDate.now();

        List<UnidadeRetirada> todasUnidades = unidadeRetiradaRepository.find("ativo = true ORDER BY nome ASC").list();
        List<UnidadeRetiradaResponseDTO> lojasClubes = new ArrayList<>();
        List<UnidadeRetiradaResponseDTO> tecas = new ArrayList<>();

        for (UnidadeRetirada u : todasUnidades) {
            if (sigla != null && !u.getMunicipio().getEstado().getSigla().equalsIgnoreCase(sigla)
                    && u.getTipoUnidade() != TipoUnidadeRetirada.LOJA_FISICA_MATRIZ_FILIAL) {
                continue;
            }
            if (u.getTipoUnidade() == TipoUnidadeRetirada.TERMINAL_CARGAS_AEROPORTO_TECA) {
                tecas.add(ResponseMappers.toUnidade(u));
            } else {
                lojasClubes.add(ResponseMappers.toUnidade(u));
            }
        }

        List<TransportadoraPceResponseDTO> transportadoras = transportadoraPceRepository.find("ativo = true ORDER BY valorBaseFrete ASC")
                .list().stream()
                .filter(t -> !t.getValidadeCrExercito().isBefore(hoje) && Boolean.TRUE.equals(t.getPlanoSegurancaAprovado()))
                .filter(t -> sigla == null || t.getEstadosAtendidos().stream().anyMatch(e -> e.getSigla().equalsIgnoreCase(sigla)))
                .map(ResponseMappers::toTransportadora)
                .toList();

        return new OpcoesLogisticaPceResponseDTO(sigla, lojasClubes, tecas, transportadoras);
    }

    public Map<String, List<EnumItemDTO>> obterDominios() {
        Map<String, List<EnumItemDTO>> dominios = new LinkedHashMap<>();
        dominios.put("especies", Arrays.stream(EspecieArma.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("classificacoesLegais", Arrays.stream(ClassificacaoLegalPce.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("regimesFuncionamento", Arrays.stream(RegimeFuncionamento.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("sistemasAcao", Arrays.stream(SistemaAcaoGatilho.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposAlimentacao", Arrays.stream(TipoAlimentacao.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposAlma", Arrays.stream(TipoAlmaCano.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("sentidosRaias", Arrays.stream(SentidoRaias.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("destrezas", Arrays.stream(DestrezaEmpunhadura.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("mecanismosSeguranca", Arrays.stream(MecanismoSeguranca.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("categoriasAdquirente", Arrays.stream(CategoriaAdquirente.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("portesArma", Arrays.stream(PorteArma.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposIgnicao", Arrays.stream(TipoIgnicao.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("categoriasMaterial", Arrays.stream(CategoriaMaterial.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposMira", Arrays.stream(TipoMira.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("statusExemplares", Arrays.stream(StatusExemplarArma.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("modalidadesEntrega", Arrays.stream(ModalidadeEntregaPce.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("modaisTransporte", Arrays.stream(ModalTransportePce.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposUnidadeRetirada", Arrays.stream(TipoUnidadeRetirada.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposEndereco", Arrays.stream(TipoEnderecoCliente.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposTelefone", Arrays.stream(TipoTelefone.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposCredencial", Arrays.stream(TipoCredencialHabilitacao.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("orgaosReguladores", Arrays.stream(OrgaoRegulador.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposDocumentoLegal", Arrays.stream(TipoDocumentoLegal.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("statusValidacaoDocumento", Arrays.stream(StatusValidacaoDocumento.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("formasPagamento", Arrays.stream(FormaPagamento.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("statusPagamento", Arrays.stream(StatusPagamento.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("statusPedido", Arrays.stream(StatusPedido.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("fasesConformidade", Arrays.stream(FaseConformidadeLegal.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposGuiaTransito", Arrays.stream(TipoGuiaTransito.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        dominios.put("tiposDesconto", Arrays.stream(TipoDesconto.values()).map(e -> ResponseMappers.enumDto(e.getId(), e.name(), e.getLabel())).toList());
        return dominios;
    }

    public AvaliacoesArmaResumoResponseDTO listarAvaliacoesArma(Long armaId) {
        armaRepository.findByIdOptional(armaId)
                .filter(a -> Boolean.TRUE.equals(a.getAtivo()))
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada no catálogo público."));
        List<AvaliacaoArma> lista = avaliacaoRepository
                .find("arma.id = ?1 AND visivel = true ORDER BY id DESC", armaId)
                .list();
        double media = lista.isEmpty() ? 0.0
                : Math.round(lista.stream().mapToInt(AvaliacaoArma::getNota).average().orElse(0.0) * 10.0) / 10.0;
        List<AvaliacaoArmaResponseDTO> dtos = lista.stream()
                .map(av -> new AvaliacaoArmaResponseDTO(
                        av.getId(), av.getArma().getId(),
                        av.getNota(), av.getTitulo(),
                        av.getComentario(), av.getDataCadastro()))
                .toList();
        return new AvaliacoesArmaResumoResponseDTO(armaId, media, lista.size(), dtos);
    }

    public AvaliacoesArmaResumoResponseDTO resumirAvaliacoesArma(Long armaId) {
        armaRepository.findByIdOptional(armaId)
                .filter(a -> Boolean.TRUE.equals(a.getAtivo()))
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada no catálogo público."));
        Object[] totais = avaliacaoRepository.getEntityManager().createQuery(
                "select avg(a.nota), count(a) from AvaliacaoArma a where a.arma.id = :id and a.visivel = true",
                Object[].class).setParameter("id", armaId).getSingleResult();
        Double media = (Double) totais[0];
        return new AvaliacoesArmaResumoResponseDTO(armaId,
                media == null ? 0.0 : Math.round(media * 10.0) / 10.0,
                Math.toIntExact((Long) totais[1]), List.of());
    }

    public PageResponse<AvaliacaoArmaResponseDTO> paginaAvaliacoesArma(Long armaId, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "recentes" : ordenar) {
            case "recentes" -> "id DESC";
            case "maior-nota" -> "nota DESC, id DESC";
            case "menor-nota" -> "nota ASC, id DESC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        armaRepository.findByIdOptional(armaId)
                .filter(a -> Boolean.TRUE.equals(a.getAtivo()))
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada no catálogo público."));
        var consulta = avaliacaoRepository.find("arma.id = ?1 AND visivel = true ORDER BY " + ordem, armaId);
        long total = consulta.count();
        page = PageResponse.limitarPagina(page, size, total);
        var itens = consulta.page(page, size).list().stream()
                .map(av -> new AvaliacaoArmaResponseDTO(
                        av.getId(), av.getArma().getId(),
                        av.getNota(), av.getTitulo(),
                        av.getComentario(), av.getDataCadastro()))
                .toList();
        return PageResponse.of(itens, page, size, total);
    }

    @Transactional
    public AvaliacaoArmaResponseDTO criarAvaliacaoArma(Long armaId, CriarAvaliacaoArmaDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        Arma arma = armaRepository.findByIdOptional(armaId)
                .filter(a -> Boolean.TRUE.equals(a.getAtivo()))
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada."));

        Pedido pedido = null;
        if (dto.pedidoId() != null) {
            pedido = pedidoRepository.find("id = ?1 AND cliente.id = ?2", dto.pedidoId(), cliente.getId())
                    .firstResultOptional()
                    .orElseThrow(() -> new ResourceNotFoundException("Pedido informado não encontrado para o cliente."));
            boolean contemArma = pedido.getItens().stream().anyMatch(i -> i.getArma().getId().equals(armaId));
            if (!contemArma) {
                throw new ConflitoNegocioException("O pedido informado não contém a arma selecionada.");
            }
        } else {
            List<Pedido> pedidosCliente = pedidoRepository.find("cliente.id = ?1 ORDER BY id DESC", cliente.getId()).list();
            for (Pedido p : pedidosCliente) {
                if (p.getStatus() == StatusPedido.CANCELADO
                        || p.getStatus() == StatusPedido.EXPIRADO
                        || p.getStatus() == StatusPedido.REEMBOLSADO
                        || p.getStatus() == StatusPedido.AGUARDANDO_PAGAMENTO) {
                    continue;
                }
                if (p.getItens().stream().anyMatch(i -> i.getArma().getId().equals(armaId))) {
                    pedido = p;
                    break;
                }
            }
            if (pedido == null) {
                throw new ConflitoNegocioException(
                        "Apenas adquirentes com compra verificada desta arma podem publicar uma avaliação.");
            }
        }

        if (avaliacaoRepository.find("arma.id = ?1 AND cliente.id = ?2 AND pedido.id = ?3",
                armaId, cliente.getId(), pedido.getId()).firstResultOptional().isPresent()) {
            throw new ConflitoNegocioException("Você já publicou uma avaliação para esta arma neste pedido.");
        }

        AvaliacaoArma av = new AvaliacaoArma();
        av.setArma(arma);
        av.setCliente(cliente);
        av.setPedido(pedido);
        av.setNota(dto.nota());
        av.setTitulo(dto.titulo() == null ? null : dto.titulo().strip());
        av.setComentario(dto.comentario().strip());
        av.setVisivel(true);
        avaliacaoRepository.persist(av);

        return new AvaliacaoArmaResponseDTO(
                av.getId(), arma.getId(), av.getNota(), av.getTitulo(),
                av.getComentario(), av.getDataCadastro());
    }
}
