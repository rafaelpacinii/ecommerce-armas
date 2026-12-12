package br.unitins.tp2.service;

import static br.unitins.tp2.model.PermissaoAdministrativa.*;
import br.unitins.tp2.model.NotificacaoAdmin;
import br.unitins.tp2.repository.NotificacaoAdminRepository;
import io.smallrye.mutiny.Multi;
import io.smallrye.mutiny.operators.multi.processors.BroadcastProcessor;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.*;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.time.Duration;
import java.util.List;

@ApplicationScoped
public class NotificacoesService {
    public record Item(Long id, String tipo, String titulo, String entidadeTipo, Long entidadeId, String rotaDestino,
                       String criadaEm, boolean lida) {}
    public record Caixa(List<Item> notificacoes, long naoLidas) {}
    public record Pendencia(String grupo, Long entidadeId, String titulo, String rotaDestino) {}
    record Mudanca(boolean cliente) {}

    @Inject AuthService auth;
    @Inject NotificacaoAdminRepository repositorio;
    @Inject Event<Mudanca> eventos;
    private final BroadcastProcessor<Mudanca> canal = BroadcastProcessor.create();

    public void registrar(String tipo, String titulo, Long alvo) {
        var n = new NotificacaoAdmin();
        n.tipo = tipo;
        n.titulo = titulo;
        if (tipo.equals("CREDENCIAL_CLIENTE_ENVIADA")) n.clienteId = alvo;
        else n.pedidoId = alvo;
        repositorio.persist(n);
        atualizar(n.clienteId != null);
    }

    public void atualizar(boolean cliente) {
        eventos.fire(new Mudanca(cliente));
    }

    synchronized void publicar(@Observes(during = TransactionPhase.AFTER_SUCCESS) Mudanca mudanca) {
        canal.onNext(mudanca);
    }

    public Multi<String> stream() {
        var permissoes = auth.obterAdministradorAutenticado().getPermissoes();
        boolean clientes = permissoes.contains(CLIENTES_CREDENCIAIS);
        boolean pedidos = permissoes.contains(PEDIDOS_COMPLIANCE);
        var mudancas = canal.filter(m -> m.cliente() ? clientes : pedidos).map(m -> "atualizar");
        var pulsos = Multi.createFrom().ticks().every(Duration.ofSeconds(20)).onOverflow().drop().map(i -> "heartbeat");
        return Multi.createBy().merging().streams(mudancas, pulsos);
    }

    private static String rota(boolean cliente, Long id) {
        return cliente ? "/admin/clientes/cliente-" + id + "/detalhes" : "/admin/pedidos/pedido-" + id;
    }

    public Caixa listar() {
        var admin = auth.obterAdministradorAutenticado();
        var p = admin.getPermissoes();
        var linhas = repositorio.recentes(admin.getId(), p.contains(PEDIDOS_COMPLIANCE), p.contains(CLIENTES_CREDENCIAIS));
        return new Caixa(linhas.stream().map(r -> {
            Long id = (Long) (r[4] == null ? r[3] : r[4]);
            return new Item((Long) r[0], (String) r[1], (String) r[2], r[4] == null ? "PEDIDO" : "CLIENTE",
                    id, rota(r[4] != null, id),
                    r[5].toString(), (boolean) r[6]);
        }).toList(), linhas.isEmpty() ? 0 : ((Number) linhas.get(0)[7]).longValue());
    }

    @Transactional
    public void ler(Long id) {
        var admin = auth.obterAdministradorAutenticado();
        var p = admin.getPermissoes();
        repositorio.ler(admin.getId(), p.contains(PEDIDOS_COMPLIANCE), p.contains(CLIENTES_CREDENCIAIS), id);
    }

    public List<Pendencia> pendencias() {
        var p = auth.obterAdministradorAutenticado().getPermissoes();
        return repositorio.pendencias(p.contains(PEDIDOS_COMPLIANCE), p.contains(CLIENTES_CREDENCIAIS)).stream()
                .map(r -> new Pendencia((String) r[0], (Long) r[1], (String) r[2],
                        rota(r[0].equals("Credenciais de clientes"), (Long) r[1]))).toList();
    }
}
