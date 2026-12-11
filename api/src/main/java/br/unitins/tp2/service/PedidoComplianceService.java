package br.unitins.tp2.service;

import br.unitins.tp2.dto.PageResponse;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.mapper.ResponseMappers;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.*;
import br.unitins.tp2.validation.ValidadorDocumentoLegal;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import io.quarkus.scheduler.Scheduled;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.LockModeType;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import com.stripe.model.checkout.Session;

@ApplicationScoped
public class PedidoComplianceService {

    @Inject
    AuthService authService;
    @Inject
    ArmaRepository armaRepository;
    @Inject
    ExemplarArmaRepository exemplarRepository;
    @Inject
    EnderecoRepository enderecoRepository;
    @Inject
    TransportadoraPceRepository transportadoraRepository;
    @Inject
    UnidadeRetiradaRepository unidadeRepository;
    @Inject
    CupomRepository cupomRepository;
    @Inject
    PedidoRepository pedidoRepository;
    @Inject
    PagamentoRepository pagamentoRepository;
    @Inject
    EventoWebhookPagamentoRepository webhookRepository;
    @Inject
    DocumentoConformidadeRepository documentoRepository;
    @Inject
    GuiaTrafegoLogisticaRepository guiaRepository;
    @Inject
    StripePagamentoGateway stripeGateway;
    @Inject
    SimuladorPagamentoGateway simuladorGateway;
    @Inject
    ValidadorDocumentoLegal validador;
    @Inject
    ArmazenamentoArquivoService armazenamentoArquivoService;
    @Inject
    ImagemPublicaService imagensPublicas;
    @Inject
    ClienteRepository clienteRepository;

    @ConfigProperty(name = "pedidos.prazo-pagamento-minutos", defaultValue = "30")
    long prazoPagamentoMinutos;

    @ConfigProperty(name = "pagamentos.simulacao.habilitada", defaultValue = "false")
    boolean simulacaoHabilitada;

    @Transactional
    public List<Long> consultarAptidaoCarrinho(List<Long> armas) {
        if (armas.isEmpty() || armas.size() > 50 || armas.stream().anyMatch(id -> id == null || id <= 0)) {
            throw new ValidationException("arma", "Informe de um a 50 modelos válidos.");
        }
        if (Boolean.TRUE.equals(authService.obterUsuarioAutenticado().getTrocaSenhaObrigatoria())) {
            return List.of();
        }

        Cliente cliente = authService.obterClienteAutenticado();
        if (!PedidoCatalogoService.verificarPerfil(cliente).apto()
                || cliente.getEnderecos().stream().noneMatch(e -> Boolean.TRUE.equals(e.getPossuiCofreHomologado()))) {
            return List.of();
        }

        LocalDate hoje = LocalDate.now();
        return armaRepository.list("id in ?1 and ativo = true and marca.ativo = true", armas).stream()
                .filter(arma -> aptoParaCarrinho(cliente, arma, hoje))
                .map(Arma::getId)
                .toList();
    }

    private boolean aptoParaCarrinho(Cliente cliente, Arma arma, LocalDate hoje) {
        if (arma.getClassificacaoLegal() == ClassificacaoLegalPce.USO_RESTRITO
                && cliente.getCategoriaAdquirente() == CategoriaAdquirente.CIDADAO_POSSE_SINARM) {
            return false;
        }
        try {
            validador.validarElegibilidadeCompraArma(cliente, arma, hoje);
            return true;
        } catch (ConflitoNegocioException | ValidationException e) {
            return false;
        }
    }

    public RevisaoCheckoutResponseDTO revisarCheckout(RevisaoCheckoutDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        LocalDate hoje = LocalDate.now();
        Endereco endereco = buscarEnderecoDoCliente(cliente, dto.enderecoId());
        ModalidadeEntregaPce modalidade = ModalidadeEntregaPce.valueOf(dto.modalidadeEntregaId());

        BigDecimal subtotal = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        for (ItemCheckoutDTO item : dto.itens()) {
            Arma arma = armaRepository.findByIdOptional(item.armaId())
                    .filter(a -> Boolean.TRUE.equals(a.getAtivo()) && Boolean.TRUE.equals(a.getMarca().getAtivo()))
                    .orElseThrow(() -> new ResourceNotFoundException("Arma indisponível: " + item.armaId()));
            validador.validarElegibilidadeCompraArma(cliente, arma, hoje);
            if (arma.getQuantidadeEstoque() < item.quantidade()) {
                throw new ConflitoNegocioException("Estoque insuficiente para " + arma.getNome());
            }
            subtotal = subtotal.add(arma.getPreco().multiply(BigDecimal.valueOf(item.quantidade())));
        }

        CalculoLogistico logistica = calcularLogistica(modalidade, dto.unidadeRetiradaId(),
                dto.transportadoraPceId(), endereco, subtotal, hoje);

        BigDecimal desconto = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        String cupomCodigo = null;
        if (dto.codigoCupom() != null && !dto.codigoCupom().isBlank()) {
            Cupom cupom = validarCupom(dto.codigoCupom(), subtotal, Instant.now());
            desconto = cupom.calcularDesconto(subtotal);
            cupomCodigo = cupom.getCodigo();
        }

        BigDecimal total = subtotal.subtract(desconto).max(BigDecimal.ZERO)
                .add(logistica.frete()).add(logistica.seguro()).setScale(2, RoundingMode.HALF_UP);

        List<String> avisos = List.of(
                "A entrega ou retirada física ocorrerá exclusivamente após emissão da NF-e com nº de série, CRAF e Guia de Tráfego (GT).",
                "A arma será entregue obrigatoriamente desmuniciada e apenas ao próprio titular do CPF.");

        return new RevisaoCheckoutResponseDTO(
                subtotal, desconto, cupomCodigo, logistica.frete(), logistica.seguro(), total,
                logistica.prazoDias(),
                ResponseMappers.enumDto(modalidade.getId(), modalidade.name(), modalidade.getLabel()),
                logistica.resumoDestino(), true, avisos);
    }

