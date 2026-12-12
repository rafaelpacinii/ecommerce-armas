package br.unitins.tp2.service;

import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.Usuario;
import br.unitins.tp2.model.CategoriaAdquirente;
import br.unitins.tp2.model.Cliente;
import br.unitins.tp2.repository.PedidoCatalogoRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeMap;
import java.util.UUID;
import static br.unitins.tp2.dto.PedidoCatalogoDTO.*;
import static br.unitins.tp2.dto.PedidoCatalogoDTO.Acao.*;
import static br.unitins.tp2.dto.PedidoCatalogoDTO.Etapa.*;

@ApplicationScoped
public class PedidoCatalogoService {
    private static final String CLIENTE = "Cliente";
    private static final String EQUIPE = "Equipe";
    private static final String SIMULADOR = "Simulador";

    @Inject PedidoCatalogoRepository repositorio;
    @Inject AuthService auth;
    @Inject StripeCheckoutTesteGateway stripe;

    public List<Produto> catalogo() {
        return repositorio.catalogo();
    }

    @Transactional
    public Elegibilidade elegibilidade() {
        Usuario usuario = auth.obterUsuarioAutenticado();
        if (Boolean.TRUE.equals(usuario.getTrocaSenhaObrigatoria())) {
            return new Elegibilidade(false, "Altere sua senha para continuar.", List.of(PendenciaConta.SENHA));
        }
        return verificarPerfil(auth.obterClienteAutenticado());
    }

    static Elegibilidade verificarPerfil(Cliente cliente) {
        var pendencias = new ArrayList<PendenciaConta>();
        if (cliente.getCategoriaAdquirente() == null) pendencias.add(PendenciaConta.PERFIL);
        if (cliente.getDataNascimento() == null) pendencias.add(PendenciaConta.DATA_NASCIMENTO);
        if (cliente.getMaioridadeConfirmadaEm() == null) pendencias.add(PendenciaConta.CONFIRMACAO_CADASTRO);
        return pendencias.isEmpty()
                ? new Elegibilidade(true, null, List.of())
                : new Elegibilidade(false, "Seu cadastro tem pendências.", List.copyOf(pendencias));
    }

    @Transactional
    public Detalhe criar(Criar dados) {
        Long cliente = usuario();
        var quantidades = new TreeMap<String, Integer>();
        for (Escolha item : dados.itens()) {
            if (quantidades.putIfAbsent(item.codigo(), item.quantidade()) != null) {
                throw new ValidationException("itens", "Informe cada produto apenas uma vez.");
            }
        }
        List<Produto> produtos = quantidades.keySet().stream().map(this::obterProduto).toList();
        Cliente conta = auth.obterClienteAutenticado();
        exigirPerfilParaAnalise(conta);
        validarModalidade(dados.modalidade());
        if (produtos.stream().anyMatch(p -> p.disponivel() < quantidades.get(p.codigo()))) {
            throw new ConflitoNegocioException("Revise o carrinho. O estoque é insuficiente.");
        }
        UUID id = UUID.randomUUID();
        repositorio.inserir(id, cliente, perfil(conta.getCategoriaAdquirente()), dados.modalidade(), Instant.now());
        for (Produto produto : produtos) {
            repositorio.inserirItem(id, produto, quantidades.get(produto.codigo()));
        }
        repositorio.evento(id, null, AGUARDANDO_PAGAMENTO, CLIENTE, cliente, "Pedido criado.");
        return detalhar(buscar(id, cliente, false), false);
    }

    @Transactional
    public Pagina listar(boolean equipe, Etapa etapa, int pagina, int tamanho) {
        Long ator = usuario();
        return repositorio.listar(equipe ? null : ator, etapa, pagina, tamanho);
    }

    @Transactional
    public Detalhe consultar(UUID id, boolean equipe) {
        Long ator = usuario();
        return detalhar(buscar(id, equipe ? null : ator, true), equipe);
    }

