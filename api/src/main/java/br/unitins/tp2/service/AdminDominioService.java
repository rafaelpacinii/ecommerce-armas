package br.unitins.tp2.service;

import br.unitins.tp2.dto.PageResponse;
import java.text.Normalizer;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.function.BiConsumer;
import java.util.function.Function;
import java.util.stream.Collectors;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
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
    @Inject MovimentacaoExemplarRepository movimentos;
    @Inject ExemplarArmaRepository exemplarRepository;
    @Inject EstadoRepository estadoRepository;
    @Inject MunicipioRepository municipioRepository;
    @Inject TransportadoraPceRepository transportadoraRepository;
    @Inject UnidadeRetiradaRepository unidadeRepository;
    @Inject ImagemPublicaService imagensPublicas;
    @Inject ClienteRepository clienteRepository;
    @Inject CredencialHabilitacaoRepository credencialRepository;
    @Inject NotificacoesService notificacoes;
    @Inject CupomRepository cupomRepository;
    @Inject ValidadorDocumentoLegal validador;
    @Inject AuthService authService;

    private static void verificarVersao(Long esperada, Long atual) {
        if (esperada != null && atual != null && !esperada.equals(atual)) {
            throw new ConflitoNegocioException("O registro foi alterado por outro operador. Recarregue antes de salvar.");
        }
    }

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
        verificarVersao(dto.versao(), m.getVersao());
        Pais pais = paisRepository.findByIdOptional(dto.paisOrigemId())
                .orElseThrow(() -> new ResourceNotFoundException("País de origem não encontrado."));
        m.setPaisOrigem(pais);
        m.setNome(dto.nome().strip());
        m.setRazaoSocial(dto.razaoSocial().strip());
        m.setCnpj(dto.cnpj() == null || dto.cnpj().isBlank() ? null : validador.normalizarEValidarCnpj(dto.cnpj()));
        m.setNumeroCrExercito(dto.numeroCrExercito());
        imagensPublicas.verificarVinculo(dto.logomarcaUrl());
        imagensPublicas.verificarVinculo(dto.siteOficial());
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
        verificarVersao(dto.versao(), c.getVersao());
        c.setNome(dto.nome().strip());
        String slug = dto.slug();
        if (slug == null || slug.isBlank()) {
            slug = id != null ? c.getSlug() : Normalizer.normalize(c.getNome(), Normalizer.Form.NFD)
                    .replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT)
                    .replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        }
        slug = slug.strip().toLowerCase(Locale.ROOT);
        if (!slug.matches("[a-z0-9]+(?:-[a-z0-9]+)*") || slug.length() > 120) {
            throw new ValidationException("slug", "Use um nome que identifique a categoria na URL.");
        }
        c.setSlug(slug);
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
        verificarVersao(dto.versao(), c.getVersao());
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
        verificarVersao(dto.versao(), m.getVersao());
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
        verificarVersao(dto.versao(), a.getVersao());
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
        verificarVersao(dto.versao(), s.getVersao());
        s.setModelo(dto.modelo().strip());
        s.setFabricante(dto.fabricante().strip());
        s.setTipoMira(TipoMira.valueOf(dto.tipoMiraId()));
        s.setCompativelRedDot(dto.compativelRedDot());
        s.setPadraoFootprintOptico(dto.padraoFootprintOptico());
        s.setAtivo(dto.ativo());
        if (id == null) miraRepository.persist(s);
        return ResponseMappers.toMira(s);
    }

    public List<OpcaoEstoqueDTO> opcoesEstoque() {
        return armaRepository.find("ORDER BY nome").list().stream()
                .map(a -> new OpcaoEstoqueDTO(a.getId(), a.getNome(), a.getSku())).toList();
    }

    public OpcoesCatalogoDTO opcoesCatalogo() {
        return new OpcoesCatalogoDTO(listarMarcas(), listarCategorias(), listarCalibres(), listarPaises(),
                listarMateriais(), listarAcabamentos(), listarMiras());
    }

    public List<ArmaResponseDTO> listarTodasArmasAdmin() {
        return armaRepository.find("ORDER BY id DESC").list().stream().map(ResponseMappers::toArma).toList();
    }

    @Transactional
    public ArmaResponseDTO salvarArma(Long id, ArmaDTO dto) {
        Arma a = id == null ? new Arma() : armaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada."));
        if (id != null && !a.getVersao().equals(dto.versao())) {
            throw new ConflitoNegocioException("O modelo foi alterado por outro operador. Recarregue os dados antes de salvar.");
        }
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
            if (!a.getImagens().isEmpty()) {
                a.getImagens().clear();
                // Release unique (arma_id, ordem) slots before inserting replacements.
                armaRepository.flush();
            }
            for (ImagemArmaDTO imgDto : dto.imagens()) {
                ImagemArma img = new ImagemArma();
                img.setArma(a);
                imagensPublicas.verificarVinculo(imgDto.url());
                img.setUrl(imgDto.url().strip());
                img.setTextoAlternativo(imgDto.textoAlternativo().strip());
                img.setOrdem(imgDto.ordem());
                img.setCapa(imgDto.capa());
                a.getImagens().add(img);
            }
        }
        if (id == null) armaRepository.persist(a);
        armaRepository.flush();
        return ResponseMappers.toArma(a);
    }

    public List<ExemplarArmaResponseDTO> listarExemplares(Long armaId) {
        List<ExemplarArma> list = armaId == null
                ? exemplarRepository.find("ORDER BY id DESC").list()
                : exemplarRepository.find("arma.id = ?1 ORDER BY id DESC", armaId).list();
        return list.stream().map(ResponseMappers::toExemplar).toList();
    }

    public List<MovimentoDTO> historico(Long id) {
        if (exemplarRepository.findById(id) == null) throw new ResourceNotFoundException("Exemplar não encontrado.");
        return movimentos.historico(id);
    }

    @Transactional
    public ExemplarArmaResponseDTO salvarExemplar(Long id, ExemplarArmaDTO dto) {
        ExemplarArma e = id == null ? new ExemplarArma() : exemplarRepository.findByIdOptional(id, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
                .orElseThrow(() -> new ResourceNotFoundException("Exemplar não encontrado."));
        if (id != null && !e.getVersao().equals(dto.versao())) {
            throw new ConflitoNegocioException("O exemplar foi alterado por outro operador. Recarregue os dados antes de salvar.");
        }
        StatusExemplarArma anterior = id == null ? null : e.getStatusExemplar();
        StatusExemplarArma novo = StatusExemplarArma.valueOf(dto.statusExemplarId());
        var manuais = Set.of(StatusExemplarArma.DISPONIVEL, StatusExemplarArma.BLOQUEADO_AUDITORIA);
        if (novo != anterior && (!manuais.contains(novo) || anterior != null && !manuais.contains(anterior))) {
            throw new ConflitoNegocioException("Esse status só pode ser alterado pelo pedido.");
        }
        if (novo != anterior && (id != null || novo == StatusExemplarArma.BLOQUEADO_AUDITORIA)
                && (dto.motivo() == null || dto.motivo().isBlank())) {
            throw new ValidationException("motivo", "Informe o motivo da mudança de status.");
        }
        String serie = dto.numeroSerie().strip().toUpperCase(Locale.ROOT);
        if (id != null && (!dto.armaId().equals(e.getArma().getId()) || !serie.equals(e.getNumeroSerie())
                || !dto.loteFabricacao().strip().equals(e.getLoteFabricacao())
                || !dto.anoFabricacao().equals(e.getAnoFabricacao())) && movimentos.possuiVinculo(id)) {
            throw new ConflitoNegocioException("Identificação imutável após a primeira reserva ou alocação.");
        }
        Arma arma = armaRepository.findByIdOptional(dto.armaId())
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada."));
        e.setArma(arma);
        e.setNumeroSerie(serie);
        e.setCodigoRastreioSinar(dto.codigoRastreioSinar());
        e.setLoteFabricacao(dto.loteFabricacao().strip());
        e.setAnoFabricacao(dto.anoFabricacao());
        e.setNotaFiscalEntrada(dto.notaFiscalEntrada());
        e.setLocalizacaoCofreLoja(dto.localizacaoCofreLoja());
        e.setStatusExemplar(novo);
        e.setDataEntradaEstoque(dto.dataEntradaEstoque());
        if (id == null) exemplarRepository.persist(e);
        exemplarRepository.flush();
        if (novo != anterior) {
            movimentos.registrar(e, anterior, null, authService.obterAdministradorAutenticado(),
                    dto.motivo() == null || dto.motivo().isBlank() ? "Cadastro" : dto.motivo().strip());
        }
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
        if (id != null && dto.versao() != null && !dto.versao().equals(t.getVersao())) {
            throw new ConflitoNegocioException("A transportadora foi alterada por outro operador. Recarregue os dados antes de salvar.");
        }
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
        imagensPublicas.verificarVinculo(dto.urlRastreioPadrao());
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
        if (id != null && dto.versao() != null && !dto.versao().equals(u.getVersao())) {
            throw new ConflitoNegocioException("A unidade foi alterada por outro operador. Recarregue os dados antes de salvar.");
        }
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

    public ClienteResponseDTO detalheCliente(Long id) {
        return clienteRepository.findByIdOptional(id).map(ResponseMappers::toCliente)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado."));
    }

    public PageResponse<ClienteResumoDTO> pesquisarClientes(String busca, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar) {
            case "nome" -> "lower(nomeCompleto), id";
            case "nome-desc" -> "lower(nomeCompleto) desc, id";
            case "recentes" -> "id desc";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        String termo = busca.strip().toLowerCase(Locale.ROOT);
        String cpf = termo.matches("[0-9. -]+") ? termo.replaceAll("[^0-9]", "") : "";
        var consulta = clienteRepository.find("locate(?1, lower(nomeCompleto)) > 0 or (?2 <> '' and locate(?2, cpf) > 0) order by " + ordem, termo, cpf);
        long total = consulta.count();
        page = PageResponse.limitarPagina(page, size, total);
        var clientes = consulta.project(ClienteResumoDTO.class).page(page, size).list();
        return PageResponse.of(clientes, page, size, total);
    }

    public PageResponse<ArmaResponseDTO> paginaArmasAdmin(
            String busca, Boolean ativo, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "nome" : ordenar) {
            case "nome" -> "LOWER(a.nome) ASC, a.id ASC";
            case "nome-desc" -> "LOWER(a.nome) DESC, a.id DESC";
            case "menor-preco" -> "a.preco ASC, a.id ASC";
            case "maior-preco" -> "a.preco DESC, a.id DESC";
            case "recentes" -> "a.id DESC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        StringBuilder jpql = new StringBuilder("FROM Arma a WHERE 1 = 1");
        java.util.Map<String, Object> params = new java.util.HashMap<>();
        if (ativo != null) {
            jpql.append(" AND a.ativo = :ativo");
            params.put("ativo", ativo);
        }
        if (busca != null && !busca.isBlank()) {
            jpql.append(" AND (LOWER(a.nome) LIKE :q OR LOWER(a.sku) LIKE :q OR LOWER(a.modeloComercial) LIKE :q OR LOWER(a.marca.nome) LIKE :q)");
            params.put("q", "%" + busca.strip().toLowerCase(Locale.ROOT) + "%");
        }
        long total = armaRepository.count(jpql.toString(), params);
        page = PageResponse.limitarPagina(page, size, total);
        List<ArmaResponseDTO> itens = armaRepository.find("SELECT a " + jpql + " ORDER BY " + ordem, params)
                .page(page, size).list().stream().map(ResponseMappers::toArma).toList();
        return PageResponse.of(itens, page, size, total);
    }

    public PageResponse<ExemplarArmaResponseDTO> paginaExemplares(
            Long armaId, String busca, Integer statusId, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "recentes" : ordenar) {
            case "recentes" -> "e.id DESC";
            case "serie" -> "LOWER(e.numeroSerie) ASC, e.id ASC";
            case "ano-desc" -> "e.anoFabricacao DESC, e.id DESC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        StringBuilder jpql = new StringBuilder("FROM ExemplarArma e WHERE 1 = 1");
        java.util.Map<String, Object> params = new java.util.HashMap<>();
        if (armaId != null) {
            jpql.append(" AND e.arma.id = :armaId");
            params.put("armaId", armaId);
        }
        if (statusId != null) {
            jpql.append(" AND e.statusExemplar = :status");
            params.put("status", StatusExemplarArma.valueOf(statusId));
        }
        if (busca != null && !busca.isBlank()) {
            jpql.append(" AND (LOWER(e.numeroSerie) LIKE :q OR LOWER(e.loteFabricacao) LIKE :q OR LOWER(e.arma.nome) LIKE :q)");
            params.put("q", "%" + busca.strip().toLowerCase(Locale.ROOT) + "%");
        }
        long total = exemplarRepository.count(jpql.toString(), params);
        page = PageResponse.limitarPagina(page, size, total);
        List<ExemplarArmaResponseDTO> itens = exemplarRepository.find("SELECT e " + jpql + " ORDER BY " + ordem, params)
                .page(page, size).list().stream().map(ResponseMappers::toExemplar).toList();
        return PageResponse.of(itens, page, size, total);
    }

    public PageResponse<TransportadoraPceResponseDTO> paginaTransportadoras(
            String busca, Boolean ativo, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "nome" : ordenar) {
            case "nome" -> "LOWER(t.nomeFantasia) ASC, t.id ASC";
            case "recentes" -> "t.id DESC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        StringBuilder jpql = new StringBuilder("FROM TransportadoraPce t WHERE 1 = 1");
        java.util.Map<String, Object> params = new java.util.HashMap<>();
        if (ativo != null) {
            jpql.append(" AND t.ativo = :ativo");
            params.put("ativo", ativo);
        }
        if (busca != null && !busca.isBlank()) {
            jpql.append(" AND (LOWER(t.nomeFantasia) LIKE :q OR LOWER(t.razaoSocial) LIKE :q OR t.cnpj LIKE :q OR LOWER(t.numeroCrExercito) LIKE :q)");
            params.put("q", "%" + busca.strip().toLowerCase(Locale.ROOT) + "%");
        }
        long total = transportadoraRepository.count(jpql.toString(), params);
        page = PageResponse.limitarPagina(page, size, total);
        List<TransportadoraPceResponseDTO> itens = transportadoraRepository.find("SELECT t " + jpql + " ORDER BY " + ordem, params)
                .page(page, size).list().stream().map(ResponseMappers::toTransportadora).toList();
        return PageResponse.of(itens, page, size, total);
    }

    public PageResponse<UnidadeRetiradaResponseDTO> paginaUnidades(
            String busca, Boolean ativo, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "nome" : ordenar) {
            case "nome" -> "LOWER(u.nome) ASC, u.id ASC";
            case "recentes" -> "u.id DESC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        StringBuilder jpql = new StringBuilder("FROM UnidadeRetirada u WHERE 1 = 1");
        java.util.Map<String, Object> params = new java.util.HashMap<>();
        if (ativo != null) {
            jpql.append(" AND u.ativo = :ativo");
            params.put("ativo", ativo);
        }
        if (busca != null && !busca.isBlank()) {
            jpql.append(" AND (LOWER(u.nome) LIKE :q OR LOWER(u.codigoUnidade) LIKE :q OR LOWER(u.municipio.nome) LIKE :q)");
            params.put("q", "%" + busca.strip().toLowerCase(Locale.ROOT) + "%");
        }
        long total = unidadeRepository.count(jpql.toString(), params);
        page = PageResponse.limitarPagina(page, size, total);
        List<UnidadeRetiradaResponseDTO> itens = unidadeRepository.find("SELECT u " + jpql + " ORDER BY " + ordem, params)
                .page(page, size).list().stream().map(ResponseMappers::toUnidade).toList();
        return PageResponse.of(itens, page, size, total);
    }

    public PageResponse<CupomResponseDTO> paginaCupons(
            String busca, Boolean ativo, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "recentes" : ordenar) {
            case "recentes" -> "c.id DESC";
            case "codigo" -> "LOWER(c.codigo) ASC, c.id ASC";
            case "validade" -> "c.validoAte ASC, c.id ASC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        StringBuilder jpql = new StringBuilder("FROM Cupom c WHERE 1 = 1");
        java.util.Map<String, Object> params = new java.util.HashMap<>();
        if (ativo != null) {
            jpql.append(" AND c.ativo = :ativo");
            params.put("ativo", ativo);
        }
        if (busca != null && !busca.isBlank()) {
            jpql.append(" AND (LOWER(c.codigo) LIKE :q OR LOWER(c.descricao) LIKE :q)");
            params.put("q", "%" + busca.strip().toLowerCase(Locale.ROOT) + "%");
        }
        Instant agora = Instant.now();
        long total = cupomRepository.count(jpql.toString(), params);
        page = PageResponse.limitarPagina(page, size, total);
        List<CupomResponseDTO> itens = cupomRepository.find("SELECT c " + jpql + " ORDER BY " + ordem, params)
                .page(page, size).list().stream().map(c -> toCupomDto(c, agora)).toList();
        return PageResponse.of(itens, page, size, total);
    }

    public ArmaResponseDTO buscarArmaAdmin(Long id) {
        Arma a = armaRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Arma não encontrada."));
        return ResponseMappers.toArma(a);
    }

    @Transactional
    public void atualizarAtivo(String colecao, Long id, AtualizarAtivoDTO dto) {
        definirAtivo(colecao, id, dto.ativo(), dto.versao());
    }

    @Transactional
    public void atualizarClienteAtivo(Long id, AtualizarAtivoDTO dto) {
        authService.obterAdministradorAutenticado();
        definirAtivo(clienteRepository, id, dto.ativo(), dto.versao(), Cliente::getVersao, Cliente::setAtivo);
    }

    private void definirAtivo(String colecao, Long id, Boolean ativo, Long versao) {
        switch (colecao) {
            case "marcas" -> definirAtivo(marcaRepository, id, ativo, versao,
                    Marca::getVersao, Marca::setAtivo);
            case "categorias" -> definirAtivo(categoriaRepository, id, ativo, versao,
                    CategoriaArma::getVersao, CategoriaArma::setAtivo);
            case "calibres" -> definirAtivo(calibreRepository, id, ativo, versao,
                    Calibre::getVersao, Calibre::setAtivo);
            case "materiais" -> definirAtivo(materialRepository, id, ativo, versao,
                    MaterialConstrucao::getVersao, MaterialConstrucao::setAtivo);
            case "acabamentos" -> definirAtivo(acabamentoRepository, id, ativo, versao,
                    AcabamentoSuperficial::getVersao, AcabamentoSuperficial::setAtivo);
            case "sistemas-mira" -> definirAtivo(miraRepository, id, ativo, versao,
                    SistemaMira::getVersao, SistemaMira::setAtivo);
            case "armas" -> definirAtivo(armaRepository, id, ativo, versao,
                    Arma::getVersao, Arma::setAtivo);
            case "transportadoras-pce" -> definirAtivo(transportadoraRepository, id, ativo, versao,
                    TransportadoraPce::getVersao, TransportadoraPce::setAtivo);
            case "unidades-retirada" -> definirAtivo(unidadeRepository, id, ativo, versao,
                    UnidadeRetirada::getVersao, UnidadeRetirada::setAtivo);
            case "cupons" -> definirAtivo(cupomRepository, id, ativo, versao,
                    Cupom::getVersao, Cupom::setAtivo);
            default -> throw new ResourceNotFoundException("Cadastro não encontrado.");
        }
    }

    private <T> void definirAtivo(PanacheRepository<T> repositorio, Long id, Boolean ativo, Long versao,
            Function<T, Long> obterVersao, BiConsumer<T, Boolean> alterarAtivo) {
        T registro = repositorio.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Registro não encontrado."));
        verificarVersao(versao, obterVersao.apply(registro));
        alterarAtivo.accept(registro, ativo);
    }

    @Transactional
    public void inativarMarca(Long id) {
        definirAtivo("marcas", id, false, null);
    }

    @Transactional
    public void inativarCategoria(Long id) {
        definirAtivo("categorias", id, false, null);
    }

    @Transactional
    public void inativarCalibre(Long id) {
        definirAtivo("calibres", id, false, null);
    }

    @Transactional
    public void inativarMaterial(Long id) {
        definirAtivo("materiais", id, false, null);
    }

    @Transactional
    public void inativarAcabamento(Long id) {
        definirAtivo("acabamentos", id, false, null);
    }

    @Transactional
    public void inativarMira(Long id) {
        definirAtivo("sistemas-mira", id, false, null);
    }

    @Transactional
    public void inativarArma(Long id) {
        definirAtivo("armas", id, false, null);
    }

    @Transactional
    public void inativarTransportadora(Long id) {
        definirAtivo("transportadoras-pce", id, false, null);
    }

    @Transactional
    public void inativarUnidade(Long id) {
        definirAtivo("unidades-retirada", id, false, null);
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
        if (id != null && dto.versao() != null && !dto.versao().equals(c.getVersao())) {
            throw new ConflitoNegocioException("O cupom foi alterado por outro operador. Recarregue os dados antes de salvar.");
        }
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
        definirAtivo("cupons", id, false, null);
    }

    @Transactional
    public CredencialResponseDTO validarCredencialAdmin(Long clienteId, Long credId, ValidarCredencialAdminDTO dto) {
        CredencialHabilitacao cred = credencialRepository
                .find("id = ?1 AND cliente.id = ?2", credId, clienteId)
                .withLock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Credencial não encontrada para este cliente."));
        var destino = StatusValidacaoDocumento.valueOf(dto.statusValidacaoId());
        if (destino == StatusValidacaoDocumento.PENDENTE_ENVIO && cred.getStatusValidacao() != destino) {
            throw new ConflitoNegocioException("Uma credencial submetida não pode voltar a rascunho.");
        }
        var hoje = java.time.LocalDate.now();
        if (destino == StatusValidacaoDocumento.APROVADO && (cred.getDataEmissao().isAfter(hoje)
                || (cred.getDataValidade() == null ? cred.getTipoCredencial() != TipoCredencialHabilitacao.CADASTRO_SINARM_PF
                    : cred.getDataValidade().isBefore(hoje)))) {
            throw new ValidationException("dataValidade", "A credencial precisa estar vigente para aprovação.");
        }
        cred.setStatusValidacao(destino);
        notificacoes.atualizar(true);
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