    @Transactional
    public PedidoResponseDTO criarPedido(CriarPedidoDTO dto) {
        if (!Boolean.TRUE.equals(dto.declaracaoTermosLegaisAceita())) {
            throw new ValidationException("declaracaoTermosLegaisAceita",
                    "É obrigatório confirmar a declaração de responsabilidade legal (Lei 10.826/2003 e Decreto 11.615/2023).");
        }
        Cliente cliente = authService.obterClienteAutenticado();
        String hashReq = calcularHashCheckout(cliente.getId(), dto);

        // Advisory lock on chaveCheckout for deterministic idempotency
        pedidoRepository.getEntityManager()
                .createNativeQuery("SELECT pg_advisory_xact_lock(:k)")
                .setParameter("k",
                        dto.chaveCheckout().getMostSignificantBits() ^ dto.chaveCheckout().getLeastSignificantBits())
                .getSingleResult();

        Optional<Pedido> existente = pedidoRepository.findByChaveCheckout(dto.chaveCheckout());
        if (existente.isPresent()) {
            Pedido p = existente.get();
            if (!p.getCliente().getId().equals(cliente.getId()) || !p.getRequisicaoHash().equals(hashReq)) {
                throw new ConflitoNegocioException("Chave de checkout já utilizada com parâmetros distintos.");
            }
            return ResponseMappers.toPedido(p);
        }

        LocalDate hoje = LocalDate.now();
        Instant agora = Instant.now();
        Endereco endereco = buscarEnderecoDoCliente(cliente, dto.enderecoId());
        if (!Boolean.TRUE.equals(endereco.getPossuiCofreHomologado())) {
            throw new ValidationException("enderecoId",
                    "O endereço de guarda do acervo deve possuir cofre ou local seguro com tranca declarado (DSA - Decreto 11.615/2023).");
        }

        List<Long> idsOrdenados = dto.itens().stream()
                .map(ItemCheckoutDTO::armaId).distinct().sorted().toList();
        if (idsOrdenados.size() != dto.itens().size()) {
            throw new ValidationException("itens", "Não envie itens duplicados para a mesma arma no pedido.");
        }

        List<Arma> armasTravadas = armaRepository.lockByIdsOrdenados(idsOrdenados);
        if (armasTravadas.size() != idsOrdenados.size()) {
            throw new ResourceNotFoundException("Uma ou mais armas informadas não existem.");
        }
        Map<Long, Arma> mapaArmas = armasTravadas.stream().collect(Collectors.toMap(Arma::getId, a -> a));

        BigDecimal subtotal = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        for (ItemCheckoutDTO reqItem : dto.itens()) {
            Arma arma = mapaArmas.get(reqItem.armaId());
            if (!Boolean.TRUE.equals(arma.getAtivo()) || !Boolean.TRUE.equals(arma.getMarca().getAtivo())) {
                throw new ConflitoNegocioException("A arma '" + arma.getNome() + "' não está mais ativa.");
            }
            validador.validarElegibilidadeCompraArma(cliente, arma, hoje);
            if (reqItem.precoEsperado() != null && arma.getPreco().compareTo(reqItem.precoEsperado()) != 0) {
                throw new ConflitoNegocioException(
                        "O preço da arma '" + arma.getNome() + "' foi atualizado. Revise o checkout.");
            }
            if (arma.getQuantidadeEstoque() < reqItem.quantidade()) {
                throw new ConflitoNegocioException("Estoque insuficiente para '" + arma.getNome() + "'.");
            }
            arma.setQuantidadeEstoque(arma.getQuantidadeEstoque() - reqItem.quantidade());
            subtotal = subtotal.add(arma.getPreco().multiply(BigDecimal.valueOf(reqItem.quantidade())));
        }

        ModalidadeEntregaPce modalidade = ModalidadeEntregaPce.valueOf(dto.modalidadeEntregaId());
        CalculoLogistico logistica = calcularLogistica(modalidade, dto.unidadeRetiradaId(),
                dto.transportadoraPceId(), endereco, subtotal, hoje);

        if (dto.freteEsperado() != null && logistica.frete().compareTo(dto.freteEsperado()) != 0) {
            throw new ConflitoNegocioException("O valor do frete/taxa logística mudou. Revise o checkout.");
        }

        Cupom cupom = null;
        BigDecimal desconto = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (dto.codigoCupom() != null && !dto.codigoCupom().isBlank()) {
            cupom = validarCupomComLock(dto.codigoCupom(), subtotal, agora);
            desconto = cupom.calcularDesconto(subtotal);
            cupom.setQuantidadeUsada(cupom.getQuantidadeUsada() + 1);
        }

        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setChaveCheckout(dto.chaveCheckout());
        pedido.setRequisicaoHash(hashReq);
        pedido.setCodigoPedido(
                "PED-" + hoje.getYear() + "-" + String.format("%06d", (System.nanoTime() % 900000L) + 100000L));
        pedido.setStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
        pedido.setModalidadeEntrega(modalidade);
        pedido.setUnidadeRetirada(logistica.unidade());
        pedido.setTransportadoraPce(logistica.transportadora());
        pedido.setUnidadeRetiradaSnapshot(logistica.unidade() != null ? logistica.unidade().getNome() : null);
        pedido.setTransportadoraSnapshot(
                logistica.transportadora() != null ? logistica.transportadora().getNomeFantasia() : null);
        pedido.setCupom(cupom);
        pedido.setCodigoCupomSnapshot(cupom != null ? cupom.getCodigo() : null);
        pedido.setValorDesconto(desconto);
        pedido.setFrete(logistica.frete());
        pedido.setValorSeguroPce(logistica.seguro());
        pedido.setPrazoEstimadoDiasUteis(logistica.prazoDias());
        pedido.setDeclaracaoTermosLegaisAceita(true);
        pedido.setCriadoEm(agora);
        pedido.setExpiraPagamentoEm(agora.plus(Duration.ofMinutes(Math.max(1L, prazoPagamentoMinutos))));

        EnderecoGuardaSnapshot snap = new EnderecoGuardaSnapshot();
        snap.setDestinatarioTitular(cliente.getNomeCompleto());
        snap.setCpfTitular(cliente.getCpf());
        snap.setCep(endereco.getCep());
        snap.setLogradouro(endereco.getLogradouro());
        snap.setNumero(endereco.getNumero());
        snap.setComplemento(endereco.getComplemento());
        snap.setBairro(endereco.getBairro());
        snap.setMunicipio(endereco.getMunicipio().getNome());
        snap.setUf(endereco.getMunicipio().getEstado().getSigla());
        pedido.setEnderecoGuarda(snap);

        for (ItemCheckoutDTO reqItem : dto.itens()) {
            Arma arma = mapaArmas.get(reqItem.armaId());
            ItemPedido ip = new ItemPedido();
            ip.setPedido(pedido);
            ip.setArma(arma);
            ip.setSkuSnapshot(arma.getSku());
            ip.setNomeArmaSnapshot(arma.getNome());
            ip.setModeloSnapshot(arma.getModeloComercial());
            ip.setMarcaSnapshot(arma.getMarca().getNome());
            ip.setCalibreSnapshot(arma.getCalibre().getCodigoNominal());
            ip.setClassificacaoLegalSnapshot(arma.getClassificacaoLegal());
            ip.setAcabamentoSnapshot(arma.getAcabamento().getNome());
            ip.setQuantidade(reqItem.quantidade());
            ip.setPrecoUnitario(arma.getPreco());
            pedido.getItens().add(ip);
        }

        ProcessoConformidade proc = new ProcessoConformidade();
        proc.setPedido(pedido);
        proc.setProtocoloInterno(
                "CMP-" + hoje.getYear() + "-" + String.format("%06d", (System.nanoTime() % 900000L) + 100000L));
        proc.setOrgaoRegulador(definirOrgaoReguladorPadrao(cliente.getCategoriaAdquirente()));
        proc.setFaseAtual(FaseConformidadeLegal.AGUARDANDO_AUTORIZACAO_COMPRA);
        pedido.setConformidade(proc);

        registrarEvento(pedido, null, StatusPedido.AGUARDANDO_PAGAMENTO,
                "Pedido criado", "Estoque reservado atomicamente; aguardando confirmação de pagamento.");

        pedidoRepository.persist(pedido);
        return ResponseMappers.toPedido(pedido);
    }

    @Transactional
    public PagamentoResponseDTO iniciarPagamento(Long pedidoId, IniciarPagamentoStripeDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        Pedido pedido = pedidoRepository.lockById(pedidoId)
                .filter(p -> p.getCliente().getId().equals(cliente.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));

        Instant agora = Instant.now();
        if (pedido.getStatus() == StatusPedido.AGUARDANDO_PAGAMENTO && agora.isAfter(pedido.getExpiraPagamentoEm())) {
            expirarOuCancelarInterno(pedido, StatusPedido.EXPIRADO, "Prazo de pagamento expirado.");
            throw new ConflitoNegocioException("O prazo de pagamento deste pedido expirou e a reserva foi liberada.");
        }
        if (pedido.getStatus() != StatusPedido.AGUARDANDO_PAGAMENTO) {
            throw new ConflitoNegocioException("Este pedido não está aguardando pagamento.");
        }

        Optional<Pagamento> idemp = pagamentoRepository.find("chaveIdempotencia = ?1", dto.chaveIdempotencia())
                .firstResultOptional();
        if (idemp.isPresent()) {
            Pagamento pg = idemp.get();
            if (!pg.getPedido().getId().equals(pedido.getId())) {
                throw new ConflitoNegocioException("Chave de idempotência já utilizada em outro pedido.");
            }
            return ResponseMappers.toPedido(pedido).pagamentos().stream()
                    .filter(item -> item.id().equals(pg.getId())).findFirst().orElseThrow();
        }

        FormaPagamento forma = FormaPagamento.valueOf(dto.formaPagamentoId());
        boolean usaStripe = stripeGateway.estaConfigurado();
        if (!usaStripe && !simulacaoHabilitada) {
            throw new ConflitoNegocioException("Pagamento indisponível no momento.");
        }
        if (usaStripe && forma != FormaPagamento.CARTAO_CREDITO) {
            throw new ConflitoNegocioException("Forma de pagamento não suportada nesta operação.");
        }
        Pagamento existente = pedido.getPagamentos().stream()
                .filter(p -> p.getProvedor() == ProvedorPagamento.STRIPE && p.getStatus() == StatusPagamento.PENDENTE)
                .findFirst().orElse(null);
        if (existente != null && usaStripe) {
            return ResponseMappers.toPedido(pedido).pagamentos().stream()
                    .filter(item -> item.id().equals(existente.getId())).findFirst().orElseThrow();
        }
        Pagamento pg = usaStripe
                ? stripeGateway.criarIntencaoPagamento(pedido, forma, dto.chaveIdempotencia(), false)
                : simuladorGateway.criarIntencaoPagamento(pedido, forma, dto.chaveIdempotencia(), true);
        pagamentoRepository.persist(pg);
        pedido.getPagamentos().add(pg);
        if (pg.getStatus() == StatusPagamento.APROVADO) {
            confirmarPedidoPago(pedido, pg.getProvedor() == ProvedorPagamento.STRIPE
                    ? "Pagamento confirmado via Stripe."
                    : "Pagamento confirmado.");
        }

        pagamentoRepository.flush();
        return ResponseMappers.toPedido(pedido).pagamentos().stream()
                .filter(item -> item.chaveIdempotencia().equals(dto.chaveIdempotencia()))
                .findFirst().orElseThrow();
    }