    @Transactional
    public Checkout iniciarCheckout(UUID id) {
        var pedido = buscar(id, usuario(), true);
        if (pedido.resumo().etapa() != AGUARDANDO_PAGAMENTO || !pedido.expiraEm().isAfter(Instant.now())) {
            throw new ConflitoNegocioException("O prazo para pagamento deste pedido terminou ou ele já foi processado.");
        }
        List<Item> itens = itensParaPagamento(id);
        var checkout = repositorio.checkoutStripe(id);
        if (checkout != null) {
            return new Checkout(StripeCheckoutTesteGateway.validarSessao(checkout.sessao(), checkout.url(), false).url());
        }
        var sessao = stripe.criar(id, pedido.expiraEm(), auth.obterClienteAutenticado().getUsuario().getEmailLogin(), itens);
        repositorio.criarCheckoutStripe(id, sessao.id(), sessao.url());
        return new Checkout(sessao.url());
    }

    @Transactional(dontRollbackOn = StripeCheckoutTesteGateway.EstornoPendente.class)
    public void confirmarCheckout(String corpo, String assinatura) {
        var evento = stripe.confirmar(corpo, assinatura);
        if (evento == null) return;
        var pedido = buscar(evento.pedido(), null, true);
        var checkout = repositorio.checkoutStripe(evento.pedido());
        List<Item> itens = repositorio.itens(evento.pedido());
        if (checkout == null || !checkout.sessao().equals(evento.sessao())
                || total(itens) != evento.centavos()
                || (checkout.intencao() != null && !checkout.intencao().equals(evento.intencao()))) {
            throw new ValidationException("pagamento", "A sessão de pagamento não corresponde ao pedido.");
        }
        if (pedido.resumo().pagamento() == Pagamento.CONFIRMADO || pedido.resumo().pagamento() == Pagamento.ESTORNADO) return;
        repositorio.vincularIntencaoStripe(evento.pedido(), evento.intencao());
        if (pedido.resumo().etapa() == AGUARDANDO_PAGAMENTO && evento.confirmadoEm().isBefore(pedido.expiraEm())
                && reservar(pedido, itens, null, "Stripe")) {
            return;
        }
        if (pedido.resumo().etapa() != ESTORNO_PENDENTE) {
            mover(pedido, ESTORNO_PENDENTE, Pagamento.ESTORNO_PENDENTE, "Stripe", null,
                    "O pedido não pôde ser reservado. Estorno solicitado.");
            pedido = buscar(evento.pedido(), null, false);
        }
        var estorno = stripe.estornar(evento.pedido(), evento.intencao(), checkout.estorno());
        repositorio.vincularEstornoStripe(evento.pedido(), estorno.id());
        if (!estorno.confirmado()) throw new StripeCheckoutTesteGateway.EstornoPendente();
        mover(pedido, ESTORNADO, Pagamento.ESTORNADO, "Stripe", null, "Estorno confirmado.");
    }

