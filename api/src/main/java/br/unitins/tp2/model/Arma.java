package br.unitins.tp2.model;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import br.unitins.tp2.model.converterjpa.CategoriaAdquirenteConverter;
import br.unitins.tp2.model.converterjpa.MecanismoSegurancaConverter;
import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "arma")
public class Arma extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "marca_id", nullable = false)
    private Marca marca;

    @ManyToOne(optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private CategoriaArma categoria;

    @ManyToOne(optional = false)
    @JoinColumn(name = "calibre_id", nullable = false)
    private Calibre calibre;

    @ManyToOne(optional = false)
    @JoinColumn(name = "pais_fabricacao_id", nullable = false)
    private Pais paisFabricacao;

    @ManyToOne(optional = false)
    @JoinColumn(name = "material_armacao_id", nullable = false)
    private MaterialConstrucao materialArmacao;

    @ManyToOne(optional = false)
    @JoinColumn(name = "material_cano_ferrolho_id", nullable = false)
    private MaterialConstrucao materialCanoFerrolho;

    @ManyToOne(optional = false)
    @JoinColumn(name = "acabamento_id", nullable = false)
    private AcabamentoSuperficial acabamento;

    @ManyToOne
    @JoinColumn(name = "sistema_mira_id")
    private SistemaMira sistemaMira;

    @Column(nullable = false, unique = true, length = 50)
    private String sku;

    @Column(nullable = false, length = 160)
    private String nome;

    @Column(name = "modelo_comercial", nullable = false, length = 100)
    private String modeloComercial;

    @Column(nullable = false, columnDefinition = "text")
    private String descricao;

    @Column(nullable = false)
    private EspecieArma especie;

    @Column(name = "classificacao_legal", nullable = false)
    private ClassificacaoLegalPce classificacaoLegal;

    @Column(name = "regime_funcionamento", nullable = false)
    private RegimeFuncionamento regimeFuncionamento;

    @Column(name = "sistema_acao", nullable = false)
    private SistemaAcaoGatilho sistemaAcao;

    @Column(name = "tipo_alimentacao", nullable = false)
    private TipoAlimentacao tipoAlimentacao;

    @Column(name = "tipo_alma", nullable = false)
    private TipoAlmaCano tipoAlma;

    @Column(name = "quantidade_raias")
    private Integer quantidadeRaias;

    @Column(name = "sentido_raias", nullable = false)
    private SentidoRaias sentidoRaias;

    @Column(name = "capacidade_tiros", nullable = false)
    private Integer capacidadeTiros;

    @Column(name = "qtd_carregadores_inclusos", nullable = false)
    private Integer quantidadeCarregadoresInclusos = 1;

    @Column(name = "comprimento_cano_mm", nullable = false, precision = 6, scale = 1)
    private BigDecimal comprimentoCanoMm;

    @Column(name = "comprimento_cano_pol", nullable = false, length = 20)
    private String comprimentoCanoPol;

    @Column(name = "comprimento_total_mm", nullable = false, precision = 6, scale = 1)
    private BigDecimal comprimentoTotalMm;

    @Column(name = "altura_mm", precision = 6, scale = 1)
    private BigDecimal alturaMm;

    @Column(name = "largura_mm", precision = 6, scale = 1)
    private BigDecimal larguraMm;

    @Column(name = "peso_desmuniciada_gramas", nullable = false, precision = 8, scale = 2)
    private BigDecimal pesoDesmuniciadaGramas;

    @Column(name = "peso_gatilho_gf")
    private Integer pesoGatilhoGf;

    @Column(name = "possui_trilho_picatinny", nullable = false)
    private Boolean possuiTrilhoPicatinny = false;

    @Column(nullable = false)
    private DestrezaEmpunhadura destreza = DestrezaEmpunhadura.DESTRO;

    @Column(name = "codigo_produto_pce", length = 40)
    private String codigoProdutoPce;

    @Column(name = "codigo_ncm", nullable = false, length = 12)
    private String codigoNcm = "9302.00.00";

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal preco;

    @Column(name = "quantidade_estoque", nullable = false)
    private Integer quantidadeEstoque = 0;

    @Column(name = "garantia_meses", nullable = false)
    private Integer garantiaMeses = 12;

    @Column(nullable = false)
    private Boolean destaque = false;

    @Column(name = "ordem_destaque")
    private Integer ordemDestaque;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "arma_seguranca", joinColumns = @JoinColumn(name = "arma_id"))
    @Column(name = "mecanismo_seguranca", nullable = false)
    @Convert(converter = MecanismoSegurancaConverter.class)
    private Set<MecanismoSeguranca> mecanismosSeguranca = new HashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "arma_perfil_adquirente", joinColumns = @JoinColumn(name = "arma_id"))
    @Column(name = "categoria_adquirente", nullable = false)
    @Convert(converter = CategoriaAdquirenteConverter.class)
    private Set<CategoriaAdquirente> perfisHabilitados = new HashSet<>();

    @OneToMany(mappedBy = "arma", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordem ASC")
    private List<ImagemArma> imagens = new ArrayList<>();

    public Marca getMarca() { return marca; }
    public void setMarca(Marca marca) { this.marca = marca; }
    public CategoriaArma getCategoria() { return categoria; }
    public void setCategoria(CategoriaArma categoria) { this.categoria = categoria; }
    public Calibre getCalibre() { return calibre; }
    public void setCalibre(Calibre calibre) { this.calibre = calibre; }
    public Pais getPaisFabricacao() { return paisFabricacao; }
    public void setPaisFabricacao(Pais paisFabricacao) { this.paisFabricacao = paisFabricacao; }
    public MaterialConstrucao getMaterialArmacao() { return materialArmacao; }
    public void setMaterialArmacao(MaterialConstrucao materialArmacao) { this.materialArmacao = materialArmacao; }
    public MaterialConstrucao getMaterialCanoFerrolho() { return materialCanoFerrolho; }
    public void setMaterialCanoFerrolho(MaterialConstrucao materialCanoFerrolho) { this.materialCanoFerrolho = materialCanoFerrolho; }
    public AcabamentoSuperficial getAcabamento() { return acabamento; }
    public void setAcabamento(AcabamentoSuperficial acabamento) { this.acabamento = acabamento; }
    public SistemaMira getSistemaMira() { return sistemaMira; }
    public void setSistemaMira(SistemaMira sistemaMira) { this.sistemaMira = sistemaMira; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getModeloComercial() { return modeloComercial; }
    public void setModeloComercial(String modeloComercial) { this.modeloComercial = modeloComercial; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public EspecieArma getEspecie() { return especie; }
    public void setEspecie(EspecieArma especie) { this.especie = especie; }
    public ClassificacaoLegalPce getClassificacaoLegal() { return classificacaoLegal; }
    public void setClassificacaoLegal(ClassificacaoLegalPce classificacaoLegal) { this.classificacaoLegal = classificacaoLegal; }
    public RegimeFuncionamento getRegimeFuncionamento() { return regimeFuncionamento; }
    public void setRegimeFuncionamento(RegimeFuncionamento regimeFuncionamento) { this.regimeFuncionamento = regimeFuncionamento; }
    public SistemaAcaoGatilho getSistemaAcao() { return sistemaAcao; }
    public void setSistemaAcao(SistemaAcaoGatilho sistemaAcao) { this.sistemaAcao = sistemaAcao; }
    public TipoAlimentacao getTipoAlimentacao() { return tipoAlimentacao; }
    public void setTipoAlimentacao(TipoAlimentacao tipoAlimentacao) { this.tipoAlimentacao = tipoAlimentacao; }
    public TipoAlmaCano getTipoAlma() { return tipoAlma; }
    public void setTipoAlma(TipoAlmaCano tipoAlma) { this.tipoAlma = tipoAlma; }
    public Integer getQuantidadeRaias() { return quantidadeRaias; }
    public void setQuantidadeRaias(Integer quantidadeRaias) { this.quantidadeRaias = quantidadeRaias; }
    public SentidoRaias getSentidoRaias() { return sentidoRaias; }
    public void setSentidoRaias(SentidoRaias sentidoRaias) { this.sentidoRaias = sentidoRaias; }
    public Integer getCapacidadeTiros() { return capacidadeTiros; }
    public void setCapacidadeTiros(Integer capacidadeTiros) { this.capacidadeTiros = capacidadeTiros; }
    public Integer getQuantidadeCarregadoresInclusos() { return quantidadeCarregadoresInclusos; }
    public void setQuantidadeCarregadoresInclusos(Integer qtd) { this.quantidadeCarregadoresInclusos = qtd; }
    public BigDecimal getComprimentoCanoMm() { return comprimentoCanoMm; }
    public void setComprimentoCanoMm(BigDecimal comprimentoCanoMm) { this.comprimentoCanoMm = comprimentoCanoMm; }
    public String getComprimentoCanoPol() { return comprimentoCanoPol; }
    public void setComprimentoCanoPol(String comprimentoCanoPol) { this.comprimentoCanoPol = comprimentoCanoPol; }
    public BigDecimal getComprimentoTotalMm() { return comprimentoTotalMm; }
    public void setComprimentoTotalMm(BigDecimal comprimentoTotalMm) { this.comprimentoTotalMm = comprimentoTotalMm; }
    public BigDecimal getAlturaMm() { return alturaMm; }
    public void setAlturaMm(BigDecimal alturaMm) { this.alturaMm = alturaMm; }
    public BigDecimal getLarguraMm() { return larguraMm; }
    public void setLarguraMm(BigDecimal larguraMm) { this.larguraMm = larguraMm; }
    public BigDecimal getPesoDesmuniciadaGramas() { return pesoDesmuniciadaGramas; }
    public void setPesoDesmuniciadaGramas(BigDecimal pesoDesmuniciadaGramas) { this.pesoDesmuniciadaGramas = pesoDesmuniciadaGramas; }
    public Integer getPesoGatilhoGf() { return pesoGatilhoGf; }
    public void setPesoGatilhoGf(Integer pesoGatilhoGf) { this.pesoGatilhoGf = pesoGatilhoGf; }
    public Boolean getPossuiTrilhoPicatinny() { return possuiTrilhoPicatinny; }
    public void setPossuiTrilhoPicatinny(Boolean possuiTrilhoPicatinny) { this.possuiTrilhoPicatinny = possuiTrilhoPicatinny; }
    public DestrezaEmpunhadura getDestreza() { return destreza; }
    public void setDestreza(DestrezaEmpunhadura destreza) { this.destreza = destreza; }
    public String getCodigoProdutoPce() { return codigoProdutoPce; }
    public void setCodigoProdutoPce(String codigoProdutoPce) { this.codigoProdutoPce = codigoProdutoPce; }
    public String getCodigoNcm() { return codigoNcm; }
    public void setCodigoNcm(String codigoNcm) { this.codigoNcm = codigoNcm; }
    public BigDecimal getPreco() { return preco; }
    public void setPreco(BigDecimal preco) { this.preco = preco; }
    public Integer getQuantidadeEstoque() { return quantidadeEstoque; }
    public void setQuantidadeEstoque(Integer quantidadeEstoque) { this.quantidadeEstoque = quantidadeEstoque; }
    public Integer getGarantiaMeses() { return garantiaMeses; }
    public void setGarantiaMeses(Integer garantiaMeses) { this.garantiaMeses = garantiaMeses; }
    public Boolean getDestaque() { return destaque; }
    public void setDestaque(Boolean destaque) { this.destaque = destaque; }
    public Integer getOrdemDestaque() { return ordemDestaque; }
    public void setOrdemDestaque(Integer ordemDestaque) { this.ordemDestaque = ordemDestaque; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
    public Set<MecanismoSeguranca> getMecanismosSeguranca() { return mecanismosSeguranca; }
    public void setMecanismosSeguranca(Set<MecanismoSeguranca> mecanismosSeguranca) { this.mecanismosSeguranca = mecanismosSeguranca; }
    public Set<CategoriaAdquirente> getPerfisHabilitados() { return perfisHabilitados; }
    public void setPerfisHabilitados(Set<CategoriaAdquirente> perfisHabilitados) { this.perfisHabilitados = perfisHabilitados; }
    public List<ImagemArma> getImagens() { return imagens; }
}