    @Transactional
    public void processarWebhookStripe(String rawPayload, String signatureHeader) {
        Event event = stripeGateway.validarConstruirEventoWebhook(rawPayload, signatureHeader);
        String eventId = event.getId();
        if (webhookRepository.find("provedor = ?1 AND eventoExternoId = ?2",
                ProvedorPagamento.STRIPE, eventId).firstResultOptional().isPresent()) {
            return;
        }

        EventoWebhookPagamento log = new EventoWebhookPagamento();
        log.setProvedor(ProvedorPagamento.STRIPE);
        log.setEventoExternoId(eventId);
        log.setTipoEvento(event.getType());
        log.setAssinaturaValida(true);
        log.setPayloadHash(sha256Hex(rawPayload));
        log.setRecebidoEm(Instant.now());
        log.setStatusProcessamento(StatusProcessamentoWebhook.PROCESSADO);

        if (!Boolean.FALSE.equals(event.getLivemode())) {
            throw new ConflitoNegocioException("Evento de pagamento incompatível com esta operação.");
        }
        boolean sucesso = "payment_intent.succeeded".equals(event.getType());
        if ("checkout.session.completed".equals(event.getType())
                || "checkout.session.expired".equals(event.getType())) {
            Session session = event.getDataObjectDeserializer().getObject()
                    .filter(Session.class::isInstance).map(Session.class::cast)
                    .orElseThrow(() -> new ConflitoNegocioException("Evento de checkout pendente de reconciliação."));

            Pagamento pg = pagamentoRepository.find("stripeCheckoutSessionId = ?1", session.getId())
                    .firstResultOptional()
                    .orElseThrow(() -> new ConflitoNegocioException("Pagamento da sessão ainda não encontrado."));

            Pedido pedido = pedidoRepository.lockById(pg.getPedido().getId()).orElseThrow();
            pagamentoRepository.getEntityManager().refresh(pg);
            log.setPagamento(pg);

            if ("checkout.session.completed".equals(event.getType()) && pg.getStatus() != StatusPagamento.APROVADO) {
                boolean pago = "paid".equals(session.getPaymentStatus());
                if (!pago
                        || pedido.getStatus() != StatusPedido.AGUARDANDO_PAGAMENTO
                        || pg.getStatus() == StatusPagamento.CANCELADO
                        || pg.getStatus() == StatusPagamento.ESTORNADO
                        || pedido.getExpiraPagamentoEm().isBefore(Instant.now())
                        || !pg.getMoeda().equalsIgnoreCase(session.getCurrency())
                        || !java.util.Objects.equals(pg.getValorCentavos(), session.getAmountTotal())) {
                    log.setStatusProcessamento(StatusProcessamentoWebhook.AGUARDANDO_RECONCILIACAO);
                } else {
                    pg.setStripePaymentIntentId(session.getPaymentIntent());
                    pg.setStatus(StatusPagamento.APROVADO);
                    pg.setProcessadoEm(Instant.now());
                    confirmarPedidoPago(pedido, "Pagamento confirmado via Stripe Checkout.");
                }
            } else if ("checkout.session.expired".equals(event.getType())
                    && pg.getStatus() == StatusPagamento.PENDENTE) {
                pg.setStatus(StatusPagamento.CANCELADO);
            }
        } else if (sucesso || "payment_intent.payment_failed".equals(event.getType())) {
            // bloco existente de PaymentIntent
        }
        if (sucesso || "payment_intent.payment_failed".equals(event.getType())) {
            PaymentIntent pi = event.getDataObjectDeserializer().getObject()
                    .filter(PaymentIntent.class::isInstance).map(PaymentIntent.class::cast)
                    .orElseThrow(() -> new ConflitoNegocioException("Evento pendente de reconciliação."));
            Pagamento pg = pagamentoRepository.find("stripePaymentIntentId = ?1", pi.getId()).firstResultOptional()
                    .orElseThrow(
                            () -> new ConflitoNegocioException("Pagamento ainda não disponível para reconciliação."));
            Pedido pedido = pedidoRepository.lockById(pg.getPedido().getId()).orElseThrow();
            pagamentoRepository.getEntityManager().refresh(pg);
            log.setPagamento(pg);
            if (sucesso && pg.getStatus() != StatusPagamento.APROVADO) {
                if (pedido.getStatus() != StatusPedido.AGUARDANDO_PAGAMENTO
                        || pg.getStatus() == StatusPagamento.CANCELADO || pg.getStatus() == StatusPagamento.ESTORNADO
                        || pedido.getExpiraPagamentoEm().isBefore(Instant.now())
                        || !pg.getMoeda().equalsIgnoreCase(pi.getCurrency())
                        || !java.util.Objects.equals(pg.getValorCentavos(), pi.getAmountReceived())) {
                    log.setStatusProcessamento(StatusProcessamentoWebhook.AGUARDANDO_RECONCILIACAO);
                } else {
                    pg.setStatus(StatusPagamento.APROVADO);
                    pg.setProcessadoEm(Instant.now());
                    pg.setStripeChargeId(pi.getLatestCharge());
                    confirmarPedidoPago(pedido, "Pagamento confirmado via Stripe.");
                }
            } else if (!sucesso && pg.getStatus() == StatusPagamento.PENDENTE) {
                pg.setStatus(StatusPagamento.RECUSADO);
            }
        }
        log.setProcessadoEm(Instant.now());
        webhookRepository.persist(log);
    }