    @Transactional
    public Detalhe executar(UUID id, Comando comando, boolean equipe) {
        Long ator = usuario();
        Long dono = equipe ? null : ator;
        var pedido = buscar(id, dono, true);
        var checkout = !equipe ? repositorio.checkoutStripe(id) : null;
        if (!equipe && (comando.acao() == CONFIRMAR_PAGAMENTO || comando.acao() == RECUSAR_PAGAMENTO)
                && (stripe.disponivel() || checkout != null)) {
            throw new ConflitoNegocioException("A confirmação deste pagamento é feita pela Stripe.");
        }
        if (!equipe && comando.acao() == CONFIRMAR_PAGAMENTO
                && (pedido.resumo().pagamento() == Pagamento.CONFIRMADO
                || pedido.resumo().pagamento() == Pagamento.ESTORNADO)) {
            return detalhar(pedido, false);
        }
        boolean confirmacaoAposCancelamento = !equipe && pedido.resumo().etapa() == CANCELADO
                && comando.acao() == CONFIRMAR_PAGAMENTO;
        if (!confirmacaoAposCancelamento && !acoes(pedido.resumo().etapa(), equipe).contains(comando.acao())) {
            throw new ConflitoNegocioException("A ação não está disponível nesta etapa do pedido.");
        }
        Pagamento pagamento = pedido.resumo().pagamento();
        switch (comando.acao()) {
            case CONFIRMAR_PAGAMENTO -> confirmar(pedido, ator);
            case RECUSAR_PAGAMENTO -> mover(pedido, PAGAMENTO_RECUSADO, Pagamento.RECUSADO,
                    SIMULADOR, ator, "Pagamento recusado.");
            case CANCELAR -> {
                if (checkout != null) stripe.cancelar(checkout.sessao(), id);
                mover(pedido, CANCELADO, pagamento, CLIENTE, ator, "Pedido cancelado antes do pagamento.");
            }
            case ENVIAR_AMOSTRA -> anexar(pedido, comando.amostra(), ator);
            case ACEITAR, SOLICITAR_CORRECAO -> analisar(pedido, comando, ator);
            case AGENDAR -> {
                if (comando.horario() == null) {
                    throw new ValidationException("horario", "Selecione um dos horários disponíveis.");
                }
                repositorio.transicionar(id, pedido.resumo().etapa(), RETIRADA_AGENDADA, pagamento,
                        pedido.nota(), comando.horario(), CLIENTE, ator, "Retirada agendada.");
            }
            case CONFIRMAR_RETIRADA -> concluir(pedido, RETIRADA_CONCLUIDA, ator, "Equipe confirmou a retirada.");
            case INICIAR_ENTREGA -> mover(pedido, EM_ENTREGA, pagamento,
                    EQUIPE, ator, "Entrega iniciada.");
            case CONFIRMAR_RECEBIMENTO -> concluir(pedido, ENTREGA_CONCLUIDA, ator, "Equipe confirmou o recebimento.");
        }
        return detalhar(buscar(id, dono, false), equipe);
    }

    static void validarModalidade(Modalidade modalidade) {
        if (modalidade == Modalidade.ENTREGA_PADRAO) {
            throw new ValidationException("modalidade", "Escolha retirada ou entrega após aprovação.");
        }
    }

    static List<Acao> acoes(Etapa etapa, boolean equipe) {
        return equipe ? switch (etapa) {
            case ANALISE_INICIAL, ANALISE_REGISTRO -> List.of(ACEITAR, SOLICITAR_CORRECAO);
            case RETIRADA_AGENDADA -> List.of(CONFIRMAR_RETIRADA);
            case AGUARDANDO_ENTREGA -> List.of(INICIAR_ENTREGA);
            case EM_ENTREGA -> List.of(CONFIRMAR_RECEBIMENTO);
            default -> List.of();
        } : switch (etapa) {
            case AGUARDANDO_PAGAMENTO -> List.of(CONFIRMAR_PAGAMENTO, RECUSAR_PAGAMENTO, CANCELAR);
            case RESERVADO, CORRECAO_INICIAL, AGUARDANDO_REGISTRO, CORRECAO_REGISTRO -> List.of(ENVIAR_AMOSTRA);
            case DISPONIVEL_RETIRADA -> List.of(AGENDAR);
            default -> List.of();
        };
    }

    private void confirmar(PedidoCatalogoRepository.Pedido pedido, Long ator) {
        if (pedido.resumo().etapa() == CANCELADO || !pedido.expiraEm().isAfter(Instant.now())) {
            mover(pedido, ESTORNADO, Pagamento.ESTORNADO, SIMULADOR, ator,
                    "Confirmação recebida após o encerramento. Estorno registrado.");
            return;
        }
        if (!reservar(pedido, itensParaPagamento(pedido.resumo().id()), ator, SIMULADOR)) {
            mover(pedido, ESTORNADO, Pagamento.ESTORNADO, SIMULADOR, ator,
                    "Estoque insuficiente. Estorno registrado.");
        }
    }

