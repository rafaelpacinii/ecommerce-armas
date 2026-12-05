package br.unitins.tp2.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import br.unitins.tp2.dto.CatalogoDTOs.*;
import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.dto.PageResponse;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.mapper.ResponseMappers;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.*;
import io.quarkus.panache.common.Page;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

@ApplicationScoped
public class CatalogoService {

    @Inject ArmaRepository armaRepository;
    @Inject MarcaRepository marcaRepository;
    @Inject CategoriaArmaRepository categoriaRepository;
    @Inject CalibreRepository calibreRepository;
    @Inject UnidadeRetiradaRepository unidadeRetiradaRepository;
    @Inject TransportadoraPceRepository transportadoraPceRepository;

    public PageResponse<ArmaResponseDTO> pesquisarCatalogo(
            String busca, Long marcaId, Long categoriaId, Long calibreId,
            Integer especieId, Integer classificacaoLegalId, Integer funcionamentoId,
            BigDecimal precoMin, BigDecimal precoMax, Boolean emEstoque,
            Boolean destaque, String ordenar, int page, int size) {

        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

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

        String orderClause = switch (ordenar == null ? "recentes" : ordenar) {
            case "menor-preco" -> " ORDER BY a.preco ASC, a.id DESC";
            case "maior-preco" -> " ORDER BY a.preco DESC, a.id DESC";
            case "nome" -> " ORDER BY a.nome ASC, a.id ASC";
            default -> " ORDER BY a.destaque DESC, a.ordemDestaque ASC NULLS LAST, a.id DESC";
        };

        long total = armaRepository.count(jpql.toString(), params);
        List<ArmaResponseDTO> itens = armaRepository.find("SELECT a " + jpql + orderClause, params)
                .page(Page.of(safePage, safeSize))
                .list()
                .stream()
                .map(ResponseMappers::toArma)
                .toList();

        return PageResponse.of(itens, safePage, safeSize, total);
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
}