    @Transactional
    public PedidoResponseDTO cancelarPedidoPeloCliente(Long pedidoId) {
        Cliente cliente = authService.obterClienteAutenticado();
        Pedido pedido = pedidoRepository.lockById(pedidoId)
                .filter(p -> p.getCliente().getId().equals(cliente.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
        if (pedido.getStatus() != StatusPedido.AGUARDANDO_PAGAMENTO) {
            throw new ConflitoNegocioException(
                    "Apenas pedidos aguardando pagamento podem ser cancelados diretamente pelo cliente.");
        }
        expirarOuCancelarInterno(pedido, StatusPedido.CANCELADO, "Pedido cancelado pelo titular antes do pagamento.");
        return ResponseMappers.toPedido(pedido);
    }

    @Transactional
    public PedidoResponseDTO submeterDocumentoCliente(Long pedidoId, SubmeterDocumentoConformidadeDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        Pedido pedido = pedidoRepository.lockById(pedidoId)
                .filter(p -> p.getCliente().getId().equals(cliente.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));

        if (pedido.getStatus() != StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS
                && pedido.getStatus() != StatusPedido.EM_ANALISE_COMPLIANCE
                && pedido.getStatus() != StatusPedido.FATURADO_AGUARDANDO_CRAF_GT) {
            throw new ConflitoNegocioException("O pedido não está em fase de recebimento documental.");
        }

        DocumentoConformidade doc = new DocumentoConformidade();
        doc.setProcessoConformidade(pedido.getConformidade());
        doc.setTipoDocumento(TipoDocumentoLegal.valueOf(dto.tipoDocumentoId()));
        doc.setNumeroDocumento(dto.numeroDocumento());
        doc.setOrgaoEmissor(OrgaoRegulador.valueOf(dto.orgaoEmissorId()));
        doc.setUfEmissora(dto.ufEmissora());
        doc.setDataEmissao(dto.dataEmissao());
        doc.setDataValidade(dto.dataValidade());
        doc.setArquivoUrl(armazenamentoArquivoService.confirmarVinculo(pedidoId, dto.arquivoUrl()));
        doc.setNomeArquivo(dto.nomeArquivo());
        doc.setMimeType(dto.mimeType());
        doc.setSubmetidoEm(Instant.now());
        doc.setStatusValidacao(StatusValidacaoDocumento.EM_ANALISE);

        validador.validarFormatoEVigencia(doc, LocalDate.now());
        documentoRepository.persist(doc);
        pedido.getConformidade().getDocumentos().add(doc);

        if (pedido.getStatus() == StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS
                && doc.getTipoDocumento() == TipoDocumentoLegal.AUTORIZACAO_AQUISICAO) {
            pedido.setStatus(StatusPedido.EM_ANALISE_COMPLIANCE);
            pedido.getConformidade().setFaseAtual(FaseConformidadeLegal.EM_ANALISE_AUTORIZACAO);
            registrarEvento(pedido, null, StatusPedido.EM_ANALISE_COMPLIANCE,
                    "Autorização de Aquisição recebida", "Documento submetido para conferência do armeiro.");
        } else if (pedido.getStatus() == StatusPedido.FATURADO_AGUARDANDO_CRAF_GT
                && doc.getTipoDocumento() == TipoDocumentoLegal.CERTIFICADO_REGISTRO_CRAF) {
            pedido.getConformidade().setFaseAtual(FaseConformidadeLegal.EM_ANALISE_CRAF_E_GUIA);
            registrarEvento(pedido, null, StatusPedido.FATURADO_AGUARDANDO_CRAF_GT,
                    "CRAF recebido", "Certificado de Registro de Arma de Fogo enviado pelo titular.");
        }

        return ResponseMappers.toPedido(pedido);
    }

    @Transactional
    public PedidoResponseDTO analisarDocumentoAdmin(Long pedidoId, Long docId, AnalisarDocumentoAdminDTO dto) {
        Administrador admin = authService.obterAdministradorAutenticado();
        Pedido pedido = pedidoRepository.lockById(pedidoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
        DocumentoConformidade doc = documentoRepository
                .find("id = ?1 AND processoConformidade.pedido.id = ?2", docId, pedidoId)
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Documento não encontrado neste pedido."));

        doc.setAvaliadoPorAdmin(admin);
        doc.setAvaliadoEm(Instant.now());
        pedido.getConformidade().setAnalistaAdmin(admin);
        if (dto.parecerGeral() != null) {
            pedido.getConformidade().setParecerGeral(dto.parecerGeral());
        }

        if (Boolean.TRUE.equals(dto.aprovado())) {
            armazenamentoArquivoService.confirmarVinculo(pedidoId, doc.getArquivoUrl());
            validador.validarFormatoEVigencia(doc, LocalDate.now());
            doc.setStatusValidacao(StatusValidacaoDocumento.APROVADO);
            doc.setMotivoRejeicao(null);
            if (doc.getTipoDocumento() == TipoDocumentoLegal.AUTORIZACAO_AQUISICAO) {
                pedido.getConformidade().setFaseAtual(FaseConformidadeLegal.AGUARDANDO_FATURAMENTO_E_SERIE);
            }
            registrarEvento(pedido, admin, pedido.getStatus(), "Documento aprovado",
                    doc.getTipoDocumento().getLabel() + " validado com sucesso.");
        } else {
            if (dto.motivoRejeicao() == null || dto.motivoRejeicao().isBlank()) {
                throw new ValidationException("motivoRejeicao", "Informe o motivo da rejeição documental.");
            }
            doc.setStatusValidacao(StatusValidacaoDocumento.RECUSADO);
            doc.setMotivoRejeicao(dto.motivoRejeicao().strip());
            if (pedido.getStatus() == StatusPedido.EM_ANALISE_COMPLIANCE) {
                pedido.setStatus(StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS);
                pedido.getConformidade().setFaseAtual(FaseConformidadeLegal.AGUARDANDO_AUTORIZACAO_COMPRA);
            }
            registrarEvento(pedido, admin, pedido.getStatus(), "Pendência documental",
                    doc.getTipoDocumento().getLabel() + " recusado: " + doc.getMotivoRejeicao());
        }
        return ResponseMappers.toPedido(pedido);
    }

    @Transactional
    public PedidoResponseDTO faturarEAlocarExemplaresAdmin(Long pedidoId, FaturarAlocarSerieAdminDTO dto) {
        Administrador admin = authService.obterAdministradorAutenticado();
        Pedido pedido = pedidoRepository.lockById(pedidoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));

        if (pedido.getStatus() != StatusPedido.EM_ANALISE_COMPLIANCE
                && pedido.getStatus() != StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS) {
            throw new ConflitoNegocioException("O pedido não está apto para faturamento e alocação de série.");
        }

        boolean possuiAutorizacaoAprovada = pedido.getConformidade().getDocumentos().stream()
                .anyMatch(d -> d.getTipoDocumento() == TipoDocumentoLegal.AUTORIZACAO_AQUISICAO
                        && d.getStatusValidacao() == StatusValidacaoDocumento.APROVADO
                        && armazenamentoArquivoService.pertenceAoPedido(pedidoId, d.getArquivoUrl()));
        if (!possuiAutorizacaoAprovada) {
            throw new ConflitoNegocioException(
                    "Não é permitido emitir NF-e nem alocar nº de série antes da aprovação da Autorização de Aquisição.");
        }

        String chaveLimpa = validador.normalizarEValidarChaveNfe(dto.chaveAcessoNfe());
        Instant agora = Instant.now();

        for (ItemPedido item : pedido.getItens()) {
            List<ExemplarArma> disponiveis = exemplarRepository.lockDisponiveisPorArma(item.getArma().getId(),
                    item.getQuantidade());
            if (disponiveis.size() < item.getQuantidade()) {
                throw new ConflitoNegocioException(
                        "Não há exemplares físicos com nº de série DISPONÍVEL suficientes no cofre para "
                                + item.getSkuSnapshot());
            }
            for (ExemplarArma ex : disponiveis) {
                ex.setStatusExemplar(StatusExemplarArma.ALOCADO_NF_EMITIDA);
                AlocacaoExemplarPedido aloc = new AlocacaoExemplarPedido();
                aloc.setItemPedido(item);
                aloc.setExemplarArma(ex);
                aloc.setAlocadoPorAdmin(admin);
                aloc.setNumeroSerieSnapshot(ex.getNumeroSerie());
                aloc.setAlocadoEm(agora);
                item.getExemplaresAlocados().add(aloc);
            }
        }

        NotaFiscalPedido nf = new NotaFiscalPedido();
        nf.setPedido(pedido);
        nf.setEmitidaPorAdmin(admin);
        nf.setNumeroNota(dto.numeroNota().strip());
        nf.setSerieNota(dto.serieNota().strip());
        nf.setChaveAcessoNfe(chaveLimpa);
        nf.setCodigoAutenticidade(dto.codigoAutenticidade());
        nf.setCfop(dto.cfop().strip());
        nf.setValorProdutos(pedido.getSubtotal());
        nf.setValorTotalNota(pedido.getTotal());
        nf.setEmitidaEm(agora);
        imagensPublicas.verificarVinculo(dto.danfeUrl());
        nf.setDanfeUrl(dto.danfeUrl());
        pedido.setNotaFiscal(nf);

        ProcessoConformidade proc = pedido.getConformidade();
        proc.setAnalistaAdmin(admin);
        proc.setProtocoloVenda48h(dto.protocoloComunicacaoVenda48h().strip());
        proc.setVendaComunicadaEm(agora);
        proc.setPrazoLimite48h(agora.plus(Duration.ofHours(48)));
        proc.setFaseAtual(FaseConformidadeLegal.AGUARDANDO_CRAF_E_GUIA_CLIENTE);

        pedido.setStatus(StatusPedido.FATURADO_AGUARDANDO_CRAF_GT);
        registrarEvento(pedido, admin, StatusPedido.FATURADO_AGUARDANDO_CRAF_GT,
                "NF-e emitida e nº de série alocado",
                "Exemplar(es) vinculado(s) à NF-e " + nf.getNumeroNota()
                        + " e venda comunicada (art. 17 §1º Dec. 11.615/2023). Aguardando CRAF e Guia de Tráfego.");

        return ResponseMappers.toPedido(pedido);
    }

    @Transactional
    public PedidoResponseDTO registrarGuiaTrafego(Long pedidoId, RegistrarGuiaTrafegoDTO dto, boolean porAdmin) {
        Pedido pedido;
        Administrador admin = null;
        if (porAdmin) {
            admin = authService.obterAdministradorAutenticado();
            pedido = pedidoRepository.lockById(pedidoId)
                    .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
        } else {
            Cliente cliente = authService.obterClienteAutenticado();
            pedido = pedidoRepository.lockById(pedidoId)
                    .filter(p -> p.getCliente().getId().equals(cliente.getId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
        }

        if (pedido.getStatus() != StatusPedido.FATURADO_AGUARDANDO_CRAF_GT) {
            throw new ConflitoNegocioException("A Guia de Tráfego só pode ser vinculada após o faturamento da NF-e.");
        }
        if (!Boolean.TRUE.equals(dto.armaDesmuniciadaConfirmada())) {
            throw new ValidationException("armaDesmuniciadaConfirmada",
                    "O transporte legal exige confirmação expressa de arma desmuniciada.");
        }

        String numGuia = validador.validarFormatoGuiaTrafego(dto.numeroGuia(), dto.validaDe(), dto.validaAte(),
                LocalDate.now());

        GuiaTrafegoLogistica gt = new GuiaTrafegoLogistica();
        gt.setPedido(pedido);
        gt.setNumeroGuia(numGuia);
        gt.setTipoGuia(TipoGuiaTransito.valueOf(dto.tipoGuiaId()));
        gt.setOrgaoEmissor(OrgaoRegulador.valueOf(dto.orgaoEmissorId()));
        gt.setCodigoVerificacao(dto.codigoVerificacao().strip());
        gt.setOrigemTrajeto(dto.origemTrajeto().strip());
        gt.setDestinoAcervo(dto.destinoAcervo().strip());
        gt.setNumerosSerieAcobertados("");
        gt.setValidaDe(dto.validaDe());
        gt.setValidaAte(dto.validaAte());
        gt.setArmaDesmuniciadaConfirmada(true);
        if (dto.arquivoGuiaUrl() != null && !dto.arquivoGuiaUrl().isBlank()) {
            gt.setArquivoGuiaUrl(armazenamentoArquivoService.confirmarVinculo(pedidoId, dto.arquivoGuiaUrl()));
        }
        guiaRepository.persist(gt);
        pedido.getGuiasTrafego().add(gt);

        registrarEvento(pedido, admin, pedido.getStatus(), "Guia de Tráfego vinculada",
                "Guia " + numGuia + " aguardando conferência.");
        return ResponseMappers.toPedido(pedido);
    }

    @Transactional
    public PedidoResponseDTO liberarExpedicaoOuRetiradaAdmin(Long pedidoId, LiberarLogisticaAdminDTO dto) {
        Administrador admin = authService.obterAdministradorAutenticado();
        Pedido pedido = pedidoRepository.lockById(pedidoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));

        if (pedido.getStatus() != StatusPedido.FATURADO_AGUARDANDO_CRAF_GT) {
            throw new ConflitoNegocioException(
                    "O pedido precisa estar faturado aguardando validação final de CRAF/GT.");
        }
        if (pedido.getNotaFiscal() == null) {
            throw new ConflitoNegocioException("Nota Fiscal obrigatória ausente.");
        }

        LocalDate hoje = LocalDate.now();
        boolean crafAprovado = pedido.getConformidade().getDocumentos().stream()
                .anyMatch(d -> d.getTipoDocumento() == TipoDocumentoLegal.CERTIFICADO_REGISTRO_CRAF
                        && d.getStatusValidacao() == StatusValidacaoDocumento.APROVADO
                        && d.getDataValidade() != null && !d.getDataValidade().isBefore(hoje)
                        && armazenamentoArquivoService.pertenceAoPedido(pedidoId, d.getArquivoUrl()));
        if (!crafAprovado)
            throw new ConflitoNegocioException(
                    "É necessário possuir o CRAF vigente e aprovado no dossiê antes da liberação.");
        var guia = pedido.getGuiasTrafego().stream().filter(g -> g.getId().equals(dto.guiaId())
                && !g.getValidaDe().isAfter(hoje) && !g.getValidaAte().isBefore(hoje)
                && Boolean.TRUE.equals(g.getArmaDesmuniciadaConfirmada())).findFirst()
                .orElseThrow(() -> new ConflitoNegocioException("Selecione uma guia vigente."));
        var documentoGuia = pedido.getConformidade().getDocumentos().stream()
                .filter(d -> d.getTipoDocumento() == TipoDocumentoLegal.GUIA_TRAFEGO_TRANSITO
                        && d.getStatusValidacao() == StatusValidacaoDocumento.APROVADO
                        && guia.getNumeroGuia().equals(d.getNumeroDocumento())
                        && guia.getOrgaoEmissor() == d.getOrgaoEmissor()
                        && guia.getValidaAte().equals(d.getDataValidade())
                        && armazenamentoArquivoService.pertenceAoPedido(pedidoId, d.getArquivoUrl()))
                .findFirst().orElseThrow(() -> new ConflitoNegocioException(
                        "Anexe e aprove o documento da Guia de Tráfego correspondente no dossiê."));
        var series = pedido.getItens().stream().flatMap(item -> item.getExemplaresAlocados().stream())
                .map(AlocacaoExemplarPedido::getNumeroSerieSnapshot).collect(Collectors.toSet());
        var informadas = dto.seriesConferidas().stream().map(String::strip).collect(Collectors.toSet());
        if (series.isEmpty() || !series.equals(informadas))
            throw new ConflitoNegocioException("As séries informadas na guia divergem da alocação.");
        if (pedido.getTransportadoraPce() != null
                && pedido.getTransportadoraPce().getValidadeCrExercito().isBefore(hoje)) {
            throw new ConflitoNegocioException("O CR do Exército da transportadora selecionada está vencido.");
        }

        Instant agora = Instant.now();
        guia.setConferidaPorAdmin(admin);
        guia.setConferidaEm(agora);
        guia.setArquivoGuiaUrl(documentoGuia.getArquivoUrl());
        guia.setNumerosSerieAcobertados(String.join(", ", dto.seriesConferidas()));
        pedido.getConformidade().setFaseAtual(FaseConformidadeLegal.LIBERADO_PARA_EXPEDICAO_RETIRADA);
        pedido.getConformidade().setAprovadoEntregaEm(agora);
        pedido.setLiberadoLogisticaEm(agora);
        pedido.setCodigoRastreio(dto.codigoRastreio());

        StatusPedido novoStatus = pedido.getModalidadeEntrega() == ModalidadeEntregaPce.RETIRADA_PRESENCIAL_UNIDADE
                ? StatusPedido.PRONTO_PARA_RETIRADA
                : StatusPedido.EM_TRANSITO_PCE;
        pedido.setStatus(novoStatus);

        registrarEvento(pedido, admin, novoStatus, "Compliance aprovado — liberado",
                novoStatus == StatusPedido.PRONTO_PARA_RETIRADA
                        ? "Arma liberada no cofre da unidade para retirada pessoal pelo titular com CRAF e GT originais."
                        : "Remessa despachada desmuniciada via transportadora habilitada com CR de PCE.");

        return ResponseMappers.toPedido(pedido);
    }

    @Transactional
    public PedidoResponseDTO confirmarEntregaAoTitularAdmin(Long pedidoId, ConfirmarEntregaTitularAdminDTO dto) {
        Administrador admin = authService.obterAdministradorAutenticado();
        Pedido pedido = pedidoRepository.lockById(pedidoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));

        if (pedido.getStatus() != StatusPedido.PRONTO_PARA_RETIRADA
                && pedido.getStatus() != StatusPedido.EM_TRANSITO_PCE) {
            throw new ConflitoNegocioException("O pedido não está em fase de retirada ou trânsito.");
        }

        String cpfRecebedor = validador.normalizarEValidarCpf(dto.recebedorCpfVerificado());
        if (!cpfRecebedor.equals(pedido.getCliente().getCpf())) {
            throw new ConflitoNegocioException(
                    "Entrega bloqueada (BR-CMP-02): armas de fogo só podem ser entregues pessoalmente ao próprio titular do CPF cadastrado no CRAF.");
        }

        Instant agora = Instant.now();
        pedido.setRecebedorNomeTitular(dto.recebedorNomeTitular().strip());
        pedido.setRecebedorCpfVerificado(cpfRecebedor);
        pedido.setEntregueEm(agora);
        pedido.setStatus(StatusPedido.ENTREGUE_AO_TITULAR);

        for (ItemPedido ip : pedido.getItens()) {
            for (AlocacaoExemplarPedido aloc : ip.getExemplaresAlocados()) {
                aloc.getExemplarArma().setStatusExemplar(StatusExemplarArma.ENTREGUE_TITULAR);
            }
        }

        registrarEvento(pedido, admin, StatusPedido.ENTREGUE_AO_TITULAR,
                "Entregue ao titular", "Identidade, CRAF e Guia de Tráfego conferidos presencialmente.");
        return ResponseMappers.toPedido(pedido);
    }

    @Transactional(dontRollbackOn = StripePagamentoGateway.EstornoSemConfirmacaoException.class)
    public PedidoResponseDTO estornarPedidoAdmin(Long pedidoId, EstornarPedidoDTO dto) {
        Administrador admin = authService.obterAdministradorAutenticado();
        if (!Boolean.TRUE.equals(admin.getAlcadaEstornoFinanceiro())) {
            throw new ConflitoNegocioException("Este administrador não possui alçada financeira para estorno.");
        }
        Pedido pedido = pedidoRepository.lockById(pedidoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));

        if (pedido.getStatus() == StatusPedido.CANCELADO
                || pedido.getStatus() == StatusPedido.EXPIRADO
                || pedido.getStatus() == StatusPedido.REEMBOLSADO) {
            throw new ConflitoNegocioException("Pedido já finalizado em estado terminal.");
        }

        if (pedido.getPagamentos().stream().noneMatch(pg -> pg.getStatus() == StatusPagamento.APROVADO)) {
            throw new ConflitoNegocioException("Pedido sem liquidação para estornar.");
        }
        for (Pagamento pg : pedido.getPagamentos()) {
            if (pg.getStatus() == StatusPagamento.APROVADO) {
                if (pg.getProvedor() == ProvedorPagamento.STRIPE) {
                    stripeGateway.estornarPagamento(pg, dto.motivo());
                } else {
                    simuladorGateway.estornarPagamento(pg, dto.motivo());
                }
            } else if (pg.getStatus() == StatusPagamento.PENDENTE) {
                pg.setStatus(StatusPagamento.CANCELADO);
                pg.setProcessadoEm(Instant.now());
            }
        }

        if (pedido.getNotaFiscal() == null && pedido.getEntregueEm() == null) {
            restaurarEstoqueESeriesUmaVez(pedido);
        }
        pedido.setStatus(StatusPedido.REEMBOLSADO);
        pedido.setEstornadoEm(Instant.now());
        pedido.setMotivoCancelamentoEstorno(dto.motivo().strip());
        registrarEvento(pedido, admin, StatusPedido.REEMBOLSADO, "Pedido reembolsado", dto.motivo().strip());
        return ResponseMappers.toPedido(pedido);
    }

    public List<PedidoResponseDTO> listarMeusPedidos() {
        Cliente cliente = authService.obterClienteAutenticado();
        return pedidoRepository.find("cliente.id = ?1 ORDER BY criadoEm DESC", cliente.getId())
                .list().stream().map(ResponseMappers::toPedido).toList();
    }

    public PageResponse<PedidoHistoricoDTO> paginaMeusPedidos(String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar) {
            case "recentes" -> "criadoEm desc, id desc";
            case "antigos" -> "criadoEm, id";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        var consulta = pedidoRepository.find("cliente.id = ?1 order by " + ordem,
                authService.obterClienteAutenticado().getId());
        long total = consulta.count();
        page = PageResponse.limitarPagina(page, size, total);
        var pedidos = consulta.page(page, size).list().stream().map(p -> new PedidoHistoricoDTO(
                p.getId(), p.getCodigoPedido(), p.getCriadoEm(),
                ResponseMappers.enumDto(p.getStatus().getId(), p.getStatus().name(), p.getStatus().getLabel()),
                p.getItens().stream()
                        .map(i -> new ItemHistoricoDTO(i.getId(), i.getNomeArmaSnapshot(), i.getQuantidade()))
                        .toList()))
                .toList();
        return PageResponse.of(pedidos, page, size, total);
    }

    public PedidoResponseDTO buscarMeuPedido(Long id) {
        Cliente cliente = authService.obterClienteAutenticado();
        Pedido p = pedidoRepository.find("id = ?1 AND cliente.id = ?2", id, cliente.getId())
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
        return ResponseMappers.toPedido(p);
    }

    public PedidoResponseDTO buscarMeuPedidoPorCodigo(String codigo) {
        Long clienteId = authService.obterClienteAutenticado().getId();
        return pedidoRepository.buscarPorCodigoDoCliente(codigo.toUpperCase(Locale.ROOT), clienteId)
                .map(ResponseMappers::toPedido)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
    }

    public List<PedidoResponseDTO> listarPedidosAdmin(Integer statusId) {
        List<Pedido> list = statusId == null
                ? pedidoRepository.find("ORDER BY criadoEm DESC").list()
                : pedidoRepository.find("status = ?1 ORDER BY criadoEm DESC", StatusPedido.valueOf(statusId)).list();
        return list.stream().map(ResponseMappers::toPedido).toList();
    }

    public PageResponse<PedidoResponseDTO> paginaPedidosAdmin(
            String busca, Integer statusId, String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "recentes" : ordenar) {
            case "recentes" -> "p.criadoEm DESC, p.id DESC";
            case "antigos" -> "p.criadoEm ASC, p.id ASC";
            case "maior-valor" -> "p.valorTotal DESC, p.id DESC";
            case "menor-valor" -> "p.valorTotal ASC, p.id ASC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        StringBuilder jpql = new StringBuilder("FROM Pedido p WHERE 1 = 1");
        Map<String, Object> params = new java.util.HashMap<>();
        if (statusId != null) {
            jpql.append(" AND p.status = :status");
            params.put("status", StatusPedido.valueOf(statusId));
        }
        if (busca != null && !busca.isBlank()) {
            String termo = "%" + busca.strip().toLowerCase(java.util.Locale.ROOT) + "%";
            String cpf = busca.strip().replaceAll("[^0-9]", "");
            jpql.append(" AND (LOWER(p.codigoPedido) LIKE :termo OR LOWER(p.cliente.nomeCompleto) LIKE :termo");
            params.put("termo", termo);
            if (!cpf.isEmpty()) {
                jpql.append(" OR p.cliente.cpf LIKE :cpf");
                params.put("cpf", "%" + cpf + "%");
            }
            jpql.append(")");
        }
        long total = pedidoRepository.count(jpql.toString(), params);
        page = PageResponse.limitarPagina(page, size, total);
        List<PedidoResponseDTO> itens = pedidoRepository.find("SELECT p " + jpql + " ORDER BY " + ordem, params)
                .page(page, size)
                .list()
                .stream()
                .map(ResponseMappers::toPedido)
                .toList();
        return PageResponse.of(itens, page, size, total);
    }

    public PedidoResponseDTO buscarPedidoAdmin(Long id) {
        Pedido p = pedidoRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
        return ResponseMappers.toPedido(p);
    }

    public PedidoResponseDTO buscarPedidoAdminPorCodigo(String codigo) {
        return pedidoRepository.buscarPorCodigo(codigo.toUpperCase(Locale.ROOT))
                .map(ResponseMappers::toPedido)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
    }

    @Scheduled(every = "{pedidos.expiracao.intervalo:60s}")
    @Transactional
    public void expirarPedidosVencidosJob() {
        Instant agora = Instant.now();
        List<Pedido> vencidos = pedidoRepository.listarExpiradosPendentes(agora, 50);
        for (Pedido p : vencidos) {
            pedidoRepository.lockById(p.getId()).ifPresent(travado -> {
                if (travado.getStatus() == StatusPedido.AGUARDANDO_PAGAMENTO
                        && agora.isAfter(travado.getExpiraPagamentoEm())) {
                    expirarOuCancelarInterno(travado, StatusPedido.EXPIRADO,
                            "Reserva expirada automaticamente por ausência de confirmação de pagamento.");
                }
            });
        }
    }

    private void confirmarPedidoPago(Pedido pedido, String detalhe) {
        pedido.setStatus(StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS);
        pedido.setPagoEm(Instant.now());
        registrarEvento(pedido, null, StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS,
                "Pagamento aprovado", detalhe + " Envie a Autorização Prévia de Aquisição para faturamento.");
    }

    private void expirarOuCancelarInterno(Pedido pedido, StatusPedido destino, String motivo) {
        for (Pagamento pg : pedido.getPagamentos()) {
            if (pg.getStatus() == StatusPagamento.PENDENTE) {
                pg.setStatus(StatusPagamento.CANCELADO);
                pg.setProcessadoEm(Instant.now());
            }
        }
        restaurarEstoqueESeriesUmaVez(pedido);
        pedido.setStatus(destino);
        pedido.setMotivoCancelamentoEstorno(motivo);
        registrarEvento(pedido, null, destino, destino.getLabel(), motivo);
    }

    private void restaurarEstoqueESeriesUmaVez(Pedido pedido) {
        List<Long> armaIds = pedido.getItens().stream().map(i -> i.getArma().getId()).sorted().toList();
        List<Arma> armas = armaRepository.lockByIdsOrdenados(armaIds);
        Map<Long, Arma> mapa = armas.stream().collect(Collectors.toMap(Arma::getId, a -> a));
        for (ItemPedido ip : pedido.getItens()) {
            Arma a = mapa.get(ip.getArma().getId());
            a.setQuantidadeEstoque(a.getQuantidadeEstoque() + ip.getQuantidade());
            for (AlocacaoExemplarPedido aloc : ip.getExemplaresAlocados()) {
                aloc.getExemplarArma().setStatusExemplar(StatusExemplarArma.DISPONIVEL);
            }
            ip.getExemplaresAlocados().clear();
        }
        if (pedido.getCupom() != null && pedido.getCupom().getQuantidadeUsada() > 0) {
            Cupom c = cupomRepository.getEntityManager().find(Cupom.class, pedido.getCupom().getId(),
                    LockModeType.PESSIMISTIC_WRITE);
            if (c != null && c.getQuantidadeUsada() > 0) {
                c.setQuantidadeUsada(c.getQuantidadeUsada() - 1);
            }
        }
    }

    private record CalculoLogistico(
            UnidadeRetirada unidade, TransportadoraPce transportadora,
            BigDecimal frete, BigDecimal seguro, int prazoDias, String resumoDestino) {
    }

    private CalculoLogistico calcularLogistica(
            ModalidadeEntregaPce modalidade, Long unidadeId, Long transportadoraId,
            Endereco endereco, BigDecimal subtotal, LocalDate hoje) {

        String ufDestino = endereco.getMunicipio().getEstado().getSigla();
        if (modalidade == ModalidadeEntregaPce.RETIRADA_PRESENCIAL_UNIDADE) {
            if (unidadeId == null) {
                throw new ValidationException("unidadeRetiradaId",
                        "Selecione a unidade credenciada para retirada presencial.");
            }
            UnidadeRetirada u = unidadeRepository.findByIdOptional(unidadeId)
                    .filter(un -> Boolean.TRUE.equals(un.getAtivo())
                            && un.getTipoUnidade() != TipoUnidadeRetirada.TERMINAL_CARGAS_AEROPORTO_TECA)
                    .orElseThrow(() -> new ValidationException("unidadeRetiradaId",
                            "Unidade de retirada inválida ou inativa."));
            return new CalculoLogistico(u, null,
                    u.getTaxaOperacionalRetirada().setScale(2, RoundingMode.HALF_UP),
                    BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP),
                    u.getPrazoDisponibilizacaoDias(),
                    u.getNome() + " (" + u.getMunicipio().getNome() + "-" + u.getMunicipio().getEstado().getSigla()
                            + ")");
        }

        if (modalidade == ModalidadeEntregaPce.RETIRADA_TERMINAL_AEREO_TECA) {
            if (unidadeId == null || transportadoraId == null) {
                throw new ValidationException("unidadeRetiradaId",
                        "Para retirada em TECA aeroportuário, informe o terminal TECA e a cia aérea PCE (RBAC 175).");
            }
            UnidadeRetirada teca = unidadeRepository.findByIdOptional(unidadeId)
                    .filter(u -> Boolean.TRUE.equals(u.getAtivo())
                            && u.getTipoUnidade() == TipoUnidadeRetirada.TERMINAL_CARGAS_AEROPORTO_TECA)
                    .orElseThrow(() -> new ValidationException("unidadeRetiradaId", "Terminal aéreo TECA inválido."));
            TransportadoraPce aerea = validarTransportadoraAtiva(transportadoraId,
                    teca.getMunicipio().getEstado().getSigla(), ModalTransportePce.AEREO_CARGA_CONTROLADA, hoje);
            BigDecimal frete = aerea.getValorBaseFrete().add(teca.getTaxaOperacionalRetirada()).setScale(2,
                    RoundingMode.HALF_UP);
            BigDecimal seguro = subtotal.multiply(aerea.getAliquotaSeguroPercentual())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            return new CalculoLogistico(teca, aerea, frete, seguro,
                    aerea.getPrazoMedioDiasUteis() + teca.getPrazoDisponibilizacaoDias(),
                    teca.getNome() + " via " + aerea.getNomeFantasia());
        }

        if (transportadoraId == null) {
            throw new ValidationException("transportadoraPceId", "Selecione uma transportadora com CR de PCE ativo.");
        }
        TransportadoraPce transp = validarTransportadoraAtiva(transportadoraId, ufDestino, null, hoje);
        BigDecimal frete = transp.getValorBaseFrete().setScale(2, RoundingMode.HALF_UP);
        BigDecimal seguro = subtotal.multiply(transp.getAliquotaSeguroPercentual())
                .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        return new CalculoLogistico(null, transp, frete, seguro, transp.getPrazoMedioDiasUteis(),
                transp.getNomeFantasia() + " (CR " + transp.getNumeroCrExercito() + ") -> "
                        + endereco.getMunicipio().getNome() + "-" + ufDestino);
    }