    private List<Item> itensParaPagamento(UUID id) {
        List<Item> itens = repositorio.itens(id);
        if (itens.stream().anyMatch(item -> !item.publicado())) {
            throw new ConflitoNegocioException("O pedido contém um item retirado do catálogo.");
        }
        exigirPerfilParaAnalise(auth.obterClienteAutenticado());
        return itens;
    }

    private boolean reservar(PedidoCatalogoRepository.Pedido pedido, List<Item> itens, Long ator, String origem) {
        UUID id = pedido.resumo().id();
        // All orders lock the same product rows in ascending code order before checking stock.
        List<Produto> estoque = itens.stream().map(i -> repositorio.produto(i.codigo(), true)).toList();
        for (int i = 0; i < itens.size(); i++) {
            if (estoque.get(i) == null || estoque.get(i).disponivel() < itens.get(i).quantidade()) return false;
        }
        for (Item item : itens) {
            if (repositorio.reservar(id, item) != item.quantidade()) {
                throw new ConflitoNegocioException("O estoque mudou. Tente confirmar novamente.");
            }
        }
        mover(pedido, RESERVADO, Pagamento.CONFIRMADO, origem, ator,
                "Pagamento confirmado e estoque reservado.");
        return true;
    }

    private void anexar(PedidoCatalogoRepository.Pedido pedido, Amostra amostra, Long ator) {
        if (amostra == null) throw new ValidationException("amostra", "Selecione um arquivo de referência.");
        UUID id = pedido.resumo().id();
        boolean inicial = pedido.resumo().etapa() == RESERVADO || pedido.resumo().etapa() == CORRECAO_INICIAL;
        TipoDocumento tipo = inicial ? TipoDocumento.INICIAL : TipoDocumento.REGISTRO;
        Documento anterior = repositorio.documentoAtual(id, tipo);
        int versao = anterior == null ? 1 : anterior.versao() + 1;
        repositorio.inserirDocumento(id, tipo, amostra, ator, versao);
        mover(pedido, inicial ? ANALISE_INICIAL : ANALISE_REGISTRO,
                pedido.resumo().pagamento(), CLIENTE, ator, "Arquivo enviado para análise, versão " + versao + ".");
    }

    private void analisar(PedidoCatalogoRepository.Pedido pedido, Comando comando, Long ator) {
        UUID id = pedido.resumo().id();
        boolean inicial = pedido.resumo().etapa() == ANALISE_INICIAL;
        Documento doc = repositorio.documentoAtual(id, inicial ? TipoDocumento.INICIAL : TipoDocumento.REGISTRO);
        if (doc == null || !Integer.valueOf(doc.versao()).equals(comando.versao()) || !"PENDENTE".equals(doc.decisao())) {
            throw new ConflitoNegocioException("A versão em análise mudou. Atualize o pedido.");
        }
        if (comando.acao() == SOLICITAR_CORRECAO) {
            String motivo = comando.motivo() == null ? "" : comando.motivo().strip();
            if (motivo.isBlank()) throw new ValidationException("motivo", "Informe o motivo da correção.");
            repositorio.revisar(id, doc, motivo);
            mover(pedido, inicial ? CORRECAO_INICIAL : CORRECAO_REGISTRO,
                    pedido.resumo().pagamento(), EQUIPE, ator, "Correção solicitada na versão " + doc.versao() + ".");
            return;
        }
        if (doc.amostra() == Amostra.ILEGIVEL) {
            throw new ValidationException("amostra", "Solicite a correção do arquivo ilegível.");
        }
        repositorio.revisar(id, doc, null);
        if (inicial) {
            repositorio.estadoUnidades(id, "FATURADA");
            repositorio.transicionar(id, ANALISE_INICIAL, AGUARDANDO_REGISTRO, Pagamento.CONFIRMADO,
                    "SIM-NOTA-" + id, null, EQUIPE, ator, "Análise inicial aprovada e comprovante interno disponível.");
        } else {
            mover(pedido, liberado(pedido), Pagamento.CONFIRMADO, EQUIPE, ator,
                    "Registro conferido. Consulte as próximas ações.");
        }
    }

