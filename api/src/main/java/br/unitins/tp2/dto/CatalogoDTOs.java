package br.unitins.tp2.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public final class CatalogoDTOs {
    private CatalogoDTOs() {}

    public record PaisDTO(@NotBlank @Size(max = 100) String nome, @NotBlank @Pattern(regexp = "[A-Za-z]{2}") String siglaIso,
            @Pattern(regexp = "[0-9]+") @Size(max = 10) String codigoBacen) {}
    public record OpcaoEstoqueDTO(Long id, String nome, String sku) {}
    public record OpcoesCatalogoDTO(List<MarcaResponseDTO> marcas, List<CategoriaArmaResponseDTO> categorias,
            List<CalibreResponseDTO> calibres, List<PaisResponseDTO> paises, List<MaterialResponseDTO> materiais,
            List<AcabamentoResponseDTO> acabamentos, List<SistemaMiraResponseDTO> miras) {}

    public record PaisResponseDTO(Long id, String nome, String siglaIso, String codigoBacen) {}

    public record MarcaDTO(
            @NotNull Long paisOrigemId,
            @NotBlank @Size(max = 100) String nome,
            @NotBlank @Size(max = 150) String razaoSocial,
            String cnpj,
            @Size(max = 30) String numeroCrExercito,
            String logomarcaUrl,
            @Size(max = 1000) String descricao,
            @Size(max = 500) String siteOficial,
            @Email @Size(max = 254) String emailSuporte,
            String telefoneSuporte,
            Integer anoFundacao,
            @NotNull @Positive @jakarta.validation.constraints.Max(120) Integer garantiaPadraoMeses,
            @NotNull Boolean fabricanteNacional,
            @NotNull Boolean ativo,
            Long versao) {}

    public record MarcaResponseDTO(
            Long id, PaisResponseDTO paisOrigem, String nome, String razaoSocial,
            String cnpj, String numeroCrExercito, String logomarcaUrl, String descricao,
            String siteOficial, String emailSuporte, String telefoneSuporte,
            Integer anoFundacao, Integer garantiaPadraoMeses, Boolean fabricanteNacional,
            Boolean ativo, Long versao) {}

    public record CategoriaArmaDTO(
            @NotBlank @Size(max = 100) String nome, String slug, @Size(max = 500) String descricao,
            @NotNull Integer porteArmaId, @NotNull Integer ordemExibicao,
            @NotNull Boolean ativo, Long versao) {}

    public record CategoriaArmaResponseDTO(
            Long id, String nome, String slug, String descricao,
            EnumItemDTO porteArma, Integer ordemExibicao, Boolean ativo, Long versao) {}

    public record CalibreDTO(
            @NotBlank @Size(max = 40) String codigoNominal, @NotBlank @Size(max = 100) String nomeComercial,
            @Size(max = 60) String equivalenciaMetrica, @NotNull @Positive BigDecimal diametroNominalMm,
            BigDecimal comprimentoEstojoMm, @NotNull @Positive Integer energiaReferenciaJoules,
            Integer velocidadeReferenciaMs, @NotNull Integer tipoIgnicaoId,
            @NotNull Integer tipoAlmaCompativelId, @NotNull Integer classificacaoPadraoId,
            @Size(max = 500) String descricao, @NotNull Boolean ativo, Long versao) {}

    public record CalibreResponseDTO(
            Long id, String codigoNominal, String nomeComercial, String equivalenciaMetrica,
            BigDecimal diametroNominalMm, BigDecimal comprimentoEstojoMm,
            Integer energiaReferenciaJoules, Integer velocidadeReferenciaMs,
            EnumItemDTO tipoIgnicao, EnumItemDTO tipoAlmaCompativel,
            EnumItemDTO classificacaoPadrao, String descricao, Boolean ativo, Long versao) {}

    public record MaterialDTO(
            @NotBlank @Size(max = 100) String nome, @NotNull Integer categoriaMaterialId,
            @NotNull Boolean resistenciaCorrosaoAlta, @Size(max = 400) String descricao,
            @NotNull Boolean ativo, Long versao) {}

    public record MaterialResponseDTO(
            Long id, String nome, EnumItemDTO categoriaMaterial,
            Boolean resistenciaCorrosaoAlta, String descricao, Boolean ativo, Long versao) {}

    public record AcabamentoDTO(
            @NotBlank @Size(max = 100) String nome, @NotBlank @Size(max = 50) String corPredominante,
            @NotBlank @Size(max = 80) String tipoTratamento, @NotNull Boolean resistenteAbrasao,
            @NotNull Boolean ativo, Long versao) {}

    public record AcabamentoResponseDTO(
            Long id, String nome, String corPredominante, String tipoTratamento,
            Boolean resistenteAbrasao, Boolean ativo, Long versao) {}

    public record SistemaMiraDTO(
            @NotBlank @Size(max = 100) String modelo, @NotBlank @Size(max = 100) String fabricante,
            @NotNull Integer tipoMiraId, @NotNull Boolean compativelRedDot,
            @Size(max = 80) String padraoFootprintOptico, @NotNull Boolean ativo, Long versao) {}

    public record SistemaMiraResponseDTO(
            Long id, String modelo, String fabricante, EnumItemDTO tipoMira,
            Boolean compativelRedDot, String padraoFootprintOptico, Boolean ativo, Long versao) {}

    public record ImagemArmaDTO(
            @NotBlank String url, @NotBlank String textoAlternativo,
            @NotNull @PositiveOrZero Integer ordem, @NotNull Boolean capa) {}

    public record ImagemArmaResponseDTO(
            Long id, String url, String textoAlternativo, Integer ordem, Boolean capa) {}

    public interface Edicao extends jakarta.validation.groups.Default {}

    public record MovimentoDTO(Integer statusAnterior, Integer statusNovo, Long pedidoId, Long adminId,
            String motivo, java.time.Instant ocorridoEm) {}

    public record ArmaDTO(
            @NotNull Long marcaId, @NotNull Long categoriaId, @NotNull Long calibreId,
            @NotNull Long paisFabricacaoId, @NotNull Long materialArmacaoId,
            @NotNull Long materialCanoFerrolhoId, @NotNull Long acabamentoId,
            Long sistemaMiraId, @NotBlank @Size(max = 50) String sku, @NotBlank @Size(max = 160) String nome,
            @NotBlank @Size(max = 100) String modeloComercial, @NotBlank String descricao,
            @NotNull Integer especieId, @NotNull Integer classificacaoLegalId,
            @NotNull Integer regimeFuncionamentoId, @NotNull Integer sistemaAcaoId,
            @NotNull Integer tipoAlimentacaoId, @NotNull Integer tipoAlmaId,
            Integer quantidadeRaias, @NotNull Integer sentidoRaiasId,
            @NotNull @Positive Integer capacidadeTiros,
            @NotNull @PositiveOrZero Integer quantidadeCarregadoresInclusos,
            @NotNull @Positive BigDecimal comprimentoCanoMm, @NotBlank @Size(max = 20) String comprimentoCanoPol,
            @NotNull @Positive BigDecimal comprimentoTotalMm, BigDecimal alturaMm, BigDecimal larguraMm,
            @NotNull @Positive BigDecimal pesoDesmuniciadaGramas, Integer pesoGatilhoGf,
            @NotNull Boolean possuiTrilhoPicatinny, @NotNull Integer destrezaId,
            String codigoProdutoPce, @NotBlank @Size(max = 12) String codigoNcm,
            @NotNull @Positive BigDecimal preco,
            @Positive @jakarta.validation.constraints.Max(120) Integer garantiaMeses, @NotNull Boolean destaque, Integer ordemDestaque,
            @NotNull Boolean ativo, List<Integer> mecanismosSegurancaIds,
            List<Integer> perfisHabilitadosIds, List<ImagemArmaDTO> imagens, @NotNull(groups = Edicao.class) Long versao) {}

    public record ArmaResponseDTO(
            Long id, String sku, String nome, String modeloComercial, String descricao,
            MarcaResponseDTO marca, CategoriaArmaResponseDTO categoria,
            CalibreResponseDTO calibre, PaisResponseDTO paisFabricacao,
            MaterialResponseDTO materialArmacao, MaterialResponseDTO materialCanoFerrolho,
            AcabamentoResponseDTO acabamento, SistemaMiraResponseDTO sistemaMira,
            EnumItemDTO especie, EnumItemDTO classificacaoLegal,
            EnumItemDTO regimeFuncionamento, EnumItemDTO sistemaAcao,
            EnumItemDTO tipoAlimentacao, EnumItemDTO tipoAlma,
            Integer quantidadeRaias, EnumItemDTO sentidoRaias,
            Integer capacidadeTiros, Integer quantidadeCarregadoresInclusos,
            BigDecimal comprimentoCanoMm, String comprimentoCanoPol,
            BigDecimal comprimentoTotalMm, BigDecimal alturaMm, BigDecimal larguraMm,
            BigDecimal pesoDesmuniciadaGramas, Integer pesoGatilhoGf,
            Boolean possuiTrilhoPicatinny, EnumItemDTO destreza,
            String codigoProdutoPce, String codigoNcm, BigDecimal preco,
            Integer quantidadeEstoque, boolean disponivelEmEstoque,
            Integer garantiaMeses, Boolean destaque, Integer ordemDestaque,
            Boolean ativo, List<EnumItemDTO> mecanismosSeguranca,
            List<EnumItemDTO> perfisHabilitados, List<ImagemArmaResponseDTO> imagens,
            Long versao) {}

    public record ExemplarArmaDTO(
            @NotNull Long armaId, @NotBlank @Size(max = 60) String numeroSerie, @Size(max = 60) String codigoRastreioSinar,
            @NotBlank @Size(max = 50) String loteFabricacao, @NotNull @jakarta.validation.constraints.Min(1900) @jakarta.validation.constraints.Max(2100) Integer anoFabricacao,
            String notaFiscalEntrada, @Size(max = 60) String localizacaoCofreLoja,
            @NotNull @jakarta.validation.constraints.Min(1) @jakarta.validation.constraints.Max(5) Integer statusExemplarId, @NotNull LocalDate dataEntradaEstoque, String motivo, @NotNull(groups = Edicao.class) Long versao) {}

    public record ExemplarArmaResponseDTO(
            Long id, Long armaId, String armaSku, String armaNome, String numeroSerie,
            String codigoRastreioSinar, String loteFabricacao, Integer anoFabricacao,
            String notaFiscalEntrada, String localizacaoCofreLoja,
            EnumItemDTO statusExemplar, LocalDate dataEntradaEstoque, Long versao) {}

    public record CatalogoFacetasResponseDTO(
            List<MarcaResponseDTO> marcas,
            List<CategoriaArmaResponseDTO> categorias,
            List<CalibreResponseDTO> calibres,
            List<EnumItemDTO> especies,
            List<EnumItemDTO> classificacoesLegais,
            List<EnumItemDTO> regimesFuncionamento,
            BigDecimal precoMinimo,
            BigDecimal precoMaximo) {}

    public record CriarAvaliacaoArmaDTO(
            Long pedidoId,
            @NotNull @jakarta.validation.constraints.Min(1) @jakarta.validation.constraints.Max(5) Integer nota,
            String titulo,
            @NotBlank String comentario) {}

    public record AvaliacaoArmaResponseDTO(
            Long id,
            Long armaId,
            Integer nota,
            String titulo,
            String comentario,
            java.time.LocalDateTime criadoEm) {}

    public record AvaliacoesArmaResumoResponseDTO(
            Long armaId,
            double mediaNotas,
            long totalAvaliacoes,
            List<AvaliacaoArmaResponseDTO> avaliacoes) {}
}