    private TransportadoraPce validarTransportadoraAtiva(Long id, String uf, ModalTransportePce modalExigido,
            LocalDate hoje) {
        TransportadoraPce t = transportadoraRepository.findByIdOptional(id)
                .filter(tr -> Boolean.TRUE.equals(tr.getAtivo()))
                .orElseThrow(() -> new ValidationException("transportadoraPceId",
                        "Transportadora PCE não encontrada ou inativa."));
        if (t.getValidadeCrExercito().isBefore(hoje)) {
            throw new ConflitoNegocioException(
                    "Transportadora PCE com Certificado de Registro (CR) vencido no Exército.");
        }
        if (!Boolean.TRUE.equals(t.getPlanoSegurancaAprovado())) {
            throw new ConflitoNegocioException("Transportadora sem Plano de Segurança de PCE aprovado pelo COLOG.");
        }
        if (modalExigido != null && t.getModalTransporte() != modalExigido) {
            throw new ValidationException("transportadoraPceId",
                    "Modal da transportadora incompatível com TECA aéreo.");
        }
        boolean cobreUf = t.getEstadosAtendidos().stream().anyMatch(e -> e.getSigla().equalsIgnoreCase(uf));
        if (!cobreUf) {
            throw new ConflitoNegocioException(
                    "A transportadora PCE selecionada não possui cobertura autorizada para a UF " + uf + ".");
        }
        return t;
    }

