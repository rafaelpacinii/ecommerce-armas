package br.unitins.tp2.service;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import br.unitins.tp2.dto.CatalogoDTOs.*;
import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.mapper.ResponseMappers;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.*;
import br.unitins.tp2.validation.ValidadorDocumentoLegal;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class AdminDominioService {

    @Inject PaisRepository paisRepository;
    @Inject MarcaRepository marcaRepository;
    @Inject CategoriaArmaRepository categoriaRepository;
    @Inject CalibreRepository calibreRepository;
    @Inject MaterialConstrucaoRepository materialRepository;
    @Inject AcabamentoSuperficialRepository acabamentoRepository;
    @Inject SistemaMiraRepository miraRepository;
    @Inject ArmaRepository armaRepository;
    @Inject ExemplarArmaRepository exemplarRepository;
    @Inject EstadoRepository estadoRepository;
    @Inject MunicipioRepository municipioRepository;
    @Inject TransportadoraPceRepository transportadoraRepository;
    @Inject UnidadeRetiradaRepository unidadeRepository;
    @Inject ClienteRepository clienteRepository;
    @Inject CredencialHabilitacaoRepository credencialRepository;
    @Inject CupomRepository cupomRepository;
    @Inject ValidadorDocumentoLegal validador;

    public List<PaisResponseDTO> listarPaises() {
        return paisRepository.find("ORDER BY nome ASC").list().stream().map(ResponseMappers::toPais).toList();
    }

    @Transactional
    public PaisResponseDTO salvarPais(Long id, PaisDTO dto) {
        Pais p = id == null ? new Pais() : paisRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("País não encontrado."));
        p.setNome(dto.nome().strip());
        p.setSiglaIso(dto.siglaIso().strip().toUpperCase(Locale.ROOT));
        p.setCodigoBacen(dto.codigoBacen());
        if (id == null) paisRepository.persist(p);
        return ResponseMappers.toPais(p);
    }

    public List<MarcaResponseDTO> listarMarcas() {
        return marcaRepository.find("ORDER BY nome ASC").list().stream().map(ResponseMappers::toMarca).toList();
    }

    @Transactional
    public MarcaResponseDTO salvarMarca(Long id, MarcaDTO dto) {
        Marca m = id == null ? new Marca() : marcaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marca não encontrada."));
        Pais pais = paisRepository.findByIdOptional(dto.paisOrigemId())
                .orElseThrow(() -> new ResourceNotFoundException("País de origem não encontrado."));
        m.setPaisOrigem(pais);
        m.setNome(dto.nome().strip());
        m.setRazaoSocial(dto.razaoSocial().strip());
        m.setCnpj(dto.cnpj() == null || dto.cnpj().isBlank() ? null : validador.normalizarEValidarCnpj(dto.cnpj()));
        m.setNumeroCrExercito(dto.numeroCrExercito());
        m.setLogomarcaUrl(dto.logomarcaUrl());
        m.setDescricao(dto.descricao());
        m.setSiteOficial(dto.siteOficial());
        m.setEmailSuporte(dto.emailSuporte());
        m.setTelefoneSuporte(dto.telefoneSuporte());
        m.setAnoFundacao(dto.anoFundacao());
        m.setGarantiaPadraoMeses(dto.garantiaPadraoMeses());
        m.setFabricanteNacional(dto.fabricanteNacional());
        m.setAtivo(dto.ativo());
        if (id == null) marcaRepository.persist(m);
        return ResponseMappers.toMarca(m);
    }

    public List<CategoriaArmaResponseDTO> listarCategorias() {
        return categoriaRepository.find("ORDER BY ordemExibicao ASC, nome ASC").list().stream()
                .map(ResponseMappers::toCategoria).toList();
    }

    @Transactional
    public CategoriaArmaResponseDTO salvarCategoria(Long id, CategoriaArmaDTO dto) {
        CategoriaArma c = id == null ? new CategoriaArma() : categoriaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
        c.setNome(dto.nome().strip());
        c.setSlug(dto.slug().strip().toLowerCase(Locale.ROOT));
        c.setDescricao(dto.descricao());
        c.setPorteArma(PorteArma.valueOf(dto.porteArmaId()));
        c.setOrdemExibicao(dto.ordemExibicao());
        c.setAtivo(dto.ativo());
        if (id == null) categoriaRepository.persist(c);
        return ResponseMappers.toCategoria(c);
    }

    public List<CalibreResponseDTO> listarCalibres() {
        return calibreRepository.find("ORDER BY codigoNominal ASC").list().stream()
                .map(ResponseMappers::toCalibre).toList();
    }

    @Transactional
    public CalibreResponseDTO salvarCalibre(Long id, CalibreDTO dto) {
        Calibre c = id == null ? new Calibre() : calibreRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Calibre não encontrado."));
        c.setCodigoNominal(dto.codigoNominal().strip());
        c.setNomeComercial(dto.nomeComercial().strip());
        c.setEquivalenciaMetrica(dto.equivalenciaMetrica());
        c.setDiametroNominalMm(dto.diametroNominalMm());
        c.setComprimentoEstojoMm(dto.comprimentoEstojoMm());
        c.setEnergiaReferenciaJoules(dto.energiaReferenciaJoules());
        c.setVelocidadeReferenciaMs(dto.velocidadeReferenciaMs());
        c.setTipoIgnicao(TipoIgnicao.valueOf(dto.tipoIgnicaoId()));
        c.setTipoAlmaCompativel(TipoAlmaCano.valueOf(dto.tipoAlmaCompativelId()));
        c.setClassificacaoPadrao(ClassificacaoLegalPce.valueOf(dto.classificacaoPadraoId()));
        c.setDescricao(dto.descricao());
        c.setAtivo(dto.ativo());
        if (id == null) calibreRepository.persist(c);
        return ResponseMappers.toCalibre(c);
    }

    public List<MaterialResponseDTO> listarMateriais() {
        return materialRepository.find("ORDER BY nome ASC").list().stream().map(ResponseMappers::toMaterial).toList();
    }

    @Transactional
    public MaterialResponseDTO salvarMaterial(Long id, MaterialDTO dto) {
        MaterialConstrucao m = id == null ? new MaterialConstrucao() : materialRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Material não encontrado."));
        m.setNome(dto.nome().strip());
        m.setCategoriaMaterial(CategoriaMaterial.valueOf(dto.categoriaMaterialId()));
        m.setResistenciaCorrosaoAlta(dto.resistenciaCorrosaoAlta());
        m.setDescricao(dto.descricao());
        m.setAtivo(dto.ativo());
        if (id == null) materialRepository.persist(m);
        return ResponseMappers.toMaterial(m);
    }

    public List<AcabamentoResponseDTO> listarAcabamentos() {
        return acabamentoRepository.find("ORDER BY nome ASC").list().stream()
                .map(ResponseMappers::toAcabamento).toList();
    }

    @Transactional
    public AcabamentoResponseDTO salvarAcabamento(Long id, AcabamentoDTO dto) {
        AcabamentoSuperficial a = id == null ? new AcabamentoSuperficial() : acabamentoRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Acabamento não encontrado."));
        a.setNome(dto.nome().strip());
        a.setCorPredominante(dto.corPredominante().strip());
        a.setTipoTratamento(dto.tipoTratamento().strip());
        a.setResistenteAbrasao(dto.resistenteAbrasao());
        a.setAtivo(dto.ativo());
        if (id == null) acabamentoRepository.persist(a);
        return ResponseMappers.toAcabamento(a);
    }

    public List<SistemaMiraResponseDTO> listarMiras() {
        return miraRepository.find("ORDER BY modelo ASC").list().stream().map(ResponseMappers::toMira).toList();
    }

    @Transactional
    public SistemaMiraResponseDTO salvarMira(Long id, SistemaMiraDTO dto) {
        SistemaMira s = id == null ? new SistemaMira() : miraRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sistema de mira não encontrado."));
        s.setModelo(dto.modelo().strip());
        s.setFabricante(dto.fabricante().strip());
        s.setTipoMira(TipoMira.valueOf(dto.tipoMiraId()));
        s.setCompativelRedDot(dto.compativelRedDot());
        s.setPadraoFootprintOptico(dto.padraoFootprintOptico());
        s.setAtivo(dto.ativo());
        if (id == null) miraRepository.persist(s);
        return ResponseMappers.toMira(s);
    }

    public List<ArmaResponseDTO> listarTodasArmasAdmin() {
        return armaRepository.find("ORDER BY id DESC").list().stream().map(ResponseMappers::toArma).toList();
    }

    @Transactional
    public ArmaResponseDTO salvarArma(Long id, ArmaDTO dto) {
        Arma a = id == null ? new Arma() : armaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada."));
        Marca marca = marcaRepository.findByIdOptional(dto.marcaId())
                .orElseThrow(() -> new ResourceNotFoundException("Marca não encontrada."));
        a.setMarca(marca);
        a.setCategoria(categoriaRepository.findByIdOptional(dto.categoriaId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada.")));
        a.setCalibre(calibreRepository.findByIdOptional(dto.calibreId())
                .orElseThrow(() -> new ResourceNotFoundException("Calibre não encontrado.")));
        a.setPaisFabricacao(paisRepository.findByIdOptional(dto.paisFabricacaoId())
                .orElseThrow(() -> new ResourceNotFoundException("País de fabricação não encontrado.")));
        a.setMaterialArmacao(materialRepository.findByIdOptional(dto.materialArmacaoId())
                .orElseThrow(() -> new ResourceNotFoundException("Material da armação não encontrado.")));
        a.setMaterialCanoFerrolho(materialRepository.findByIdOptional(dto.materialCanoFerrolhoId())
                .orElseThrow(() -> new ResourceNotFoundException("Material do cano/ferrolho não encontrado.")));
        a.setAcabamento(acabamentoRepository.findByIdOptional(dto.acabamentoId())
                .orElseThrow(() -> new ResourceNotFoundException("Acabamento não encontrado.")));
        a.setSistemaMira(dto.sistemaMiraId() == null ? null : miraRepository.findByIdOptional(dto.sistemaMiraId())
                .orElseThrow(() -> new ResourceNotFoundException("Sistema de mira não encontrado.")));

        a.setSku(dto.sku().strip().toUpperCase(Locale.ROOT));
        a.setNome(dto.nome().strip());
        a.setModeloComercial(dto.modeloComercial().strip());
        a.setDescricao(dto.descricao().strip());
        a.setEspecie(EspecieArma.valueOf(dto.especieId()));
        a.setClassificacaoLegal(ClassificacaoLegalPce.valueOf(dto.classificacaoLegalId()));
        a.setRegimeFuncionamento(RegimeFuncionamento.valueOf(dto.regimeFuncionamentoId()));
        a.setSistemaAcao(SistemaAcaoGatilho.valueOf(dto.sistemaAcaoId()));
        a.setTipoAlimentacao(TipoAlimentacao.valueOf(dto.tipoAlimentacaoId()));
        a.setTipoAlma(TipoAlmaCano.valueOf(dto.tipoAlmaId()));
        a.setQuantidadeRaias(dto.quantidadeRaias());
        a.setSentidoRaias(SentidoRaias.valueOf(dto.sentidoRaiasId()));
        a.setCapacidadeTiros(dto.capacidadeTiros());
        a.setQuantidadeCarregadoresInclusos(dto.quantidadeCarregadoresInclusos());
        a.setComprimentoCanoMm(dto.comprimentoCanoMm());
        a.setComprimentoCanoPol(dto.comprimentoCanoPol().strip());
        a.setComprimentoTotalMm(dto.comprimentoTotalMm());
        a.setAlturaMm(dto.alturaMm());
        a.setLarguraMm(dto.larguraMm());
        a.setPesoDesmuniciadaGramas(dto.pesoDesmuniciadaGramas());
        a.setPesoGatilhoGf(dto.pesoGatilhoGf());
        a.setPossuiTrilhoPicatinny(dto.possuiTrilhoPicatinny());
        a.setDestreza(DestrezaEmpunhadura.valueOf(dto.destrezaId()));
        a.setCodigoProdutoPce(dto.codigoProdutoPce());
        a.setCodigoNcm(dto.codigoNcm().strip());
        a.setPreco(dto.preco());
        a.setQuantidadeEstoque(dto.quantidadeEstoque());
        a.setGarantiaMeses(dto.garantiaMeses() != null ? dto.garantiaMeses() : marca.getGarantiaPadraoMeses());
        a.setDestaque(dto.destaque());
        a.setOrdemDestaque(dto.ordemDestaque());
        a.setAtivo(dto.ativo());

        Set<MecanismoSeguranca> segs = dto.mecanismosSegurancaIds() == null ? Set.of(MecanismoSeguranca.TRAVA_PERCUSSOR)
                : dto.mecanismosSegurancaIds().stream().map(MecanismoSeguranca::valueOf).collect(Collectors.toSet());
        a.setMecanismosSeguranca(new HashSet<>(segs));

        Set<CategoriaAdquirente> perfis = dto.perfisHabilitadosIds() == null ? Set.of(CategoriaAdquirente.values())
                : dto.perfisHabilitadosIds().stream().map(CategoriaAdquirente::valueOf).collect(Collectors.toSet());
        a.setPerfisHabilitados(new HashSet<>(perfis));

        if (dto.imagens() != null) {
            a.getImagens().clear();
            for (ImagemArmaDTO imgDto : dto.imagens()) {
                ImagemArma img = new ImagemArma();
                img.setArma(a);
                img.setUrl(imgDto.url().strip());
                img.setTextoAlternativo(imgDto.textoAlternativo().strip());
                img.setOrdem(imgDto.ordem());
                img.setCapa(imgDto.capa());
                a.getImagens().add(img);
            }
        }
        if (id == null) armaRepository.persist(a);
        return ResponseMappers.toArma(a);
    }

    public List<ExemplarArmaResponseDTO> listarExemplares(Long armaId) {
        List<ExemplarArma> list = armaId == null
                ? exemplarRepository.find("ORDER BY id DESC").list()
                : exemplarRepository.find("arma.id = ?1 ORDER BY id DESC", armaId).list();
        return list.stream().map(ResponseMappers::toExemplar).toList();
    }

    @Transactional
    public ExemplarArmaResponseDTO salvarExemplar(Long id, ExemplarArmaDTO dto) {
        ExemplarArma e = id == null ? new ExemplarArma() : exemplarRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exemplar não encontrado."));
        Arma arma = armaRepository.findByIdOptional(dto.armaId())
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada."));
        e.setArma(arma);
        e.setNumeroSerie(dto.numeroSerie().strip().toUpperCase(Locale.ROOT));
        e.setCodigoRastreioSinar(dto.codigoRastreioSinar());
        e.setLoteFabricacao(dto.loteFabricacao().strip());
        e.setAnoFabricacao(dto.anoFabricacao());
        e.setNotaFiscalEntrada(dto.notaFiscalEntrada());
        e.setLocalizacaoCofreLoja(dto.localizacaoCofreLoja());
        e.setStatusExemplar(StatusExemplarArma.valueOf(dto.statusExemplarId()));
        e.setDataEntradaEstoque(dto.dataEntradaEstoque());
        if (id == null) exemplarRepository.persist(e);
        return ResponseMappers.toExemplar(e);
    }

    public List<TransportadoraPceResponseDTO> listarTransportadoras() {
        return transportadoraRepository.find("ORDER BY nomeFantasia ASC").list().stream()
                .map(ResponseMappers::toTransportadora).toList();
    }

    @Transactional
    public TransportadoraPceResponseDTO salvarTransportadora(Long id, TransportadoraPceDTO dto) {
        TransportadoraPce t = id == null ? new TransportadoraPce() : transportadoraRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transportadora PCE não encontrada."));
        t.setRazaoSocial(dto.razaoSocial().strip());
        t.setNomeFantasia(dto.nomeFantasia().strip());
        t.setCnpj(validador.normalizarEValidarCnpj(dto.cnpj()));
        t.setNumeroCrExercito(validador.validarFormatoCredencialCrOuFuncional(dto.numeroCrExercito()));
        t.setValidadeCrExercito(dto.validadeCrExercito());
        t.setRegiaoMilitarVinculacao(dto.regiaoMilitarVinculacao().strip());
        t.setModalTransporte(ModalTransportePce.valueOf(dto.modalTransporteId()));
        t.setCodigoHomologacaoAnac(dto.codigoHomologacaoAnac());
        t.setPlanoSegurancaAprovado(dto.planoSegurancaAprovado());
        t.setRastreamentoSatelitalAtivo(dto.rastreamentoSatelitalAtivo());
        t.setUrlRastreioPadrao(dto.urlRastreioPadrao());
        t.setValorBaseFrete(dto.valorBaseFrete());
        t.setAliquotaSeguroPercentual(dto.aliquotaSeguroPercentual());
        t.setPrazoMedioDiasUteis(dto.prazoMedioDiasUteis());
        t.setAtivo(dto.ativo());

        Set<Estado> ufs = new HashSet<>();
        if (dto.ufsAtendidas() != null) {
            for (String uf : dto.ufsAtendidas()) {
                estadoRepository.find("UPPER(sigla) = UPPER(?1)", uf.strip())
                        .firstResultOptional().ifPresent(ufs::add);
            }
        }
        t.setEstadosAtendidos(ufs);
        if (id == null) transportadoraRepository.persist(t);
        return ResponseMappers.toTransportadora(t);
    }

    public List<UnidadeRetiradaResponseDTO> listarUnidades() {
        return unidadeRepository.find("ORDER BY nome ASC").list().stream()
                .map(ResponseMappers::toUnidade).toList();
    }

    @Transactional
    public UnidadeRetiradaResponseDTO salvarUnidade(Long id, UnidadeRetiradaDTO dto) {
        UnidadeRetirada u = id == null ? new UnidadeRetirada() : unidadeRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Unidade de retirada não encontrada."));
        Municipio mun = municipioRepository.find("codigoIbge = ?1", dto.codigoIbgeMunicipio().strip())
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Município IBGE não encontrado."));
        u.setMunicipio(mun);
        u.setCodigoUnidade(dto.codigoUnidade().strip().toUpperCase(Locale.ROOT));
        u.setNome(dto.nome().strip());
        u.setTipoUnidade(TipoUnidadeRetirada.valueOf(dto.tipoUnidadeId()));
        u.setCnpj(validador.normalizarEValidarCnpj(dto.cnpj()));
        u.setNumeroCrExercito(validador.validarFormatoCredencialCrOuFuncional(dto.numeroCrExercito()));
        u.setSiglaIataAeroporto(dto.siglaIataAeroporto());
        u.setTelefoneContato(dto.telefoneContato().strip());
        u.setEmailContato(dto.emailContato().strip());
        u.setHorarioAtendimento(dto.horarioAtendimento().strip());
        u.setCep(validador.normalizarEValidarCep(dto.cep()));
        u.setLogradouro(dto.logradouro().strip());
        u.setNumero(dto.numero().strip());
        u.setComplemento(dto.complemento());
        u.setBairro(dto.bairro().strip());
        u.setTaxaOperacionalRetirada(dto.taxaOperacionalRetirada());
        u.setPrazoDisponibilizacaoDias(dto.prazoDisponibilizacaoDias());
        u.setAtivo(dto.ativo());
        if (id == null) unidadeRepository.persist(u);
        return ResponseMappers.toUnidade(u);
    }

    public List<ClienteResponseDTO> listarClientesAdmin() {
        return clienteRepository.find("ORDER BY id DESC").list().stream()
                .map(ResponseMappers::toCliente).toList();
    }

    public ArmaResponseDTO buscarArmaAdmin(Long id) {
        Arma a = armaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada."));
        return ResponseMappers.toArma(a);
    }

    @Transactional
    public void inativarMarca(Long id) {
        Marca m = marcaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marca não encontrada."));
        m.setAtivo(false);
    }

    @Transactional
    public void inativarCategoria(Long id) {
        CategoriaArma c = categoriaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
        c.setAtivo(false);
    }

    @Transactional
    public void inativarCalibre(Long id) {
        Calibre c = calibreRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Calibre não encontrado."));
        c.setAtivo(false);
    }

    @Transactional
    public void inativarMaterial(Long id) {
        MaterialConstrucao m = materialRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Material não encontrado."));
        m.setAtivo(false);
    }

    @Transactional
    public void inativarAcabamento(Long id) {
        AcabamentoSuperficial a = acabamentoRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Acabamento não encontrado."));
        a.setAtivo(false);
    }

    @Transactional
    public void inativarMira(Long id) {
        SistemaMira s = miraRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sistema de mira não encontrado."));
        s.setAtivo(false);
    }

    @Transactional
    public void inativarArma(Long id) {
        Arma a = armaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada."));
        a.setAtivo(false);
    }

    @Transactional
    public void inativarTransportadora(Long id) {
        TransportadoraPce t = transportadoraRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transportadora PCE não encontrada."));
        t.setAtivo(false);
    }

    @Transactional
    public void inativarUnidade(Long id) {
        UnidadeRetirada u = unidadeRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Unidade de retirada não encontrada."));
        u.setAtivo(false);
    }

    public List<CupomResponseDTO> listarCupons() {
        Instant agora = Instant.now();
        return cupomRepository.find("ORDER BY id DESC").list().stream()
                .map(c -> toCupomDto(c, agora))
                .toList();
    }

    @Transactional
    public CupomResponseDTO salvarCupom(Long id, CupomDTO dto) {
        if (dto.validoAte().isBefore(dto.validoDe())) {
            throw new ValidationException("validoAte", "A data final de validade deve ser posterior à data inicial.");
        }
        String codigoNorm = dto.codigo().strip().toUpperCase(Locale.ROOT);
        Cupom c = id == null ? new Cupom() : cupomRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cupom não encontrado."));
        c.setCodigo(codigoNorm);
        c.setDescricao(dto.descricao() == null ? null : dto.descricao().strip());
        c.setTipoDesconto(TipoDesconto.valueOf(dto.tipoDescontoId()));
        c.setValorDesconto(dto.valorDesconto());
        c.setValorMinimoPedido(dto.valorMinimoPedido());
        c.setLimiteUsos(dto.limiteUsos());
        c.setValidoDe(dto.validoDe());
        c.setValidoAte(dto.validoAte());
        c.setAtivo(dto.ativo());
        if (id == null) {
            c.setQuantidadeUsada(0);
            cupomRepository.persist(c);
        }
        return toCupomDto(c, Instant.now());
    }

    @Transactional
    public void inativarCupom(Long id) {
        Cupom c = cupomRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cupom não encontrado."));
        c.setAtivo(false);
    }

    @Transactional
    public CredencialResponseDTO validarCredencialAdmin(Long clienteId, Long credId, ValidarCredencialAdminDTO dto) {
        CredencialHabilitacao cred = credencialRepository
                .find("id = ?1 AND cliente.id = ?2", credId, clienteId)
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Credencial não encontrada para este cliente."));
        cred.setStatusValidacao(StatusValidacaoDocumento.valueOf(dto.statusValidacaoId()));
        return ResponseMappers.toCredencial(cred);
    }

    private CupomResponseDTO toCupomDto(Cupom c, Instant agora) {
        return new CupomResponseDTO(
                c.getId(), c.getCodigo(), c.getDescricao(),
                ResponseMappers.enumDto(c.getTipoDesconto().getId(), c.getTipoDesconto().name(), c.getTipoDesconto().getLabel()),
                c.getValorDesconto(), c.getValorMinimoPedido(), c.getLimiteUsos(), c.getQuantidadeUsada(),
                c.getValidoDe(), c.getValidoAte(), c.estaVigente(agora), c.getAtivo(), c.getVersao());
    }
}