    private void concluir(PedidoCatalogoRepository.Pedido pedido, Etapa etapa, Long ator, String descricao) {
        repositorio.estadoUnidades(pedido.resumo().id(), "CONCLUIDA");
        mover(pedido, etapa, pedido.resumo().pagamento(), EQUIPE, ator, descricao);
    }

    private void mover(PedidoCatalogoRepository.Pedido pedido, Etapa etapa, Pagamento pagamento, String autor,
                       Long ator, String descricao) {
        repositorio.transicionar(pedido.resumo().id(), pedido.resumo().etapa(), etapa, pagamento,
                pedido.nota(), pedido.horario(), autor, ator, descricao);
    }

    private static Etapa liberado(PedidoCatalogoRepository.Pedido pedido) {
        return pedido.resumo().modalidade() == Modalidade.RETIRADA ? DISPONIVEL_RETIRADA : AGUARDANDO_ENTREGA;
    }

    private Produto obterProduto(String codigo) {
        Produto produto = repositorio.produto(codigo, false);
        if (produto == null) throw new ResourceNotFoundException("Produto não encontrado.");
        return produto;
    }

    private PedidoCatalogoRepository.Pedido buscar(UUID id, Long cliente, boolean bloquear) {
        var pedido = repositorio.pedido(id, cliente, bloquear);
        if (pedido == null) throw new ResourceNotFoundException("Pedido não encontrado.");
        return pedido;
    }

    private Detalhe detalhar(PedidoCatalogoRepository.Pedido pedido, boolean equipe) {
        UUID id = pedido.resumo().id();
        List<Item> itens = repositorio.itens(id);
        List<Acao> disponiveis = acoes(pedido.resumo().etapa(), equipe);
        boolean pagamentoPendente = !equipe && pedido.resumo().etapa() == AGUARDANDO_PAGAMENTO;
        boolean contemItemRetirado = itens.stream().anyMatch(item -> !item.publicado());
        if (pagamentoPendente && contemItemRetirado) disponiveis = List.of(CANCELAR);
        boolean checkoutStripe = pagamentoPendente && !contemItemRetirado
                && (stripe.disponivel() || repositorio.checkoutStripe(id) != null);
        if (checkoutStripe) {
            disponiveis = disponiveis.stream().filter(acao -> acao != RECUSAR_PAGAMENTO).toList();
        }
        return new Detalhe(pedido.resumo(), total(itens), itens, repositorio.unidades(id),
                repositorio.documentos(id), repositorio.historico(id), pedido.nota(), pedido.horario(),
                pedido.expiraEm(), disponiveis, checkoutStripe);
    }

    private static int total(List<Item> itens) {
        return itens.stream().mapToInt(i -> i.precoCentavos() * i.quantidade()).sum();
    }

    private static Perfil perfil(CategoriaAdquirente categoria) {
        return switch (categoria) {
            case CIDADAO_POSSE_SINARM -> Perfil.CIDADAO;
            case AGENTE_SEGURANCA_PUBLICA, MILITAR_FORCAS_ARMADAS -> Perfil.SERVIDOR;
            default -> Perfil.CAC;
        };
    }

    private static void exigirPerfilParaAnalise(Cliente cliente) {
        Elegibilidade elegibilidade = verificarPerfil(cliente);
        if (!elegibilidade.apto()) throw new AutenticacaoException(403, "Perfil incompleto", elegibilidade.motivo());
    }

    private Long usuario() {
        Usuario usuario = auth.obterUsuarioAutenticado();
        if (Boolean.TRUE.equals(usuario.getTrocaSenhaObrigatoria())) {
            throw new AutenticacaoException(403, "Alteração de senha necessária", "Altere sua senha para continuar.");
        }
        return usuario.getId();
    }
}