    private Endereco buscarEnderecoDoCliente(Cliente cliente, Long enderecoId) {
        return enderecoRepository.find("id = ?1 AND cliente.id = ?2", enderecoId, cliente.getId())
                .firstResultOptional()
                .orElseThrow(
                        () -> new ResourceNotFoundException("Endereço de guarda não pertence ao cliente autenticado."));
    }

    private Cupom validarCupom(String codigo, BigDecimal subtotal, Instant agora) {
        String norm = codigo.strip().toUpperCase(Locale.ROOT);
        Cupom c = cupomRepository.find("UPPER(codigo) = ?1", norm).firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Cupom não encontrado: " + norm));
        if (!c.estaVigente(agora)) {
            throw new ConflitoNegocioException("Cupom expirado, inativo ou com limite de uso esgotado.");
        }
        if (subtotal.compareTo(c.getValorMinimoPedido()) < 0) {
            throw new ConflitoNegocioException(
                    "Subtotal mínimo de R$ " + c.getValorMinimoPedido() + " não atingido para este cupom.");
        }
        return c;
    }

    private Cupom validarCupomComLock(String codigo, BigDecimal subtotal, Instant agora) {
        Cupom c = validarCupom(codigo, subtotal, agora);
        return cupomRepository.getEntityManager().find(Cupom.class, c.getId(), LockModeType.PESSIMISTIC_WRITE);
    }

    private OrgaoRegulador definirOrgaoReguladorPadrao(CategoriaAdquirente cat) {
        return switch (cat) {
            case CIDADAO_POSSE_SINARM, AGENTE_SEGURANCA_PUBLICA -> OrgaoRegulador.POLICIA_FEDERAL_SINARM;
            case MILITAR_FORCAS_ARMADAS -> OrgaoRegulador.EXERCITO_SIGMA_DFPC;
            default -> OrgaoRegulador.POLICIA_FEDERAL_SINARM_CAC;
        };
    }

    private void registrarEvento(Pedido pedido, Administrador admin, StatusPedido status, String etapa,
            String descricao) {
        EventoPedido ev = new EventoPedido();
        ev.setPedido(pedido);
        ev.setResponsavelAdmin(admin);
        ev.setStatus(status);
        ev.setOcorridoEm(Instant.now());
        ev.setEtapa(etapa);
        ev.setDescricao(descricao);
        pedido.getEventos().add(ev);
    }

    private String calcularHashCheckout(Long clienteId, CriarPedidoDTO dto) {
        String itensStr = dto.itens().stream()
                .sorted(Comparator.comparing(ItemCheckoutDTO::armaId))
                .map(i -> i.armaId() + ":" + i.quantidade())
                .collect(Collectors.joining(","));
        String payload = clienteId + "|" + dto.enderecoId() + "|" + dto.modalidadeEntregaId()
                + "|" + dto.unidadeRetiradaId() + "|" + dto.transportadoraPceId()
                + "|" + (dto.codigoCupom() == null ? "" : dto.codigoCupom().strip().toUpperCase(Locale.ROOT))
                + "|" + itensStr;
        return sha256Hex(payload);
    }

    public ArmazenamentoArquivoService.ArquivoCarregado baixarArquivoDocumentoConformidade(Long pedidoId, Long docId) {
        Usuario usuario = authService.obterUsuarioAutenticado();
        Pedido pedido = pedidoRepository.findByIdOptional(pedidoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));
        boolean ehAdminOuArmeiro = usuario.getPerfis().contains(PerfilUsuario.ADMINISTRADOR)
                || usuario.getPerfis().contains(PerfilUsuario.ARMEIRO_COMPLIANCE);
        boolean ehTitular = pedido.getCliente() != null
                && pedido.getCliente().getId().equals(usuario.getPessoa().getId());
        if (!ehAdminOuArmeiro && !ehTitular) {
            throw new jakarta.ws.rs.ForbiddenException("Acesso negado ao documento de compliance deste pedido.");
        }
        DocumentoConformidade doc = documentoRepository.findByIdOptional(docId)
                .filter(d -> d.getProcessoConformidade() != null
                        && d.getProcessoConformidade().getPedido() != null
                        && pedidoId.equals(d.getProcessoConformidade().getPedido().getId()))
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Documento de compliance não encontrado para este pedido."));

        return armazenamentoArquivoService.carregarDocumentoPrivadoPorUrlOuChave(
                armazenamentoArquivoService.confirmarVinculo(pedidoId, doc.getArquivoUrl()));
    }

    public AdminDashboardResumoResponseDTO obterResumoDashboardAdmin() {
        List<Pedido> todos = pedidoRepository.find("ORDER BY criadoEm DESC").list();
        Instant agora = Instant.now();
        Instant limiteAlerta = agora.plus(Duration.ofHours(12));

        long aguardandoPagamento = 0;
        long emCompliance = 0;
        long aguardandoCrafGt = 0;
        long sla48hCritico = 0;
        long entregues = 0;
        BigDecimal receita = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        List<PedidoUrgenteResumoDTO> prioritarios = new ArrayList<>();
        for (Pedido p : todos) {
            StatusPedido st = p.getStatus();
            if (st == StatusPedido.AGUARDANDO_PAGAMENTO) {
                aguardandoPagamento++;
            } else if (st == StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS || st == StatusPedido.EM_ANALISE_COMPLIANCE) {
                emCompliance++;
            } else if (st == StatusPedido.FATURADO_AGUARDANDO_CRAF_GT
                    || st == StatusPedido.PRONTO_PARA_RETIRADA
                    || st == StatusPedido.EM_TRANSITO_PCE) {
                aguardandoCrafGt++;
            } else if (st == StatusPedido.ENTREGUE_AO_TITULAR) {
                entregues++;
            }

            if (p.getPagoEm() != null && st != StatusPedido.REEMBOLSADO
                    && st != StatusPedido.CANCELADO && st != StatusPedido.EXPIRADO) {
                receita = receita.add(p.getTotal());
            }

            ProcessoConformidade proc = p.getConformidade();
            Instant prazo48h = proc != null ? proc.getPrazoLimite48h() : null;
            boolean critico = prazo48h != null && proc.getVendaComunicadaEm() == null
                    && !prazo48h.isAfter(limiteAlerta)
                    && st != StatusPedido.CANCELADO
                    && st != StatusPedido.EXPIRADO
                    && st != StatusPedido.REEMBOLSADO
                    && st != StatusPedido.ENTREGUE_AO_TITULAR;
            if (critico) {
                sla48hCritico++;
            }

            if (st == StatusPedido.PAGO_AGUARDANDO_DOCUMENTOS
                    || st == StatusPedido.EM_ANALISE_COMPLIANCE
                    || st == StatusPedido.FATURADO_AGUARDANDO_CRAF_GT
                    || st == StatusPedido.PRONTO_PARA_RETIRADA) {
                prioritarios.add(new PedidoUrgenteResumoDTO(
                        p.getId(), p.getCodigoPedido(), p.getCliente().getNomeCompleto(),
                        ResponseMappers.enumDto(st.getId(), st.name(), st.getLabel()),
                        p.getTotal(), prazo48h, critico, p.getCriadoEm()));
            }
        }

        prioritarios.sort(Comparator
                .comparing(PedidoUrgenteResumoDTO::sla48hCritico).reversed()
                .thenComparing(PedidoUrgenteResumoDTO::criadoEm));
        if (prioritarios.size() > 8) {
            prioritarios = prioritarios.subList(0, 8);
        }

        long armasAtivas = armaRepository.count("ativo = true");
        long exemplaresDisponiveis = exemplarRepository.count("statusExemplar = ?1", StatusExemplarArma.DISPONIVEL);
        long clientesCadastrados = clienteRepository.count();

        return new AdminDashboardResumoResponseDTO(
                todos.size(), aguardandoPagamento, emCompliance, aguardandoCrafGt,
                sla48hCritico, entregues, receita.setScale(2, RoundingMode.HALF_UP),
                armasAtivas, exemplaresDisponiveis, clientesCadastrados, prioritarios);
    }

    private String sha256Hex(String s) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
